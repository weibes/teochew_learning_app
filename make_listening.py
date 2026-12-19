"""Build self-contained listening rounds using local voices and Anki clips."""
import subprocess as sp, json, html
from pathlib import Path
web=Path('web')
deck=json.loads((web/'decks.js').read_text().splitlines()[0].split('=',1)[1])
formats=['-ar','24000','-ac','1','-f','s16le']
def pcm(path,data=None):
    return sp.run(['ffmpeg','-loglevel','error','-i',str(path),*formats,'-'],input=data,stdout=sp.PIPE,check=True).stdout
def silence(seconds):
    return bytes(int(seconds*24000)*2)
def encode(path,data):
    sp.run(['ffmpeg','-y','-loglevel','error',*formats,'-i','-','-b:a','64k',str(path)],input=data,check=True)
def english(text):
    return pcm('-',sp.check_output(['espeak-ng','-v','en-us','-s','146','--stdout',html.unescape(text)]))
groups=[('Everyday replies',[36,7,11,9,16]),('Around the table',[455,461,457,472,454]),('Family and goodbyes',[429,398,17,2,4])]
tracks=[]
full=bytearray()
for j,(name,ids) in enumerate(groups):
    clips=[(english(deck[i]['en']),pcm(web/deck[i]['audio'])) for i in ids]
    out=bytearray(english(name+'. Listen and repeat.')+silence(1))
    for prompt,answer in clips:
        out+=prompt+silence(.6)+answer+silence(2)+answer+silence(3)
    out+=english('Now try saying each one before you hear it.')+silence(1)
    for i in [2,0,4,1,3]:
        prompt,answer=clips[i]
        out+=prompt+silence(max(4,len(answer)/48000+2))+answer+silence(3)
    file=f'listen{j}.mp3'
    encode(web/file,out)
    full+=out
    tracks.append(dict(name=name,ids=[deck[i]['id'] for i in ids],file=file,seconds=round(len(out)/48000)))
encode('Teochew-commute.mp3',full)
(web/'commute.mp3').write_bytes(Path('Teochew-commute.mp3').read_bytes())
(web/'tracks.js').write_text('const tracks='+json.dumps(tracks))
print(len(full)/48000)
