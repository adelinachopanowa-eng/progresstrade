#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Обновява <lastmod> в sitemap.xml от историята на git.

Датите се въвеждаха на ръка и спряха да отговарят на файловете — Google
ползва lastmod, за да реши кога да преобходи страницата, така че остарели
дати я бавят. Тук датата идва от последния commit, който променя самата
страница; ако файлът има непубликувани промени в работната директория, се
взима днешната. Общите хедър и футър и версиите на CSS/JS (?v=…) не се броят
за промяна.

Редът, priority и changefreq се пазят непокътнати — те са редакторско
решение и не се пипат.

Пуска се от build.sh.
"""
import os
import re
import subprocess
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://progresstrade.bg"


def path_for(loc):
    rel = loc[len(SITE):].lstrip("/")
    if rel == "" or rel.endswith("/"):
        rel += "index.html"
    return rel


STAMP = re.compile(r"\?v=[0-9A-Za-z._-]{1,32}")
COMMON = re.compile(
    r'<header>.*?</header>|<footer class="footer">.*?</html>', re.S
)


def git(*args):
    return subprocess.run(
        ["git", *args], cwd=ROOT, capture_output=True, text=True
    ).stdout


def gist(html):
    """Самата страница: без общите хедър и футър и без версиите на CSS/JS.

    Промяна в партиалите или в стила пипа всички страници наведнъж. Това не
    е промяна по съдържанието и не бива да вдига lastmod — иначе датите
    спират да означават нещо.
    """
    return STAMP.sub("", COMMON.sub("", html))


def dirty_files():
    dirty = set()
    for line in git("status", "--porcelain").splitlines():
        if not line.strip():
            continue
        status, rel = line[:2], line[3:].strip()
        if status != "??" and rel.endswith(".html"):
            path = os.path.join(ROOT, rel)
            now = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
            if gist(now) == gist(git("show", f"HEAD:{rel}")):
                continue
        dirty.add(rel)
    return dirty


def last_commit(rel):
    """Датата на последния commit, който променя самата страница."""
    log = git("log", "--format=%H %ad", "--date=short", "--", rel)
    for entry in log.splitlines():
        sha, day = entry.split()
        if gist(git("show", f"{sha}:{rel}")) != gist(git("show", f"{sha}^:{rel}")):
            return day
    return None


def main():
    smpath = os.path.join(ROOT, "sitemap.xml")
    with open(smpath, encoding="utf-8") as fh:
        xml = fh.read()

    dirty = dirty_files()
    today = date.today().isoformat()
    updated, missing = 0, []

    def replace(m):
        nonlocal updated
        loc, old = m.group(1), m.group(2)
        rel = path_for(loc)
        if not os.path.exists(os.path.join(ROOT, rel)):
            missing.append(loc)
            return m.group(0)
        new = today if rel in dirty else (last_commit(rel) or old)
        if new != old:
            updated += 1
        return m.group(0).replace(f"<lastmod>{old}</lastmod>", f"<lastmod>{new}</lastmod>")

    xml = re.sub(
        r"<loc>([^<]+)</loc>\s*<lastmod>([\d-]{10})</lastmod>",
        replace, xml,
    )

    with open(smpath, "w", encoding="utf-8") as fh:
        fh.write(xml)

    print(f"sitemap.xml: обновени дати {updated}")
    for loc in missing:
        print(f"  ВНИМАНИЕ: няма файл за {loc}")


if __name__ == "__main__":
    main()
