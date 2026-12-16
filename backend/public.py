"""Deployment settings and single-worker request controls for GATEArena."""
import os
import httpx
import re
import smtplib
import ssl
from collections import deque
from email.message import EmailMessage
from threading import Lock
from time import monotonic

from fastapi import HTTPException

PUBLIC = os.getenv('GATE_PUBLIC') == '1'
DOMAIN = os.getenv('GATE_DOMAIN') or os.getenv('RENDER_EXTERNAL_HOSTNAME','')
CONTACT = os.getenv('SUPPORT_EMAIL', '')
MAIL = re.compile(r'[a-zA-Z0-9_+.-]{1,64}@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}')
ALLOWED = {int(n) for n in os.getenv('PUBLISHED_PAPERS','').split(',') if n.strip()} if PUBLIC else set(range(20))

def validate():
    if not PUBLIC:
        return
    if not re.fullmatch(r'[a-z0-9.-]+\.[a-z]{2,63}', DOMAIN):
        raise RuntimeError('Set GATE_DOMAIN to the public hostname')
    if not ALLOWED or not ALLOWED <= set(range(20)):
        raise RuntimeError('Select cleared paper IDs in PUBLISHED_PAPERS')
    if len(os.getenv('JWT_SECRET','')) < 32 or not os.getenv('DATABASE_URL','').startswith('postgresql+psycopg://'):
        raise RuntimeError('Public mode requires PostgreSQL and a persistent JWT secret')
    if not os.getenv('BREVO_API_KEY') and not all(os.getenv(k) for k in ('SMTP_HOST','SMTP_USER','SMTP_PASSWORD')):
        raise RuntimeError('SMTP is required for public accounts')
    if not all(MAIL.fullmatch(v) for v in (CONTACT,os.getenv('SMTP_FROM',''))):
        raise RuntimeError('Set valid SUPPORT_EMAIL and SMTP_FROM')

buckets={}
lock=Lock()
def limit(key,maximum,seconds):
    stamp=monotonic()
    with lock:
        if len(buckets)>5000:
            for k in list(buckets):
                if buckets[k][-1] <= stamp-3600:
                    del buckets[k]
        if len(buckets)>20000 and key not in buckets:
            raise HTTPException(429,'Server busy. Try again later.')
        queue=buckets.setdefault(key,deque())
        while queue and queue[0]<=stamp-seconds:
            queue.popleft()
        if len(queue)>=maximum:
            raise HTTPException(429,'Too many requests. Please try again later.')
        queue.append(stamp)

def send_code(email,code,purpose):
    message=EmailMessage()
    message['From']=os.environ['SMTP_FROM']
    message['To']=email
    message['Subject']='GATEArena '+('password reset' if purpose=='reset' else 'email verification')
    message.set_content(f'Your GATEArena code is {code}. It expires in 10 minutes. Do not share it. Ignore this message if you did not request it.')
    try:
        if os.getenv('BREVO_API_KEY'):
            res=httpx.post('https://api.brevo.com/v3/smtp/email',timeout=12,
                headers={'api-key':os.environ['BREVO_API_KEY']},
                json={'sender':{'name':'GATEArena','email':os.environ['SMTP_FROM']},
                      'to':[{'email':email}],'subject':str(message['Subject']),
                      'textContent':message.get_content()})
            res.raise_for_status()
            return
        with smtplib.SMTP(os.environ['SMTP_HOST'],int(os.getenv('SMTP_PORT','587')),timeout=12) as client:
            client.starttls(context=ssl.create_default_context())
            client.login(os.environ['SMTP_USER'],os.environ['SMTP_PASSWORD'])
            client.send_message(message)
    except (OSError,smtplib.SMTPException,httpx.HTTPError):
        raise HTTPException(503,'Email service unavailable. Try again later.')
