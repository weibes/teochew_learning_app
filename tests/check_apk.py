import sys
from zipfile import ZipFile

with ZipFile(sys.argv[1]) as apk:
    files = set(apk.namelist())
    assert apk.testzip() is None
    assert {'classes.dex','assets/public-decks.js','assets/LICENSE','assets/NOTICE.md'} <= files
    for path in files:
        assert not path.startswith('assets/audio/'), path
        assert not path.endswith(('.jks','.apkg','.rar','.mp3','/decks.js','/tracks.js')), path
        if path.endswith(('.js','.html')):
            data = apk.read(path)
            assert b'anki-' not in data and b'description here_part' not in data, path
