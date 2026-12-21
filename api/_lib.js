const crypto=require('crypto');
const U=process.env.SUPABASE_URL,K=process.env.SUPABASE_KEY;
const D=[
['rice','🍚','Guruch 1 kg','Rice 1 kg','Рис 1 кг',18000],
['oil','🫒',"Yog' 1 l",'Oil 1 l','Масло 1 л',24000],
['sugar','🍬','Shakar 1 kg','Sugar 1 kg','Сахар 1 кг',14000],
['tea','🍵','Choy 100 g','Tea 100 g','Чай 100 г',12000],
['bread','🍞','Non','Bread','Хлеб',4000],
['milk','🥛','Sut 1 l','Milk 1 l','Молоко 1 л',11000]
].map(([id,e,uz,en,ru,price])=>({id,e,n:{uz,en,ru},price,photo:''}));
const sb=(p,o={})=>fetch(U+p,{...o,headers:{apikey:K,...(K&&K.startsWith('eyJ')?{Authorization:'Bearer '+K}:{}),...o.headers}});
function user(req){
  const p=new URLSearchParams(req.headers['x-init']||''),h=p.get('hash');
  if(!h||!process.env.BOT_TOKEN)return null;
  p.delete('hash');
  const s=[...p.entries()].sort(([a],[b])=>a<b?-1:1).map(([k,v])=>k+'='+v).join('\n');
  const key=crypto.createHmac('sha256','WebAppData').update(process.env.BOT_TOKEN).digest();
  if(crypto.createHmac('sha256',key).update(s).digest('hex')!==h)return null;
  try{return JSON.parse(p.get('user'))}catch{return null}
}
const isAdmin=r=>{const u=user(r);return !!u&&String(u.id)===String(process.env.OWNER_ID)};
module.exports={D,U,sb,isAdmin};
