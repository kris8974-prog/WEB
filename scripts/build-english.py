"""Regenerate English pages and runtime translations."""
from pathlib import Path
from html.parser import HTMLParser
import json, re, html
from build_gallery import load_gallery, gallery_translations
root = Path(__file__).resolve().parent.parent
translations = json.loads((root/'translations/en.json').read_text(encoding='utf-8'))
translations.update(gallery_translations(load_gallery(root)))
class EnglishPage(HTMLParser):
    localized_links = {
        'lenkti-laiptai.html': 'curved-staircase.html',
        'koridoriaus-durys.html': 'wood-slat-hallway.html',
        'arkines-rumu-durys.html': 'french-palace-doors.html',
        'index.html#darbai': 'en.html#darbai',
        'index.html?country=france#darbai': 'en.html?country=france#darbai',
        'index.html?project=palace#kontaktai': 'en.html?project=palace#kontaktai',
        'index.html?project=staircase#kontaktai': 'en.html?project=staircase#kontaktai',
        'index.html?project=hallway#kontaktai': 'en.html?project=hallway#kontaktai',
    }

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.output=[]
        self.missing=set()
    def handle_decl(self,decl): self.output.append('<!'+decl+'>')
    def handle_starttag(self,tag,attrs):
        raw=self.get_starttag_text()
        if tag=='html': raw=raw.replace('lang="lt"','lang="en"')
        for key,value in attrs:
            if key in ['aria-label','alt','data-alt','data-country-label','content'] and value in translations:
                raw=raw.replace(key+'="'+html.escape(value,quote=True)+'"',key+'="'+html.escape(translations[value],quote=True)+'"')
        if tag == 'a' and 'language-link' not in dict(attrs).get('class', '').split():
            href = dict(attrs).get('href')
            if href in self.localized_links:
                raw = raw.replace(f'href="{href}"', f'href="{self.localized_links[href]}"')
        if tag=='a' and 'language-link' in dict(attrs).get('class',''):
            raw=raw.replace(' aria-current="page"','')
            if dict(attrs).get('hreflang')=='en':raw=raw[:-1]+' aria-current="page">'
        self.output.append(raw)
    def handle_startendtag(self,tag,attrs): self.handle_starttag(tag,attrs)
    def handle_endtag(self,tag): self.output.append('</'+tag+'>')
    def handle_data(self,data):
        text=data.strip()
        unchanged={"VOMEDA","UAB VOMEDA","MDF","HDF","Liepų al. 12A, Vilnius","vomedalt@gmail.com","LT","EN"}
        if any(c.isalpha() for c in text) and text not in translations and text not in unchanged:
            self.missing.add(text)
        self.output.append(data.replace(text,translations[text]) if text in translations else data)
    def handle_entityref(self,name): self.output.append('&'+name+';')
    def handle_charref(self,name): self.output.append('&#'+name+';')
    def handle_comment(self,data): self.output.append('<!--'+data+'-->')
for source, target in [
    ('index.html', 'en.html'),
    ('lenkti-laiptai.html', 'curved-staircase.html'),
    ('koridoriaus-durys.html', 'wood-slat-hallway.html'),
    ('arkines-rumu-durys.html', 'french-palace-doors.html'),
]:
    page = EnglishPage()
    page.feed((root/source).read_text(encoding='utf-8'))
    if page.missing:
        raise SystemExit(f'Add missing English translations for {source}: {sorted(page.missing)!r}')
    (root/target).write_text(''.join(page.output), encoding='utf-8')
# Shared runtime messages use the same reviewed dictionary; no extra network request.
(root/'translations.js').write_text('window.VOMEDA_EN = '+json.dumps(translations,ensure_ascii=False)+';\n',encoding='utf-8')
print('Generated English pages and translations.js')
