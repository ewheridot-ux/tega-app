# python3 proto/preview/build.py OUT : the app + made-up data + the Choose panel, as a page of its own
import sys,os,shutil,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); O=sys.argv[1]; shutil.rmtree(O,ignore_errors=True); os.makedirs(O+'/art'); os.makedirs(O+'/fonts')
s=open(R+'/web/app.html').read(); assert 'SEED_STUB=1' in s
i=s.index('</title>')+8
s='<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tega.exe preview</title><meta name="claude:search" content="Playable preview of the Tega.exe life RPG on a made-up week: the Clash card fight, goal cards, the streak flame, the Map, and a page for each of the seven places."><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+s[i:]
s+='\n<script src="fixture.js"></script><script src="demo.js"></script>'
open(O+'/index.html','w').write(s)
for f in os.listdir(R+'/web/art'): shutil.copy(R+'/web/art/'+f,O+'/art/'+f)
me=open(O+'/art/me.js').read(); assert len(me)<4000,'me.js is not the stub'
os.makedirs(O+'/ex')
for f in os.listdir(R+'/web/ex'): shutil.copy(R+'/web/ex/'+f,O+'/ex/'+f)
shutil.copy(R+'/web/fonts/Jersey15.ttf',O+'/fonts/'); shutil.copy(R+'/tests/fixture.js',O); shutil.copy(R+'/proto/preview/demo.js',O)
print({f:os.path.getsize(os.path.join(d,f)) for d,_,F in os.walk(O) for f in F})
