import hashlib
import hmac
import secrets
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import BigInteger, Column, Integer, String, delete
from sqlalchemy.orm import declarative_base

from . import public

Accounts=declarative_base()

class Contact(Accounts):
    __tablename__='verified_contacts'
    email=Column(String(254),primary_key=True)
    owner=Column(Integer,unique=True,nullable=False)

class Challenge(Accounts):
    __tablename__='mail_challenges'
    digest=Column(String(64),primary_key=True)
    expires=Column(BigInteger,nullable=False)
    recipient=Column(String(64),nullable=False)

class MailRequest(BaseModel):
    email:str=Field(max_length=254)
    purpose:Literal['signup','reset']

    @field_validator('email')
    @classmethod
    def normalize(cls,email):
        if not public.MAIL.fullmatch(email):
            raise ValueError('Invalid email')
        return email.lower()

class Recovery(MailRequest):
    purpose:Literal['reset']='reset'
    code:str=Field(pattern='^[0-9]{8}$')
    password:str=Field(min_length=12,max_length=128)

def digest(secret,text):
    return hmac.new(secret.encode(),text.encode(),hashlib.sha256).hexdigest()

def issue(s,form,secret,stamp):
    if not public.PUBLIC:
        raise HTTPException(404)
    recipient=digest(secret,form.email+'|'+form.purpose)
    public.limit(('mail',recipient),3,900)
    public.limit(('mail-total',),100,3600)
    code=f'{secrets.randbelow(10**8):08d}'
    s.execute(delete(Challenge).where(Challenge.expires<=stamp))
    s.execute(delete(Challenge).where(Challenge.recipient==recipient))
    s.add(Challenge(digest=digest(secret,recipient+code),expires=stamp+600000,recipient=recipient))
    public.send_code(form.email,code,form.purpose)

def consume(s,email,purpose,code,secret,stamp):
    recipient=digest(secret,email+'|'+purpose)
    public.limit(('verify',recipient),8,900)
    used=s.execute(delete(Challenge).where(Challenge.digest==digest(secret,recipient+code),Challenge.expires>stamp))
    if used.rowcount!=1:
        raise HTTPException(400,'Invalid or expired verification code.')
