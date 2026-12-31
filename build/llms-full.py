#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
llms-full.txt: пълният текст на ключовите страници в един Markdown файл
за AI инструментите, до кратката карта llms.txt. Google не го ползва,
но някои асистенти го четат. Генерира се от самите страници при всяко
изграждане, затова не се редактира на ръка. Пуска се от build.sh.
"""
import html, os, re
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SITE = 'https://progresstrade.bg'
PAGES = ['', 'za-nas/', 'izkupuvane-metal/', 'kakvo-izkupuvame/', 'izkupuvane-zhelyazo/',
         'izkupuvane-cvetni-metali/', 'izkupuvane/kabeli/', 'izkupuvane/med/', 'izkupuvane/elektrouredi/',
         'izkupuvane-metal/brakuvane/', 'uslugi/', 'uslugi/demontazh/', 'uslugi/konteyneri/',
         'izkupuvane-ot-adres/', 'izkupuvane-metal/kodove-otpadaci/', 'ceni/', 'rechnik/', 'kontakti/']

# Копчета, рисунки, надписи по картата и полета на формата не са текст за четене.
# „closed-note“ се вижда само извън работно време, затова също не влиза.
MAHNI = {'script', 'style', 'svg', 'picture', 'iframe', 'video', 'button', 'noscript'}
KLASOVE = {'crumb', 'cta-band', 'tour-nav', 'tour-hint', 'karta-osm', 'ks-karta',
           'closed-note', 'field', 'form-note'}
PRAZNI = {'img', 'br', 'hr', 'input', 'source', 'wbr', 'link', 'meta'}

class Tekst(HTMLParser):
    """Връща същия HTML без частите, които се виждат, но не се четат."""
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.out, self.skrito = [], 0

    def handle_starttag(self, tag, attrs):
        if self.skrito:
            self.skrito += tag not in PRAZNI
            return
        a = dict(attrs)
        if tag != 'svg' and a.get('role') == 'img' and a.get('aria-label'):
            self.out.append('<p>' + html.escape(a['aria-label']) + '</p>')
        elif not (tag in MAHNI or a.get('aria-hidden') == 'true' or KLASOVE & set((a.get('class') or '').split())):
            if tag != 'img':
                self.out.append(self.get_starttag_text())
            return
        self.skrito = int(tag not in PRAZNI)

    def handle_startendtag(self, tag, attrs):
        if not self.skrito and tag == 'br':
            self.out.append('<br>')

    def handle_endtag(self, tag):
        if self.skrito:
            self.skrito -= tag not in PRAZNI
        else:
            self.out.append(f'</{tag}>')

    def handle_data(self, d):
        if not self.skrito:
            self.out.append(d)

    def handle_entityref(self, n):
        self.handle_data(f'&{n};')

    def handle_charref(self, n):
        self.handle_data(f'&#{n};')

def razdeli(m):
    """Два съседни надписа без интервал между тях („от 1 тон“ и „Черни метали“)."""
    pred, etiketi, sled = m.group(1), m.group(2), m.group(3)
    dva = '</' in etiketi and (re.search(r'<[a-z]', etiketi) or pred.islower() and sled.isupper())
    if not dva or pred in '(„«/-–—' or not re.match(r'[\w№]', sled):
        return m.group(0)
    return pred + (' ' if not sled.isupper() or pred in '.,:;!?' else '. ')

def md(body):
    t = Tekst(); t.feed(body); t.close(); body = ''.join(t.out)
    body = re.sub(r'<h2[^>]*>', '\n\n## ', body); body = re.sub(r'<h3[^>]*>', '\n\n### ', body)
    body = re.sub(r'<summary>', '\n\n### ', body)
    body = re.sub(r'<(dt)[^>]*>', '\n- **', body); body = re.sub(r'</dt>', '**: ', body)
    body = re.sub(r'<li[^>]*>', '\n- ', body)
    body = re.sub(r'<t[hd][^>]*>', ' | ', body); body = re.sub(r'<tr[^>]*>', '\n', body)
    body = re.sub(r'<(p|div|section|details|dl|ul|ol|table|figure|figcaption)\b[^>]*>', '\n\n', body)
    body = re.sub(r'<br\s*/?>', '\n', body)
    body = re.sub(r'([^\s<>])((?:</?[a-z][^>]*>)+)(?=([^\s<]))', razdeli, body)
    body = re.sub(r'<[^>]+>', '', body)
    body = html.unescape(body)
    lines = [re.sub(r'[ \t]+', ' ', l).strip() for l in body.split('\n')]
    out, prev = [], ''
    for l in lines:
        if not l and not prev:
            continue
        if re.fullmatch(r'\d{1,2}|-|#+', l):
            continue
        out.append(l); prev = l
    return '\n'.join(out).strip()

parts = ['# Прогрестрейд — пълен текст на ключовите страници',
         '',
         '> Пълният текст на основните страници на progresstrade.bg в един файл. Кратката карта на сайта е в https://progresstrade.bg/llms.txt. Файлът се генерира автоматично от страниците.',
         '']
for p in PAGES:
    f = (p or '') + 'index.html'
    if not os.path.exists(f):
        continue
    s = open(f, encoding='utf-8').read()
    title = html.unescape(re.search(r'<title>(.*?)</title>', s).group(1))
    main = s.split('<main', 1)[-1].split('</main>', 1)[0]
    main = main.split('>', 1)[-1]
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', main, re.S)
    main = main.replace(h1.group(0), '', 1) if h1 else main
    parts += ['', '---', '', f'# {title}', '', f'Адрес: {SITE}/{p}', '', md(main), '']
open('llms-full.txt', 'w', encoding='utf-8').write('\n'.join(parts).rstrip() + '\n')
print(f'llms-full.txt: {sum(1 for p in PAGES if os.path.exists((p or "")+"index.html"))} страници, {os.path.getsize("llms-full.txt") // 1024} KB')
