"""Comprobaciones de catálogo, pedidos y calendario sin acceso a la red."""
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse
from xml.etree import ElementTree
import json
import re

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://casatapputi.com.mx/'


def read(name):
    return (ROOT / name).read_text(encoding='utf-8')


class Page(HTMLParser):
    def __init__(self, url):
        super().__init__()
        self.path = url.lstrip('/') + ('index.html' if url.endswith('/') else '')
        self.html = read(self.path)
        self.tags = []
        self.feed(self.html)
        self.close()

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def items(self, name):
        return [attrs for tag, attrs in self.tags if tag == name]


tree = ElementTree.parse(ROOT / 'sitemap.xml')
urls = [urlparse(el.text).path for el in tree.findall('.//{*}loc')]
assert len(urls) == len(set(urls))
assert '/experiencias/spa-natural/' in urls
assert not any(path.startswith(('/tickets/', '/promos/pack-esferas')) for path in urls)
extra = ['/sitemap.html', '/mis-boletos.html', '/tienda/carrito.html', '/promos/pack-esferas.html']
pages = {url: Page(url) for url in urls + extra}
links = 0
for url, page in pages.items():
    assert len(page.items('h1')) == 1, url
    ids = [a['id'] for _, a in page.tags if 'id' in a]
    assert len(ids) == len(set(ids)), url
    if url != '/':
        assert {'openSpotlightBtn', 'mobileMenu'} <= set(ids), url
    for img in page.items('img'):
        assert 'alt' in img, url
        path = urlparse(urljoin(BASE + url[1:], img['src']))
        if path.hostname == urlparse(BASE).hostname:
            assert (ROOT / unquote(path.path).lstrip('/')).is_file(), (url, path.path)
    for el in page.items('a'):
        link = urlparse(urljoin(BASE + url[1:], el.get('href', '')))
        if link.hostname != urlparse(BASE).hostname:
            continue
        dest = link.path.removesuffix('index.html')
        assert dest in pages, (url, dest)
        if link.fragment:
            assert any(t.get('id') == unquote(link.fragment) for _, t in pages[dest].tags), (url, link)
        links += 1
    for data in re.findall(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', page.html, re.S):
        json.loads(data)

meta = json.loads(re.search(r'const PRODUCT_META = (\{.*?\});', read('assets/js/catalog.js'), re.S)[1])
offers = {key: item for key, item in meta.items() if item.get('title')}
products = {url.split('/')[-2]: page for url, page in pages.items()
            if url.startswith('/productos/') and url != '/productos/'}
assert set(products) == set(offers)
for key, page in products.items():
    title = re.search('<h1[^>]*>(.*?)</h1>', page.html, re.S)[1].strip()
    assert title == offers[key]['title'], key
    cards = [a['data-product-id'] for a in page.items('article') if 'data-product-id' in a]
    assert len(set(cards)) == len(cards) and key not in cards, key
    if 'variantId' in offers[key]:
        assert offers[key]['variantId'] in page.html, key
    for data in re.findall(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', page.html, re.S):
        offer = json.loads(data).get('offers')
        if not offer:
            continue
        amounts = re.findall(r'\$([\d,]+)', offers[key]['priceLabel'])
        assert int(amounts[0].replace(',', '')) == int(offer.get('price', offer.get('lowPrice'))), key
        if 'highPrice' in offer:
            assert int(amounts[-1].replace(',', '')) == int(offer['highPrice']), key

rosas = products['lagrimas-rosas']
assert [(a['data-size'], a['data-price']) for a in rosas.items('label') if 'data-size' in a] == [('5', '80'), ('10', '150')]
miel = products['esencia-miel']
assert {i['value']: int(i['data-price']) for i in miel.items('input') if i.get('name') == 'presSelect'} == {
    '4 ml': 400, '8 ml': 800, '15 ml': 1500}
oleo = products['oleo-masaje']
assert {b['data-oleo'] for b in oleo.items('button') if 'data-oleo' in b} == {'35', '125'}
assert any('125 ml por $350' in unquote(a.get('href', '')) for a in oleo.items('a'))
assert all(offers[k].get('choose') for k in ['esencia-miel', 'lagrimas-rosas', 'oleo-masaje'])
calendar = pages['/talleres/']
events = [date.fromisoformat(t['data-date']) for t in calendar.items('article') if 'data-date' in t]
assert len(events) == len(set(events)) == 47
assert all(d.year == 2027 and d.weekday() == 5 for d in events)
assert events == sorted(events) and events[0] == date(2027, 1, 16) and events[-1] == date(2027, 12, 18)
assert 'id="c27-legacy"' not in calendar.html
assert '10 de octubre' not in pages['/blog/guia-completa-romero-planta-medicinal/'].html
print(f'Correcto · {len(pages)} páginas · {links} enlaces internos · {len(products)} fichas · {len(events)} sesiones')

assert '1 ml' not in miel.html and '1 ml' not in offers['esencia-miel']['desc']
assert offers['esencia-miel']['price'] == 400
assert [i['value'] for i in miel.items('input') if i.get('name') == 'presSelect' and 'checked' in i] == ['4 ml']
for page in pages.values():
    for card in re.findall(r'<article class="shop-card" data-product-id="esencia-miel">(.*?)</article>', page.html, re.S):
        assert 'desde $400 MXN' in card and '$100 MXN' not in card, page.path
assert '/talleres/#calendario-2027' in pages['/blog/guia-completa-romero-planta-medicinal/'].html
pack = products['paquete-3-talleres']
assert [s['id'] for s in pack.items('select')] == ['paqueteT1','paqueteT2','paqueteT3']
assert 'id="paquete-resumen"' in pack.html and '$1,700 MXN' in pack.html
