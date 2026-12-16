import os
import time
import secrets
from contextlib import asynccontextmanager
from pathlib import Path

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import FastAPI, Depends, HTTPException, Response, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, Column, Integer, String, BigInteger, JSON, UniqueConstraint, select
from sqlalchemy.orm import Session, declarative_base
from sqlalchemy.orm.exc import StaleDataError
from sqlalchemy.exc import IntegrityError

from fastapi.exceptions import RequestValidationError
from sqlalchemy import delete
from . import public
from .accounts import Accounts, Contact, MailRequest, Recovery, issue, consume
from .scoring import ROOT, PAPERS, NAMES, valid, score

data = Path(os.getenv('GATE_DATA', ROOT/'.runtime'))
data.mkdir(parents=True,exist_ok=True)
url=os.getenv('DATABASE_URL','').replace('postgresql://','postgresql+psycopg://',1)
if url:
    os.environ['DATABASE_URL']=url
engine = create_engine(url or 'sqlite:///'+(data/'gate.db').as_posix(),pool_pre_ping=True)
Base = declarative_base()
hasher = PasswordHasher()
secret = os.getenv('JWT_SECRET') or secrets.token_hex(32)
secure = public.PUBLIC or os.getenv('COOKIE_SECURE')=='1'
duration = 10800000

def now():
    return time.time_ns()//1000000

class User(Base):
    __tablename__='students'
    id=Column(Integer,primary_key=True)
    name=Column(String(32),unique=True,nullable=False)
    password=Column(String,nullable=False)
    session=Column(String)

class Attempt(Base):
    __tablename__='attempts'
    id=Column(Integer,primary_key=True)
    owner=Column(Integer,nullable=False,index=True)
    paper=Column(Integer,nullable=False)
    started=Column(BigInteger,nullable=False)
    ended=Column(BigInteger)
    active=Column(Integer)
    version=Column(Integer,nullable=False)
    state=Column(JSON,nullable=False)
    result=Column(JSON)
    imported=Column(Integer,default=0)
    __mapper_args__={'version_id_col':version}
    __table_args__=(UniqueConstraint('owner','active'),UniqueConstraint('owner','paper','started'))

    def finish(self,stamp):
        self.ended=min(stamp,self.started+duration)
        if not self.imported:
            state = self.state
            times = state['times'].copy()
            times[state['i']] += max(0,self.ended-state['last'])
            self.state = {**state, 'times':times, 'last':self.ended}
        self.active=None
        self.result=score(self.paper,self.state['answers'])

    def summary(self):
        totals={k:v for k,v in (self.result or {}).items() if k!='rows'}
        return dict(id=self.id,paper=self.paper,started=self.started,ended=self.ended,
                    imported=bool(self.imported),attempted=sum(bool(v) for v in self.state['answers']),**totals)

    def detail(self):
        questions=[{k:q[k] for k in ('kind','marks')} for q in PAPERS[self.paper]]
        if self.result:
            questions=[{**q,**r} for q,r in zip(PAPERS[self.paper],self.result['rows'])]
        return dict(**self.summary(),**self.state,questions=questions,version=self.version,
                    remaining=max(0,self.started+duration-now()))

@asynccontextmanager
async def lifespan(app):
    public.validate()
    Accounts.metadata.create_all(engine)
    Base.metadata.create_all(engine)
    yield
    engine.dispose()

app=FastAPI(title='GATEArena',lifespan=lifespan,openapi_url=None if public.PUBLIC else '/openapi.json')

@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return JSONResponse({'detail':'Check your input and try again.'},422)

@app.get('/health')
def health():
    with engine.connect() as conn:
        conn.execute(select(1))
    return {'status':'ok'}

@app.get('/api/config')
def config():
    return dict(public=public.PUBLIC,contact=public.CONTACT,count=len(public.ALLOWED))


@app.middleware('http')
async def guard(request:Request,call_next):
    if public.PUBLIC and request.url.path!='/health':
        if request.headers.get('host')!=public.DOMAIN:
            return JSONResponse({'detail':'Unexpected host'},400)
        if request.method=='POST' and request.headers.get('origin')!='https://'+public.DOMAIN:
            return JSONResponse({'detail':'Unexpected origin'},403)
        ip=request.headers.get('x-arena-client') or request.client.host
        if os.getenv('RENDER_EXTERNAL_HOSTNAME'):
            ip=request.headers.get('x-forwarded-for','').split(',')[-1].strip() or request.client.host
        if request.method=='POST':
            length=request.headers.get('content-length','')
            if not length.isdecimal() or int(length)>2000000:
                return JSONResponse({'detail':'Invalid request size.'},413)
        try:
            path=request.url.path
            if path in ('/api/auth','/api/reset','/api/code'):
                public.limit(('account',ip),15,60)
            if path=='/api/code':
                public.limit(('send',ip),6,900)
            if path.startswith('/api/'):
                public.limit(('api',ip),240,60)
        except HTTPException as exc:
            return JSONResponse({'detail':exc.detail},429)
    if request.method=='POST' and request.headers.get('x-gate')!='1':
        return JSONResponse({'detail':'Missing application header'},403)
    response=await call_next(request)
    response.headers['Cache-Control']='no-store' if request.url.path.startswith('/api/') else 'no-cache'
    response.headers['X-Content-Type-Options']='nosniff'
    response.headers['Referrer-Policy']='same-origin'
    response.headers['X-Frame-Options']='DENY'
    if public.PUBLIC:
        response.headers['Content-Security-Policy']="default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
        response.headers['Strict-Transport-Security']='max-age=31536000'
    return response

def db():
    with Session(engine,expire_on_commit=False) as session:
        yield session

def commit(s):
    try:
        s.commit()
    except (StaleDataError,IntegrityError):
        s.rollback()
        raise HTTPException(409,'Record already exists or changed in another tab. Refresh to continue.')

def student(request:Request,s:Session=Depends(db)):
    try:
        payload=jwt.decode(request.cookies.get('gate',''),secret,algorithms=['HS256'])
        u=s.get(User,int(payload['sub']))
        if u and u.session and u.session==payload['sid']:
            return u.id
    except jwt.InvalidTokenError:
        pass
    raise HTTPException(401,'Sign in to continue.')

class Login(BaseModel):
    name:str=Field(pattern=r'^[a-zA-Z0-9_.-]{3,32}$')
    password:str=Field(min_length=8,max_length=128)
    signup:bool=False

    email:str=Field(default='',max_length=254)
    code:str=Field(default='',max_length=8)
    agreed:bool=False

@app.post('/api/code')
def mail(form:MailRequest,s:Session=Depends(db)):
    issue(s,form,secret,now())
    commit(s)
    return {'sent':True}

@app.post('/api/reset')
def reset(form:Recovery,s:Session=Depends(db)):
    if not public.PUBLIC:
        raise HTTPException(404)
    consume(s,form.email,'reset',form.code,secret,now())
    contact=s.get(Contact,form.email)
    if not contact:
        raise HTTPException(400,'No account is linked to this address.')
    user=s.get(User,contact.owner)
    user.password=hasher.hash(form.password)
    user.session=None
    commit(s)
    return {'name':user.name}

class DeleteRequest(BaseModel):
    password:str=Field(min_length=8,max_length=128)

@app.post('/api/delete')
def remove_account(form:DeleteRequest,response:Response,uid=Depends(student),s:Session=Depends(db)):
    user=s.get(User,uid)
    if public.PUBLIC:
        public.limit(('delete',uid),5,900)
    try:
        hasher.verify(user.password,form.password)
    except VerifyMismatchError:
        raise HTTPException(403,'Incorrect password.')
    for model in (Attempt,Contact):
        s.execute(delete(model).where(model.owner==uid))
    s.delete(user)
    commit(s)
    response.delete_cookie('gate')
    return {}


@app.post('/api/auth')
def auth(form:Login,response:Response,s:Session=Depends(db)):
    name=form.name.lower()
    u=s.scalar(select(User).where(User.name==name))
    if form.signup:
        if public.PUBLIC:
            if not form.agreed or len(form.password)<12 or not public.MAIL.fullmatch(form.email):
                raise HTTPException(400,'Verify your email, accept the terms and use at least 12 characters.')
            consume(s,form.email.lower(),'signup',form.code,secret,now())
            if s.get(Contact,form.email.lower()):
                raise HTTPException(409,'Email already registered. Sign in or reset your password.')
        if u:
            raise HTTPException(409,'Username already taken.')
        u=User(name=name,password=hasher.hash(form.password))
        s.add(u)
        if public.PUBLIC:
            try:
                s.flush()
            except IntegrityError:
                raise HTTPException(409,'Username unavailable.')
            s.add(Contact(email=form.email.lower(),owner=u.id))
    else:
        try:
            if not u or not hasher.verify(u.password,form.password):
                raise HTTPException(401,'Incorrect username or password.')
        except VerifyMismatchError:
            raise HTTPException(401,'Incorrect username or password.')
    u.session=secrets.token_hex(16)
    commit(s)
    token=jwt.encode({'sub':str(u.id),'sid':u.session,'exp':int(time.time())+604800},secret,algorithm='HS256')
    response.set_cookie('gate',token,max_age=604800,httponly=True,samesite='strict',secure=secure)
    return {'name':u.name}

@app.post('/api/logout')
def logout(response:Response,uid=Depends(student),s:Session=Depends(db)):
    s.get(User,uid).session=None
    commit(s)
    response.delete_cookie('gate')
    return {}

@app.get('/api/home')
def home(uid=Depends(student),s:Session=Depends(db)):
    attempts=s.scalars(select(Attempt).filter_by(owner=uid).where(Attempt.paper.in_(public.ALLOWED)).order_by(Attempt.started.desc())).all()
    for a in attempts:
        if not a.ended and now()>=a.started+duration:
            a.finish(now())
    commit(s)
    return dict(name=s.get(User,uid).name,papers=[name if i in public.ALLOWED else '' for i,name in enumerate(NAMES)],history=[a.summary() for a in attempts])

def blank():
    return dict(answers=['']*65,review=[False]*65,visited=[True]+[False]*64,i=0,times=[0]*65,last=now())

@app.post('/api/start/{paper}')
def start(paper:int,uid=Depends(student),s:Session=Depends(db)):
    if paper not in public.ALLOWED:
        raise HTTPException(404)
    a=s.scalar(select(Attempt).filter_by(owner=uid,active=paper))
    if not a:
        a=Attempt(owner=uid,paper=paper,active=paper,started=now(),state=blank())
        s.add(a)
    elif now()>=a.started+duration:
        a.finish(now())
    commit(s)
    return a.detail()

def owned(s,uid,id):
    a=s.scalar(select(Attempt).filter_by(owner=uid,id=id))
    if not a or a.paper not in public.ALLOWED:
        raise HTTPException(404,'Attempt unavailable.')
    return a

@app.get('/api/attempt/{id}')
def detail(id:int,uid=Depends(student),s:Session=Depends(db)):
    a=owned(s,uid,id)
    if not a.ended and now()>=a.started+duration:
        a.finish(now())
        commit(s)
    return a.detail()

class Action(BaseModel):
    version:int
    target:int=Field(ge=0,le=64)
    answer:str|None=Field(default=None,max_length=22)
    review:bool=False
    submit:bool=False

@app.post('/api/attempt/{id}')
def update(id:int,body:Action,uid=Depends(student),s:Session=Depends(db)):
    a=owned(s,uid,id)
    stamp=now()
    if a.ended:
        return a.detail()
    if stamp>=a.started+duration:
        a.finish(stamp)
    else:
        if body.version!=a.version:
            raise HTTPException(409,'Another tab changed this attempt. Refresh and resume.')
        state={**a.state}
        i=state['i']
        state['times']=state['times'].copy()
        state['times'][i]+=max(0,stamp-state['last'])
        state['last']=stamp
        if body.answer is not None:
            if not valid(PAPERS[a.paper][i],body.answer):
                raise HTTPException(422,'Invalid response for this question.')
            state['answers'][i]=body.answer
            state['review'][i]=body.review
        state['visited'][body.target]=True
        state['i']=body.target
        a.state=state
        if body.submit:
            a.finish(stamp)
    commit(s)
    return a.detail()

@app.get('/api/export')
def export(uid=Depends(student),s:Session=Depends(db)):
    done=select(Attempt).filter_by(owner=uid).where(Attempt.ended.is_not(None),Attempt.paper.in_(public.ALLOWED))
    return [dict(id=a.paper,begin=a.started,ended=a.ended,answers=a.state['answers'],score=a.result['score'])
            for a in s.scalars(done)]

class Legacy(BaseModel):
    id:int=Field(ge=0,lt=20)
    answers:list[str]=Field(min_length=65,max_length=65)
    begin:int=Field(gt=0)
    ended:int

@app.post('/api/import')
def restore(items:list[Legacy],uid=Depends(student),s:Session=Depends(db)):
    if len(items)>500 or any(x.id not in public.ALLOWED for x in items):
        raise HTTPException(400,'Import up to 500 attempts from available papers at a time.')
    existing=set(tuple(r) for r in s.execute(select(Attempt.paper,Attempt.started).filter_by(owner=uid)))
    count=0
    for x in items:
        if not x.begin<=x.ended<=now()+60000 or not all(valid(q,v) for q,v in zip(PAPERS[x.id],x.answers)):
            raise HTTPException(422,'Invalid attempt data.')
        if (x.id,x.begin) in existing:
            continue
        a=Attempt(owner=uid,paper=x.id,started=x.begin,imported=1,state={**blank(),'answers':x.answers})
        a.finish(x.ended)
        s.add(a)
        existing.add((x.id,x.begin))
        count+=1
    commit(s)
    return {'count':count}

@app.get('/')
def index():
    return FileResponse(ROOT/'frontend/index.html')

@app.get('/calculator.js')
def calculator():
    return FileResponse(ROOT/'frontend/calculator.js')

app.mount('/assets',StaticFiles(directory=ROOT/'dist'))
@app.get('/questions/{paper}-{number}.jpg')
def question(paper:int,number:int,uid=Depends(student)):
    if paper not in public.ALLOWED or not 1<=number<=65:
        raise HTTPException(404)
    return FileResponse(ROOT/'questions'/f'{paper}-{number}.jpg',media_type='image/jpeg')
