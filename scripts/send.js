// Sends the daily push once per local day, at or after the wake time in config.json.
const fs=require('fs'),webpush=require('web-push');
const cfg=JSON.parse(fs.readFileSync('config.json','utf8'));
if(!cfg.subs||!cfg.subs.length){console.log('no subscriptions');process.exit(0)}
const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:cfg.tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
const date=`${parts.year}-${parts.month}-${parts.day}`,now=`${parts.hour}:${parts.minute}`;
const last=fs.existsSync('last-sent.txt')?fs.readFileSync('last-sent.txt','utf8').trim():'';
const toMin=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const diff=toMin(now)-toMin(cfg.time);
console.log({date,now,time:cfg.time,last,diff});
if(last===date||diff<0||diff>180){console.log('not sending');process.exit(0)}
const k=JSON.parse(fs.readFileSync('.vapid/keys.json','utf8'));
webpush.setVapidDetails('mailto:liftlog@example.com',k.publicKey,k.privateKey);
const payload=JSON.stringify({title:'Gym, then meds',body:'Today’s workout is ready. Open Lift Log.'});
Promise.allSettled(cfg.subs.map(s=>webpush.sendNotification(s,payload))).then(r=>{
  r.forEach(x=>console.log(x.status,x.reason&&x.reason.statusCode));
  if(r.some(x=>x.status==='fulfilled'))fs.writeFileSync('last-sent.txt',date+'\n');
});
