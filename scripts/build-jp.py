"""Build the Japan catalog from the five MHLW workbooks and NIHS JAN full-name HTML.
Usage: python scripts/build-jp.py INPUT_DIR [OUTPUT_JSON]; dependency: openpyxl.
See DATA.md for snapshot URLs and attribution. No raw source files are published.
"""
from collections import defaultdict, Counter
from html import unescape
from pathlib import Path
import hashlib
import json
import re
import sys
import unicodedata as U
from openpyxl import load_workbook
root = Path(sys.argv[1])
dest = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("assets/catalog-jp.json")
books = ["tp20261215-01_01.xlsx","tp20261215-01_02.xlsx","tp20261204-01_03.xlsx","tp20260401-01_04.xlsx","tp20261215-01_05.xlsx"]
def read(book):
    with (root / book).open("rb") as fp:
        wb=load_workbook(fp,read_only=True,data_only=True)
        yield from wb.active.values
        wb.close()
def normalize(s):
    return re.sub(r"\s+", "", U.normalize("NFKC",s))
def plain(s):
    return unescape(re.sub(r"<[^>]+>", "", s)).strip()
names = defaultdict(set)
source = (root / "jan-all.html").read_text(encoding="utf-8")
pattern = r"<span style=\"font-family:'arial','MS PGothic','Hiragino Kaku Gothic Pro';font-weight: bold;\">([\s\S]*?)</span>.*?<span style=\"font-family:'arial';font-size:smaller;\">((?:(?!</span>).)*)</span>"
pairs = re.findall(pattern,source,re.S)
assert len(pairs) == int(re.search(r"検索件数:<span>(\d+)</span>", source).group(1))
for a,b in pairs:
    a,b=plain(a),plain(b)
    if a and re.search(r"[A-Za-z]",b): names[normalize(a)].add(b)
english = {k:sorted(v)[0] for k,v in names.items() if len(v)==1}
categories = ["内用薬","注射薬","外用薬","歯科用薬剤"]
def s(value):
    return " ".join(str(value).split()) if value is not None else ""
status={}
for row in list(read(books[-1]))[1:]:
    code=s(row[0])
    if code:
        assert code not in status and re.fullmatch(r"[0-9]{7}[A-Z][0-9]{4}",code)
        status[code]=row
records=[]
codes=set()
for group,book in enumerate(books[:-1]):
    rows=list(read(book))
    assert rows[0][10]=="先発医薬品" and rows[0][12]=="薬価"
    for r in rows[1:]:
        if r[10] != "先発品": continue
        code=s(r[1])
        assert code not in codes and code in status and r[0]==categories[group], (r[0],code)
        codes.add(code)
        extra=status[code]
        assert extra[3] in ("1","2","☆",None)
        ingredient=s(r[2] or extra[1])
        en=english.get(normalize(ingredient),"")
        price=r[12] if isinstance(r[12],(int,float)) else None
        records.append([code,ingredient,s(r[7]),group,s(r[3]),s(r[8]),price,{"1":1,"2":2,"☆":3,None:0}[extra[3]],en,s(r[13] or extra[5]),s(extra[6])])
records.sort(key=lambda r:r[0])
assert len(records)==4214
assert all(r[2] and r[4] for r in records)
assert all(r[6] is None or r[6]>0 for r in records)
meta={"edition":"2026-12-15","categories":categories,"fields":["code","ingredient","product","route","strength","manufacturer","priceJPY","genericStatus","englishJAN","transitionEnd","note"],"rows":records}
dest.write_text(json.dumps(meta,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
print("records",len(records),"ingredients",len({r[1] for r in records if r[1]}),"name matches",sum(bool(r[8]) for r in records),len({r[1] for r in records if r[8]}))
print("status",Counter(r[7] for r in records),"categories",Counter(r[3] for r in records))
print("source hashes")
for b in books: print(b,hashlib.sha256((root/b).read_bytes()).hexdigest())
