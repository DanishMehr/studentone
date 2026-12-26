#!/usr/bin/env python3
"""Build an in-app feed from official recruitment and examination pages."""
from __future__ import annotations
import json, re, hashlib, urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
from io import BytesIO

from pypdf import PdfReader

SOURCES = [
    ("JKSSB", "https://jkssb.nic.in/Whatsnew.html", "https://jkssb.nic.in/"),
    ("JKSSB", "https://jkssb.nic.in/Advertisement.html", "https://jkssb.nic.in/"),
    ("JKPSC", "https://jkpsc.nic.in/", "https://jkpsc.nic.in/"),
    ("UPSC", "https://upsc.gov.in/whats-new", "https://upsc.gov.in/"),
    ("NTA", "https://examination.nta.gov.in/notices/", "https://nta.gov.in/"),
    ("NTA", "https://nta.gov.in/notices/", "https://nta.gov.in/"),
    ("SSC", "https://ssc.gov.in/home/notice-board", "https://ssc.gov.in/"),
]
KEYWORDS = ("notification", "advertisement", "answer key", "answer-key", "result",
            "selection list", "admit card", "examination calendar", "postponement",
            "rescheduling", "application", "recruitment", "document verification",
            "syllabus", "public notice", "exam schedule")

class Anchors(HTMLParser):
    def __init__(self):
        super().__init__()
        self.items, self.href, self.parts = [], None, []
    def handle_starttag(self, tag, attrs):
        if tag.lower() == "a":
            self.href = dict(attrs).get("href")
            self.parts = []
    def handle_data(self, data):
        if self.href is not None:
            self.parts.append(data)
    def handle_endtag(self, tag):
        if tag.lower() == "a" and self.href is not None:
            title = re.sub(r"\s+", " ", " ".join(self.parts)).strip()
            if title and self.href:
                self.items.append((title, self.href))
            self.href, self.parts = None, []

def get(url, limit=8_000_000):
    req = urllib.request.Request(url, headers={"User-Agent":"StudentOne-Official-Notice-Indexer/1.0"})
    with urllib.request.urlopen(req, timeout=5) as res:
        return res.read(limit), res.headers.get("Content-Type","")

def extract_date(text):
    patterns = [
        r"\b(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\b",
        r"\b(20\d{2})-(\d{2})-(\d{2})\b",
    ]
    for p in patterns:
        m = re.search(p, text)
        if not m: continue
        a,b,c = m.groups()
        try:
            if len(a)==4: dt=datetime(int(a),int(b),int(c))
            else: dt=datetime(int(c),int(b),int(a))
            return dt.strftime("%d %b %Y"), dt.date().isoformat()
        except ValueError:
            pass
    return "Recently listed", ""

def category(title):
    x=title.lower()
    if any(k in x for k in ("answer key","result","selection list","score sheet","scoresheet")): return "Results", "Results"
    if any(k in x for k in ("calendar","examination","exam date","postponement","rescheduling","admit card","syllabus")): return "Exams", "Exams"
    if any(k in x for k in ("scholarship","admission","cuet","neet","jee")): return "Admissions", "Admissions"
    return "Recruitment", "Recruitment"

def pdf_text(url):
    try:
        data,_=get(url, limit=12_000_000)
        reader=PdfReader(BytesIO(data))
        pages=[]
        for page in reader.pages[:3]:
            txt=(page.extract_text() or "").strip()
            if txt: pages.append(txt)
        raw=re.sub(r"\s+"," "," ".join(pages))
        return raw[:2200]
    except Exception:
        return ""

def main():
    found={}
    for board,page,base in SOURCES:
        try:
            html,_=get(page)
            parser=Anchors(); parser.feed(html.decode("utf-8","replace"))
            candidates=[]
            for title,href in parser.items:
                full=urljoin(page,href)
                low=(title+" "+full).lower()
                if not any(k in low for k in KEYWORDS): continue
                if urlparse(full).scheme!="https": continue
                candidates.append((title,full))
            for title,url in candidates[:8]:
                key=hashlib.sha1((board+"|"+url).encode()).hexdigest()[:12]
                if key in found: continue
                text=""  # Keep the scheduled indexer fast; source PDFs remain linked for full details.
                date_label,date_iso=extract_date(title+" "+text[:800])
                typ,tag=category(title)
                if text:
                    # Short, readable extracted excerpt; the full notice remains linked.
                    excerpt=text[:850]
                    details=[excerpt[i:i+260].strip() for i in range(0,min(len(excerpt),780),260) if excerpt[i:i+260].strip()]
                    summary="Official notice text extracted for quick reading. Review the original document for the complete conditions and instructions."
                else:
                    details=["This item is listed on the issuing authority's official page. The complete notice, dates and instructions are available at the source."]
                    summary="New item detected on the official authority page. Open the source for the complete notice and instructions."
                found[key]={
                    "id":"auto-"+key,"d":date_label,"sortDate":date_iso,"b":board,"type":typ,
                    "status":"New official listing","tone":"new","t":title[:180],"s":summary,
                    "detail":details,"u":url,"v":board+" official website","tags":[board,tag]
                }
        except Exception as exc:
            print("Source skipped:",page,str(exc)[:180])
    items=sorted(found.values(),key=lambda x:x.get("sortDate") or "",reverse=True)[:70]
    if not items:
        print("No official notices were parsed; preserving the existing feed.")
        raise SystemExit(1)
    feed_path = Path("auto_updates.json")
    existing = json.loads(feed_path.read_text(encoding="utf-8")) if feed_path.exists() else []
    merged = {item.get("id"): item for item in existing if item.get("id")}
    merged.update({item.get("id"): item for item in items if item.get("id")})
    final_items = sorted(merged.values(), key=lambda x: x.get("sortDate") or "", reverse=True)[:100]
    feed_path.write_text(json.dumps(final_items,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Wrote",len(final_items),"official updates")

if __name__=="__main__":
    main()
