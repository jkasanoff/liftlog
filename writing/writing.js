/* Writing side of Lift Log. Self-contained: see writing/README.md to remove it. */
(()=>{
const LL=window.LL;if(!LL)return;
const {snd,haptic,hw,stamp,toast,esc,pad,today,HOUR}=LL;
const KEY='llwrite1',DB=()=>LL.dbUrl('writing'),pass=()=>LL.sCode()||ls('llwpass'),Q=new URLSearchParams(location.search);
const LEN=(+Q.get('wt')||600)*1000,FLEN=(+Q.get('ft')||180)*1000,SLEN=(+Q.get('st')||1200)*1000,SONGDAY='2026-12-27',isF=()=>W.cur&&W.cur.m==='f',isS=()=>W.cur&&W.cur.m==='s',len=()=>isF()?FLEN:isS()?SLEN:LEN,fld=()=>isF()?'fw':isS()?'song':'txt';
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}};
let W=null;try{W=JSON.parse(ls(KEY))}catch(e){}
if(!W||!W.days)W={v:1,t:0,days:{},cur:null};
const $=s=>document.querySelector(s),D=s=>new Date(s+'T12:00');
const fd=(s,o)=>D(s).toLocaleDateString(undefined,o||{weekday:'short',month:'short',day:'numeric'});
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());

const list=()=>Object.keys(W.days).sort();
const doneT=()=>W.days[today()];
function runs(){const o=[];let r=0,p=null;for(const k of list()){r=p&&Math.round((D(k)-D(p))/864e5)===1?r+1:1;o.push([k,r]);p=k}return o}
function streak(){const r=runs();if(!r.length)return 0;const l=r[r.length-1];return Math.round((D(today())-D(l[0]))/864e5)<=1?l[1]:0}
const best=()=>Math.max(0,...runs().map(x=>x[1]));
const running=()=>W.cur&&W.cur.start;
function cur(){
  if(running())return W.cur;
  if(!W.cur||W.cur.date!==today())W.cur={date:today(),txt:'',warm:0,t:0};
  return W.cur;
}
function store(){W.t=Date.now();ls(KEY,JSON.stringify(W))}
let st=0;function save(ms){store();ls('llwdirty','1');clearTimeout(st);st=setTimeout(sync,ms||1200)}

/* sync: dates are stored openly, all text is encrypted with the passphrase */
const enc=new TextEncoder(),b64=u=>{let s='';new Uint8Array(u).forEach(b=>s+=String.fromCharCode(b));return btoa(s)},ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const kc={};async function mkKey(p,salt){const id=p+salt;if(kc[id])return kc[id];const b=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']);return kc[id]=await crypto.subtle.deriveKey({name:'PBKDF2',salt:ub(salt),iterations:210000,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
let syncS='',busy=false,again=false;
function merge(R){
  let ch=false;
  for(const k in R.days||{}){const a=W.days[k],b=R.days[k];if(!a||((b.t||0)>(a.t||0)&&!(a.txt&&!b.txt))){if(JSON.stringify(a)!==JSON.stringify(b)){W.days[k]=b;ch=true}}}
  if(R.cur&&!running()&&R.cur.date===today()&&!doneT()&&(R.cur.t||0)>((W.cur&&W.cur.date===today()&&W.cur.t)||0)){W.cur=Object.assign({},R.cur,{start:0});ch=true}
  if((R.pt||0)>(W.pt||0)){W.place=R.place;W.pt=R.pt;ch=true}
  return ch;
}
async function sync(){
  if(busy){again=true;return}busy=true;
  try{
    const r=await fetch(DB()+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;
    const box=await r.json()||{},pw=pass();let ch=false,ok=!box.priv;
    if(box.priv&&pw){try{const k=await mkKey(pw,box.priv.s),t=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(box.priv.i)},k,ub(box.priv.c));ok=true;ch=merge(JSON.parse(new TextDecoder().decode(t)))}catch(e){ok=false}}
    const od={};for(const k in box.days||{})od[k]={k:box.days[k],t:0};ch=merge({days:od})||ch;
    if(ch)ls(KEY,JSON.stringify(W));
    const up={},days={};for(const k in W.days)if((box.days||{})[k]!==W.days[k].k)days[k]=W.days[k].k;
    for(const k in days)up['days/'+k]=days[k];
    if(pw&&ok&&(ls('llwdirty')||!box.priv||ch)){const s=box.priv?box.priv.s:b64(crypto.getRandomValues(new Uint8Array(16))),iv=crypto.getRandomValues(new Uint8Array(12)),k=await mkKey(pw,s);up.priv={s,i:b64(iv),c:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(JSON.stringify(W))))}}
    const t0=W.t;
    if(Object.keys(up).length){const p=await fetch(DB(),{method:'PATCH',body:JSON.stringify(up)});if(!p.ok)throw 0}
    if(W.t===t0&&(!pw||ok))ls('llwdirty',null);
    syncS=!pw?'':ok?'ok':'bad';
    if(ch&&on&&!running()&&!typing())render();
  }catch(e){syncS=pass()?'off':''}
  busy=false;const el=$('#wss');if(el)el.textContent=syncTxt();
  if(again){again=false;sync()}
}
const syncTxt=()=>({ok:'On',bad:'Passphrase doesn’t match',off:'Offline'}[syncS]||(pass()?'…':'Off'));
const typing=()=>{const a=document.activeElement;return a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.closest('#wside')&&!a.classList.contains('hsw')};

/* look */
const css=document.createElement('style');css.id='wcss';css.textContent=`
:root.wr{--bg:light-dark(#ece6f4,#211d33);--card:light-dark(#fcfaff,#2f2a47);--ink:light-dark(#3d3558,#f0eafb);--mute:light-dark(#675d85,#b8b0cf);--line:light-dark(#d5cbe7,#494166);--blue:light-dark(#6a4fb0,#c5adf7);--soft:light-dark(#dfd4f3,#40366a)}
.wr #gside,.wr #bar,.wr #pad{display:none!important}:root:not(.wr) #wside{display:none}
#wside,#gside{transform-origin:50% 45vh}.fo{animation:fo .32s ease-in forwards}.fi{animation:fi .48s cubic-bezier(.2,.9,.3,1.1)}
@keyframes fo{to{transform:perspective(1200px) rotateY(90deg) scale(.88)}}@keyframes fi{from{transform:perspective(1200px) rotateY(-90deg) scale(.88)}}
#sky .side,#wsky .side{position:absolute;bottom:44px;left:max(20px,calc(50% - 260px));height:40px;border:0;border-radius:21px 18px 22px 17px;padding:0 15px 0 11px;background:light-dark(#fffaf0,#2b3347);color:light-dark(#54432f,#f6ecd6);font:500 15px var(--f);display:flex;align-items:center;gap:6px;box-shadow:0 2px 0 rgba(0,0,0,.14);z-index:3}
.side::after{content:"";position:absolute;inset:-5px}.side svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
#wsky{position:relative;height:calc(232px + env(safe-area-inset-top));overflow:hidden;background:var(--wall);color:var(--wk)}#wsky>svg{overflow:visible;position:absolute;left:0;right:0;bottom:0;width:100%;height:218px;display:block}
#wside .plq{background:#b99bf0;color:#2f2452;box-shadow:0 2px 0 #8e70c9}#wside .slot.on .plq{background:#eadffc}#wside .shelf{--n:4}
#wmap svg{display:block;width:100%;height:auto;border-radius:34px 29px 36px 28px/30px 35px 28px 34px;border:3px solid var(--line);-webkit-user-select:none;user-select:none}
.whr{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px 4px;margin:4px 0 14px}.whr button{background:none;border:0;padding:6px 0;border-radius:16px;font:600 12px/1.15 var(--f);color:var(--mute);display:flex;flex-direction:column;align-items:center;gap:4px}.whr svg{width:42px;height:42px;opacity:.45}.whr .on{background:var(--soft);color:var(--ink)}.whr .on svg{opacity:1}
#wside nav{grid-template-columns:repeat(5,minmax(0,1fr))}#wside .tab.on span,#wside .morel.on{background:#b99bf0;color:#2f2452;box-shadow:0 2px 0 #8e70c9}
#wclock small{font-size:20px;margin-left:5px;letter-spacing:0}#wclock i{font-style:normal;animation:blink 2s steps(2,jump-none) infinite}
.wr #toast{background:#b99bf0;color:#2f2452}
.fst{background:var(--sun);color:var(--sunink);border-color:transparent}.stc h2{line-height:1.2}
:root.wr body{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Cg opacity='.13'%3E%3Cg fill='%238a69cf'%3E%3Ccircle cx='24' cy='30' r='7'/%3E%3Ccircle cx='36' cy='22' r='2.500'/%3E%3Ccircle cx='15' cy='43' r='2'/%3E%3Ccircle cx='112' cy='104' r='5'/%3E%3Ccircle cx='121' cy='112' r='2'/%3E%3Cpath d='M64 128c6 7 8 10 8 14a8 8 0 0 1-16 0c0-4 2-7 8-14z' transform='translate(0 -8)'/%3E%3C/g%3E%3Cg fill='none' stroke='%239a8ab8' stroke-width='2.200' stroke-linejoin='round' stroke-linecap='round'%3E%3Cpath d='M88 22l22 6-6 24-22-6z M89 31l12 3M87 38l9 2.500'/%3E%3Cpath d='M22 86l20-5 5 18-20 6z M29 90l10-2.500M31 97l7-2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")}
.pc{background:light-dark(#fffdf6,#f6ecd6);color:#54432f;border-radius:12px 15px 11px 16px;padding:9px;margin-bottom:12px;box-shadow:0 3px 0 var(--line)}.pcp{border-radius:7px 10px 6px 9px;overflow:hidden;height:124px}.pcp svg{display:block;width:100%;height:100%}
.pcb{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 6px 4px 8px}.pcb h2{font-size:21px}.pcb p{margin:3px 0 0;font:600 15px/1.45 Nunito,sans-serif;color:#7c6847}.pcs{--ink:#54432f;display:flex;flex:none}.pcs span{width:80px;height:80px;transform:rotate(-10deg)}.pcs span+span{transform:rotate(9deg);margin-left:-13px}.pcs svg{width:100%;height:100%}.pcs .hit{animation:pch .5s cubic-bezier(.5,0,.8,.4) .4s backwards}@keyframes pch{0%{transform:rotate(16deg) scale(3);opacity:0}70%{transform:scale(.88);opacity:1}}
@media(max-width:380px){#wclock{font-size:52px!important}#wclock small{font-size:17px}}
@media(min-width:431px){#wsky{background:linear-gradient(var(--dl) 0 6px,var(--dk) 6px) bottom/100% 52px no-repeat,var(--wall)}#wsky>svg{width:min(100%,560px);margin:0 auto}}
@media(min-width:560px){.sheet{min-height:46vh;font-size:18px}.pcp{height:170px}}
.wgo{display:block;width:100%;min-height:58px;border:0;border-radius:30px;background:var(--sun);color:var(--sunink);font:600 20px var(--f);box-shadow:0 4px 0 #cfa22c}#wside .hw.wide{display:block}
.as{font:600 27px/1.2 var(--f);margin:0 0 14px}
.lnk{background:none;border:0;color:var(--mute);font:600 15px Nunito,sans-serif;min-height:46px;padding:0 8px;display:block;margin:4px auto 0}
.tm{display:flex;align-items:center;gap:16px;margin-bottom:12px}.tm b{font:600 52px/1 var(--f);font-variant-numeric:tabular-nums}.tm svg{width:46px;height:64px;flex:none}.tm .lnk{margin:0 0 0 auto}
.sheet{width:100%;min-height:290px;border:0;border-radius:9px 12px 8px 13px;padding:7px 16px 14px;background:light-dark(#fffdf6,#f4ead2) repeating-linear-gradient(transparent 0 29px,rgba(110,90,170,.2) 29px 30px);background-attachment:local;color:#3d3558;font:500 17px/30px Nunito,sans-serif;resize:none;display:block;outline:none;box-shadow:0 3px 0 var(--line)}.sheet::placeholder{color:#857a9c;opacity:1}
#wside input[type=text],#wside input[type=password]{font:600 17px Nunito,sans-serif;text-align:left}
.pg2 small{display:block;font:600 14px/1.35 Nunito,sans-serif;color:var(--mute);margin-top:2px}
.pg2{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:none;border:0;border-top:2px dotted var(--line);padding:11px 0;font:600 17px/1.25 var(--f);min-height:60px}.pg2 svg{width:42px;height:42px;flex:none}.pg2>span{flex:1}.pg2:first-of-type{border:0}
.full{white-space:pre-wrap;overflow-wrap:anywhere;font:500 16px/1.6 Nunito,sans-serif;background:var(--bg);border-radius:16px;padding:12px 14px;margin-bottom:10px}
.steam{animation:stm 3.2s ease-in-out infinite}.steam+.steam{animation-delay:1.3s}@keyframes stm{0%{transform:translateY(5px);opacity:0}40%{opacity:.7}100%{transform:translateY(-8px);opacity:0}}
`;document.head.appendChild(css);
const ic=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`,PEN='<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/>',DB1='<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>';
const TABS=[['today','Today',PEN],['stamps','Stamps','<path d="M9 13c0-3-2-4-2-6a5 5 0 0 1 10 0c0 2-2 3-2 6M5 17a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4zM5 20.5h14"/>'],['pages','Pages','<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v5h5M8.500 13h7M8.500 17h5"/>'],['recs','Records','<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 5.500H4.500c0 3.500 1.200 5 3.700 5M16 5.500h3.500c0 3.500-1.200 5-3.700 5M12 14v3.500M8.500 20h7M10 17.500h4"/>'],['map','Map','<path d="M9 5L4 7v12l5-2 6 2 5-2V5l-5 2zM9 5v12M15 7v12"/>']];
const gs=$('#gside'),el=document.createElement('div');el.id='wside';
el.innerHTML=`<div id="wsky"><svg id="room" viewBox="0 0 390 218" preserveAspectRatio="xMidYMax slice" aria-hidden="true"></svg><div class="skyt"><div id="wgreet" style="font:500 16px var(--f)"></div><div id="wclock" style="font:600 62px/1 var(--f);letter-spacing:-.5px;margin:1px 0 3px;font-variant-numeric:tabular-nums"></div><div id="wdate" style="font:500 15px var(--f)"></div></div><button class="side" data-w="flip">${ic(DB1)}Gym</button></div>
<div class="wrap"><header><div><div class="tl"><h1 id="wtitle">Writing</h1><button id="whol" data-w="hol"></button></div><div id="wmeta" style="color:var(--mute);font-size:15px;font-weight:600"></div></div><svg class="ring" viewBox="0 0 84 84" aria-hidden="true"><g id="wdots"></g><text id="wr" style="font-size:17px" x="42" y="48" text-anchor="middle"></text></svg></header>
<nav>${TABS.map(t=>`<button class="tab" data-w="tab" data-t="${t[0]}"><span>${ic(t[2])}</span>${t[1]}</button>`).join('')}</nav><div id="wpage"></div><button class="morel" data-w="tab" data-t="more" id="wmore"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.200 7.300a5.300 5.300 0 0 1-7 5.900l-6 6a2.300 2.300 0 0 1-3.300-3.300l6-6a5.300 5.300 0 0 1 5.900-7l-2.900 3 .7 3.600 3.600 .7z"/></svg>Workshop</button></div>`;
gs.after(el);
{const b=document.createElement('button');b.className='side';b.dataset.w='flip';b.id='tow';b.innerHTML=ic(PEN)+'Writing';$('#sky').appendChild(b)}

let on=false,tab='today',open=null,fresh=false,sceneK='',wasFin=false;
function room(){
  const h=HOUR(),src=LL.scene(),songs=Math.floor(list().length/7),pages=list().filter(k=>k.startsWith(today().slice(0,7))).length;
  $('#wgreet').textContent=$('#greet').textContent;$('#wclock').innerHTML=$('#clock').innerHTML;$('#wdate').textContent=$('#sdate').textContent;
  const se=(document.documentElement.className.match(/\bs-(\w+)/)||['','summer'])[1],pl=LP&&W.place&&LP.name(W.place)?W.place:'';
  const k=src+songs+pages+Math.floor(h*4)+(innerWidth>430)+se+pl;if(k===sceneK)return;sceneK=k;
  const nt=h<6||h>=19?1:h<7.5||h>=17?.5:0,wall=['#cdbfe6','#9c8bc2','#463c6b'][nt*2],st=$('#sky').style;
  const e=$('#wsky').style;e.setProperty('--wall',wall);e.setProperty('--wk',nt===1?'#fbf3e2':'#2f2750');
  const w1=['#f8f4ff','#ddd2f0','#7a6da6'][nt*2],dk=['#ad8058','#966c49','#6b4c39'][nt*2],dl=['#c89a6d','#ad8058','#83604a'][nt*2];
  let o='';const rm=pl&&LP.room(pl,{nt,se,s1:st.getPropertyValue('--s1').trim(),s2:st.getPropertyValue('--s2').trim(),drops:(src.match(/<g class="drop"[^>]*>.*?<\/g>/g)||[]).join('')});
  e.setProperty('--dk',rm?rm.dk:dk);e.setProperty('--dl',rm?rm.dl:dl);if(rm){e.setProperty('--wall',rm.wall);e.setProperty('--wk',rm.ink)}$('#room').setAttribute('preserveAspectRatio',innerWidth>430?'xMaxYMax meet':'xMidYMax slice');
  if(rm)o+=rm.back;else{
  o+=`<rect x="204" y="16" width="146" height="116" rx="15" fill="${w1}"/><svg x="213" y="25" width="128" height="98" viewBox="196 22 192 147" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${st.getPropertyValue('--s1')}"/><stop offset="1" stop-color="${st.getPropertyValue('--s2')}"/></linearGradient></defs><rect x="180" y="0" width="230" height="240" fill="url(#wg)"/>${src.replace(/id="tree"/,'').replace(/data-a="tree"|role="button"/g,'')}</svg><path d="M277 25v98M213 78h128" stroke="${w1}" stroke-width="5"/><rect x="196" y="128" width="162" height="9" rx="4.500" fill="${w1}"/>`;
  if(nt)o+=`<path d="M176 108L128 172h112z" fill="#ffe9a0" opacity="${nt===1?.26:.14}"/>`;
  o+=`<rect y="166" width="390" height="60" fill="${dk}"/><rect y="166" width="390" height="6" fill="${dl}"/>`;
  o+=`<g fill="none" stroke="#4a5670" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M144 164v-32l20-26"/></g><path d="M160 98l28 16-9 9-26-15z" fill="#f4c94a" stroke="#f4c94a" stroke-width="5" stroke-linejoin="round"/><rect x="129" y="160" width="30" height="8" rx="4" fill="#4a5670"/>`;}
  o+=`<g transform="translate(${rm?rm.px+' '+rm.dy:0})">`;
  const n=Math.min(pages,31);if(!{apt:1,plane:1}[W.place]){o+='<ellipse cx="205" cy="167" rx="25" ry="3.200" fill="#2a130c" opacity=".25"/>';for(let i=0;i<2+Math.ceil(n/2);i++)o+=`<rect x="${(184+(i*7%5)-2).toFixed(0)}" y="${(164-i*1.900).toFixed(1)}" width="42" height="3" rx="1.200" fill="${i%2?'#f0e6cf':'#fffaf0'}"/>`;}
  o+=`</g><g transform="translate(${rm?rm.sx+' '+(rm.sy??rm.dy):0})">`;
  const C=['#e2705f','#5b93d6','#74b862','#f4c94a','#a47fe0','#e58fb0'];for(let i=0;i<Math.min(songs,{apt:4,plane:6}[W.place]||12);i++){const c=Math.floor(i/6),r=i%6;o+=`<rect x="${316+c*-0+(i*5%7)-3-c*50}" y="${159-r*8}" width="${46-(i*3%8)}" height="8" rx="2.500" fill="${C[i%6]}"/><rect x="${322+(i*5%7)-3-c*50}" y="${161-r*8}" width="4" height="4" rx="1" fill="#fffaf0" opacity=".7"/>`}
  o+='</g>';
  if(rm)o+=rm.front;else o+=`<g fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".8"><path class="steam" d="M243 139q-4-5 0-9t0-9"/><path class="steam" d="M251 141q-4-5 0-9t0-8"/></g><path d="M259 151q9 0 9 6t-10 6" fill="none" stroke="#d9604a" stroke-width="4"/><rect x="235" y="146" width="25" height="21" rx="6" fill="#e2705f"/><rect x="239" y="150" width="4" height="11" rx="2" fill="#f7b3a6"/>`;
  $('#room').innerHTML=o;
}
const glass=`<svg viewBox="0 0 30 42" aria-hidden="true"><defs><clipPath id="wgt"><path d="M6 5h18c0 8-3 11-7.500 16h-3C9 16 6 13 6 5z"/></clipPath><clipPath id="wgb"><path d="M6 37h18c0-8-3-11-7.500-16h-3C9 26 6 29 6 37z"/></clipPath></defs><rect id="wh1" x="4" y="5" width="22" height="16" fill="#b99bf0" clip-path="url(#wgt)"/><rect id="wh2" x="4" y="37" width="22" height="16" fill="#b99bf0" clip-path="url(#wgb)"/><path d="M15 20v16" stroke="#b99bf0" stroke-width="1.500"/><path d="M6 5c0 8 3 11 7.500 16C9 26 6 29 6 37M24 5c0 8-3 11-7.500 16C21 26 24 29 24 37" fill="none" stroke="var(--mute)" stroke-width="2"/><path d="M3.500 4h23M3.500 38h23" stroke="var(--ink)" stroke-width="3.400" stroke-linecap="round"/></svg>`;
const WS=['<path d="M20 1.500l4.600 4 6-1 2 5.700 5.700 2-1 6 4 4.600-4 4.600 1 6-5.700 2-2 5.700-6-1-4.600 4-4.600-4-6 1-2-5.700-5.700-2 1-6-4-4.600 4-4.600-1-6 5.700-2 2-5.700 6 1z" transform="translate(1.300 -1.300) scale(.94)"/>',
'<path d="M20 2C29 13 34 18 34 25a14 14 0 0 1-28 0C6 18 11 13 20 2z"/>',
'<path d="M9 3h15l8 8v26H9z" stroke-width="3"/><path d="M24 3v8h8" fill="none" stroke="#fff" stroke-width="1.600"/>',
'<path d="M8 5h24q5 0 5 5v15q0 5-5 5H20l-8 7v-7H8q-5 0-5-5V10q0-5 5-5z" stroke-width="1"/>',
'<circle cx="20" cy="20" r="13"/><circle cx="8" cy="9" r="4.500"/><circle cx="33" cy="12" r="5.500"/><circle cx="32" cy="31" r="4"/><circle cx="11" cy="33" r="5"/><circle cx="4" cy="21" r="2.500"/>',
'<path d="M20 9Q12 4 3 6v25q9-2 17 3 8-5 17-3V6q-9-2-17 3z" stroke-width="2"/>',
'<rect x="3" y="7" width="34" height="26" rx="4"/><path d="M5 10l12 9q3 2 6 0l12-9" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.600"/>'];
const LP=window.LLP,ink=(k,t)=>{const e=W.days[k];if(LP&&e&&e.p&&LP.name(e.p))return LP.stamp(e.p,t);const w=D(k).getDay();return `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#8a69cf" stroke="#8a69cf" stroke-linejoin="round" stroke-width="0">${WS[w]}</g><text class="stx" x="20" y="${[24.700,29,29,22.700,24.700,25.500,29.500][w]}" text-anchor="middle">${t}</text></svg>`};
/* postcard: shown on both sides once gym and writing are both done */
const songOn=()=>today()>=SONGDAY,full=()=>{const d=doneT();return d&&(!songOn()||d.sd)?d:null};
const both=()=>full()&&LL.gym();
function post(hit){
  const g=both();if(!g)return '';const s=$('#sky').style;
  return `<section class="pc"><div class="pcp" style="background:linear-gradient(${s.getPropertyValue('--s1')},${s.getPropertyValue('--s2')})"><svg viewBox="0 62 390 128" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${LL.scene().replace(/id="tree"|data-a="tree"|role="button"|class="leaf new"/g,'')}</svg></div><div class="pcb"><div><h2>${fd(today())}</h2><p>${g.t}${g.m?`, ${g.m} min`:''}<br>10 minutes${full().sd?' and a song':''} written</p></div><div class="pcs"><span class="${hit==='gym'?'hit':''}">${g.s}</span><span class="${hit==='write'?'hit':''}">${ink(today(),streak()||1)}</span></div></div></section>`;
}
LL.post=post;
const first=t=>{const l=(t||'').split('\n').map(x=>x.trim()).find(Boolean)||'';return l.length>70?l.slice(0,68)+'…':l};
function lapse(){
  const r=runs();if(!r.length||doneT())return '';const [l,n]=r[r.length-1],m=Math.round((D(today())-D(l))/864e5)-1;
  return m<1?'':`<div class="lst"><span>${m===1?'Missed yesterday':`Missed: ${m} days`}</span><span>Last streak: ${n}</span><span>Best: ${best()}</span></div>`;
}
let warmNew=false;const warm=(o,st)=>`<section class="ex stc${o?' fin':''}"><div class="row"><h2 style="flex:1">Freewrite for 3 minutes</h2>${st&&!o?'<button class="chip fst" data-w="free">Start</button>':''}${hw(`<button class="chk${o?' on':''}${warmNew?' new':''}" data-w="warm" aria-pressed="${!!o}" aria-label="Freewrite done">${o?'✓':''}</button>`)}</div></section>`;
const SONG='Write one bad song, start to finish';
const WQ=[[3,'Don’t get it right, just get it written.','James Thurber, Fables for Our Time'],[3,'You can always edit a bad page. You can’t edit a blank page.','Jodi Picoult'],[3,'The first draft is just you telling yourself the story.','Terry Pratchett'],[3,'Almost all good writing begins with terrible first efforts.','Anne Lamott, Bird by Bird'],[4,'You can’t use up creativity. The more you use, the more you have.','Maya Angelou'],[5,'First forget inspiration. Habit is more dependable.','Octavia Butler, Furor Scribendi'],[6,'If I waited for perfection, I would never write a word.','Margaret Atwood'],[7,'Content dictates form. Less is more. God is in the details.','Stephen Sondheim, Finishing the Hat'],[9,'The most important thing you can do is do a lot of work.','Ira Glass'],[10,'A professional writer is an amateur who didn’t quit.','Richard Bach'],[12,'Talent is only the starting point.','Irving Berlin'],[14,'Quantity produces quality. If you only write a few things, you’re doomed.','Ray Bradbury'],[21,'Put your ass where your heart wants to be.','Steven Pressfield'],[30,'There is no greater agony than bearing an untold story inside you.','Maya Angelou']];
let letAnim=false;
function cheer(){
  const st=streak();if(st<3)return '';let w=0,sg=0;for(const k of list().slice(-st)){const e=W.days[k];w+=[e.fw,e.txt,e.song].join(' ').split(/\s+/).filter(Boolean).length;if(e.sd)sg++}
  const ex=sg>=3&&st%2?[`<b class="big">${sg} songs</b>`,`in ${st} days`,1]:w>300?[`<b class="big">${w.toLocaleString()} words</b>`,`in ${st} days`,1]:null;
  const q=LL.streakPick(st,WQ,'write',ex);if(!q)return '';const op=ls('llwletter')===today(),an=letAnim;letAnim=false;
  return `<section class="letter"><div class="lst"><span>Streak: ${st} days</span></div>${op?`<blockquote class="paper${an?' op':''}">${q[2]?q[0]:`“${q[0]}”`}<cite>${q[1]}</cite></blockquote>`:`<button class="env" data-w="letter" aria-label="Open letter">${LL.ENV}</button>`}</section>`;
}
function vToday(){
  const c=cur(),d=doneT();
  if(running())return `<section class="ex"><div class="tm">${glass}<b id="wtm"></b><button class="lnk" data-w="quit">Cancel</button></div><h2 style="margin-bottom:12px">${isF()?'Freewrite':isS()?SONG:'New material'}</h2><textarea class="sheet" id="wtx" spellcheck="false" placeholder="Write here or anywhere" aria-label="Page">${esc(c[fld()]||'')}</textarea>${isS()?'<div style="height:14px"></div>'+hw('<button class="wgo" data-w="sfin">Song done</button>').replace('"hw"','"hw wide"'):''}</section>`;
  const sr=o=>`<section class="ex stc${o?' fin':''}"><div class="row"><h2 style="flex:1">${SONG}</h2>${o?hw('<button class="chk on" data-w="sdone" aria-pressed="true" aria-label="Song done">✓</button>'):''}</div></section>`;
  const tk=t=>`<section class="ex ticket"><div class="tkh"><small>${fd(today())}</small><h2>${t}</h2><div>${d.sd?'10 min and a song':songOn()?'New material':'10 min'}</div></div><div class="bigst${fresh?' hit':''}">${ink(today(),streak()||1)}</div></section>`;
  if(d&&full()){const pc=post(fresh?'write':''),h=cheer()+(pc||tk('Writing done'))+warm(d.warm)+(songOn()?sr(1):'');fresh=false;return h}
  if(d){const h=tk('10 min done')+`<section class="ex" style="padding:20px 18px 10px"><h2 class="as" style="margin-bottom:4px">${SONG}</h2><p class="mut" style="margin:0 0 14px">20 minutes</p>${hw(`<button class="wgo" data-w="song">${c.song?'Continue':'Start'}</button>`).replace('"hw"','"hw wide"')}<button class="lnk" data-w="sdone">Mark done</button></section>`+warm(d.warm);fresh=false;return h}
  return `${lapse()||cheer()}${warm(c.warm,1)}<section class="ex" style="padding:20px 18px"><h2 class="as">Write new material for 10 minutes</h2>${hw('<button class="wgo" data-w="start">Start</button>').replace('"hw"','"hw wide"')}</section>${songOn()?sr(0):''}`;
}
let calM=null;
function vStamps(){
  const n=new Date();if(!calM)calM=[n.getFullYear(),n.getMonth()];const [y,m]=calM,f=new Date(y,m,1),dim=new Date(y,m+1,0).getDate();let c='<i></i>'.repeat(f.getDay()),ct=0;
  for(let d=1;d<=dim;d++){const k=key(new Date(y,m,d)),e=W.days[k];if(e)ct++;c+=`<i class="${e?'st':''}${k===today()?' tdy':''}" style="--r:${(d*37)%25-12}deg">${e?ink(k,d):d}</i>`}
  return `<section class="panel"><div class="calh"><button class="chip" data-w="mon" data-d="-1" aria-label="Previous month">‹</button><b>${f.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button class="chip" data-w="mon" data-d="1" aria-label="Next month">›</button></div><div class="grid">${'SMTWTFS'.split('').map(x=>`<span>${x}</span>`).join('')}${c}</div><div class="cals"><div><b>${ct}</b>This month</div><div><b>${streak()}</b>Streak</div><div><b>${best()}</b>Best streak</div></div></section>`;
}
function vPages(){
  const ks=list().reverse();if(!ks.length)return '<section class="panel"><h3>Pages</h3><p class="mut">None yet</p></section>';
  return `<section class="panel"><h3>Pages</h3>${ks.map(k=>{const e=W.days[k],o=open===k;return `<button class="pg2" data-w="open" data-k="${k}" aria-expanded="${o}">${ink(k,D(k).getDate())}<span>${fd(k)}<small>${esc(first(e.txt)||first(e.song)||first(e.fw)||'Written elsewhere')}</small></span></button>${o&&LP?`<p class="mut">Where</p><div class="whr">${LP.list.map(q=>`<button class="${e.p===q[0]?'on':''}" data-w="setp" data-k="${k}" data-p="${q[0]}" aria-pressed="${e.p===q[0]}">${LP.stamp(q[0],'')}${q[1]}</button>`).join('')}</div>`:''}${o&&(e.txt||e.fw||e.song)?`${e.fw?`<p class="mut">Freewrite</p><div class="full">${esc(e.fw)}</div>`:''}${e.txt?`<p class="mut">New material</p><div class="full">${esc(e.txt)}</div>`:''}${e.song?`<p class="mut">Song</p><div class="full">${esc(e.song)}</div>`:''}<button class="next" data-w="copy" data-k="${k}">Copy</button>`:''}`}).join('')}</section>`;
}
/* records: counted from finished timers, so writing done elsewhere counts too */
const RI=(()=>{const D='#4a5670',M='#74819e',P='#8a69cf',PL='#b99bf0',W='#fff6e2',Y='#f4c94a',R='#e2705f',K='#8a6242';
const l=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,r=(x,y,w,h,q,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`,c=(x,y,q,f)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const o={
streak:`<path d="M32 6c9 9 13 14 13 22a13 13 0 0 1-26 0c0-5 3-7 5-11 3 2 4 3 5 5 2-5 3-9 3-16z" fill="#f08c3a"/><path d="M32 23c4 4 6 6 6 10a6 6 0 0 1-12 0c0-3 3-5 6-10z" fill="${Y}"/>`+r(26,42,12,11,2,W)+r(18,52,28,6,3,P),
mins:r(15,7,34,6,3,K)+r(15,52,34,6,3,K)+`<path d="M20 13h24c0 10-5 14-10 20 5 6 10 9 10 19H20c0-10 5-13 10-19-5-6-10-10-10-20z" fill="#dfeaf6"/><path d="M24 20h16c-2 5-5 8-8 12-3-4-6-7-8-12zM22 52c1-7 6-8 10-9 4 1 9 2 10 9z" fill="${PL}"/>`,
days:[[14,50,38,8,P],[17,42,34,8,R],[13,34,36,8,'#5b93d6'],[18,26,32,8,Y]].map(q=>r(q[0],q[1],q[2],q[3],2.5,q[4])+r(q[0]+5,q[1]+2.300,4,3.400,1,W)).join('')+`<path d="M33 24L52 6q-16-1-19 18z" fill="${W}"/>`+l('M31 26l12-13',K,2),
songs:c(32,35,23,'#5d4f8a')+c(32,35,17,'none').replace('/>',' stroke="#8173b3" stroke-width="2"/>')+c(32,35,8.500,PL)+c(32,35,2.200,W),
month:r(11,14,42,44,6,W)+r(11,14,42,13,6,R)+r(11,21,42,6,0,R)+l('M21 9v9M43 9v9',D,4)+[20,32,44].map(x=>[34,43,52].map(y=>c(x,y,2.800,x===44&&y===52?'#d9cdb4':PL)).join('')).join(''),
row:`<path d="M24 10h16l9 48H15z" fill="${K}"/><path d="M27 15h10l5 28H22z" fill="${W}"/>`+l('M32 42L42 12',D,3)+r(34.500,20,8,7,2,R)+r(13,52,38,6,3,'#6d4c30'),
free:`<g transform="rotate(24 32 34)">`+r(27,10,10,36,0,Y)+r(27,5,10,8,3,'#f29a88')+r(27,11,10,4,0,M)+`<path d="M27 46h10l-5 12z" fill="#f2dcb8"/><path d="M30.300 54h3.400L32 58z" fill="${D}"/></g>`,
words:r(17,6,30,22,3,W)+l('M23 13h18M23 19h12',M,2.500)+r(10,26,44,9,4,D)+`<path d="M13 34h38l6 24H7z" fill="${P}"/>`+[19,27.700,36.300,45].map(x=>c(x,42,2.800,W)).join('')+[17,26.500,37.500,47].map(x=>c(x,50.500,2.800,W)).join('')};
const x={};for(const k in o)x[k]=`<svg class="icn" viewBox="0 0 64 64" aria-hidden="true">${o[k]}</svg>`;return x})();
let rec=null,recPop=false;
function recs(){
  const ks=list(),E=k=>W.days[k],O={month:'short',day:'numeric'},d1=k=>fd(k,O),pl=(n,w)=>n+' '+w+(n===1?'':'s'),wc=x=>(x||'').split(/\s+/).filter(Boolean).length;
  const rn=runs().reduce((a,x)=>x[1]>a[1]?x:a,['',0]),from=rn[0]&&key(new Date(D(rn[0]).getTime()-(rn[1]-1)*864e5));
  const min=ks.reduce((a,k)=>a+10+(E(k).warm?3:0)+(E(k).sd?20:0),0),h=Math.floor(min/60);
  const sg=ks.filter(k=>E(k).sd),fr=ks.filter(k=>E(k).warm),mo={};ks.forEach(k=>mo[k.slice(0,7)]=(mo[k.slice(0,7)]||0)+1);const bm=Object.keys(mo).sort((a,b)=>mo[b]-mo[a])[0];
  let r=0,p=null,br=['',0];for(const k of sg){r=p&&Math.round((D(k)-D(p))/864e5)===1?r+1:1;p=k;if(r>br[1])br=[k,r]}
  const bw=ks.map(k=>[k,Math.max(wc(E(k).txt),wc(E(k).fw),wc(E(k).song))]).sort((a,b)=>b[1]-a[1])[0]||['',0];
  return [['streak','Longest streak',rn[1],pl(rn[1],'day'),rn[1]>1?d1(from)+' – '+d1(rn[0]):rn[0]&&d1(rn[0])],
  ['mins','Time spent writing',min,h?`${h} hr${min%60?` ${min%60} min`:''}`:min+' min',ks.length?'Since '+d1(ks[0]):'',h?h+'h '+min%60+'m':min+' min'],
  ['songs','Songs finished',sg.length,pl(sg.length,'song'),sg.length?'Last one '+d1(sg[sg.length-1]):''],
  ['days','Days written',ks.length,pl(ks.length,'day'),ks.length?'Since '+d1(ks[0]):''],
  ['month','Most days in a month',bm?mo[bm]:0,bm?pl(mo[bm],'day'):'',bm?D(bm+'-15').toLocaleDateString(undefined,{month:'long',year:'numeric'}):''],
  ['row','Most days in a row with a song',br[1],pl(br[1],'day'),br[1]>1?'Ended '+d1(br[0]):br[0]&&d1(br[0])],
  ['free','Freewrites',fr.length,pl(fr.length,'freewrite'),fr.length?'Last one '+d1(fr[fr.length-1]):'',String(fr.length)],
  ['words','Most words in one sitting',bw[1],pl(bw[1],'word'),bw[1]?d1(bw[0]):'Counts writing typed in the app',bw[1]?bw[1].toLocaleString():'']];
}
function vRecs(){
  const a=recs(),sel=a.find(x=>x[0]===rec);let h='';
  for(let i=0;i<a.length;i+=4)h+=`<div class="shelf">${a.slice(i,i+4).map(x=>`<button class="slot${x[2]?'':' no'}${x===sel?' on':''}" data-w="rec" data-k="${x[0]}" aria-pressed="${x===sel}" aria-label="${x[1]}">${RI[x[0]]}<span class="plq">${x[2]?x[5]||x[3]:'—'}</span></button>`).join('')}</div>`;
  return `<section class="panel"><h3>Records</h3><div class="pock" id="wrec">${h}${sel?`<div class="pbub${recPop?' pop':''}"><span>${sel[1]}</span><b>${sel[2]?sel[3]:'—'}</b>${sel[4]?`<small>${sel[4]}</small>`:''}</div>`:''}</div></section>`;
}
function recPlace(){const p=$('#wrec'),b=p&&p.querySelector('.pbub'),t=p&&p.querySelector('.slot.on');recPop=false;if(!b||!t)return;
  const P=p.getBoundingClientRect(),T=t.getBoundingClientRect(),y=T.top-P.top,cx=T.left-P.left+T.width/2,w=b.offsetWidth,h=b.offsetHeight,up=y>h*.6,l=Math.max(-6,Math.min(p.clientWidth-w+6,cx-w/2));
  b.style.left=l+'px';b.style.top=(up?y-h-9:y+T.height+13)+'px';b.style.setProperty('--t',(cx-l)+'px');b.classList.add(up?'up':'dn')}
let mapPop=false;const vMap=()=>{const se=(document.documentElement.className.match(/\bs-(\w+)/)||['','summer'])[1],n=list().filter(k=>W.days[k].p===W.place).length;const h=`<div id="wmap">${LP.map(se,W.place,n,mapPop)}</div>`;mapPop=false;return h};
const vMore=()=>`<section class="panel"><h3>Private sync</h3><p class="mut"><span id="wss">${syncTxt()}</span></p>${LL.sCode()?'':`<form class="padd" data-wf="pass"><input type="password" placeholder="${ls('llwpass')?'Change on this phone':'Passphrase'}" autocomplete="off" aria-label="Passphrase"><button class="ok" type="submit" aria-label="Save">✓</button></form><p class="mut">Use the same passphrase on both phones. It can’t be recovered.</p>`}<h3>Backup</h3><button class="next" data-w="copyall">Copy all writing</button></section>`;
function render(){
  const s=streak(),d=doneT();
  $('#wmeta').textContent=(full()?'Done':'Today')+(s?` · ${s}-day streak`:'');ring();
  const g=$('#hol'),h=$('#whol');h.hidden=g.hidden;h.innerHTML=g.innerHTML;h.setAttribute('aria-label',g.getAttribute('aria-label')||'');
  el.querySelectorAll('.tab').forEach(b=>{const o=b.dataset.t===tab;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});
  {const m=$('#wmore'),o=tab==='more';m.classList.toggle('on',o);m.setAttribute('aria-pressed',o)}$('#wpage').innerHTML=tab==='stamps'?vStamps():tab==='pages'?vPages():tab==='recs'?vRecs():tab==='map'&&LP?vMap():tab==='more'?vMore():vToday();if(tab==='recs')recPlace();
  room();tick();steady($('#wside'));
}
function ring(){
  const d=doneT(),el=running()&&!isF()?(Date.now()-W.cur.start)/len():0,T=songOn()?30:10;
  const n=full()?T:d?10+(isS()?Math.min(19,Math.floor(el*20)):0):Math.min(9,Math.floor(el*10)),q=Math.floor(n/T*10);
  const h=Array.from({length:10},(_,i)=>{const a=2*Math.PI*i/10-Math.PI/2;return `<circle cx="${(42+34*Math.cos(a)).toFixed(1)}" cy="${(42+34*Math.sin(a)).toFixed(1)}" r="6.5" fill="${i<q?'#a47fe0':'var(--line)'}"/>`}).join('');
  if($('#wr').textContent!==n+'/'+T){$('#wdots').innerHTML=h;$('#wr').textContent=n+'/'+T}
}
function finish(early){
  const c=W.cur;
  if(isF()){c.warm=1;c.start=0;c.m='';c.t=Date.now();if(c.date!==today())W.cur=null;unlock();const a=document.activeElement;if(a&&a.blur)a.blur();save(100);tab='today';snd('rest');haptic([20,80,40]);if(on){render();scrollTo(0,0)}return}
  if(isS()){const d=W.days[c.date]||(W.days[c.date]={k:'page',txt:''});d.song=(c.song||'').trim();d.sd=1;d.t=Date.now();W.cur=null;fresh=true;unlock();const a=document.activeElement;if(a&&a.blur)a.blur();save(100);tab='today';snd(early?'fin':'rest');haptic([20,80,40]);if(on){render();scrollTo(0,0)}return}
  W.days[c.date]={k:'page',warm:c.warm||0,fw:(c.fw||'').trim(),txt:(c.txt||'').trim(),...(W.place?{p:W.place}:{}),t:Date.now()};W.cur=null;fresh=true;unlock();
  const a=document.activeElement;if(a&&a.blur)a.blur();save(100);tab='today';snd('rest');haptic([20,80,40]);if(on){render();scrollTo(0,0)}
}
function tick(){
  if(!running())return;const L=len(),l=L-(Date.now()-W.cur.start);
  if(l<=0){if(!document.hidden)finish();return}
  const t=$('#wtm');if(!t)return;const s=Math.ceil(l/1000);t.textContent=Math.floor(s/60)+':'+pad(s%60);const p=1-l/L;$('#wh1').setAttribute('y',5+15*p);$('#wh2').setAttribute('y',37-14*p);ring();
}
let wl=null;async function lock(){try{wl=await navigator.wakeLock.request('screen')}catch(e){}}function unlock(){try{wl&&wl.release()}catch(e){}wl=null}
function flip(to,anim){
  if(to===on)return;const a=on?el:gs,b=on?gs:el;
  const sw=()=>{on=to;if(!on)LL.redraw();document.documentElement.classList.toggle('wr',on);scrollTo(0,0);if(on)render()};
  if(!anim){sw();return}
  snd('page');haptic(10);scrollTo(0,0);a.classList.add('fo');setTimeout(()=>{sw();a.classList.remove('fo');b.classList.add('fi');setTimeout(()=>b.classList.remove('fi'),520)},310);
}
document.addEventListener('ll:pill',()=>{if(!full())setTimeout(()=>flip(true,true),1100)});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-w]');if(!b){if(on&&rec&&tab==='recs'&&!e.target.closest('button,a')){rec=null;render()}return}const w=b.dataset.w,k=b.dataset.k,bz=m=>{if(!b.dataset.hp)haptic(m)};
  if(w==='flip'){flip(!on,true);return}
  if(w==='hol'){$('#hol').click();return}
  if(w==='tab'){const o=TABS.map(t=>t[0]).concat('more'),bk=o.indexOf(b.dataset.t)<o.indexOf(tab);if(tab===b.dataset.t)return;tab=b.dataset.t;rec=null;snd('page');bz(6);if(tab==='more'){b.classList.add('on');softTo($('#wside'),$('#wpage'),render);return}render();const p=$('#wpage');p.style.transformOrigin=bk?'100% 50%':'0 50%';p.style.animation='none';void p.offsetWidth;p.style.animation=(bk?'turnb':'turn')+' .42s cubic-bezier(.25,.8,.35,1)';return}
  if(w==='warm'){const d=doneT(),c=d||cur();c.warm=c.warm?0:1;c.t=Date.now();if(c.warm)snd('check');bz();save();warmNew=!!c.warm;render();warmNew=false;return}
  if(w==='letter'){ls('llwletter',today());letAnim=true;snd('open');bz();render();return}
  if(w==='sfin'){finish(true);return}
  if(w==='sdone'){const d=doneT();if(!d)return;d.sd=d.sd?0:1;if(d.sd&&W.cur&&W.cur.song){d.song=W.cur.song.trim();W.cur=null}d.t=Date.now();if(d.sd){fresh=true;snd('fin')}bz();save();render();scrollTo(0,0);return}
  if(w==='start'||w==='free'||w==='song'){const c=cur();c.m=w==='free'?'f':w==='song'?'s':'w';told=false;ed={b:MAXD,p:null};c.start=Date.now();c.date=today();snd('check');bz();lock();save();render();if(matchMedia('(hover:hover) and (pointer:fine)').matches){const x=$('#wtx');if(x){x.focus({preventScroll:true});x.setSelectionRange(x.value.length,x.value.length);x.closest('.ex').scrollIntoView({block:'nearest',behavior:'smooth'})}}return}
  if(w==='quit'){W.cur.start=0;W.cur.t=Date.now();if(W.cur.date!==today())W.cur=null;unlock();save();render();return}
  if(w==='mon'){let [y,m]=calM;const d=new Date(y,m+ +b.dataset.d,1);calM=[d.getFullYear(),d.getMonth()];render();return}
  if(w==='place'){W.place=k;W.pt=Date.now();const d=doneT();if(d){d.p=k;d.t=Date.now()}mapPop=true;snd('check');bz();save();render();return}
  if(w==='setp'){const d=W.days[k],q=b.dataset.p;if(d.p===q)delete d.p;else d.p=q;d.t=Date.now();snd('check');bz(6);save();render();return}
  if(w==='rec'){rec=rec===k?null:k;recPop=true;snd('key');bz(6);render();return}
  if(w==='open'){open=open===k?null:k;snd('key');bz(6);render();return}
  if(w==='copy'||w==='copyall'){const f=x=>{const e=W.days[x];return [fd(x),e.fw,e.txt,e.song].filter(Boolean).join('\n')};navigator.clipboard.writeText(w==='copy'?f(k):list().map(f).join('\n\n---\n\n')).then(()=>toast('Copied'),()=>toast('Copy failed'))}
});
document.addEventListener('submit',e=>{const f=e.target.dataset.wf;if(!f)return;e.preventDefault();const i=e.target.querySelector('input'),v=i.value.trim();if(!v)return;
  if(f==='pass'){ls('llwpass',v);ls('llwdirty','1');syncS='';i.blur();render();sync();return}
});
/* during the freewrite and the 10 minutes (not the song), only the last MAXD characters typed can be deleted, so typos are fixable. Autocorrect is allowed.
   ed.b = how many characters can still be deleted, ed.p = where the last edit left the cursor (null: end of the text) */
const MAXD=4;let told=false,ed={b:MAXD,p:null};
const nope=()=>{if(!told){told=true;toast('You can only delete 4 characters')}};
const canDel=(t,from,to)=>to===(ed.p==null?t.value.length:ed.p)&&to-from<=ed.b;
document.addEventListener('beforeinput',e=>{const t=e.target;if(t.id!=='wtx'||!running()||isS())return;const y=e.inputType||'',a=t.selectionStart,b=t.selectionEnd;
  if(/^(delete|history)/.test(y)){
    let from=a;if(a===b)from=/Word/.test(y)?t.value.slice(0,b).replace(/\S+\s*$/,'').length:/Line/.test(y)?t.value.lastIndexOf('\n',b-1)+1:/ContentBackward/.test(y)?b-1:-1e9;
    if(b>0&&!e.isComposing&&!canDel(t,from,b)){if(e.cancelable)e.preventDefault();nope()}return}
  if(a!==b&&!e.isComposing&&/^insert(Text|LineBreak|Paragraph|FromPaste|FromDrop)$/.test(y)&&!canDel(t,a,b))t.setSelectionRange(b,b)});
document.addEventListener('input',e=>{const t=e.target;if(t.id!=='wtx'||!running())return;if(isS()){W.cur.song=t.value;W.cur.t=Date.now();save(5000);return}
  const f=fld(),old=W.cur[f]||'',v=t.value;
  let q=0;const m=Math.min(old.length,v.length);while(q<m&&old[q]===v[q])q++;let z=0;while(z<m-q&&old[old.length-1-z]===v[v.length-1-z])z++;
  const gone=old.length-q-z,add=v.length-q-z,at=ed.p==null?old.length:ed.p;
  if(gone&&e.inputType!=='insertReplacementText'&&!(add&&add>=gone-2)){
    if(gone-add>ed.b||(!add&&old.length-z!==at&&q+gone!==at&&at-gone!==t.selectionStart)){t.value=old;const c=Math.min(at,old.length);t.setSelectionRange(c,c);nope();return}
    ed.b-=gone-add}
  else ed.b=Math.min(MAXD,ed.b+Math.max(0,add-gone));
  ed.p=t.selectionStart;W.cur[f]=v;W.cur.t=Date.now();save(5000)});
document.addEventListener('ll:code',()=>{ls('llwdirty','1');sync()});
let dayK=today();
function wake(){if(document.hidden){if(ls('llwdirty'))sync();return}
  if(running()){lock();tick()}
  if(dayK!==today()){dayK=today();if(!running()){flip(LL.meds()&&!full(),false);if(on)render()}}
  sync()}
addEventListener('resize',()=>setTimeout(()=>{if(on)room()},180));document.addEventListener('visibilitychange',wake);window.addEventListener('online',sync);
setInterval(tick,250);setInterval(()=>{if(!document.hidden){if(on)room();if(!running())sync()}},60000);setInterval(()=>{if(on&&!document.hidden)room()},5000);
if(running()||(LL.meds()&&!full()))flip(true,false);
sync();
})();
