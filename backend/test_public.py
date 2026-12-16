import tempfile
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from fastapi import HTTPException
from sqlalchemy import create_engine
from . import main,public

class PublicTests(unittest.TestCase):
    def test_public_settings(self):
        with patch.multiple(public,PUBLIC=True,DOMAIN='arena.example',ALLOWED=set()):
            with self.assertRaises(RuntimeError):
                public.validate()

    def test_limit(self):
        public.buckets.clear()
        public.limit('test',1,60)
        with self.assertRaises(HTTPException):
            public.limit('test',1,60)

    def test_public_flow(self):
        public.buckets.clear()
        host='https://arena.example'
        email='operator@example.org'
        headers={'x-gate':'1','origin':host}
        with tempfile.TemporaryDirectory() as directory, patch.multiple(
            public,PUBLIC=True,DOMAIN='arena.example',ALLOWED={1}
        ), patch.object(public,'validate'),patch.object(public,'send_code') as mail,patch.multiple(
            main,engine=create_engine('sqlite:///'+directory+'/db'),secure=True
        ),TestClient(main.app,base_url=host,headers=headers) as c:
            def post(path,**kw):
                return c.post('/api/'+path,json=kw)
            self.assertEqual(c.get('/health').status_code,200)
            self.assertEqual(c.get('/questions/1-1.jpg').status_code,401)
            self.assertEqual(c.post('/api/auth',headers={'origin':'https://untrusted.example'}).status_code,403)
            form=dict(name='student',password='private-pass123',signup=True,email=email,agreed=True)
            self.assertEqual(post('auth',**form).status_code,400)
            self.assertEqual(post('code',email=email,purpose='signup').status_code,200)
            code=mail.call_args.args[1]
            response=post('auth',**form,code=code)
            self.assertEqual(response.status_code,200)
            self.assertIn('Secure',response.headers['set-cookie'])
            self.assertIn('HttpOnly',response.headers['set-cookie'])
            self.assertEqual(c.get('/api/admin').status_code,404)
            self.assertEqual(c.get('/questions/1-1.jpg').status_code,200)
            self.assertEqual(c.get('/questions/2-1.jpg').status_code,404)
            self.assertEqual(post('start/2').status_code,404)
            self.assertEqual(c.get('/api/home').json()['papers'][2],'')
            self.assertEqual(post('start/20').status_code,404)
            a=post('start/1').json()
            post('attempt/'+str(a['id']),target=0,version=1,answer='A',submit=True)
            self.assertEqual(c.get('/api/export').json()[0]['score'],1)
            post('code',email=email,purpose='reset')
            reset=dict(email=email,password='another-password',code=mail.call_args.args[1])
            self.assertEqual(post('reset',**reset).status_code,200)
            self.assertEqual(post('reset',**reset).status_code,400)
            self.assertEqual(c.get('/api/home').status_code,401)
            self.assertEqual(post('auth',name='student',password=form['password']).status_code,401)
            self.assertEqual(post('auth',name='student',password=reset['password']).status_code,200)
            self.assertEqual(post('delete',password=reset['password']).status_code,200)
            self.assertEqual(c.get('/api/home').status_code,401)
            self.assertEqual(post('auth',name='student',password=reset['password']).status_code,401)
