/* Tự đọc file ôn tập HTML của cô (Global Success 4, khuôn dữ liệu "let DATA = {…}" dùng từ Unit 6) thành một unit để dạy.
   Trên website: danh sách lấy từ data/manifest.json, nên file mới đưa lên là app tự có thêm unit. */
(()=>{
const VN=/[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i;
const curl=v=>typeof v==='string'?v.replace(/'/g,'’').replace(/_{2,}/g,'___'):Array.isArray(v)?v.map(curl):v;
const plain=s=>s.replace(/ [–-] /g,' ');
const COL=['#FF9DB8','#F9B95C','#B79BF2','#6FBDF0','#62CBA2','#FFA27A','#7F9CF0'];

/* tên unit từ tên file trong manifest: "Global Success 4 – Unit 8 · My favourite subjects" */
function title(t){t=t.replace(/&amp;/g,'&').replace(/global success 4|unit\s*\d+|\bhub\b|ôn tập/gi,' ').replace(/[–—·:|]+/g,' ').replace(/\s+/g,' ').trim();return t}
function list(man,have){const o={};
  (man.apps||[]).forEach(a=>{const m=a.cur==='gs4'&&(a.kind||'app')==='app'&&/^unit-(\d+)(-|$)/.exec(a.unit||'');if(!m||have.includes(+m[1])||!/\.html$/.test(a.file))return;(o[+m[1]]=o[+m[1]]||[]).push({file:a.file,title:title(a.title),v:a.updated||a.added||''})});
  return Object.keys(o).map(Number).sort((a,b)=>a-b).map(n=>({n,files:o[n],title:o[n].map(x=>x.title).find(Boolean)||''}))}
const shell=h=>({n:h.n,title:h.title,vi:'',c:COL[(h.n-1)%7],cover:'',site:'',words:[],q:[],les:[],note:[],hub:h});

/* lấy khối JSON sau "let DATA =" */
function data(html){const m=/\b(?:let|const|var)\s+DATA\s*=\s*\{/.exec(html);if(!m)return null;const a=m.index+m[0].length-1;let d=0,q=false;
  for(let i=a;i<html.length;i++){const c=html[i];if(q){if(c==='\\')i++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d){try{const D=JSON.parse(html.slice(a,i+1)),k=Object.keys(D.byUnit||{})[0];return k&&D.byUnit[k].vocab&&D.byUnit[k].vocab.length?{...D.byUnit[k],title:((D.units||[])[0]||{}).title||''}:null}catch(e){return null}}}
  return null}

/* hình do code trong file vẽ ra: chạy file đó trong một khung ẩn, cách ly, rồi xin lại từng hình */
function kid(words,specs){
  const S=e=>{if(!e)return null;const m=e.tagName==='IMG'?e:e.querySelector('img');if(m)return m.src;const s=e.tagName==='svg'?e:e.querySelector('svg');if(!s)return null;const c=s.cloneNode(true);c.setAttribute('xmlns','http://www.w3.org/2000/svg');const b=(c.getAttribute('viewBox')||'0 0 200 200').split(/[\s,]+/);c.setAttribute('width',b[2]*3);c.setAttribute('height',b[3]*3);c.setAttribute('style','font-family:Baloo 2,Quicksand,Arial,sans-serif');return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c))};
  const T=f=>{try{return f()||null}catch(e){return null}};
  const word=w=>T(()=>S(picEl(w))),out={w:words.map(word),s:{},no:words.map(a=>T(()=>words.filter(b=>b!==a&&(lookalike(a,b)||lookalike(b,a)))))};   /* no: từ có hình dễ nhầm, theo hàm lookalike() của file (nếu có) */
  specs.forEach(x=>{const p=x.split(':');out.s[x]=/^(data:|https?:)/.test(x)?x:p[0]==='pic'?word(p.slice(1).join(':')):T(()=>heroSrc(x))||T(()=>S(heroEl(x)))});
  parent.postMessage({lseHub:out},'*')}
function pics(html,words,specs){return new Promise(ok=>{const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText='position:fixed;left:-3000px;top:0;width:900px;height:700px;border:0;visibility:hidden';
  const end=r=>{clearTimeout(t);removeEventListener('message',on);f.remove();ok(r)},on=e=>{if(e.source===f.contentWindow&&e.data&&e.data.lseHub)end(e.data.lseHub)},t=setTimeout(()=>end({w:[],s:{}}),12000);
  addEventListener('message',on);f.srcdoc=html+`<script>(${kid})(${JSON.stringify(words).replace(/</g,'\\u003c')},${JSON.stringify(specs).replace(/</g,'\\u003c')})<\/script>`;document.body.append(f)})}
/* từ chưa có hình: thẻ chữ ghi nghĩa tiếng Việt */
function card(vi){const x=vi.replace(/&/g,'&amp;').replace(/</g,'&lt;'),l=x.split(' '),a=[];l.forEach(w=>{const k=a.length-1;k<0||(a[k]+' '+w).length>12?a.push(w):a[k]+=' '+w});
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450"><rect width="600" height="450" rx="40" fill="#FFF3D9"/><text x="300" y="${240-(a.length-1)*36}" font-family="Arial,sans-serif" font-weight="700" font-size="60" fill="#43335F" text-anchor="middle">${a.map((t,i)=>`<tspan x="300" dy="${i?72:0}">${t}</tspan>`).join('')}</text></svg>`)}

/* mẫu câu "Is your sports day in + [tên tháng]?" thành các ô chữ */
function chips(p){const o=[];curl(p).split(/\s*\+\s*/).forEach(x=>x.split(/(\[[^\]]*\]|[.?!]$)/).forEach(y=>{y=y.trim();if(y)o.push(y[0]==='['?'*'+y.slice(1,-1):y)}));return o}
const dots=p=>curl(p).replace(/\s*\+\s*/g,' ').replace(/\[[^\]]*\]/g,'…').replace(/\s+([.?!])/g,'$1');

function quiz(r,im){const o={t:r.type,pr:curl(r.prompt||''),why:curl(r.explain||'')},ans=curl(r.answer||''),ch=curl(r.choices||[]),mc=()=>{o.k='mc';o.o=[ans,...ch.filter(x=>x!==ans)];return o.o.length>1&&ch.includes(ans)};
  if(r.image&&im[r.image])o.img=im[r.image];
  if(r.type==='choose'||r.type==='picture'){if(!mc()||(r.type==='picture'&&!o.img))return null;if(VN.test(o.pr))o.pr='Which sentence is correct?';o.say=/___/.test(o.pr)?plain(o.pr.replace(/^Look at the picture\. /,'').replace('___',ans)):ans;if(/^[AB]:/m.test(o.pr)){o.ps=o.pr;o.pr='Choose the missing word.';delete o.say}return o}
  if(r.type==='dialogue'){if(!mc())return null;o.ps=o.pr;o.pr=/[.?!]$/.test(ans)?'Choose the missing sentence.':'Choose the missing word.';return o}
  if(r.type==='fill'){o.k='fill';o.a=ans.split('|');if((o.pr.match(/___/g)||[]).length!==o.a.length)return null;const h=/\(Gợi ý: (.*)\)/.exec(r.vi||'');if(h)o.vm=curl(h[1]);o.vi=(o.img?'Look at the picture. ':'')+(o.a.length>1?'Type the missing words.':'Type the missing word.');if(o.a.length===1&&!/^[AB]:/m.test(o.pr))o.say=plain(o.pr.replace('___',o.a[0]));return o}
  if(r.type==='order'){o.k='order';o.a=ans;o.pr='Put the words in order to make a '+(/\?$/.test(ans)?'question.':'sentence.');if(r.vi)o.vm=curl(r.vi);o.say=ans;return ans.split(' ').length>1?o:null}
  if(r.type==='error'){const w=ans.split('>');if(w.length!==2)return null;const re=new RegExp('(^|\\s)'+w[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=[\\s.?!,]|$)');if(!re.test(o.pr))return null;o.k='err';o.w=w;o.say=plain(o.pr.replace(re,(m,a)=>a+w[1]));return o}
  if(r.type==='match'){o.k='match';o.p=ans.split('|').map(x=>x.split('~'));if(o.p.length<2||o.p.some(x=>x.length!==2||VN.test(x[0])))return null;o.pr=o.p.every(x=>/\?$/.test(x[0]))?'Match the questions and the answers.':'Match the two halves.';return o}
  return null}

async function read(html,n){const D=data(html);if(!D)return null;const V=D.vocab,G=(D.gq||[]),sp=[...new Set(G.map(q=>q.image).filter(Boolean))];
  const P=await pics(html,V.map(w=>w.word),sp),IM={},im={},id=k=>'h'+n+'-'+k;
  const words=V.map((w,i)=>{const k=id(w.key||i),e=curl(w.word),ex=curl(w.example||''),q=ex.split(' – ')[0],has=s=>new RegExp('(^|[^a-z])'+e.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z]|$)','i').test(s);IM[k]=P.w[i]||card(w.meaning);
    return{w:e,no:((P.no||[])[i]||[]).map(curl),ipa:(w.ipa||'').replace(' hoặc ',' · '),vi:w.meaning,ex,exv:w.exampleVi||'',img:k,cue:/\?$/.test(q)&&!has(q)?q:curl(w.cloze||'')||'What’s this?'}});
  sp.forEach((s,i)=>{if(!P.s[s])return;const j=/^pic:/.test(s)?V.findIndex(w=>w.word===s.slice(4)):-1;if(j>=0)im[s]=words[j].img;else IM[im[s]=id('q'+i)]=P.s[s]});
  const src=[],q=[];G.forEach(r=>{const x=quiz(r,im);if(x){q.push(x);src.push(r)}});
  const L=D.lessons||[],tag=new Map(),try_=L.map(l=>l.tryit);let cur=0;G.forEach(r=>{const t=r.tag;if(tag.has(t))return;const i=try_.indexOf(t);if(i>=0)cur=i;tag.set(t,i>=0?i:/mix/.test(t||'')?-1:cur)});
  const pic=s=>{const w=words.filter(w=>new RegExp('(^|[^a-z])'+w.w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z]|$)','i').test(s)&&V[words.indexOf(w)].group!=='Useful words').sort((a,b)=>b.w.length-a.w.length)[0];return w&&w.img};
  const les=L.map((l,i)=>{const ix=q.map((_,j)=>j).filter(j=>tag.get(src[j].tag)===i),mine=ix.filter(j=>q[j].k==='mc'&&!q[j].ps),pq=ix.filter(j=>q[j].t==='picture'&&!/___/.test(q[j].pr));
    const cut=s=>s.replace(/^(Look at the picture\.|The picture shows [^.?]*\.)\s*/,'');
    const ex=(l.examples||[]).map(e=>{const a=curl(e.a),k=curl(e.q),h=pq.find(j=>q[j].o[0]===a);return{t:'ex',img:h!=null?q[h].img:pic(a)||pic(k)||words[0].img,q:k,a,vi:(e.vi||'').split(' – ').pop()}});
    const talk=pq.map(j=>({img:q[j].img,q:cut(q[j].pr),a:q[j].o[0]}));
    return{h:`Lesson ${i+1} · ${dots(l.qPattern)}`,rule:{t:'rule',h:(l.title||'').replace(/^Lesson \d+:\s*/,''),q:chips(l.qPattern),qv:l.qVi||'',a:(l.aPatterns||[]).map(chips),av:l.aVi||[],tip:curl((l.notes||[])[1]||(l.notes||[])[0]||'')},ex,quick:mine,talk:talk.length?talk:ex.map(e=>({img:e.img,q:e.q,a:e.a}))}}).filter(l=>l.ex.length);
  const note=L.map(l=>({t:'tips',h:dots(l.qPattern),items:curl((l.notes||[]).filter((_,i)=>i!==1).slice(0,3))})).filter(x=>x.items.length);
  return{unit:{title:D.title,words,q,les,note,cover:words[0].img},img:IM}}
window.HUB={list,shell,read,data,title};
})();
