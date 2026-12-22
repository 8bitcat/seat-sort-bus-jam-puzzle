# Tornsidan med före och efter: läser tools/out/omritning/<scen>-fore|efter.png och skriver sidan i Kontrolltornet.
#   python tools/omritning-sida.py
import os, html
from PIL import Image
IN = 'tools/out/omritning'; UT = 'D:/GamesProjects/kontrolltorn/app/rapporter/seat-sort-bus-jam-puzzle-omritning'
os.makedirs(UT + '/b', exist_ok=True)
STAD = {'lindby': 'Lindby', 'hamn': 'Hamnstad', 'sno': 'Snöberg', 'marknad': 'Marknadsby', 'klock': 'Klocktorp', 'tunnel': 'Tunnelbäck', 'sol': 'Solvik', 'stor': 'Storstaden'}
RUTA = {'paus': 'Pausen', 'installningar': 'Inställningarna', 'gava': 'Dagens gåva', 'svit': 'Svitgåvan', 'liv': 'Liven', 'hjalp': 'Hjälpmedlet', 'mynt': 'Fler mynt', 'erbjudande': 'Startpaketet', 'vanner': 'Vännerna', 'stad': 'Banorna i en stad', 'sprak': 'Språken', 'stationklar': 'Stationen är klar', 'notis': 'Notisfrågan', 'pass': 'Säsongspasset', 'full': 'Bänken är full', 'forlust': 'Två förluster', 'busslack': 'Busslacken'}
def namn(s):
    d = s.split('-')
    if d[0] == 'bana': return f'Bana {d[1]}, {STAD.get(d[2], d[2])}'
    if d[0] == 'karta': return f'Kartan vid bana {d[2]}'
    if d[0] == 'ruta': return RUTA.get(d[1], d[1].capitalize())
    if d[0] == 'nystad': return 'Ny stad: ' + STAD.get(d[1], d[1].capitalize())
    if s == 'station-byggplats': return 'Stationen som byggplats'
    if d[0] == 'station': return 'Stationen i ' + {'snoberg': 'Snöberg', 'tunnelback': 'Tunnelbäck'}.get(d[2], d[2].capitalize())
    return {'guide-start': 'Guiden med Molly', 'dagens': 'Dagens bana', 'rusning': 'Rusningstimmen', 'fargsymboler': 'Färgsymbolerna på', 'butik': 'Butiken', 'resultat': 'Resultatet', 'gavan-oppnas': 'Gåvan öppnas'}.get(s, s)
alla = sorted(f[:-10] for f in os.listdir(IN) if f.endswith('-efter.png') and f != 'appikon-efter.png')
alla.sort(key=lambda s: [int(t) if t.isdigit() else 0 for t in s.split('-')])
G = [('Torget och bussarna', lambda s: s.startswith('bana-') or s in ('dagens', 'rusning', 'fargsymboler', 'guide-start')), ('Kartan', lambda s: s.startswith('karta')), ('Stationerna', lambda s: s.startswith('station-')), ('Menyer och rutor', lambda s: s.startswith('ruta-') or s in ('butik', 'resultat', 'gavan-oppnas')), ('Nya städer', lambda s: s.startswith('nystad'))]
kvar = [s for s in alla if not any(f(s) for _, f in G)]; assert not kvar, kvar
def jpg(s):
    for t in ('fore', 'efter'):
        im = Image.open(f'{IN}/{s}-{t}.png').convert('RGB')
        if im.width > 1000: im = im.resize((512, 512), Image.BOX)
        im.save(f'{UT}/b/{s}-{t}.jpg', quality=90, subsampling=0)
def par(s, n):
    jpg(s); w, h = Image.open(f'{UT}/b/{s}-fore.jpg').size
    b = lambda t, T, k: f'<figure><img loading="lazy" width="{w}" height="{h}" src="b/{s}-{t}.jpg" alt="{html.escape(n)}, {T.lower()}"><figcaption{k}>{T}</figcaption></figure>'
    return f'<h3>{html.escape(n)}</h3><div class="par">{b("fore", "Före", "")}{b("efter", "Efter", " class=e")}</div>'
CSS = '''body{margin:0;background:#2a1c1e;color:#fcf0d6;font:16px/1.5 system-ui,sans-serif}header{background:#3f6cbc;padding:18px 20px;border-bottom:4px solid #f6c244}h1{margin:0 0 4px;font-size:22px}header p{margin:0;max-width:70ch}
nav{position:sticky;top:0;background:#382324;padding:10px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:2px solid #a8703e}nav a{color:#f6c244;text-decoration:none;margin-right:14px;font-size:15px;padding:8px 0}
main{max-width:900px;margin:0 auto;padding:12px}section{margin:0 0 28px;scroll-margin-top:50px}h2{font-size:20px;border-bottom:2px solid #7e4e2c;padding-bottom:4px}h2 span{font-size:13px;color:#c8a468;font-weight:400}h3{margin:18px 0 6px;font-size:16px}
.par{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#422a2a;padding:8px;border-radius:6px}figure{margin:0}img{width:100%;height:auto;image-rendering:pixelated;border-radius:3px;display:block}figcaption{font-size:13px;color:#c8a468}figcaption.e{color:#bce470;font-weight:600}li{margin:4px 0}'''
nav = ''.join(f'<a href="#g{i}">{n}</a>' for i, (n, _) in enumerate(G)) + '<a href="#ikon">Appikonen</a>'
sek = ''
for i, (n, f) in enumerate(G):
    L = [s for s in alla if f(s)]; sek += f'<section id="g{i}"><h2>{n} <span>{len(L)} vyer</span></h2>' + ''.join(par(s, namn(s)) for s in L) + '</section>'
sek += '<section id="ikon"><h2>Appikonen</h2>' + par('appikon', 'Ikonen på hemskärmen') + '</section>'
nytt = '<ul><li>Varje stad har fått egna hus, eget ljus och egen natur runt torget. Hamnstads torg står på en kaj.</li><li>De som inte kan gå än är dova i stället för genomskinliga, och siffrorna på is, grindar och tunnlar ligger överst.</li><li>Bussen på kartan är liten och täcker inte längre städerna. Pilarna på stationen täcker inte byggena.</li><li>Rutorna är tidtabeller i träram och knapparna är biljetter. Texterna får plats på små telefoner.</li></ul>'
open(UT + '/index.html', 'w', encoding='utf8', newline='\n').write(f'<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Seat Sort: Pixel Bus Jam – omritningen, före och efter</title><style>{CSS}</style></head><body><header><h1>Seat Sort: Pixel Bus Jam – omritningen</h1><p>{len(alla)} vyer och appikonen, före till vänster och efter till höger. Du kan spela den i TestFlight: 1.0 bygge 8. I App Store kommer den efter att Apple har godkänt 1.0.</p></header><nav>{nav}</nav><main>{nytt}{sek}</main></body></html>')
print(len(alla), 'vyer', [namn(s) for s in alla if namn(s) == s])
