(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const U=window.UNITS,CLIPS=window.CLIPS;
const ROOT=/\/apps\//.test(location.pathname)?location.pathname.replace(/\/apps\/.*$/,'/'):'./';
const PK=window.PACK||null;   // bản xem trước gói hình + tiếng theo từng unit, mở unit nào mới tải unit đó; trên website thì dùng file lẻ
const got={};
function load(f){return got[f]=got[f]||new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=()=>{delete got[f];s.remove();no(new Error(f))};document.head.append(s)})}
const ready=n=>{const u=U.find(u=>u.n===n),w=[];if(PK)w.push(load('pack-art.js'));if(u.hub)w.push(fromHub(u));if(PK&&(!u.hub||u.hub.aud))w.push(load(`pack-u${n}.js`));return Promise.all(w)};
/* unit mới: đọc thẳng file ôn tập HTML của cô (hub.js) */
async function fromHub(u){for(const f of u.hub.files){let t;if(PK){await load(f.file);t=window.HUBTXT[u.n]}else{const r=await fetch(ROOT+f.file+'?v='+encodeURIComponent(f.v));if(!r.ok)throw new Error(f.file);t=await r.text()}
    const d=await HUB.read(t,u.n);if(d){Object.assign(IM,d.img);d.unit.title=d.unit.title||u.title;Object.assign(u,d.unit);u.hub=null;return}}
  const e=new Error('khuôn');e.form=true;throw e}
const addHubs=l=>{l.forEach(h=>U.some(u=>u.n===h.n)||U.push(HUB.shell(h)));U.sort((a,b)=>a.n-b.n)};
const IM={};   // hình đọc từ file unit mới
const img=k=>IM[k]?IM[k]:!k?art('star'):PK?'data:image/webp;base64,'+PK.img[k]:`img/${k}.webp`;
const art=k=>PK?'data:image/webp;base64,'+PK.art[k]:`art/${k}.webp`;
const A=(k,c='',st='')=>`<img class="${c}" src="${art(k)}" alt=""${st?` style="${st}"`:''}>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const blank=(s,w)=>s.replace(/_{2,}/g,w!=null?`<span class="q9">${w}</span>`:'<span class="q9">&nbsp;?&nbsp;</span>');
const SV=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
const SVG={home:SV('<path d="M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z"/>'),snd:SV('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>'),off:SV('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'),full:SV('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')};

/* ---------- âm thanh ---------- */
let mute=false,cur=null;
function hush(){if(cur){cur.pause();cur=null}try{speechSynthesis.cancel()}catch(e){}}
function say(t){
  if(mute||!t)return;hush();t=t.replace(/<[^>]+>/g,'').replace(/\s+[–-]\s+/g,' ');if(/…/.test(t))return;const s=CLIPS[t];
  if(s){cur=new Audio(PK?'data:audio/mpeg;base64,'+PK.aud[s]:'audio/'+s+'.mp3');cur.play().catch(()=>{});return}
  try{const u=new SpeechSynthesisUtterance(t.replace(/’/g,"'"));u.lang='en-GB';u.rate=.85;speechSynthesis.speak(u)}catch(e){}
}
let ac;
function tone(fs,d=.12,type='sine'){if(mute)return;try{ac=ac||new AudioContext();fs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*d*.75;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d*1.6);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d*1.7)})}catch(e){}}
const good=()=>tone([660,880]),bad=()=>tone([220,180],.14,'triangle'),win=()=>tone([523,659,784,1047],.16),pop=()=>tone([520],.07);
function confetti(){const c=document.createElement('div');c.className='cf';const cs=['#FF9DB8','#F9B95C','#B79BF2','#6FBDF0','#62CBA2','#FFE08A'];
  for(let i=0;i<70;i++){const p=document.createElement('i');p.style.cssText=`left:${Math.random()*100}%;background:${cs[i%6]};animation-delay:${Math.random()*.7}s;--x:${(Math.random()-.5)*20}vw;--r:${Math.random()*900}deg`;c.append(p)}
  document.body.append(c);setTimeout(()=>c.remove(),3600)}

/* ---------- khung chung ---------- */
const main=$('#main'),keys=$('#keys'),goB=$('#go'),prevB=$('#prev'),prog=$('#prog'),app=$('#app');
let unit=null,ch=-1,scr=null,vi=false,stars=0;const done=new Set();
const PET=['cat','chick','bunny','unicorn','fox','panda','penguin'];
const petOf=n=>'pet-'+PET[(n-1)%7],pet=()=>petOf(unit.n);
/* bảy chặng của một buổi học; sc = cảnh nền, co = dáng của cô */
const CH=[
 {k:'warm',n:'Khởi động',sc:'stage',co:'vay-tay'},
 {k:'words',n:'Từ mới',sc:'room',co:'chi-bang',d:u=>`${u.words.length} tấm thẻ. Nhìn hình, trả lời câu hỏi, rồi lật từ.`},
 {k:'board',n:'Bảng từ',sc:'room',co:'nhay-mat',d:()=>'Đọc lại cả bảng, rồi giấu chữ và tự nhớ.'},
 {k:'game',n:'Game',sc:'fair',co:'reo-ho',d:()=>'Chọn một trò. Trò nào cũng dùng đúng từ vừa học.'},
 {k:'gram',n:'Mẫu câu',sc:'meadow',co:'chi-bang',d:u=>`Hai mẫu câu: ${u.les.map(l=>`<b>${l.h.split(' · ')[1]}</b>`).join(' và ')}`},
 {k:'prac',n:'Luyện tập',sc:'island',co:'co-vu',d:()=>'Bốn vòng, từ dễ đến khó. Mỗi câu đúng ngay lần đầu được một ngôi sao.'},
 {k:'end',n:'Kết bài',sc:'podium',co:'an-mung'}];
const HINT={next:['Enter','tiếp'],prev:['←','lùi'],s:['S','nghe lại'],v:['V','nghĩa tiếng Việt'],h:['H','giấu chữ'],x:['X','trộn thẻ'],n:['1–4','chọn'],k:['1–9','chọn'],f:['F','toàn màn hình'],esc:['Esc','ra ngoài'],u:['Số','chọn unit'],pg:['← →','đổi trang'],t:['T','đổi số đội'],p:['+','thưởng sao']};
function hints(...k){keys.innerHTML=k.map(x=>`<span><kbd>${HINT[x][0]}</kbd>${HINT[x][1]}</span>`).join('')}
function bar(label,p='',pv=true,pl='Lùi'){goB.hidden=!label;goB.textContent=label||'';prog.textContent=p;prog.hidden=!p;prevB.hidden=!pv;prevB.textContent=pl}
function put(html,cls=''){main.innerHTML=html;const e=main.firstElementChild;if(cls&&e)e.classList.add(cls);return e}
function scene(k){if(app.dataset.sc===k)return;app.dataset.sc=k;$('#bg').style.backgroundImage=`url("${art('bg-'+k)}")`;$('#bg').animate([{opacity:.2},{opacity:1}],450)}
function star(n){if(!n)return;stars+=n;const s=$('#stars');s.querySelector('b').textContent=stars;s.animate([{transform:'scale(1)'},{transform:'scale(1.35) rotate(-6deg)'},{transform:'scale(1)'}],420)}
/* đường hành trình trên đầu: chặng đã qua, chặng đang học, thú cưng đứng ở chặng hiện tại */
function road(){
  $('#home').hidden=!unit;$('#nm').innerHTML=unit?`Unit ${unit.n}<small>${unit.title}</small>`:'';$('#nm').hidden=!unit;$('#stars').hidden=!unit;$('#stars b').textContent=stars;
  const r=$('#road');r.hidden=!unit;if(!unit)return;
  r.style.setProperty('--at',Math.max(0,ch)/6);
  r.innerHTML=`<i class="ln"></i><i class="ln on"></i>`+CH.map((c,i)=>`<button data-i="${i}" class="${i===ch?'on':''} ${done.has(i)?'dn':''}"${i===ch?' aria-current="step"':''}><span class="nd">${A('i'+(i+1))}${i===ch?A(pet(),'me'):''}</span><span class="lb">${c.n}</span></button>`).join('');
  $$('button',r).forEach(b=>b.onclick=()=>open(+b.dataset.i))}
function hash(h){try{history.replaceState(null,'','#'+h)}catch(e){}}
main.addEventListener('load',e=>{const m=e.target;if(m.tagName==='IMG'&&m.parentNode.classList.contains('pic')&&m.naturalWidth>m.naturalHeight*1.8)m.parentNode.classList.add('wide')},true);
/* nội dung dài quá khung thì thu nhỏ cho vừa */
function fit(){const e=$('.bd-in',main);if(!e)return;e.style.removeProperty('--u');
  const H=()=>e.clientHeight,h=()=>{const c=[...e.children].filter(x=>x.offsetHeight);return c.length?Math.max(...c.map(x=>x.offsetTop+x.offsetHeight))-Math.min(...c.map(x=>x.offsetTop)):0};
  for(let f=.96;f>.5&&(h()>H()+2||e.scrollWidth>e.clientWidth+2);f-=.04)e.style.setProperty('--u',`calc(var(--U)*${f.toFixed(2)})`)}
addEventListener('resize',fit);

/* ---------- bộ chạy trang: mỗi trang tự biết có mấy bước ---------- */
function deck(S,end,endL,o={}){
  let i=0,k=0;
  const lb=()=>{const s=S[i],l=s.lab?s.lab(k):null;bar(l||(k<s.n-1?'Hiện tiếp':i<S.length-1?'Tiếp':endL),o.count?o.count(i):`${i+1} / ${S.length}`,i>0||k>0)};
  const dr=t=>{S[i].draw(k,t);lb()};
  scr={next(){const s=S[i];if(s.next&&s.next()){lb();return}hush();if(k<s.n-1){k++;dr(1)}else if(i<S.length-1){i++;k=0;dr(1)}else end()},
    prev(){hush();if(k){k--;dr()}else if(i){i--;k=S[i].next?0:S[i].n-1;dr()}},
    again(){S[i].again&&S[i].again(k)},onVi(){S[i].onVi?S[i].onVi(k):S[i].next||dr()},key(c){S[i].key?S[i].key(c):o.key&&o.key(c)},lab:lb};
  dr(1);return scr}

/* ---------- trang chủ: bản đồ 7 unit ---------- */
let pg=0;   // bản đồ: mỗi trang 7 unit
function home(){want=0;hush();if(unit)pg=Math.floor(U.indexOf(unit)/7);const PG=Math.ceil(U.length/7);pg=Math.min(pg,PG-1);const V=U.slice(pg*7,pg*7+7);unit=null;ch=-1;hash('');document.documentElement.style.setProperty('--c','#FF8FB1');scene('meadow');road();
  const X=[7.5,21.7,35.9,50,64.1,78.3,92.5],Y=[76,46,76,46,76,46,76];
  const d='M-4 72 '+X.map((x,i)=>`S${x-7} ${Y[i]} ${x} ${Y[i]}`).join(' ')+' S100 62 105 58';
  put(`<div class="map"><div class="ttl">${A('co-vay-tay')}<div><h1 class="T">Hôm nay mình đi đâu nào?</h1><p>Global Success 4 · Chọn một unit để bắt đầu buổi học</p></div></div>
   <svg class="way" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}"/><path class="ds" d="${d}"/></svg>
   ${V.map((u,i)=>`<button class="stop" style="--c:${u.c};left:${X[i]}%;top:${Y[i]}%" data-n="${u.n}"><span class="rd"><img src="${u.cover?img(u.cover):art(petOf(u.n))}" alt=""></span>${u.cover?A(petOf(u.n),'pt'):''}<span class="pl"><b>Unit ${u.n}</b>${u.title}</span></button>`).join('')}</div>`);
  $$('.stop').forEach((b,i)=>{b.style.animationDelay=i*.06+'s';b.onclick=()=>pick(+b.dataset.n)});
  hints(...PG>1?['u','pg','f']:['u','f']);bar(PG>1?(pg<PG-1?`Unit ${U[pg*7+7].n} trở đi`:'Về Unit 1'):'','',pg>0,'Trang trước');
  scr={next(){if(PG>1){pg=(pg+1)%PG;home()}},prev(){if(pg){pg--;home()}},key(k){const u=V.find(u=>u.n%10===+k);u&&pick(u.n)}}}
let want=0;
function wait(t,b){put(`<div class="load"><img src="${art(petOf(want))}" alt=""><h1 class="T s">${t}</h1><p>${b}</p></div>`)}
function pick(n,c=0){want=n;let slow=setTimeout(()=>{hints('esc');bar('','',false);scr={esc(){want=0;home()}};wait(`Đang mở Unit ${n}…`,'Lần đầu tải hình và tiếng, mạng yếu thì đợi một chút nhé.')},150);
  ready(n).then(()=>{clearTimeout(slow);if(want===n){want=0;start(n,c)}},er=>{clearTimeout(slow);if(want!==n)return;if(er&&er.form){hints('esc');bar('Về bản đồ','',false);scr={next:home,esc:home};return wait('App chưa đọc được file này',`File Unit ${n} chưa theo khuôn chung. Cô nhắn Claude sửa file là app đọc được.`)}hints('next','esc');bar('Thử lại','',false);scr={next(){pick(n,c)},esc(){want=0;home()}};wait('Chưa tải được bài','Cô kiểm tra mạng rồi bấm Thử lại.')})}
function start(n,c){unit=U.find(u=>u.n===n);stars=0;done.clear();RD.forEach(r=>r.dn=false);document.documentElement.style.setProperty('--c',unit.c);
  unit.words.forEach(w=>{new Image().src=img(w.img)});open(c)}

/* mở một chặng: trang mở đầu chặng rồi vào nội dung */
function open(i,skip){hush();if(ch>=0&&i>ch)for(let j=ch;j<i;j++)done.add(j);ch=i;const c=CH[i];hash('u'+unit.n+'-'+c.k);scene(c.sc);road();
  if(i===0)return cover();if(i===6)return RUN.end();if(skip)return RUN[c.k]();
  put(`<div class="intro">${A('co-'+c.co,'co pop')}<div class="say2"><p class="no">Chặng ${i+1}</p><h1 class="T">${c.n}</h1><p>${c.d(unit)}</p></div>${A('i'+(i+1),'big pop')}</div>`);
  hints('next','prev','esc');bar('Bắt đầu','',true);
  scr={next:()=>RUN[c.k](),prev:()=>open(i-1)}}
const nextCh=()=>open(ch+1);
function cover(){
  put(`<div class="cover">${A('co-vay-tay','co pop')}<div class="board"><p class="no">Unit ${unit.n}</p><h1 class="T">${unit.title}</h1><p class="sub">Sau buổi này, em sẽ:</p>
   <ul><li>${A('i2')}<span>Nhớ <b>${unit.words.length} từ</b> ${unit.vi?`về chủ đề ${unit.vi.toLowerCase()}`:'mới của bài'}</span></li>${unit.les.map(l=>`<li>${A('i5')}<span>Hỏi và trả lời <b>${l.h.split(' · ')[1]}</b></span></li>`).join('')}</ul></div>${A(pet(),'pt pop')}</div>`);
  hints('next','esc','f');bar('Khởi động','',false);scr={next:()=>RUN.warm()}}

const RUN={
/* ---------- 1. khởi động: hình bí ẩn ---------- */
warm(){
  const P=mix(unit.words.filter(w=>!w.ng)).slice(0,3);
  deck(P.map((w,i)=>{const ord=mix([...Array(12).keys()]);return{n:5,lab:k=>k<3?'Mở thêm ô':k===3?'Xem đáp án':i<2?'Hình tiếp':'Sang từ mới',
   draw(k,t){const op=k>=4?12:k*3;if(!t||k===0||!$('.mys'))put(`<div class="warm"><div class="mys"><img src="${img(w.img)}" alt=""><div class="tl">${ord.map(()=>`<i>${A('star')}</i>`).join('')}</div></div><div class="tk">${A('co-vay-tay','co')}<div class="bb"></div></div></div>`);
     $$('.tl i').forEach((e,j)=>e.classList.toggle('op',ord.indexOf(j)<op));
     $('.bb').innerHTML=k<4?`<p class="t">Mystery picture ${i+1}</p><p>What is it? Can you guess?</p>`:`<p class="t">${w.vi[0].toUpperCase()+w.vi.slice(1)}</p><p>How do you say it in English?</p>`;
     if(t&&k){k<4?pop():good()}}}}),nextCh,'Sang từ mới');
  hints('next','prev','esc','f')},

/* ---------- 2. từ mới ---------- */
words(){
  const all=unit.words;let W=all;
  const run=()=>{const S=[],n=W.length;let grp=[];
    W.forEach((w,i)=>{S.push(card(w,i,n));grp.push(w);
      const left=n-1-i;if((grp.length>=4&&left!==1)||!left){const g=grp.filter(x=>!x.ng);if(g.length>1){const m=mix(g);S.push(qz({k:'listen',w:m[0],o:pool(m,W.slice(0,i+1))},{t:'Nhớ nhanh'}))}grp=[]}});
    deck(S,nextCh,'Sang bảng từ',{key(c){if(c==='x'){W=mix(all);run()}}});hints('next','prev','s','v','x','esc')};run();
  function card(w,i,n){return{n:2,lab:k=>k?null:'Lật từ',again(k){if(k)say(w.w)},
    draw(k,t){const q=esc(w.cue),L=w.w.length>12||Math.max(...w.w.split(' ').map(x=>x.length))>9;
      if(!t||!k||!$('.fc'))put(`<div class="fc"><div class="flash"><div class="pic"><img src="${img(w.img)}" alt=""></div><div class="cap"></div></div><div class="tk"><img class="co" alt=""><div class="bb"></div></div></div>`,'pop0');
      $('.flash').classList.toggle('open',!!k);$('.tk .co').src=art(k?'co-nhay-mat':'co-chi-bang');
      $('.cap').innerHTML=k?`<div class="${t?'pop':''}"><span class="word t ${L?'lg':''}">${esc(w.w)}</span><span class="ipa">${w.ipa}</span><button class="spk" aria-label="Nghe lại">${SVG.snd}</button></div>`:`<span class="q">?</span>`;
      const b=$('.spk');if(b)b.onclick=()=>say(w.w);
      $('.bb').innerHTML=`<p class="t">${blank(q,k?esc(w.w):null)}</p>`+(k&&vi?`<p class="vi">${w.vi}</p><p class="exm">${w.ex}<small>${w.exv}</small></p>`:'');
      if(t&&k)say(w.w)}}}},

/* ---------- 3. bảng từ ---------- */
board(){
  const W=unit.words,n=W.length,cols=n<=8?4:n<=10?5:n<=12?4:5;let at=-1,hide=false;
  const e=put(`<div class="board full"><div class="sum" style="--cols:${cols}">${W.map((w,i)=>`<button class="sw" data-i="${i}"><img src="${img(w.img)}" alt=""><span><span class="t">${esc(w.w)}</span><span class="ipa">${w.ipa}</span><span class="v"${vi?'':' hidden'}>${w.vi}</span></span></button>`).join('')}</div></div>`);
  const sp=i=>{at=i;$$('.sw',e).forEach((x,j)=>x.classList.toggle('on',j===i));if(i>=0)say(W[i].w);bar(i<n-1?(i<0?(hide?'Đoán từng từ':'Đọc từng từ'):'Từ tiếp'):hide?'Chơi game':'Giấu chữ, tự nhớ',i>=0?`${i+1} / ${n}`:hide?'Tự nhớ':`${n} từ`,i>=0||hide)};
  const hd=v=>{hide=v;e.classList.toggle('hideW',v);sp(-1)};
  $$('.sw',e).forEach(b=>b.onclick=()=>sp(+b.dataset.i));hints('next','prev','s','v','h','esc');sp(-1);
  scr={next(){at<n-1?sp(at+1):hide?nextCh():hd(true)},prev(){if(at>=0)sp(at-1);else if(hide)hd(false)},again(){if(at>=0)say(W[at].w)},onVi(){$$('.v',e).forEach(x=>x.hidden=!vi)},key(k){if(k==='h')hd(!hide)}}},

/* ---------- 4. game ---------- */
async game(){
  const my=ch;hints('esc','f');bar('Sang mẫu câu','',false);scr={next:nextCh};
  if(!G)try{const r=await fetch(ROOT+'data/vocab/games.json');G=(await r.json()).games.filter(g=>g.kind!=='reading'&&!g.fixed)}catch(e){}
  if(ch!==my||!unit)return;
  if(!G)return put('<div class="board"><p class="t" style="font-size:calc(var(--u)*2.6)">Chưa tải được danh sách game. Cô kiểm tra mạng rồi bấm lại chặng Game nhé.</p></div>');
  const tm=g=>/đội|cả lớp/i.test((g.tags||[]).join(' ')),R=[['Cả lớp chia đội',G.filter(tm)],['Nhìn hình đoán từ',G.filter(g=>!tm(g))]].filter(x=>x[1].length);
  put(`<div class="shelf">${R.map(([h,l])=>`<section><h2 class="T s">${h}</h2><div class="rowg">${l.map(g=>`<button class="gm" data-i="${G.indexOf(g)}" title="${esc(g.desc)}"><img src="${ROOT+g.posterImg}" alt=""><span class="t">${esc(g.title.split(' – ').pop())}</span></button>`).join('')}</div></section>`).join('')}</div>`);
  $$('.gm').forEach(b=>b.onclick=()=>play(G[+b.dataset.i]))},

/* ---------- 5. mẫu câu: nghe → mẫu câu → thử ngay → em nói, cho từng lesson ---------- */
gram(){
  const S=[],SG=['Nghe','Mẫu câu','Thử ngay','Em nói'];let li=0;
  const crumbs=(l,s)=>`<div class="cr"><b>Lesson ${l+1}</b>${SG.map((x,i)=>`<span class="${i===s?'on':i<s?'dn':''}">${x}</span>`).join('')}</div>`;
  const dlg=(l,seg,x,no)=>({n:2,lab:k=>k?null:'Nghe trả lời',again:k=>say(k?x.a:x.q),
    draw(k,t){put(`<div class="dl">${crumbs(l,seg)}<div class="ds2"><div class="side a">${A('pet-dog','pt')}<div class="bub">${x.q}</div></div><div class="pic pol"><img src="${img(x.img)}" alt=""></div><div class="side b">${A(pet(),'pt')}<div class="bub ${k?(t?'pop':''):'wait'}">${k?x.a:'…'}</div></div></div>${k&&vi&&x.vi?`<p class="tip mid">${x.vi}</p>`:''}</div>`);if(t)say(k?x.a:x.q)}});
  unit.les.forEach((L,l)=>{const ex=L.ex,r=L.rule;
    S.push(dlg(l,0,ex[0]),dlg(l,0,ex[1]));
    S.push({n:2+(r.tip?1:0),again:()=>say(ex[0].q),lab:k=>k===0?'Xem câu trả lời':null,draw(k,t){const c=n=>k>=n?(t&&k===n?'rise':''):'wait';
      put(`<div class="board">${crumbs(l,1)}<div class="bd-in gr"><h2 class="t">${r.h}</h2><div class="pt2"><span class="who">Hỏi</span><div><div class="line">${chips(r.q)}</div><p class="vi">${r.qv}</p></div></div><div class="pt2 an ${c(1)}"><span class="who">Đáp</span><div>${r.a.map((a,j)=>`<div class="line">${chips(a)}${r.av[j]?`<span class="vi">${r.av[j]}</span>`:''}</div>`).join('')}</div></div>${r.tip?`<p class="tip ${c(2)}">${r.tip}</p>`:''}</div></div>`);fit()}});
    ex.slice(2).forEach(x=>S.push(dlg(l,1,x)));
    mix(L.quick).slice(0,3).forEach((qi,j)=>S.push(qz(unit.q[qi],{top:()=>crumbs(l,2)})));
    mix(L.talk).slice(0,4).forEach((x,j)=>S.push(speak(l,x,j)))});
  function speak(l,x,j){let tm;return{n:2,lab:k=>k?null:'Xem câu mẫu',again:k=>say(k?x.a:x.q),draw(k,t){clearTimeout(tm);
     put(`<div class="dl">${crumbs(l,3)}<div class="sp"><div class="pic pol"><img src="${img(x.img)}" alt=""></div><div><p class="who2">Your turn to speak!</p><p class="t qs">${x.q}</p>${k?`<p class="t as ${t?'pop':''}">${x.a}</p>`:`<div class="ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><circle class="r2" cx="20" cy="20" r="17"/></svg>${A('ear')}</div>`}</div></div></div>`);if(t)say(k?x.a:x.q)}}}
  unit.note.forEach(s=>S.push(note(s)));
  deck(S,nextCh,'Sang luyện tập');hints('next','prev','s','v','n','p','esc')},

/* ---------- 6. luyện tập ---------- */
prac(){
  scene('island');const c={};unit.q.forEach(q=>c[q.t]=(c[q.t]||0)+1);
  const nx=RD.findIndex(r=>!r.dn);
  put(`<div class="rounds"><div class="rds">${RD.map((r,i)=>`<button class="rdc ${i===nx?'nx':''} ${r.dn?'dn':''}" data-i="${i}"><span class="no">Vòng ${i+1}</span>${A(r.a)}<span class="t">${r.n}</span><span class="d">${r.d}</span></button>`).join('')}</div>
   <div class="byt"><b>Luyện riêng từng dạng</b>${Object.keys(TY).filter(t=>c[t]).map(t=>`<button data-t="${t}">${TY[t]} <small>${c[t]}</small></button>`).join('')}</div></div>`);
  $$('.rdc').forEach(b=>b.onclick=()=>RD[+b.dataset.i].f());$$('.byt button').forEach(b=>b.onclick=()=>quiz(b.dataset.t));
  hints('next','k','esc','f');bar(nx<0?'Sang kết bài':`Vào vòng ${nx+1}`,'',false);
  scr={next(){nx<0?nextCh():RD[nx].f()},key(k){if(RD[k-1])RD[k-1].f()}}},

/* ---------- 7. kết bài ---------- */
end(){
  const S=[{n:1+unit.les.length,lab:k=>k<unit.les.length?null:'Nhận cúp',again(k){const l=unit.les[Math.max(0,k-1)];say(l.ex[0].a)},draw(k,t){
     put(`<div class="cover">${A('co-reo-ho','co')}<div class="board"><h1 class="T">Hôm nay em đã làm được</h1><ul class="rec"><li>${A('i2')}<span>Nói được <b>${unit.words.length} từ</b> mới</span></li>${unit.les.map((l,i)=>`<li class="${k>i?(t&&k===i+1?'rise':''):'wait'}">${A('i5')}<span><b>${l.ex[0].q}</b><br>${l.ex[0].a}</span></li>`).join('')}</ul></div>${A(pet(),'pt')}</div>`);if(t&&k)say(unit.les[k-1].ex[0].q)}},
   {n:1,lab:()=>'Về bản đồ',draw(k,t){for(let i=0;i<7;i++)done.add(i);road();put(`<div class="podium">${A('co-an-mung','co pop')}<div class="tro">${A('i7','pop')}<h1 class="T">Giỏi lắm!</h1><p class="st">${A('star')}<b>${stars}</b> ngôi sao</p><p class="tip">Về nhà: mở bài ôn tập Unit ${unit.n} trên Little Sprout English và làm lại nhé.</p></div>${A(pet(),'pt pop')}</div>`);if(t){win();confetti()}}}];
  deck(S,home,'Về bản đồ',{count:()=>''});hints('next','prev','esc','f')}
};

/* ---------- game của website ---------- */
let G=window.GAMES||null;   // bản xem trước nhúng sẵn danh sách; trên website thì đọc games.json
function play(g){
  hush();const items=unit.words.filter(w=>!w.ng).map(w=>({w:w.w,vi:w.vi,ipa:w.ipa,ex:w.ex,img:new URL(img(w.img),document.baseURI).href}));
  const set=JSON.stringify({title:`Unit ${unit.n} · ${unit.title}`,items,mcq:[]});try{sessionStorage.setItem('lse_custom_set',set)}catch(e){}
  main.innerHTML='<div class="play"></div>';const f=document.createElement('iframe');f.name=set;f.title=g.title;f.allow='autoplay; fullscreen';f.src=ROOT+g.file+'?set=custom'+(g.v?'&v='+g.v:'');
  f.onload=()=>f.focus();$('.play').append(f);keys.innerHTML='';bar('Sang mẫu câu',g.title.split(' – ').pop(),true,'Chọn game khác');
  scr={next:nextCh,prev:()=>RUN.game(),esc:()=>RUN.game()}}

/* ---------- mẫu câu và ghi nhớ ---------- */
const chips=a=>a.map(x=>/^[.?!]$/.test(x)?`<span class="chip p">${x}</span>`:x[0]==='*'?`<span class="chip x">${x.slice(1)}</span>`:`<span class="chip">${x}</span>`).join('');
function note(s){const n=s.t==='fix'?s.items.length*2:s.rows?s.rows.length:s.items.length;
  const again=k=>{if(s.t==='fix')say(s.items[k>>1][1]);if(s.rows)say(s.rows[k][2])};
  return{n,again,draw(k,t){const c=j=>k>=j?(t&&k===j?'rise':''):'wait';let h;
    if(s.t==='fix')h=`<h2 class="t">Which sentence is correct?</h2><div class="fxs ${s.items.length>2?'c2':''}">`+s.items.map((x,j)=>`<div class="fx ${c(j*2)}"><p class="bad t"><span class="mk n">✗</span>${k>j*2?`<s>${x[0]}</s>`:x[0]}</p><p class="good t ${c(j*2+1)}"><span class="mk y">✓</span>${x[1]}</p><p class="${c(j*2+1)}">${x[2]}</p></div>`).join('')+'</div>';
    else if(s.rows)h=`<h2 class="t">${s.h}</h2><div class="tb">${s.rows.map((r,j)=>`<div class="${c(j)}"><span class="t">${r[0]}</span><span class="chip">${r[1]}</span><span>${r[2]}</span></div>`).join('')}</div>`;
    else h=`<h2 class="t">${s.h}</h2>`+s.items.map((x,j)=>`<p class="tip lgx ${c(j)}">${x}</p>`).join('');
    put(`<div class="board"><div class="cr"><b>Ghi nhớ</b></div><div class="bd-in gr">${h}</div></div>`);fit();if(t&&(s.rows||k%2&&s.t==='fix'))again(k)}}}

/* ---------- câu hỏi ---------- */
const TY={choose:'Chọn đáp án',picture:'Nhìn hình',correct:'Chọn câu đúng',fill:'Điền từ',order:'Xếp câu',error:'Tìm lỗi sai',dialogue:'Hội thoại',match:'Nối câu'};
const decks={};
function take(id,p,n){const d=decks[unit.n+id]=decks[unit.n+id]||[],o=[];n=Math.min(n,p.length);while(o.length<n){if(!d.length)d.push(...mix(p.filter(q=>!o.includes(q))));o.push(d.pop())}return o}
const pool=(g,more)=>{const no=g[0].no||[],ok=w=>!no.includes(w.w),o=[...new Set(g)].filter(ok).slice(0,4);   /* g[0] là đáp án, luôn được giữ; bỏ từ có hình dễ nhầm với đáp án */ mix(more.filter(ok).filter(w=>!w.ng&&!o.includes(w))).forEach(w=>o.length<4&&o.push(w));mix(unit.words.filter(w=>ok(w)&&!w.ng&&!o.includes(w))).forEach(w=>o.length<4&&o.push(w));return mix(o)};
const vh=q=>q.vm?`<span class="vh">${q.vm}</span>`:'';   /* nghĩa tiếng Việt của câu, chỉ hiện khi bật phím V */
const listenQ=w=>({k:'listen',w,o:pool([w],unit.words)});
/* vẽ một câu vào khung; trả về R {done, ok, reveal, key, enter}; cb chạy khi câu xong */
function ask(q,host,cb,o={}){
  const R={done:false,ok:false};hush();
  const pics=q.subj?q.subj.map(s=>'u7-'+s.toLowerCase().replace(/ /g,'-')):q.img?[q.img]:[];
  const ps=q.ps?(q.ps[0]==='<'?q.ps:q.ps.split('\n').map(l=>`<p>${l.replace(/^([A-Z][a-z]*:)/,'<b>$1</b>')}</p>`).join('')).replace(/_{3}/,'<span class="q9 hole">&nbsp;?&nbsp;</span>'):'';
  const side=pics.length||ps?`<div class="side2">${pics.map(p=>`<div class="pic"><img src="${img(p)}" alt=""></div>`).join('')}${ps?`<div class="ps">${ps}</div>`:''}</div>`:'';
  const L=(q.pr||'').replace(/<[^>]+>/g,'').length;
  host.innerHTML=`${o.top?o.top():''}<div class="bd-in ex ${side?'two':''}">${side}<div class="qq"><div class="pr t ${L>46||ps?'m':''}"></div><div class="bd"></div><div class="why wait"><span></span></div></div></div>`;
  const P=$('.pr',host),B=$('.bd',host),Y=$('.why',host);let tried=false;
  const miss=()=>{tried=true;bad()};
  const fin=shown=>{if(R.done)return;R.done=true;R.ok=!tried&&!shown;R.oral=!tried&&!!shown;R.shown=!!shown;if(!shown)good();
    Y.innerHTML=(R.ok?A('star'):'')+`<span>${q.k==='listen'?`<b>${q.w.w}</b> ${q.w.vi}`:q.why}</span>`;Y.classList.remove('wait');Y.classList.add('rise');if(document.activeElement.tagName==='INPUT')document.activeElement.blur();fit();
    const s=q.k==='listen'?q.w.w:q.say;if(s)setTimeout(()=>{if(host.isConnected&&Y.isConnected)say(s)},shown?0:350);cb&&cb(R)};
  KIND[q.k](q,P,B,{miss,done:fin,R});fit();
  R.again=()=>say(q.k==='listen'?q.w.w:R.done?q.say:'');return R}
const doNext=R=>{if(R.done)return false;if(R.enter&&R.enter())return true;R.reveal();return true};
/* câu hỏi thành một trang trong deck */
function qz(q,o={}){let R;return{n:1,lab:()=>R&&!R.done?'Xem đáp án':null,draw(){const h=put('<div class="board"></div>');R=ask(q,h,r=>{if(r.ok)star(1);scr&&scr.lab&&scr.lab()},{top:o.top||(o.t?()=>`<div class="cr"><b>${o.t}</b></div>`:null)})},next:()=>doNext(R),again:()=>R.again(),key(k){if(!R.done&&R.key)R.key(k)}}}

const clean=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.?!]+$/,'').trim();
const again_=(e)=>{e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')};
const KIND={
 listen(q,P,B,{miss,done,R}){
  P.innerHTML=`<button class="bigs" aria-label="Nghe">${SVG.snd}</button><span>Listen and choose the right picture.</span>`;P.classList.add('lis');$('.bigs',P).onclick=()=>say(q.w.w);
  B.innerHTML=`<div class="pics">${q.o.map((w,j)=>`<button><i>${j+1}</i><img src="${img(w.img)}" alt=""><span class="t"></span></button>`).join('')}</div>`;
  const b=$$('button',B),a=q.o.indexOf(q.w),ok=s=>{b.forEach((x,j)=>$('.t',x).textContent=q.o[j].w);b[a].classList.add('ok');done(s)};
  b.forEach((x,j)=>x.onclick=()=>{if(R.done||x.classList.contains('bad'))return;j===a?ok():(x.classList.add('bad'),miss(),setTimeout(()=>!R.done&&x.isConnected&&say(q.w.w),450))});
  R.reveal=()=>ok(true);R.key=k=>{const x=b[k-1];if(x)x.click()};setTimeout(()=>B.isConnected&&!R.done&&say(q.w.w),500)},
 mc(q,P,B,{miss,done,R}){
  P.innerHTML=blank(q.pr);const o=mix(q.o),lg=Math.max(...o.map(x=>x.length));
  B.innerHTML=`<div class="op ${lg<=22&&(o.length!==3||lg<=12)?'c'+(o.length===3?3:2):''}">${o.map((x,j)=>`<button class="o${j}"><i>${j+1}</i><span>${esc(x)}</span></button>`).join('')}</div>`;
  const b=$$('button',B),ans=o.indexOf(q.o[0]);
  const ok=sh=>{b[ans].classList.add('ok');const h=$('.hole')||$('.q9',P);if(h){h.classList.remove('hole');h.textContent=q.o[0]}done(sh)};
  b.forEach((x,j)=>x.onclick=()=>{if(R.done||x.classList.contains('bad'))return;if(j===ans)ok();else{x.classList.add('bad');miss()}});
  R.reveal=()=>ok(true);R.key=k=>{const x=b['1234'.indexOf(k)]||b['abcd'.indexOf(k)];if(x)x.click()}},
 fill(q,P,B,{miss,done,R}){
  let n=0;P.innerHTML=q.pr.replace(/\n/g,'<br>').replace(/_{2,}/g,()=>`<input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ô trống" style="--w:${Math.max(4,q.a[n++].length)}">`);
  const I=$$('input',P);
  B.innerHTML=q.bank?`<div class="toks">${mix(q.bank).map((x,j)=>`<button class="tok"><span class="num">${j+1}</span>${esc(x)}</button>`).join('')}</div>`:(q.vi?`<p class="exm">${q.vi}</p>`:'')+vh(q);
  const chk=()=>{let all=true;I.forEach((e,j)=>{if(clean(e.value)===clean(q.a[j])){e.value=q.a[j];e.classList.add('ok');e.readOnly=true}else{all=false;if(e.value)again_(e)}});
    if(all)done();else{miss();const e=I.find(e=>!e.readOnly);e.focus();e.select()}};
  const T=$$('.tok',B);T.forEach(t=>t.onclick=()=>{if(R.done)return;const e=I.find(e=>!e.readOnly);if(!e)return;e.value=t.lastChild.textContent;chk()});
  if(q.bank)R.key=k=>{const t=T[k-1];if(t)t.click()};
  R.enter=()=>{const o=I.filter(e=>!e.readOnly);if(!o.some(e=>e.value.trim()))return false;const nx=o.find(e=>!e.value.trim());if(nx&&document.activeElement!==nx){nx.focus();return true}chk();return true};
  R.reveal=()=>{I.forEach((e,j)=>{e.value=q.a[j];e.classList.add('ok');e.readOnly=true;e.blur()});done(true)};
  if(!q.bank)setTimeout(()=>I[0]&&I[0].isConnected&&I[0].focus({preventScroll:true}),60)},
 order(q,P,B,{miss,done,R}){
  P.innerHTML=q.pr+vh(q);const T=q.a.split(' ');let M;do{M=mix(T.map((w,j)=>({w,j})))}while(T.length>1&&M.every((x,j)=>x.w===T[j]));
  B.innerHTML='<div class="ord"><div class="slot"></div><div class="toks"></div></div>';const S=$('.slot',B),K=$('.toks',B);
  const tk=M.map((x,j)=>{const b=document.createElement('button');b.className='tok';b.innerHTML=`<span class="num">${j+1}</span>${esc(x.w)}`;b.w=x.w;b.onclick=()=>{if(R.done)return;(b.parentNode===K?S:K).append(b);pop();if(!K.children.length)chk()};K.append(b);return b});
  const chk=()=>{const L=[...S.children];if(L.every((b,j)=>b.w===T[j])){L.forEach(b=>b.classList.add('ok'));done()}else{miss();again_(S);let c=0;while(L[c].w===T[c])c++;setTimeout(()=>{if(!R.done)L.slice(c).forEach(b=>K.append(b))},500)}};
  R.reveal=()=>{const l=tk.slice();T.forEach(w=>{const b=l.splice(l.findIndex(b=>b.w===w),1)[0];S.append(b);b.classList.add('ok')});done(true)};
  R.key=k=>{const b=tk[+k-1];if(b)b.click();if(k==='Backspace'&&S.lastChild)S.lastChild.click()}},
 err(q,P,B,{miss,done,R}){
  P.classList.add('m');P.textContent='Find the wrong word in this sentence:';const [w,f]=q.w,re=new RegExp(`(^|\\s)(${w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})(?=[\\s.?!,]|$)`),m=re.exec(q.pr),p=m.index+m[1].length;
  const seg=s=>s.split(/\s+/).filter(Boolean).map(x=>({x}));const parts=[...seg(q.pr.slice(0,p)),{x:w,hit:1,tail:(q.pr.slice(p+w.length).match(/^[.?!,]+/)||[''])[0]}];
  parts.push(...seg(q.pr.slice(p+w.length+parts[parts.length-1].tail.length)));
  B.innerHTML=`<div class="line">${parts.map(x=>`<span><button class="ew" data-h="${x.hit||''}">${esc(x.x)}</button>${x.tail?`<span class="ew" style="padding:0">${x.tail}</span>`:''}</span>`).join('')}</div>`;
  const E=$$('button.ew',B),h=E.find(e=>e.dataset.h);
  const ok=s=>{h.classList.add('hit');h.insertAdjacentHTML('afterend',` <span class="fixw pop" style="display:inline-block">${esc(f)}</span>`);done(s)};
  E.forEach(e=>e.onclick=()=>{if(R.done)return;if(e===h)ok();else{again_(e);miss()}});
  R.reveal=()=>ok(true);R.key=k=>{const e=E[+k-1];if(e)e.click()}},
 match(q,P,B,{miss,done,R}){
  P.classList.add('m');P.innerHTML=q.pr;const p=q.p;let o;do o=mix(p.map((_,j)=>j));while(p.length>1&&o.every((x,j)=>x===j));
  B.innerHTML=`<div class="mt">${p.map((x,j)=>`<button class="half" data-l="${j}"><span class="num">${j+1}</span>${esc(x[0])}</button><button class="half" data-r="${o[j]}"><span class="num">${'ABCDEFGH'[j]}</span>${esc(p[o[j]][1])}</button>`).join('')}</div>`;
  let sel=null,left=p.length,c=0;const hue=['#CFF3DF','#FFE7B8','#DDD2FB','#CBE8FB','#FFD3DF','#E4F2B9'];
  const pair=(a,b)=>{const h=hue[c++%6];[a,b].forEach(x=>{x.style.background=h;x.dataset.ok=1;x.classList.remove('sel')});$('.num',b).textContent=$('.num',a).textContent;sel=null;left--};
  $$('.half',B).forEach(b=>b.onclick=()=>{if(R.done||b.dataset.ok)return;if(b.dataset.l!=null){if(sel)sel.classList.remove('sel');sel=b;b.classList.add('sel');return}
    if(!sel)return;if(p[+sel.dataset.l][1]===p[+b.dataset.r][1]){pair(sel,b);if(left)good();else done()}else{miss();again_(b)}});
  R.reveal=()=>{while(left){const a=$$('[data-l]',B).find(x=>!x.dataset.ok),b=$$('[data-r]',B).find(x=>!x.dataset.ok&&p[+x.dataset.r][1]===p[+a.dataset.l][1]);pair(a,b)}done(true)};
  R.key=k=>{const l=$$('[data-l]',B)[+k-1]||$$('[data-r]',B)['abcdefgh'.indexOf(k)];if(l)l.click()}}
};

/* ---------- bốn vòng luyện tập ---------- */
const back=i=>()=>{hush();if(i!=null)RD[i].dn=true;hash('u'+unit.n+'-prac');RUN.prac()};
const RD=[
 {n:'Tai ai thính',a:'ear',d:'Nghe từ, chọn đúng hình',f(){scene('stage');const W=take('ls',unit.words.filter(w=>!w.ng),8);deck(W.map(w=>qz(listenQ(w),{t:'Tai ai thính'})),fin(0),'Xong vòng 1');hints('next','n','s','p','esc')}},
 {n:'Đào kho báu',a:'chest',d:'Chọn ụ cát, trả lời để đào',f:dig},
 {n:'Đoàn tàu câu',a:'plush1',d:'Xếp câu, điền từ để đón bạn lên tàu',f:train},
 {n:'Đua ngựa',a:'horse1',d:'Chia đội, trả lời để ngựa chạy',f:race}];
function fin(i,extra=''){return()=>{hush();win();confetti();put(`<div class="intro">${A('co-reo-ho','co pop')}<div class="say2"><p class="no">Xong vòng ${i+1}</p><h1 class="T">Tuyệt vời!</h1><p>${extra||`Em đang có <b>${stars}</b> ngôi sao`}</p></div>${A('star','big pop')}</div>`);hints('next','esc');bar('Tiếp tục','',false);const b=back(i);scr={next:b,esc:b}}}
function quiz(t){scene('stage');const Q=take(t,unit.q.filter(q=>q.t===t),10);
  deck(Q.map(q=>qz(q,{t:TY[t]})),()=>{win();confetti();back()()},'Xong');scr.esc=back();hints('next','prev','k','s','esc')}

/* vòng 2: đảo kho báu, 9 ụ cát */
function dig(){scene('island');
  const p=unit.q.filter(q=>q.k==='mc'),Q=take('dg',p,9),PZ=mix([['gem',3],['chest',3],['crown',2],['shell',1],['shell',1],['bag',2],['parrot',2],['shovel',1],['crab',0]]),st=Array(9).fill(0);let sc=0;
  const view=(hot=-1)=>{put(`<div class="isl"><p class="cnt">${A('bag')}<b>${sc}</b></p><div class="mds">${Q.map((_,j)=>`<button class="md ${st[j]?'dg':''}" data-j="${j}"${st[j]?' disabled':''}>${A((st[j]?'hole':'mound')+(j%3+1))}${st[j]?(st[j]>0?A(PZ[j][0],'pz '+(j===hot?'jump':'')):''):`<b>${j+1}</b>`}</button>`).join('')}</div>${hot>=0?`<p class="got pop T s">${st[hot]<0?'Hố trống, thử ụ khác nhé!':PZ[hot][1]?'+'+PZ[hot][1]:'Cua kẹp! Không có gì rồi'}</p>`:''}</div>`);
    $$('.md:not(.dg)').forEach(b=>b.onclick=()=>go(+b.dataset.j));const l=st.findIndex(x=>!x);
    hints('next','k','esc');bar(l<0?'Xong vòng 2':'Đào ụ '+(l+1),`${st.filter(Boolean).length} / ${Q.length}`,false);
    scr={next(){l<0?fin(1,`Cả lớp đào được <b>${sc}</b> điểm kho báu`)():go(l)},key(k){if(k>=1&&k<=Q.length&&!st[k-1])go(k-1)},esc:back()}};
  const go=j=>{pop();const h=put('<div class="board pop0"></div>');let R=ask(Q[j],h,r=>{if(r.ok)star(1);lb()},{top:()=>`<div class="cr"><b>Ụ cát số ${j+1}</b></div>`});
    const lb=()=>bar(R&&R.done?'Đào lên':'Xem đáp án',`${st.filter(Boolean).length+1} / ${Q.length}`,false);lb();hints('next','n','s','p','esc');
    scr={next(){if(doNext(R))return;hush();const g=!R.shown||R.oral;st[j]=g?1:-1;if(g)sc+=PZ[j][1];view(j);g&&PZ[j][1]?win():bad()},key(k){if(!R.done&&R.key)R.key(k)},again:()=>R.again(),esc:()=>view()}};
  view()}

/* vòng 3: đoàn tàu, mỗi câu xong thêm một toa */
function train(){scene('meadow');
  const w=unit.q.filter(q=>['order','fill','err','match'].includes(q.k)||q.t==='error'),by=k=>w.filter(q=>q.t===k);
  const Q=mix([...take('t1',by('order'),3),...take('t2',by('fill'),2),...take('t3',by('error'),1),...take('t4',by('match'),1)]);while(Q.length<7)Q.push(...take('t5',by('order'),7-Q.length));
  let i=0,on=[],R;const PL=mix([1,2,3,4,5,6,7,8,9,10]);
  const tr=()=>`<div class="trk"><div class="trn"><span class="loco"><i class="ch"></i><i class="cb">${A(pet())}</i><i class="bo"></i><i class="w"></i><i class="w b"></i></span>${on.map((o,j)=>`<span class="car c${j%4} ${j===on.length-1?'nw':''}">${o?A('plush'+PL[j]):''}<i class="w"></i><i class="w b"></i></span>`).join('')}</div></div>`;
  const show=()=>{const e=put(`<div class="trv"><div class="board"></div>${tr()}</div>`);on.length&&$('.nw',e)&&$('.nw',e).classList.remove('nw');
    R=ask(Q[i],$('.board',e),r=>{if(r.ok)star(1);on.push(!r.shown||r.oral?1:0);$('.trk',e).outerHTML=tr();lb()},{top:()=>`<div class="cr"><b>Toa số ${i+1}</b></div>`});lb()};
  const lb=()=>bar(R&&R.done?(i<Q.length-1?'Toa tiếp':'Tàu chạy!'):'Xem đáp án',`${i+1} / ${Q.length}`,false);
  scr={next(){if(doNext(R))return;hush();if(i<Q.length-1){i++;show()}else{const n=on.filter(Boolean).length;put(`<div class="trv run"><h1 class="T">Tu tu! Tàu chạy rồi!</h1>${tr()}</div>`);win();bar('Xong vòng 3','',false);scr={next:fin(2,`Tàu đón được <b>${n}</b> bạn thú bông`),esc:back()}}},key(k){if(!R.done&&R.key)R.key(k)},again:()=>R.again(),esc:back()};
  hints('next','k','s','esc');show()}

/* vòng 4: đua ngựa theo đội */
let NT=2;
function race(){scene('meadow');const GOAL=4,NM=['Đỏ','Xanh dương','Xanh lá','Cam'];let pos=[0,0,0,0],turn=0,all=unit.q.filter(q=>q.k==='mc'||q.k==='order'),n=0;
  const view=(mv,msg)=>{const wn=pos.slice(0,NT).findIndex(p=>p>=GOAL);
    put(`<div class="rc"><div class="hd2"><h1 class="T s">${wn>=0?`Đội ${NM[wn]} về nhất!`:msg||`Lượt của đội ${NM[turn]}`}</h1>${n?'':`<div class="nt"><span>Số đội</span>${[1,2,3,4].map(x=>`<button class="${x===NT?'on':''}" data-x="${x}">${x}</button>`).join('')}</div>`}</div><div class="lanes">${pos.slice(0,NT).map((p,j)=>`<div class="lane l${j} ${j===turn&&wn<0?'tn':''}"><span class="nm t">${NM[j]}</span><div class="tr">${Array(GOAL).fill('<i></i>').join('')}<span class="hs" style="left:${(mv===j?p-1:p)/GOAL*100}%">${A('horse'+[1,2,3,4][j])}</span></div>${A('flag','fl')}</div>`).join('')}</div></div>`);
    if(mv!=null)requestAnimationFrame(()=>requestAnimationFrame(()=>{const h=$$('.hs')[mv];if(h){h.style.left=pos[mv]/GOAL*100+'%';h.classList.add('run')}}));
    $$('.nt button').forEach(b=>b.onclick=()=>{NT=+b.dataset.x;turn=0;view()});
    if(wn>=0){win();confetti();bar('Xong vòng 4','',false);hints('next','esc');scr={next:fin(3,`Chúc mừng đội <b>${NM[wn]}</b>!`),esc:back()}}
    else{bar('Nhận câu hỏi',n?`Câu ${n+1}`:'',false);hints(...n?['next','esc']:['next','t','esc']);scr={next:q,esc:back(),key(k){if(!n&&k==='t'){NT=NT%4+1;turn=0;view()}}}}};
  const q=()=>{const h=put('<div class="board pop0"></div>');n++;const R=ask(take('rc',all,1)[0],h,r=>{if(r.ok)star(1);lb()},{top:()=>`<div class="cr"><b class="l${turn}">Đội ${NM[turn]}</b></div>`});
    const lb=()=>R&&R.oral?bar('Đúng, ngựa chạy',`Câu ${n}`,true,'Sai, đứng yên'):bar(R&&R.done?'Về đường đua':'Xem đáp án',`Câu ${n}`,false);bar('Xem đáp án',`Câu ${n}`,false);hints('next','n','s','p','esc');
    const mv=g=>{hush();const t=turn;if(g)pos[t]++;turn=(turn+1)%NT;view(g?t:null,g?`Đội ${NM[t]} tiến lên!`:`Đội ${NM[t]} đứng yên, đến đội ${NM[turn]}`);if(g)tone([392,523,392,523],.09)};
    scr={next(){if(!doNext(R))mv(R.ok||R.oral)},prev(){if(R.oral)mv(false)},key(k){if(!R.done&&R.key)R.key(k)},again:()=>R.again(),esc:back()}};
  view()}

/* ---------- phím và nút ---------- */
const next=()=>scr&&scr.next&&scr.next(),prev=()=>scr&&scr.prev&&!prevB.hidden&&scr.prev();
const esc_=()=>{hush();if(scr&&scr.esc)scr.esc();else if(unit)home()};
function full(){const d=document;if(d.fullscreenElement)d.exitFullscreen();else{const e=d.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;if(f)try{const r=f.call(e);r&&r.catch&&r.catch(()=>{})}catch(x){}}}
function setVi(){vi=!vi;document.body.classList.toggle('vi-on',vi);$('#vi').classList.toggle('on',vi);$('#vi').setAttribute('aria-pressed',vi);if(scr&&scr.onVi)scr.onVi();if($('.vh'))fit()}
function setMute(){mute=!mute;if(mute)hush();$('#snd').innerHTML=mute?SVG.off:SVG.snd;$('#snd').setAttribute('aria-pressed',mute)}
goB.onclick=()=>{next();goB.blur()};prevB.onclick=()=>{prev();prevB.blur()};
$('#home').innerHTML=SVG.home;$('#home').onclick=()=>{home();window.focus()};$('#stars').insertAdjacentHTML('afterbegin',A('star'));
$('#stars').onclick=()=>{star(1);good()};$('#full').innerHTML=SVG.full;$('#full').onclick=full;$('#snd').innerHTML=SVG.snd;$('#snd').onclick=setMute;$('#vi').onclick=setVi;
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('#full').hidden=true;
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const k=e.key,typing=e.target.tagName==='INPUT'&&!e.target.readOnly;
  if(k==='Enter'){e.preventDefault();if(!e.repeat)next();return}
  if(k==='Escape'){if(!document.fullscreenElement)esc_();return}
  if(k==='PageDown'){e.preventDefault();return next()}
  if(k==='PageUp'){e.preventDefault();return prev()}
  if(typing)return;
  if(k===' '||k==='ArrowRight'){e.preventDefault();if(!e.repeat)next();return}
  if(k==='ArrowLeft'){e.preventDefault();return prev()}
  const l=k.toLowerCase();
  if(l==='s'||l==='r'){hush();scr&&scr.again&&scr.again()}
  else if(l==='v')setVi();else if(l==='f')full();else if(l==='m')setMute();else if((k==='+'||k==='=')&&unit){star(1);good()}
  else if(scr&&scr.key&&(/^[1-9a-ehxt]$|^backspace$/.test(l)||l==='0'&&!unit))scr.key(k==='Backspace'?k:l)
});
document.body.classList.remove('wait0');
function boot(){const h=/^#u(\d+)(?:-(\w+))?/.exec(location.hash);if(h&&U.some(u=>u.n===+h[1])){const i=CH.findIndex(c=>c.k===h[2]);pick(+h[1],i<0?0:i)}else home()}
if(PK){addHubs(window.HUBS||[]);boot()}
else{let up=false;const m=fetch(ROOT+'data/manifest.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{addHubs(HUB.list(j,U.map(u=>u.n)));if(up&&!unit&&!want)home()}).catch(()=>{});
  Promise.race([m,new Promise(r=>setTimeout(r,3000))]).then(()=>{up=true;boot()})}   // mạng chậm thì hiện 7 unit có sẵn trước, unit mới hiện thêm sau
if(PK)load('pack-art.js').catch(()=>{});
window.focus();
})();
