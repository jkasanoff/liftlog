/* Places for the writing side: the map, a room for the top of the app, and a stamp for each place.
   Used only by writing.js, through window.LLP. */
(()=>{
const R=(x,y,w,h,r,c,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${e}/>`;
const C=(x,y,r,c,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`;
const E=(x,y,a,b,c,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${e}/>`;
const P=(d,c,e='')=>`<path d="${d}" fill="${c}" ${e}/>`;
const L=(d,c,w,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const G=(x,y,s,b,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${b}</g>`;
const db=(c='#4a5670')=>R(-9,-2.5,18,5,2,'#a3aec6')+R(-15,-8,7,16,3.2,c)+R(8,-8,7,16,3.2,c)+R(-19,-5,5,10,2.4,'#74819e')+R(14,-5,5,10,2.4,'#74819e');
const sh=(w)=>E(0,0,w,w*.16,'#2f5a3a','opacity=".2"');
const win=(x,y,w,h,c='#bfe6f2')=>R(x-2,y-2,w+4,h+4,4,'#b98a58')+R(x,y,w,h,2.5,c)+P(`M${x+2} ${y+h-2}L${x+w-3} ${y+2}`,'none',`stroke="#fff" stroke-width="2" stroke-opacity=".6"`);
const bush=(x,y,s,c='#5ea94c',f='#f59ab5')=>G(x,y,s,C(-7,-5,7,c)+C(7,-5,7,c)+C(0,-9,8,c)+R(-13,-5,26,6,3,c)+C(-5,-8,2.2,f)+C(5,-5,2.2,f)+C(1,-12,2.2,f));
const tree=(x,y,s,a='#5ea94c',b='#7cc063')=>G(x,y,s,E(0,0,14,3,'#2f5a3a','opacity=".2"')+R(-3.5,-16,7,16,3,'#8a6242')+C(-9,-22,11,a)+C(9,-22,11,a)+C(0,-32,13,a)+C(-4,-34,7,b)+C(6,-25,5,b));
const pine=(x,y,s,a='#4f9a78',sn=0)=>G(x,y,s,E(0,0,13,3,'#2f5a3a','opacity=".2"')+R(-3,-9,6,9,2,'#8a6242')+P('M0-46L14-22H-14z',a,`stroke="${a}" stroke-width="4" stroke-linejoin="round"`)+P('M0-34L17-9H-17z',a,`stroke="${a}" stroke-width="4" stroke-linejoin="round"`)+(sn?P('M0-47L7-35q-4 3-7 0t-7 0z','#fff')+P('M-12-20q6 5 12 0t12 0l4 8q-8 4-16 0t-16 0z','#fff'):''));
const fl=(x,y,c='#fff')=>[0,72,144,216,288].map(a=>`<circle cx="${x+2.3*Math.cos(a/57.3)}" cy="${y+2.3*Math.sin(a/57.3)}" r="1.8" fill="${c}"/>`).join('')+C(x,y,1.5,'#f4c94a');
const scal=(x0,y,n,w,h,a,b)=>{let s='';for(let i=0;i<n;i++)s+=P(`M${x0+i*w} ${y}h${w}v${h-w/2}a${w/2} ${w/2} 0 0 1-${w} 0z`,i%2?b:a);return s};
const smoke=(x,y)=>`<g fill="#fff" opacity=".8">${C(x,y,3.5,'#fff')}${C(x+5,y-8,4.8,'#fff')}${C(x+2,y-18,6,'#fff')}</g>`;
const boat=(x,y,s)=>G(x,y,s,P('M-16-4H16q-3 10-10 10H-6q-7 0-10-10z','#e2705f')+R(-16,-6,32,4,2,'#fffaf0')+L('M0-6V-32','#8a6242',2.5)+P('M3-31q16 9 14 22H3z','#fffaf0')+P('M-3-27q-11 8-11 18h11z','#f4c94a'));
const gymA=(o={})=>sh(44)+R(-36,-40,72,40,6,'#fffaf0')+R(-36,-7,72,7,3,'#e9dcc0')+R(-40,-50,80,14,7,'#5b93d6')+R(-40,-50,80,6,3,'#7fb0e6')+scal(-35,-37,7,10,13,'#e2705f','#fffaf0')+win(-29,-20,14,10)+win(15,-20,14,10)+R(-10,-22,20,22,4,'#8a6242')+R(-8,-20,7.5,20,2,'#bfe6f2')+R(.5,-20,7.5,20,2,'#bfe6f2')+L('M-14-50v-6M14-50v-6','#8a6242',3)+R(-25,-77,50,24,11,'#f4c94a')+R(-25,-77,50,24,11,'none','stroke="#d9a21f" stroke-width="2.5"')+G(0,-65,.95,db())+(o.snow?P('M-40-45q-2-8 7-8h66q9 0 7 8-5 4-10 0-6 5-12 0-6 5-12 0-6 5-12 0-6 5-12 0-6 5-12 0-5 4-10 0z','#fff')+P('M-24-71q2-8 11-8h26q9 0 11 8-6 4-12 0-6 4-12 0-6 4-12 0-6 4-12 0z','#fff'):'');
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const rough=(pts,amp,step=9)=>{let d='';const n=pts.length;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],L0=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(L0/step));for(let j=0;j<k;j++){const t=j/k,nx=-(b[1]-a[1])/L0,ny=(b[0]-a[0])/L0,o=j?(rnd()-.5)*2*amp:0;d+=(d?'L':'M')+(a[0]+(b[0]-a[0])*t+nx*o).toFixed(1)+' '+(a[1]+(b[1]-a[1])*t+ny*o).toFixed(1)}}return d+'z'};
const land=(pts,amp,c,step,w=5)=>`<path d="${rough(pts,amp,step)}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const river=(d,c,w=14)=>L(d,c,w);
const rock=(x,y,r,c)=>land([[x-r,y-r*.3],[x-r*.3,y-r],[x+r*.7,y-r*.7],[x+r,y+r*.3],[x+r*.2,y+r],[x-r*.7,y+r*.7]],0,c,99,3);
const rocks=(x0,x1,y,c)=>{let s='';for(let x=x0;x<=x1;x+=8+rnd()*7){const r=5+rnd()*8,e=x<x0+14||x>x1-14?1.12:1;s+=rock(x,y+2-rnd()*3,r*e,c)}return s};
const brg=(x,y,r)=>G(x,y,1,R(-6,-12,12,24,2.5,'#c98b4e')+[-7,-2,3,8].map(v=>R(-6,v-1,12,1.6,0,'#9c6430')).join('')+R(-7.5,-12,2.5,24,1,'#8a5527')+R(5,-12,2.5,24,1,'#8a5527'),r);
const base=(p,o={})=>{sd=o.seed||7;return o.sand.map(a=>land(a,4,p.sand,8,8)).join('')+(o.rocks||[]).map(r=>rocks(r[0],r[1],r[2],p.rock)).join('')+o.low.map(a=>land(a,1.3,p.g1,8)).join('')+(o.mid||[]).map(a=>land(a,1.3,p.g2,8)).join('')+(o.high||[]).map(a=>land(a,1.2,p.g3,8)).join('')+(o.ponds||[]).map(q=>land(box(q[0],q[1],q[2],q[3],5),.6,p.sea,8,3)).join('')+(o.rivers||[]).map(d=>river(d,p.sea)).join('')+(o.rk||[]).map(q=>rock(q[0],q[1],q[2],p.rock)).join('')+`<g>${o.low.concat(o.mid||[]).map(a=>`<path d="M${a.map(q=>q.join(' ')).join('L')}z" fill="url(#tx)"/>`).join('')}</g>`};
const bubble=(x,y,t,w)=>{let b='';const n=Math.round(w*2/15);for(let i=0;i<=n;i++){const px=x-w+2+i*(2*w-4)/n;b+=E(px,y-43+(i%2)*1.500,10,7.500,'#fbf5dc')+E(px,y-18-(i%2)*1.500,10,7.500,'#fbf5dc')}return `<g style="filter:drop-shadow(0 2px 0 rgba(40,50,30,.18))">`+R(x-w-7,y-45,2*w+14,29,13,'#fbf5dc')+b+P(`M${x-8} ${y-14}L${x} ${y}L${x+8} ${y-14}z`,'#fbf5dc','stroke="#fbf5dc" stroke-width="2" stroke-linejoin="round"')+`</g><text x="${x}" y="${y-24.500}" text-anchor="middle" font-size="17" font-weight="600" fill="#6b5a48">${t}</text>`};
const cafe=()=>sh(38)+R(-32,-36,64,36,5,'#fff3dc')+R(-32,-7,64,7,3,'#e8d3ae')+R(-36,-44,72,12,6,'#8a5a3c')+scal(-32,-33,8,8,11,'#4f9a86','#fffaf0')+win(-26,-18,18,11,'#ffe6a3')+R(5,-20,17,20,3,'#8a5a3c')+R(8,-17,11,9,2,'#ffe6a3')+G(0,-58,1,R(-10,-7,18,14,5,'#fffaf0')+L('M8-4q7 0 7 4t-7 4','#fffaf0',3)+L('M-5-11q-3-4 0-7M2-11q-3-4 0-7','#fffaf0',2.4))+bush(-34,1,.5)+bush(33,1,.5);
const lib=()=>sh(42)+P('M-40-36L0-60 40-36z','#8a69cf','stroke="#8a69cf" stroke-width="4" stroke-linejoin="round"')+R(-40,-38,80,8,3,'#fffaf0')+R(-34,-30,68,26,0,'#e6dcf5')+[-32,-17,10,25].map(x=>R(x,-30,7,26,2,'#fffaf0')).join('')+R(-7,-22,14,18,6,'#6b4f9e')+R(-42,-6,84,6,2,'#d3c6ea')+G(0,-45,.75,P('M0 5Q-6 0-13 1V-9Q-6-10 0-5 6-10 13-9V1Q6 0 0 5z','#fff'));
const park=()=>tree(-20,-3,1.35,'#5f9a7c','#86bb97')+G(14,0,1,R(-15,-12,30,4,2,'#a8713f')+R(-15,-20,30,4,2,'#a8713f')+L('M-11 0V-20M11 0V-20','#6d4c30',3));
const apt=()=>sh(34)+R(-27,-70,54,70,4,'#b5614c')+R(-30,-74,60,8,3,'#8f4636')+[0,1,2].map(r=>[-20,-5.500,9].map((x,i)=>R(x,-61+r*18,11,12,2,(r+i)%3===1?'#cfe6f2':'#ffe6a3')+R(x-1,-49+r*18,13,2.500,1,'#8f4636')).join('')).join('')+L('M-24-46H24M-24-28H24','#5a4a55',1.800)+L('M10-46L-4-28M-10-28L4-12','#5a4a55',1.800)+R(-6,-13,12,13,2,'#5b3a63')+R(12,-92,14,14,2,'#a8713f')+P('M10-91L19-99 28-91z','#7a5233')+L('M14-78v5M24-78v5','#5a4a55',2);
const jet=()=>P('M-38-4q-4-9 4-9H22q16 0 16 8T22 3H-20q-14 0-18-7z','#fffaf0')+P('M-36-12L-44-28h9l12 15z','#8a69cf')+P('M-2-2L-20 20h10L16-2z','#cfc2ee')+P('M2-13L-8-25h7l15 12z','#cfc2ee')+[-18,-8,2,12].map(x=>C(x,-6,2.300,'#8fbfe0')).join('')+P('M27-11q8 1 9 5H27z','#8fbfe0')+R(-34,-1,58,2.500,1,'#b99bf0');
const gymP=()=>gymA().replace(/#5b93d6/g,'#6d5b9e').replace(/#7fb0e6/g,'#8d7bc0').replace(/#e2705f/g,'#a5435c');
const friend=()=>sh(32)+R(-23,-44,46,44,4,'#5aa79a')+P('M-28-43L0-66 28-43z','#3f7f78','stroke="#3f7f78" stroke-width="4" stroke-linejoin="round"')+P('M0-44c-7-5-9-7-9-10.500a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3.500-2 5.500-9 10.500z','#f59ab5')+win(-17,-35,11,11,'#ffe6a3')+win(6,-35,11,11,'#ffe6a3')+R(-6,-19,12,19,3,'#f4c94a')+C(3,-9,1.200,'#8a6242')+R(-10,-2,20,3,1,'#dfeee8')+bush(-25,1,.5)+bush(25,1,.5);
const hotel=()=>sh(32)+R(-22,-78,44,78,4,'#fff3dc')+R(-25,-82,50,8,3,'#d9a24e')+[0,1,2,3].map(r=>[-16,-4.500,7].map((x,i)=>R(x,-69+r*12.500,9,8,1.500,(r*2+i)%3?'#ffe6a3':'#bfe0ef')).join('')).join('')+scal(-18,-20,6,6,8,'#a5435c','#fffaf0')+R(-7,-13,14,13,2,'#7a3a4c')+R(-9,-102,18,18,4,'#a5435c')+`<text x="0" y="-88.500" text-anchor="middle" font-size="14" font-weight="600" fill="#fff6d2">H</text>`+L('M-5-84v3M5-84v3','#7a5233',2);
const train2=()=>R(-40,-33,66,29,7,'#3f8fa8')+R(-40,-15,66,5,0,'#fffaf0')+[-32,-16,0].map(x=>R(x,-28,12,10,2.500,'#ffe6a3')).join('')+P('M26-29q16 2 16 19v6H26z','#327488')+R(28,-23,9,8,2,'#ffe6a3')+[-28,-10,10,30].map(x=>C(x,-2,5,'#4a4560')+C(x,-2,2,'#a3aec6')).join('');
const frameH=(p,inner,H)=>{const n=H/55;let g='';for(let i=1;i<6;i++)g+=`M${i*60} 0V${H}`;for(let j=1;j<n;j++)g+=`M0 ${j*55}H360`;let w='';[[14,20],[300,24],[330,150],[10,150],[24,250],[330,262],[300,420],[150,424],[40,426]].forEach(q=>w+=P(`M${q[0]} ${q[1]}l4-5 4 5zM${q[0]+10} ${q[1]}l4-5 4 5z`,p.wv));
 return `<defs><pattern id="tx" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M2 5l3-4 3 4zM10 13l3-4 3 4z" fill="#000" opacity=".07"/></pattern></defs>`+R(0,0,360,H,0,p.sea)+w+inner+L(g,p.grid,1.1,'stroke-dasharray="5 5" opacity=".34"')+'ABCDEFGH'.slice(0,n).split('').map((t,i)=>`<text x="8" y="${i*55+32}" font-size="12" fill="${p.lab}" font-weight="600">${t}</text>`).join('')+[1,2,3,4,5,6].map((t,i)=>`<text x="${i*60+30}" y="${H-6}" text-anchor="middle" font-size="12" fill="${p.lab}" font-weight="600">${t}</text>`).join('')};

const Z={summer:{sea:'#8f88c9',sand:'#ead9c9',g1:'#4f7d73',g2:'#6b9c84',g3:'#8fbd97',t:[['#5f9a7c','#86bb97'],['#b48ad6','#d0b0ea']],pn:'#3f7468'},
spring:{sea:'#9a94d6',sand:'#f1e0cf',g1:'#5f9478',g2:'#7fb48a',g3:'#a5d39c',t:[['#f0a3c4','#fbcfe0'],['#7fbb86','#a8d8a3'],['#b48ad6','#d0b0ea']],pn:'#47826c'},
fall:{sea:'#877fbd',sand:'#e8d3bb',g1:'#7d744f',g2:'#a18f58',g3:'#c4ad69',t:[['#dd8a42','#efab61'],['#c6563f','#dd7a60'],['#e6b44c','#f4d07a']],pn:'#55715a'},
winter:{sea:'#7f86c6',sand:'#e3dde6',g1:'#aab4d6',g2:'#c6cfe8',g3:'#eaeffa',t:[['#8fa8b8','#e6eef6']],pn:'#4d7f84'}};
for(const k in Z)Object.assign(Z[k],{rock:'#5d5980',grid:'#fff',wv:'#7d76b8',lab:'#635c9e',path:'#d9b98f'});
const LD={seed:19,sand:[[[110,40],[226,34],[282,62],[310,120],[296,176],[318,236],[304,306],[280,350],[268,398],[170,414],[84,398],[62,336],[74,276],[44,222],[50,148],[72,86]]],rocks:[[118,240,38]],low:[[[116,50],[222,45],[270,70],[294,122],[280,178],[300,236],[288,298],[266,344],[254,384],[168,396],[96,384],[78,330],[90,274],[60,220],[66,152],[86,92]]],
mid:[[[116,50],[222,45],[268,72],[286,112],[244,128],[206,112],[170,134],[128,138],[96,168],[66,158],[84,96]],[[226,248],[262,236],[294,250],[284,296],[244,324],[218,296]]],high:[[[122,54],[196,48],[206,76],[172,98],[128,104],[98,112],[94,92]]],rk:[[320,206,7],[38,190,7],[74,404,6],[300,346,6]],rivers:['M232 62Q218 92 232 128T206 190 150 208 110 246 40 262','M196 196Q232 224 222 262T252 314 330 326']};
// id, name, x, y, size, art, top of the art, bubble shift for places near the edge
const PL=[['lib','Library',118,122,.54,lib,-34],['hotel','Hotel',268,148,.5,hotel,-54],['out','Outside',176,180,.6,park,-42],['cafe','Café',262,212,.58,cafe,-44],['apt','Apartment',98,232,.6,apt,-62],['friend','Friend’s place',182,304,.62,friend,-44],['gym','Gym',106,336,.56,gymP,-46],['train','Train',168,373,.58,train2,-22],['plane','Plane',322,108,.66,0,-24],['other','Other',30,334,.9,0,-33]];
const TR=[[120,72,1],[136,66,1],[92,126,1],[200,66,1],[250,92,1],[222,140],[90,186],[78,204],[196,150],[272,150],[262,168],[160,236],[140,262],[190,246],[276,226],[86,290],[132,300],[150,350],[228,346],[250,296],[170,322],[126,394]];
const track=p=>{let t='';for(let x=104;x<=232;x+=8)t+=R(x-1.500,370,3,10,1,'#8a6242');return t+L('M100 372.500H236M100 377.500H236','#6d5b52',1.900)+R(97,368,4,13,1.500,'#c95a4b')+P('M216 381Q218 350 244 350T270 372L262 384z',p.g2)+P('M222 381V371a9 10 0 0 1 18 0V381z','#3a3350')+L('M220.500 381V371a10.500 11.500 0 0 1 21 0V381','#9a92b8',3)};
function map(se,pick,n,pop){
  const p=Z[se],wi=se==='winter',cold=wi?{snow:1}:{};
  const art=q=>q[0]==='out'&&wi?park().replace(/#5f9a7c/g,'#8fb0a4').replace(/#86bb97/g,'#eef5f4'):q[5]?q[5](cold):q[0]==='plane'?G(0,0,1,jet(),-24):boat(0,0,1)+L('M-16 14q5 5 10 0t10 0 10 0','#fff',2,'opacity=".55"');
  const s=PL.find(q=>q[0]===pick);let bub='';
  if(s){const t=s[1]+(n?' · '+n:''),w=Math.max(20,t.length*4.5),k=.84,by=s[3]+s[6],cx=Math.max((w+12)*k+6,Math.min(354-(w+12)*k,s[2])),dx=(s[2]-cx)/k;
    bub=`<g class="mbub${pop?' pop':''}" style="transform-origin:${s[2]}px ${by}px"><g transform="translate(${cx} ${by}) scale(${k})">${bubble(0,0,t,w).replace(/M-8 -14L0 0L8 -14z/,`M${dx-8} -14L${dx} 0L${dx+8} -14z`)}</g></g>`}
  sd=3;const fall=wi?Array.from({length:18},(_,i)=>`<circle class="msn" style="--t:${8+i%5}s;--d:-${(i*1.7).toFixed(1)}s" cx="${(i*67+20)%360}" cy="-6" r="${1.6+i%3*.5}" fill="#fff"/>`).join(''):'';
  const fc={summer:['#fff','#ffe08a'],spring:['#fff','#fbcfe0','#ffe08a'],fall:0,winter:0}[se],fs=[[134,272],[124,278],[216,176],[92,312],[270,272],[146,140],[250,262]];
  const bits=fc?fs.map((q,i)=>fl(q[0],q[1],fc[i%fc.length])).join(''):se==='fall'?fs.concat([[200,262],[160,214],[110,206],[256,310]]).map((q,i)=>E(q[0],q[1],2.6,1.5,p.t[i%3][1],`transform="rotate(${i*47} ${q[0]} ${q[1]})"`)).join(''):'';
  const inner=base(p,LD)+L('M118 126Q128 160 168 184T262 216Q270 250 236 282T184 308 108 340M168 184Q120 196 100 236',p.path,7.500)+brg(216,201,62)+brg(236,284,40)+track(p)+bits+TR.map((q,i)=>q[2]||(wi&&i%3)?pine(q[0],q[1],.32,p.pn,wi):tree(q[0],q[1],.34,...p.t[i%p.t.length])).join('')+L('M338 78Q346 62 356 50','#fff',2.400,'stroke-dasharray="1 8" opacity=".8"')
  +PL.map(q=>`<g class="plc" data-w="place" data-k="${q[0]}" role="button" tabindex="0" aria-label="${q[1]}" aria-pressed="${q[0]===pick}"><rect x="${q[2]-30}" y="${q[3]-42}" width="60" height="52" fill="transparent"/><g transform="translate(${q[2]} ${q[3]}) scale(${q[4]})"><g class="plb${q[0]===pick&&pop?' hop':''}">${art(q)}</g></g></g>`).join('')+bub+fall;
  return `<svg viewBox="0 0 360 440" role="group" aria-label="Map" style="font-family:var(--f)">${frameH(p,inner,440)}</svg>`}

// stamps are 40 by 40, like the weekday ones
const SC='#8a69cf',lt=(x,y,w,h,r=.8)=>R(x,y,w,h,r,'#fff','opacity=".5"');
const ST={apt:[R(7,4,26,34,2.5,SC)+R(5,2,30,5,2,SC)+R(24,-3,7,7,1,SC)+[10,18,26].map(x=>lt(x,9,4,4)+lt(x,30,4,4)).join(''),26],
plane:[P('M20-1q5 3 5 12l14 9v5l-14-4v9l5 4v4l-10-3-10 3v-4l5-4v-9L1 25v-5l14-9Q15 2 20-1z',SC),22.5,11],
gym:[R(8,16,24,8,2,SC)+R(3,6,9,28,3.5,SC)+R(28,6,9,28,3.5,SC)+R(-2,12,6,16,2.5,SC)+R(36,12,6,16,2.5,SC)+C(20,20,10.5,SC),24.5],
cafe:[P('M4 12h27v14q0 11-10 11h-7Q4 37 4 26z',SC)+L('M31 17q8-1 8 5t-9 6',SC,3.6)+L('M12 7q-3-3 0-7M21 7q-3-3 0-7',SC,2.6),28.5,13,17.5],
out:[C(11,18,10,SC)+C(29,18,10,SC)+C(20,10,11,SC)+R(11,14,18,12,4,SC)+R(17,24,6,15,2,SC),21.5],
lib:[P('M20-2L41 12H-1z',SC)+R(0,13,40,4,1,SC)+R(2,18,36,14,0,SC)+R(-1,33,42,5,1,SC)+lt(5,19,4,12,1)+lt(31,19,4,12,1),30],
friend:[P('M20-1L40 15H0z',SC,`stroke="${SC}" stroke-width="3" stroke-linejoin="round"`)+R(4,14,32,25,3,SC)+P('M20 13c-5-3.5-6-5-6-7a3 3 0 0 1 6-.7 3 3 0 0 1 6 .7c0 2-1 3.5-6 7z','#fff','opacity=".6"'),32],
train:[R(5,1,30,32,8,SC)+lt(10,6,20,8,2.5)+L('M10 34L5 40M30 34L35 40',SC,3.5)+C(11,29,1.7,'#fff','opacity=".6"')+C(29,29,1.7,'#fff','opacity=".6"'),26.5],
hotel:[P('M2 30a18 18 0 0 1 36 0z',SC)+R(-1,32,42,6,3,SC)+R(17.5,7,5,6,1,SC)+R(13,3,14,5,2.5,SC),27.5],
other:[P('M-1 26H41q-3 13-14 13H13Q2 39-1 26z',SC)+P('M22-2q17 9 15 25H22z',SC)+P('M18 3Q6 11 5 23h13z',SC),37,11]};
const stamp=(id,t)=>{const s=ST[id];return `<svg viewBox="-3 -4 46 46" aria-hidden="true">${s[0]}<text class="stx" x="${s[3]||20}" y="${s[1]}" text-anchor="middle" style="font-size:${s[2]||13}px">${t}</text></svg>`};

// rooms: x 0 to 390, the desk starts at y 166. Wide screens show past both edges
const mix=(a,b,t)=>{const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const X0=-900,XW=2200,puff=(x,y,s,c,o=.9)=>G(x,y,s,P('M14 30a13 13 0 0 1 1-26 18 18 0 0 1 34-2 14 14 0 0 1 6 28z',c,`opacity="${o}"`));
function room(id,c){ // c: nt 0 day, .5 evening, 1 night; s1 s2 sky colors; drops: falling rain or snow; se: season
  const nt=c.nt,i=h=>mix(h,'#37192a',nt*.44),o=h=>mix(h,'#1b2048',nt*.6),G1='fill="url(#pg)"',W=['winter'].includes(c.se),T=Z[c.se].t.concat([['#5ea94c','#7cc063']]);
  const g1=W?'#dbe6f0':c.se==='fall'?'#c9a457':'#a3d389',g2=W?'#f3f7fb':c.se==='fall'?'#b08c45':'#86c46c',tc=c.se==='summer'||c.se==='spring'&&0?['#5ea94c','#7cc063']:W?['#8fb0a4','#e9f3f0']:c.se==='fall'?['#e08a3c','#eebc4d']:['#f4a8c0','#f9c8d6'];
  const tr=(x,y,s,k)=>k?pine(x,y,s,o('#4f8f78'),W):tree(x,y,s,o(tc[0]),o(tc[1]));
  const orb=(x,y)=>nt<1?C(x,y,13,'#ffd86b')+C(x,y,20,'#ffe9a0','opacity=".35"'):C(x,y,11,'#fff2c4')+C(x+5,y-3,9.5,c.s1);
  const see=(x,y,w,h,r,b,k=0)=>`<clipPath id="pw${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#pw${k})"><rect x="${x}" y="${y}" width="${w}" height="${h}" ${G1}/>${b}<g transform="translate(${x-60} ${y-20}) scale(.9)">${c.drops}</g></g>`;
  const mug=(x,y=166)=>`<g transform="translate(${x} ${y})"><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"><path class="steam" d="M-5-27q-4-5 0-9t0-9"/><path class="steam" d="M3-25q-4-5 0-9t0-8"/></g>${L('M11-15q9 0 9 6t-10 6',i('#d9604a'),4)+R(-12,-20,25,21,6,i('#e2705f'))+R(-8,-16,4,11,2,i('#f7b3a6'))}</g>`;
  const glow=(x,y,r,k=1,ry=r*.7)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#gw)" opacity="${((nt?.95:.6)*k).toFixed(2)}"/>`;
  const lamp=(x,y,l,col='#f4c94a')=>L(`M${x} -90V${y-12}`,i('#5a3524'),2)+glow(x,y+16,78,.9,70)+P(`M${x-14} ${y}q0-13 14-13t14 13z`,i(col))+R(x-6,y-1,12,4,2,'#fff3cf');
  const lit='#ffe6a3',bld=(x,w,h,col,b,n)=>{let s=R(x,b-h,w,h,1.5,o(col));for(let yy=b-h+6;yy<b-6;yy+=10)for(let xx=x+4;xx<x+w-5;xx+=8)if((xx*3+yy*7)%5<(nt?3:1.5))s+=R(xx,yy,3.5,5,.5,nt?lit:'#dfeaf6',nt?'':'opacity=".7"');return s};
  const bulbs=(x1,x2,y)=>{let s=L(`M${x1} ${y}Q${(x1+x2)/2} ${y+26} ${x2} ${y}`,i('#6d5b52'),1.5);for(let k=1;k<9;k++){const t=k/9;s+=C(x1+(x2-x1)*t,y+52*t*(1-t)+3,2.8,lit)+(nt?C(x1+(x2-x1)*t,y+52*t*(1-t)+3,7,lit,'opacity=".25"'):'')}return s};
  let wall,dk,dl,b='',f='';
  if(id==='apt'){const i=h=>mix(h,'#52250f',nt*.5);wall=i('#f4d6a6');dk=i('#c99f6c');dl=i('#e3bf8d');
    const yel='#dcae5a',row=(x,w)=>{let t=R(x,78,w,50,0,o(yel))+R(x,76,w,4,0,o('#c4933f'))+R(x,100,w,2,0,o('#c4933f'));for(let q=x+6,n=0;q<x+w-8;q+=13,n++)for(const y of[84,106])t+=R(q,y,6.5,11,.6,nt&&(n*5+y)%3===0?lit:o('#6f6a78'));return t};
    const horse=(x,y)=>G(x,y,.62,L('M-10-9L-20-2M-8-8L-15 2M8-9L18-4M7-8L15 3',i('#6a3a26'),2.6)+E(-1,-11,12,5.5,i('#7d452c'))+L('M8-13L16-21',i('#7d452c'),6)+L('M16-22L22-18',i('#7d452c'),4)+L('M-12-13Q-19-15-23-10',i('#4a2a1c'),2.4)+L('M-1-17L5-22',i('#f4efe2'),4)+C(7,-25,3,i('#e2705f'))+L('M0-16L2-10',i('#f4efe2'),2.4));
    const pane=(x,w,sh,k)=>R(x-5,14,w+10,116,2,i('#fffdf7'))+see(x,18,w,108,1,(k===1?orb(x+w-16,70):'')+R(x+w*.62,38,26,60,0,o('#b5614c'))+[46,57,68].map(y=>[0,8,16].map(q=>R(x+w*.62+3+q,y,4,6,.5,nt&&(y+q)%3?lit:o('#e9d3c4'))).join('')).join('')+row(x-6,w+12),k)+R(x,84,w,4,0,i('#fffdf7'))+(nt?R(x,18,w,sh-18,0,i('#e5c595')):R(x,18,w,sh-18,0,'#d8bd94'))+R(x,sh-3,w,3.5,1,i('#b8986b'))+L(`M${x+w-5} 18V${sh+20}`,i('#b8986b'),.8);
    b+=`<defs><radialGradient id="wm"><stop offset="0" stop-color="#ff9d4d" stop-opacity="${nt?.55:.32}"/><stop offset="1" stop-color="#ff9d4d" stop-opacity="0"/></radialGradient></defs>`+R(X0,-90,XW,96,0,i('#fae7c6'))+`<ellipse cx="20" cy="176" rx="230" ry="150" fill="url(#wm)"/><ellipse cx="-640" cy="130" rx="260" ry="150" fill="url(#wm)"/>`+pane(208,80,48,0)+pane(298,96,66,1)+pane(404,80,40,2)+R(198,127,296,7,2,i('#fffdf7'))+R(198,134,296,32,0,i('#ecc993'));
    b+=horse(350,122)+G(308,127,.62,P('M-10 0l-1-15H11L10 0z',i('#fffdf7'))+L('M0-15q-3-14-13-17M0-15q0-17 5-25M0-15q5-11 15-13M0-15q-7-6-17-4M0-15q8-4 15 0',i('#5ea94c'),5));
    // wider screens: painting, sofa and mica lamp on the left, bed on the right
    b+=`<g transform="translate(-330 0)">${R(-40,14,80,100,3,i('#b98a2f'))+R(-35,19,70,90,2,i('#e0b654'))+R(-29,25,58,78,1,i('#2a2024'))+P('M8 34q8 20 2 40t6 28h-16q-6-26 0-40t8-28z',i('#d9cdbd'),'opacity=".85"')+C(-6,62,5,i('#c9a58c'))}</g>`;
    b+=`<g transform="translate(-560 0)">${R(-110,112,220,60,14,i('#b85a26'))+R(-98,96,96,46,12,i('#cf6b30'))+R(2,96,96,46,12,i('#cf6b30'))+R(-126,120,30,50,10,i('#a84f20'))+R(96,120,30,50,10,i('#a84f20'))}</g>`;
    b+=`<g transform="translate(-720 166)">${nt?C(0,-50,44,'#ff9a4a','opacity=".25"'):''}${R(-3,-44,6,44,1,i('#3a2a24'))+R(-14,-5,28,5,2,i('#3a2a24'))+P('M-8-72H8L30-40H-30z',nt?'#f07a35':i('#d9652c'))+L('M-30-40H30M-8-72L-12-40M8-72L12-40',i('#3a2a24'),3)}</g>`;
    b+=`<g transform="translate(610 0)">${R(-90,118,210,60,16,i('#5f8584'))+R(60,94,58,34,11,i('#6f9594'),'transform="rotate(-8 89 111)"')+R(92,98,46,30,10,i('#fffaf0'))}</g>`+`<g transform="translate(512 166)">${nt?C(0,-58,34,lit,'opacity=".3"'):''}${P('M-6 0q-4-18 2-34h8q6 16 2 34z',i('#fffaf0'))+R(-15,-72,30,38,2,nt?'#ffdf9e':i('#fff3dc'))}</g>`;
    f=(nt?P('M192 142L240 60L300 166H150z','#fff0b8','opacity=".2"'):'')+`<g fill="none" stroke-linecap="round">${R(184,161,42,6,3,i('#b9bcc6'))+L('M205 162V112',i('#a9adb8'),5)+L('M188 141L238 56',i('#d9dce4'),7.500)+L('M207 112L235 64',nt?'#fff6cf':i('#f3f5f8'),2.600)+C(205,113,4.300,i('#8d919e'))}</g>`
      +G(254,166,1,P('M-20-4L-25-35q0-3 3-3H14q3 0 3.400 3L22-4z',i('#3a3d4a'))+P('M-17-7l-4-26H12l5 26z',nt?'#cfe0ff':'#dfe9f7')+L('M-14-27H2M-13-21H8M-12-15H-2',i('#a47fe0'),2.200)+R(-26,-5,54,5,2,i('#565a69')))
      +`<g transform="translate(276 118) scale(.82)">${C(0,0,11,i('#c3ccdd'))+[-7.5,-2.5,2.5,7.5].map(y=>L(`M${-Math.sqrt(121-y*y)+1} ${y}H${Math.sqrt(121-y*y)-1}`,i('#8a95ad'),.9)).join('')+[-6,0,6].map(x=>`<ellipse cx="0" cy="0" rx="${Math.abs(x)+.01}" ry="10.500" fill="none" stroke="${i('#8a95ad')}" stroke-width=".9"/>`).join('')+R(-6,-7,4,4,.5,'#fff')+R(2,-2,4,4,.5,i('#f59ab5'))+R(-3,3,4,4,.5,i('#8fd0ee'))+R(4,-7,3,3,.5,i('#f4c94a'))}</g>`
      // the brown chair, pulled up at the right
      +'<g transform="translate(-13 -3)">'+P('M384 104q11 5 8 20l-9 62q-3 22-22 22h-34q-9-1-9-12 1-9 12-10l21-3q11-2 13-14l7-50q3-18 13-15z',i('#a65f30'))+P('M384 104q11 5 8 20l-9 62q-3 22-22 22h-10q17-3 20-22l8-58q2-15-3-23 3-2 8-1z',i('#8a4a22'))+L('M374 118l-7 46q-2 15-14 18l-16 3',i('#c98250'),3)+L('M378 112q-4 2-5 10',i('#dba176'),2)+'</g>'}
  if(id==='plane'){wall=i('#f9d2c4');dk=i('#a9607a');dl=i('#c98298');
    b+=P(`M${X0} -90H${XW+X0}V6Q195 14 ${X0} 6z`,i('#fde6da'))+glow(40,20,240,.7,120)+glow(330,150,200,.5,90);
    [-580,-480,-380,-280,206,296,420,520,620,720].forEach((x,k)=>{b+=R(x,16,70,102,32,i('#fff6e6'))+see(x+8,24,54,86,25,puff(x-4,76,.9,o('#ffffff'))+puff(x+24,92,1,o('#ffffff'))+(x===296?orb(x+40,46):''),k)+`<path d="M${x+8} ${k%3===1?62:44}V49a27 25 0 0 1 54 0V${k%3===1?62:44}z" fill="${i('#f3a98f')}"/>`});
    b+=`<g clip-path="url(#pw5)">${P('M300 104l64-26v12l-60 30z',o('#d3cee8'))}</g>`+R(X0,134,XW,7,3,i('#d9728a'));
    f=G(150,166,1,R(-16,-24,32,24,4,i('#f4c94a'))+`<text x="0" y="-8" text-anchor="middle" font-size="9" font-weight="600" fill="#6b4a10">NYC</text>`+L('M-10-19H10','#b98a1f',2))+mug(250)}
  if(id==='gym'){wall=i('#744468');dk=i('#a8683e');dl=i('#cf9059');
    b+=glow(20,170,230,.8,150)+R(X0,112,XW,60,0,i('#58324f'));
    [-740,-560,-380,200,390,580].forEach(x=>{b+=R(x,14,86,104,5,i('#a5708f'))+R(x+94,14,76,104,5,i('#a5708f'))+P(`M${x+10} 110L${x+50} 18h14L${x+24} 110z`,'#fff','opacity=".07"')+L(`M${x+10} 62H${x+76}M${x+10} 88H${x+76}M${x+10} 110H${x+76}`,i('#3c2036'),4.5);[[22,0],[43,1],[64,2]].forEach(q=>{b+=G(x+q[0],54,.52,db(i(['#e2705f','#5b93d6','#f4c94a'][q[1]])))+G(x+q[0],80,.52,db(i(['#74b862','#a47fe0','#e2705f'][q[1]])))+G(x+q[0],102,.52,db(i(['#f4c94a','#e2705f','#5b93d6'][q[1]])))});b+=G(x+134,112,1,L('M-24 0H16',i('#3c2036'),6)+L('M14 0L6-54h16',i('#a3aec6'),4)+R(3,-62,20,11,3,i('#e2705f')))});
    b+=lamp(240,20)+lamp(334,20)+lamp(-250,20)+lamp(470,20)+lamp(640,20);
    f=G(150,166,1,R(-8,-34,16,34,5,i('#5aa79a'))+R(-5,-41,10,8,2,i('#fffaf0'))+R(-8,-22,16,7,0,'#fff','opacity=".35"'))+mug(250)}
  if(id==='cafe'){wall=i('#789c62');dk=i('#9a5c34');dl=i('#bd7c4a');
    b+=R(X0,112,XW,56,0,i('#b0743f'))+glow(10,120,220,.9,140);for(let x=X0;x<XW+X0;x+=26)b+=R(x,112,24,56,0,i('#a3673b'));
    b+=R(X0,108,XW,6,0,i('#c98d56'));
    b+=R(206,20,160,112,10,i('#6b4a33'))+see(214,28,144,96,5,orb(338,48)+bld(216,40,66,'#b5614c',112)+bld(306,48,74,'#8a69cf',112)+R(200,110,170,20,0,o('#c9bfb0'))+tr(274,114,.9)+tr(296,118,.7))+scal(204,14,10,16.4,20,i('#e2705f'),i('#fffaf0'));
    b+=[-440,500].map(x=>R(x,24,90,62,8,i('#5b3a2a'))+L(`M${x+14} 42h40M${x+14} 54h60M${x+14} 66h50`,'#dfeee6',2.5,'opacity=".7"')).join('');
    b+=lamp(176,2,0,'#e2705f')+lamp(-240,14,0,'#e2705f')+lamp(430,14,0,'#e2705f');
    f=G(150,166,1,E(0,-2,24,4.5,i('#fffaf0'))+P('M-17-4q2-16 17-16t17 16z',i('#d99a4e'))+L('M-8-16l3 9M1-18l1 11M10-15l-1 8',i('#b87a35'),2.2))+mug(250)}
  if(id==='out'){wall=c.s1;dk=i('#b8733c');dl=i('#d6955a');
    const hl=(y,a,l,p)=>{let d=`M${X0} 240`;for(let x=X0;x<=XW+X0;x+=20)d+=`L${x} ${(y+a*Math.sin(x/l+p)).toFixed(1)}`;return d+`L${XW+X0} 240z`};
    b+=`<rect x="${X0}" y="-90" width="${XW}" height="330" ${G1}/>`+(nt===1?Array.from({length:70},(_,k)=>C(X0+(k*331)%XW,(k*37)%90,.9+k%3*.4,'#fff8dc')).join(''):'')+orb(300,42)+(nt<1?puff(210,18,.9,'#fff',.85)+puff(-420,30,1.2,'#fff',.8)+puff(560,24,1.3,'#fff',.8):'')+`<rect x="${X0}" y="40" width="${XW}" height="110" fill="url(#hz)" opacity="${nt===1?.35:.9}"/>`+P(hl(132,10,90,1),o(W?'#f3dccb':g1))+P(hl(150,6,60,0),o(W?'#fff1e3':c.se==='fall'?'#c98f45':'#98c75c'));
    [-620,-540,-380,-300,-230,452,520,640,760,840].forEach((x,k)=>b+=tr(x,148+k%3*3,1+k%3*.25,k%3===0));
    b+=tr(224,148,1.35)+tr(372,150,1.1)+tr(262,140,.7,1)+G(310,152,1.15,R(-24,-14,48,5,2,o('#b8683a'))+R(-24,-24,48,5,2,o('#b8683a'))+L('M-18 0V-24M18 0V-24',o('#6d4c30'),4))+L('M344 152V92',o('#4a5670'),4)+glow(344,88,46,1,40)+C(344,86,6.5,lit)+bulbs(212,378,62)+c.drops;
    f=mug(250)+G(150,166,1,P('M-22 0q2-15 22-15t22 15z',i('#e2705f'))+P('M-15-1q2-9 15-9t15 9z',i('#fffaf0'),'opacity=".25"')+R(-25,-3,50,5,2.5,i('#c95a4b'))+L('M-9-14q9-16 18 0',i('#8a6242'),3))}
  if(id==='lib'){wall=i('#3f7259');dk=i('#8f5228');dl=i('#b4713c');
    const C6=['#a5435c','#3f7f78','#5b6fb0','#d9a24e','#8a69cf','#c9785f','#4f7d73'];let n=0;
    const sh=(x0,x1)=>{let s=R(x0,-90,x1-x0,258,0,i('#7d4423'));for(let r=-3;r<4;r++){const y=42+r*40;let x=x0+5;while(x<x1-9){n++;const w=5+(n*7)%6,h=23+(n*11)%9;if(n%11===0){x+=9;continue}s+=R(x,y-h,w,h,1,i(C6[(n*3)%7]))+R(x,y-h+5,w,2,0,'#fff','opacity=".35"');x+=w+1}s+=R(x0,y,x1-x0,5,0,i('#cf935a'))}return s};
    b+=glow(90,150,230,1,150);b+=sh(X0,-376)+sh(-362,-196)+sh(196,390)+sh(404,560)+sh(574,XW+X0);
    b+=L('M376 168L338 -90M396 168L358 -90',i('#c99c69'),4)+[30,58,86,114,142].map(y=>L(`M${352.500+(y-6)*.148} ${y}h20`,i('#c99c69'),3.5)).join('');
    f=`<g transform="translate(150 166)">${glow(0,-8,70,1,46)+P('M-22-30L-44 6H44L22-30z',lit,nt?'opacity=".3"':'opacity=".16"')}${R(-13,-4,26,5,2,i('#d9a24e'))+R(-2,-30,4,27,1,i('#d9a24e'))+P('M-24-28q2-14 24-14t24 14z',i('#d9a441'))+R(-24,-30,48,4,2,'#f0c566')}</g>`+mug(250)}
  if(id==='friend'){wall=i('#f4ab94');dk=i('#a8713f');dl=i('#c48a55');
    for(let x=X0+20;x<XW+X0;x+=46)for(let y=-3;y<4;y++)b+=C(x+Math.abs(y%2)*23,16+y*34,2.6,i('#fbc9b6'));
    b+=glow(20,170,240,.9,150)+glow(280,60,200,.7,90);b+=bulbs(-620,-230,6)+bulbs(150,390,4)+bulbs(400,700,4)+R(212,34,40,34,4,i('#fffaf0'))+P('M232 62c-9-6.500-11-9-11-13a5.600 5.600 0 0 1 11-1.300 5.600 5.600 0 0 1 11 1.300c0 4-2 6.500-11 13z',i('#f59ab5'))+R(264,28,34,44,4,i('#fffaf0'))+R(268,32,26,36,2,i('#8fd0ee'))+P('M268 60q13-10 26 0v6q0 2-2 2H270q-2 0-2-2z',i('#8cc46f'))+R(312,38,36,30,4,i('#fffaf0'))+C(324,51,5,i('#f2c9a0'))+C(336,51,5,i('#c98b5e'))+P('M316 66q0-9 8-9t7 9zM329 66q0-9 7-9t8 9z',i('#8a69cf'));
    b+=R(190,84,176,40,18,i('#2f8580'))+R(180,100,26,70,12,i('#3f9d96'))+R(350,100,26,70,12,i('#3f9d96'))+R(200,118,156,50,8,i('#3f9d96'))+G(234,110,1,R(-15,-15,30,30,7,i('#f4c94a')),-10)+G(320,110,1,R(-15,-15,30,30,7,i('#fff0dc')),12);
    f=mug(250)+`<g transform="translate(150 166)">${E(0,-2,24,4.5,i('#fffaf0'))+C(-9,-8,6.5,i('#c98b4e'))+C(6,-8,6.5,i('#c98b4e'))+C(-1,-15,6.5,i('#d99a5e'))+[[-11,-9],[-7,-7],[5,-9],[9,-7],[-2,-16],[2,-14]].map(q=>C(q[0],q[1],1.2,i('#5b3a24'))).join('')}</g>`}
  if(id==='train'){wall=i('#f0c88e');dk=i('#9a5a34');dl=i('#c17e4c');
    const land=(k,y,a,l,col,t,x0,w)=>{let d=`M${x0} 130`;for(let x=x0;x<=x0+w*3;x+=10)d+=`L${x} ${(y+a*Math.sin((x-x0)/w*6.2832*l)).toFixed(1)}`;return `<g class="trn" style="--w:-${w}px;--t:${t}s">${P(d+`L${x0+w*3} 130z`,o(col))}${k?[0,1,2].map(r=>[30,96,150,214,262].map((q,j)=>tr(x0+r*w+q,y+6,.55+j%3*.12,j%2)).join('')).join(''):''}</g>`};
    [-900,-560,210,560].forEach((x,k)=>{const w=k===2?172:330,xx=x;b+=R(xx-8,18,w+16,106,16,i('#fffaf0'))+see(xx,26,w,90,10,orb(xx+w-36,48)+puff(xx+24,34,.7,o('#ffffff'),.8)+land(0,92,6,1,g1,26,xx,300)+land(1,106,3,2,g2,11,xx,300),k)});
    b+=R(X0,128,XW,7,0,i('#c4523c'))+R(X0,-90,XW,100,0,i('#c98d56'));
    b+=glow(40,170,230,.9,140)+glow(300,8,190,.8,70)+[[210,172],[-560,330],[560,330]].map(q=>P(`M${q[0]-8} 16h22q0 52-14 104h-8zM${q[0]+q[1]+8} 16h-22q0 52 14 104h8z`,i('#c4523c'))+R(q[0]-14,12,q[1]+28,6,3,i('#8f4d2c'))).join('');
    f=G(150,166,1,R(-22,-15,44,15,3,i('#fffaf0'))+L('M8-15V0',i('#c9bfb0'),1.5,'stroke-dasharray="2 2.500"')+L('M-16-10H0M-16-5H-6',i('#8a69cf'),2)+R(12,-11,6,7,1,i('#e2705f')))+mug(250)}
  if(id==='hotel'){wall=i('#2f6c72');dk=i('#8f5228');dl=i('#b4713c');
    for(let x=X0;x<XW+X0;x+=34)b+=R(x,-90,15,260,0,i('#397b80'),'opacity=".5"');
    b+=glow(20,170,230,.8,150);
    const bed=x=>R(x,84,120,86,14,i('#dca046'))+[18,42,66,90].map(q=>C(x+q+6,100,2,i('#f0c070'))).join('')+R(x+8,118,104,52,8,i('#fffaf0'))+R(x+12,112,46,24,9,i('#ffffff'))+R(x+62,112,46,24,9,i('#f1ecfa'))+R(x+8,142,104,30,0,i('#c2563f'));
    b+=R(282,14,86,84,6,i('#fffaf0'))+see(289,21,72,70,3,orb(346,38)+bld(288,20,38,'#7486b3',92)+bld(306,16,52,'#8b9cc4',92)+bld(326,18,34,'#7486b3',92)+bld(342,20,46,'#93a3c9',92))+P('M274 8h22q2 50-14 96h-8zM376 8h-22q-2 50 14 96h8z',i('#f6dcb0'))+R(268,6,114,6,3,i('#b98237'))+bed(196)+bed(-420)+bed(520)+R(322,120,50,50,4,i('#8a5a3c'))+C(347,140,2.4,i('#f4c94a'))+`<g>${glow(347,96,70,1,60)}${R(345,98,4,22,1,i('#d9a24e'))+P('M334 102l6-20h14l6 20z',lit)}</g>`;
    f=mug(250)+G(150,166,1,P('M-20-7a20 20 0 0 1 40 0z',i('#f4c94a'))+R(-24,-7,48,7,3,i('#b98237'))+R(-2.500,-32,5,7,1,i('#b98237'))+R(-7,-35,14,5,2.500,i('#f4c94a'))+P('M-13-10a14 14 0 0 1 10-12','none','stroke="#fff6d2" stroke-width="3" stroke-linecap="round"'))}
  if(id==='other'){wall=c.s1;dk=i('#b0642f');dl=i('#d48b50');
    const wvs=(y,col,l,t)=>{let d=`M${X0-80} ${y}`;for(let x=X0-80;x<XW+X0+80;x+=l)d+=`q${l/4}-5 ${l/2} 0t${l/2} 0`;return `<g class="trn" style="--w:-${l}px;--t:${t}s">${P(d+'V240H'+(X0-80)+'z',col)}</g>`};
    b+=`<rect x="${X0}" y="-90" width="${XW}" height="330" ${G1}/>`+(nt===1?Array.from({length:70},(_,k)=>C(X0+(k*331)%XW,(k*37)%90,.9+k%3*.4,'#fff8dc')).join(''):'')+orb(330,40)+(nt<1?puff(214,16,.9,'#fff',.85)+puff(-420,26,1.2,'#fff',.8)+puff(600,20,1.3,'#fff',.8):'')+`<rect x="${X0}" y="20" width="${XW}" height="96" fill="url(#hz)" opacity="${nt===1?.4:1}"/>`+P('M196 110q14-16 30-8t26 8z',o('#7fae8a'))+wvs(110,o('#7fc4b8'),56,9)+wvs(126,o('#58aaa4'),72,7)+c.drops;
    for(let x=X0;x<XW+X0;x+=64)b+=R(x+22,118,7,50,2,i('#fffaf0'));
    b+=R(X0,114,XW,8,4,i('#fffaf0'))+L(`M${X0} 142H${XW+X0}`,i('#f0e6cf'),3)+`<g transform="translate(330 138)"><circle r="17" fill="none" stroke="${i('#fffaf0')}" stroke-width="10"/><circle r="17" fill="none" stroke="${i('#e2705f')}" stroke-width="10" stroke-dasharray="13.350 13.350"/></g>`;
    b+=(()=>{let t=L(`M196 8Q300 46 420 4`,i('#8a5a3c'),1.6);const P2=['#e2705f','#f4c94a','#5aa79a','#f59ab5'];for(let k=1;k<9;k++){const u=k/9,x=(1-u)**2*196+2*u*(1-u)*300+u*u*420,y=(1-u)**2*8+2*u*(1-u)*46+u*u*4;t+=P(`M${x-6} ${y}h12l-6 12z`,i(P2[k%4]))}return t})();
    f=`<g transform="translate(150 166)">${glow(0,-12,64,1,44)+R(-9,-25,18,25,4,i('#8a4a2a'))+R(-6,-21,12,16,2,lit)+L('M-6-25q6-10 12 0',i('#8a4a2a'),2.5)}</g>`+mug(250)}
  const q=mix(wall,wall,0),lm=parseInt(q.slice(1,3),16)*.3+parseInt(q.slice(3,5),16)*.59+parseInt(q.slice(5,7),16)*.11;
  return{wall,dk,dl,ink:lm>162?'#2f2750':'#fff6e6',back:`<defs><radialGradient id="gw"><stop offset="0" stop-color="#ffb25e" stop-opacity=".75"/><stop offset="1" stop-color="#ff9a45" stop-opacity="0"/></radialGradient><linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb27a" stop-opacity="0"/><stop offset="1" stop-color="#ffb27a" stop-opacity=".75"/></linearGradient><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.s1}"/><stop offset="1" stop-color="${c.s2}"/></linearGradient></defs>${b}<rect x="${X0}" y="166" width="${XW}" height="60" fill="${dk}"/><rect x="${X0}" y="166" width="${XW}" height="6" fill="${dl}"/>`,front:f,px:id==='apt'?-46:0,sx:id==='apt'?-22:0}}
window.LLP={map,room,stamp,list:['apt','cafe','gym','out','lib','friend','train','plane','hotel','other'].map(k=>[k,PL.find(q=>q[0]===k)[1]]),name:id=>(PL.find(q=>q[0]===id)||['',''])[1]};
})();
