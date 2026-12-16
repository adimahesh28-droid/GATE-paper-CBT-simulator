import os
import tempfile
import unittest
from decimal import Decimal
from itertools import combinations
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from . import main
from .scoring import PAPERS,score,grade

class Suite(unittest.TestCase):
    def test_scoring(self):
        checks=0
        for pid,p in enumerate(PAPERS):
            answers=[]
            for q in p:
                m=q['marks']
                options=q['key'].split('or')
                answers.append(options[0].split('to')[0])
                if q['kind']=='NAT':
                    ranges=[list(map(Decimal,v.split('to'))) for v in options]
                    for r in ranges:
                        for value in [r[0],r[-1],sum(r)/len(r),r[0]-Decimal('.0001'),r[-1]+Decimal('.0001')]:
                            expected=any(x[0]<=value<=x[-1] for x in ranges)
                            self.assertEqual(grade(q,str(value))[0],3*m if expected else 0)
                            checks+=1
                else:
                    for size in range(1,5 if q['kind']=='MSQ' else 2):
                        for letters in combinations('ABCD',size):
                            hit=''.join(letters) in options or q['key']=='MTA'
                            self.assertEqual(grade(q,''.join(reversed(letters)))[0],3*m if hit else -m if q['kind']=='MCQ' else 0)
                            checks+=1
            g=score(pid,answers)
            self.assertEqual((g['score'],g['ga'],g['cs']),(100,15,85))
            self.assertEqual(score(pid,['']*65)['score'],int(pid==5))
        print(checks,'response checks')

    def test_api(self):
        old=main.engine
        self.addCleanup(setattr,main,'engine',old)
        with tempfile.TemporaryDirectory() as tmp:
            main.engine=create_engine('sqlite:///'+tmp+'/test.db')
            with TestClient(main.app,headers={'X-Gate':'1'}) as c:
                self.assertEqual(c.get('/api/home').status_code,401)
                def register(name):
                    self.assertEqual(c.post('/api/auth',json=dict(name=name,password='test-pass',signup=True)).status_code,200)
                register('first')
                a=c.post('/api/start/1').json()
                url='/api/attempt/'+str(a['id'])
                self.assertNotIn('key',a['questions'][0])
                self.assertEqual(c.get('/keys.js').status_code,404)
                self.assertEqual(c.get('/tools/verified.csv').status_code,404)
                def save(v,answer):
                    return c.post(url,json=dict(version=v,answer=answer,target=1,review=True))
                self.assertEqual(save(1,'ABC').status_code,422)
                self.assertEqual(save(1,'A').status_code,200)
                self.assertEqual(save(1,'D').status_code,409)
                self.assertEqual(c.get(url).json()['answers'][0],'A')
                with Session(main.engine) as s:
                    row=s.get(main.Attempt,a['id'])
                    row.started-=main.duration
                    s.commit()
                result=save(2,'C').json()
                self.assertEqual(result['score'],1)
                self.assertEqual(result['questions'][1]['verdict'],'Skipped')
                self.assertEqual(c.post('/api/logout').status_code,200)
                register('second')
                self.assertEqual(c.get(url).status_code,404)
                data=[dict(id=1,begin=12345,ended=23456,score=100,answers=['']*65)]
                self.assertEqual(c.post('/api/import',json=data).json()['count'],1)
                self.assertEqual(c.post('/api/import',json=data).json()['count'],0)
                self.assertEqual(c.get('/api/home').json()['history'][0]['score'],0)
                for paper in range(20):
                    attempt=c.post(f'/api/start/{paper}').json()
                    self.assertEqual(len(attempt['questions']),65)
                    for number in range(1,66):
                        image=c.get(f'/questions/{paper}-{number}.jpg')
                        self.assertEqual(image.status_code,200,image.url)
                        self.assertTrue(image.content.startswith(bytes.fromhex('ffd8')),image.url)

