import sys, os, re, json, hashlib, subprocess
sys.path.insert(0,'/tmp/vx'); from data import LESSONS
import sherpa_onnx, soundfile as sf
M='/tmp/tts/kokoro-multi-lang-v1_0/'
SAY={"a.m.":"A M","p.m.":"P M","have a BBQ":"have a barbecue","HR department":"H R department","the US":"the U S","the UK":"the U K",
"in 2021":"in twenty twenty-one","stay in a 5-star hotel":"stay in a five-star hotel","o'clock":"o'clock","Vietnam":"Vietnam"}
def say(t):
    t=SAY.get(t,t)
    t=t.replace('…','').replace(' / ','. ').replace('—','.').replace('’',"'")
    t=t.replace('3 p.m.','three P M').replace('5 p.m.','five P M').replace('p.m.','P M').replace('a.m.','A M')
    t=re.sub(r'\s+',' ',t).strip()
    return t
def key(t): return hashlib.md5(t.encode()).hexdigest()[:10]
items={}
for L in LESSONS:
    for w in L['words']: items[key(w[0])]=say(w[0])
    for p in L['phrases']: items[key(p[0])]=say(p[0])
print(len(items))
cfg=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
 model=M+'model.onnx',voices=M+'voices.bin',tokens=M+'tokens.txt',data_dir=M+'espeak-ng-data',lexicon='/tmp/gen/lex.txt',lang='en-us'),num_threads=4))
tts=sherpa_onnx.OfflineTts(cfg)
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
for k,t in items.items():
    n=f'{out}/{k}_n.mp3'
    if os.path.exists(n): continue
    a=tts.generate(t,sid=3,speed=1.0)
    if len(a.samples)==0: print("EMPTY",t); continue
    sf.write('/tmp/gen/t.wav',a.samples,a.sample_rate)
    for suf,tempo in (('n',0.75),('s',0.5)):
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/gen/t.wav','-af',f'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,atempo={tempo},adelay=60','-ac','1','-ar','24000','-b:a','40k',f'{out}/{k}_{suf}.mp3'],check=True)
    print(k,t,flush=True)
json.dump(items,open(out+'/_index.json','w'),ensure_ascii=False,indent=0)
