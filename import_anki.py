"""Import the two personal Teochew decks into offline web assets."""
import html, json, re, sqlite3, zipfile
from pathlib import Path

profile = Path.home()/'.local/share/Anki2/User 1'
source = profile/'collection.anki2'
if Path(str(source)+'-wal').exists():
    raise SystemExit('Close Anki before importing.')
local = sqlite3.connect(source.as_uri()+'?immutable=1&mode=ro',uri=True)
local.create_collation('unicase',lambda a,b:(a>b)-(a<b))
dest = Path('web/audio')
dest.mkdir(exist_ok=True)
entries = []

def fields(row):
    front,back = row.split('\x1f')
    front = re.sub(r'<img src="(mi|no|diang).png">',r'[\1]',front)
    front = html.unescape(re.sub('<[^>]*>', '',front)).strip()
    # These Latin tokens are part of the Chinese text.
    masked = re.sub(r'OK|BB|^B(?=超)|\[\w+\]',lambda m:'_'*len(m[0]),front)
    boundary = re.search('[A-Za-z]',masked)
    i = boundary.start() if boundary else len(front)
    if i and front[i-1]=='"': i-=1
    return front[:i].strip(),front[i:].strip(),back[7:-1]

def notes(deck):
    return local.execute('SELECT DISTINCT n.id,n.flds FROM notes n JOIN cards c ON c.nid=n.id JOIN decks d ON d.id=c.did WHERE d.name LIKE ? ORDER BY n.id',(deck,))

for kind in ['Vocabulary','Phrases']:
    package, = Path('anki_apps').glob('Teochew '+kind+'*.apkg')
    with zipfile.ZipFile(package) as archive:
        for key,name in json.loads(archive.read('media')).items():
            if name in ['no.png','mi.png','diang.png']:
                (dest/name).write_bytes(archive.read(key))
        db = sqlite3.connect(':memory:')
        db.deserialize(archive.read('collection.anki21'))
        simple = {}
        for row, in db.execute('SELECT flds FROM notes'):
            han,en,name = fields(row)
            simple[en.lower()] = han
            if name: simple.setdefault(name,han)
    for nid,row in notes('Teochew '+kind+'%Traditional Chinese%'):
        trad,en,name = fields(row)
        assert name.endswith('.mp3') and Path(name).name == name
        if not en:
            assert name=='description here_part11 (26).mp3'
            en='Does it suit your taste? Do you like spicy food?'
        han = simple.get(en.lower(),simple.get(name,''))
        file = f'audio/{nid}.mp3'
        (Path('web')/file).write_bytes((profile/'collection.media'/name).read_bytes())
        entries.append(dict(id='anki-'+str(nid),en=html.escape(en,quote=False).replace(chr(34),"&quot;"),han=html.escape(han or trad),trad=html.escape(trad),ping='',kind=kind,audio=file))
tones = dict(row.split('\x1f') for _,row in notes('Teochew tones'))
assert len(entries)==484 and len(tones)==8
Path('web/decks.js').write_text('const imported='+json.dumps(entries,ensure_ascii=False)+'\nconst tones='+json.dumps(tones)+'\n')
