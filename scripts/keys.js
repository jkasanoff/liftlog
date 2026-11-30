// Makes the push key pair once. The private half stays in the Actions cache; the public half is committed.
const fs=require('fs'),webpush=require('web-push');
fs.mkdirSync('.vapid',{recursive:true});
if(!fs.existsSync('.vapid/keys.json'))fs.writeFileSync('.vapid/keys.json',JSON.stringify(webpush.generateVAPIDKeys()));
const k=JSON.parse(fs.readFileSync('.vapid/keys.json','utf8'));
const cur=fs.existsSync('vapid-public.txt')?fs.readFileSync('vapid-public.txt','utf8').trim():'';
if(cur!==k.publicKey)fs.writeFileSync('vapid-public.txt',k.publicKey+'\n');
