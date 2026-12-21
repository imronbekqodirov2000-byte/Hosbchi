const H=globalThis.__h||(globalThis.__h=new Map());
const tg=(m,b)=>fetch('https://api.telegram.org/bot'+process.env.BOT_TOKEN+'/'+m,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
const SYS=process.env.SYSTEM_PROMPT||"Sen do'stona va aqlli yordamchisan. Foydalanuvchi qaysi tilda yozsa, o'sha tilda (asosan o'zbekcha) qisqa va aniq javob ber. Sen sun'iy intellektsan, buni yashirma.";
module.exports=async(req,res)=>{
  if(req.method!=='POST')return res.status(200).send('ok');
  if(req.headers['x-telegram-bot-api-secret-token']!==process.env.WEBHOOK_SECRET)return res.status(403).end();
  const m=req.body&&req.body.message;
  if(!m||!m.text)return res.status(200).end();
  const id=m.chat.id;
  const allow=(process.env.ALLOWED_IDS||'').split(',').map(s=>s.trim()).filter(Boolean);
  try{
    if(allow.length&&!allow.includes(String(m.from.id))){
      await tg('sendMessage',{chat_id:id,text:"Bu bot hozircha yopiq."});
      return res.status(200).end();
    }
    if(m.text==='/start'){
      H.delete(id);
      await tg('sendMessage',{chat_id:id,text:"Salom! Men sun'iy intellektman. Xohlagan narsangizni so'rang."});
      return res.status(200).end();
    }
    await tg('sendChatAction',{chat_id:id,action:'typing'});
    const h=H.get(id)||[];
    h.push({role:'user',content:m.text});
    while(h.length>12)h.splice(0,2);
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:process.env.MODEL||'claude-sonnet-5-5',max_tokens:1000,system:SYS,messages:h})});
    const d=await r.json();
    let t;
    if(r.ok){
      t=(d.content||[]).filter(x=>x.type==='text').map(x=>x.text).join('').trim()||"Javob bo'sh chiqdi.";
      h.push({role:'assistant',content:t});
    }else{
      h.pop();
      console.error(JSON.stringify(d));
      t="Kechirasiz, hozir javob bera olmadim. Birozdan keyin qayta yozing.";
    }
    H.set(id,h);
    for(let i=0;i<t.length;i+=4000)await tg('sendMessage',{chat_id:id,text:t.slice(i,i+4000)});
  }catch(e){console.error(e)}
  res.status(200).end();
};
