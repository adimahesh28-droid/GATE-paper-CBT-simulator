import csv
import re
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NAMES = ['2019','2026 · Afternoon','2024 · Set 1','2024 · Set 2','2022','2023',
         '2025 · Set 1','2025 · Set 2','2014 · Set 1','2014 · Set 2','2014 · Set 3',
         '2015 · Set 1','2015 · Set 2','2015 · Set 3','2016 · Set 1','2016 · Set 2',
         '2017 · Set 1','2018','2021 · Set 1','2021 · Set 2']
PAPERS = [[] for _ in NAMES]
with (ROOT/'tools/verified.csv').open(encoding='utf-8-sig') as file:
    for row in csv.DictReader(file):
        paper = PAPERS[int(row['paper'])]
        assert int(row['index']) == len(paper)+1
        paper.append(dict(kind=row['type'], marks=int(row['marks']), source=int(row['source_number']), key=row['key']))
assert all(len(p)==65 and sum(q['marks'] for q in p)==100 for p in PAPERS)

def valid(q, a):
    if not a:
        return True
    if len(a)>22:
        return False
    if q['kind']=='NAT':
        return bool(re.fullmatch(r'-?(?:[0-9]+\.?[0-9]*|\.[0-9]+)',a))
    return set(a)<=set('ABCD') and len(set(a))==len(a) and (len(a)==1 or q['kind']=='MSQ')

def grade(q, a):
    if q['key']=='MTA':
        return 3*q['marks'], 'Marks to all'
    if not a:
        return 0,'Skipped'
    for option in q['key'].split('or'):
        if q['kind']=='NAT':
            limits = option.split('to')
            ok = Decimal(limits[0]) <= Decimal(a) <= Decimal(limits[-1])
        else:
            ok = ''.join(sorted(a))==option
        if ok:
            return 3*q['marks'],'Correct'
    return (-q['marks'] if q['kind']=='MCQ' else 0),'Incorrect'

def score(paper,answers):
    grades = [grade(q,a) for q,a in zip(PAPERS[paper],answers,strict=True)]
    points = [x for x,_ in grades]
    return dict(score=round(sum(points)/3,2),ga=round(sum(points[:10])/3,2),
                cs=round(sum(points[10:])/3,2),correct=sum(v=='Correct' for _,v in grades),
                wrong=sum(v=='Incorrect' for _,v in grades),
                rows=[dict(points=round(x/3,2),verdict=v) for x,v in grades])
