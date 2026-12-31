/* every sound is made here: wind, crickets, river, rain, steps, strings */
const SND=(()=>{ let ac=null,out,nb,amb={},mute=false;
const on=()=>{ if(!ac){ try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; } out=ac.createGain(); out.gain.value=.8; out.connect(ac.destination);
 nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate); const d=nb.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
 const loop=(k,type,f,q)=>{ const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(); s.buffer=nb; s.loop=true; b.type=type; b.frequency.value=f; b.Q.value=q; g.gain.value=0; s.connect(b).connect(g).connect(out); s.start(); amb[k]=g; amb[k+'f']=b; };
 loop('wind','bandpass',320,.7); loop('water','bandpass',700,.5); loop('rain','highpass',2600,.3); } if(ac.state==='suspended') ac.resume(); };
const lvl=(k,v)=>{ if(ac&&amb[k]) amb[k].gain.setTargetAtTime(v,ac.currentTime,.5); };
const tone=(f,d=.12,v=.08,t='triangle',f2,at=0)=>{ if(!ac) return; const T=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain(); o.type=t; o.frequency.setValueAtTime(f,T); if(f2) o.frequency.exponentialRampToValueAtTime(f2,T+d); g.gain.setValueAtTime(v,T); g.gain.exponentialRampToValueAtTime(.0008,T+d); o.connect(g).connect(out); o.start(T); o.stop(T+d+.02); };
const noise=(d=.1,v=.1,f=900,type='bandpass',q=1,at=0)=>{ if(!ac) return; const T=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(); s.buffer=nb; b.type=type; b.frequency.value=f; b.Q.value=q; g.gain.setValueAtTime(v,T); g.gain.exponentialRampToValueAtTime(.0008,T+d); s.connect(b).connect(g).connect(out); s.start(T,Math.random()*1.5,d+.05); };
/* a plucked string: a burst of noise going round a loop the length of the note */
const KS={}; const pluck=(f,v=.35)=>{ if(!ac) return; const k=Math.round(f); if(!KS[k]){ const sr=ac.sampleRate,n=sr*2.2|0,b=ac.createBuffer(1,n,sr),d=b.getChannelData(0),p=Math.round(sr/f); for(let i=0;i<p;i++) d[i]=(Math.random()*2-1)*.9; for(let i=1;i<p;i++) d[i]=(d[i]+d[i-1])/2; for(let i=p;i<n;i++) d[i]=(d[i-p]+d[i-p+1<i?i-p+1:i-p])*.4985; KS[k]=b; }
 const s=ac.createBufferSource(),g=ac.createGain(),l=ac.createBiquadFilter(); l.type='lowpass'; l.frequency.value=2800; s.buffer=KS[k]; g.gain.value=v; s.connect(l).connect(g).connect(out); s.start(); };
const buzz=p=>{ try{ navigator.vibrate&&navigator.vibrate(p); }catch(e){} };
return {on,lvl,tone,noise,pluck,buzz,
 step:g=>g==='stone'?noise(.05,.05,1500):g==='wood'?noise(.07,.09,380,'bandpass',2):g==='sand'?noise(.08,.045,2200):noise(.09,.05,900),
 cricket:()=>{ for(let i=0;i<4;i++) tone(4300+Math.random()*60,.03,.012,'square',0,i*.055); }, owl:()=>{ tone(390,.25,.04,'sine',350); tone(370,.5,.045,'sine',330,.4); },
 chime:()=>{ [523,659,784,1047].forEach((f,i)=>tone(f,.5,.06,'triangle',0,i*.08)); }, light:()=>{ noise(.25,.12,1800); tone(330,.3,.06,'triangle',660); tone(880,.6,.04,'sine',0,.12); },
 hit:p=>{ noise(.12,.3,p?2400:1300); tone(p?1500:220,p?.35:.12,.12,p?'triangle':'square',p?900:90); }, splash:()=>noise(.35,.25,1100,'lowpass'), plop:()=>tone(520,.12,.1,'sine',180), bell:()=>{ tone(740,.9,.12,'triangle'); tone(1110,.7,.06,'sine'); }, caw:()=>{ tone(620,.14,.05,'sawtooth',420); tone(600,.16,.05,'sawtooth',390,.2); }, drum:()=>{ tone(90,.5,.4,'sine',38); noise(.2,.12,200,'lowpass'); }, tick:v=>tone(1250,.045,v,'sine'), chain:()=>{ for(let i=0;i<7;i++) noise(.06,.16,2600+Math.random()*1800,'bandpass',6,i*.06); tone(70,.5,.3,'sine',40,.4); } }; })();
