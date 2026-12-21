const {D,U,sb,isAdmin}=require('./_lib');
module.exports=async(req,res)=>{
  const admin=isAdmin(req);
  res.setHeader('Cache-Control','no-store');
  if(req.method==='POST'){
    if(!admin)return res.status(403).json({error:'forbidden'});
    if(!U)return res.status(500).json({error:'database not set'});
    const {id,price,photo}=req.body||{};
    if(!D.find(p=>p.id===id))return res.status(400).json({error:'bad id'});
    const row={id};
    if(price!=null)row.price=Math.max(0,Number(price)||0);
    if(photo){
      const name=id+'-'+Date.now()+'.jpg';
      const u=await sb('/storage/v1/object/photos/'+name,{method:'POST',headers:{'Content-Type':'image/jpeg'},body:Buffer.from(photo.split(',')[1],'base64')});
      if(!u.ok)return res.status(500).json({error:'upload failed'});
      row.photo=U+'/storage/v1/object/public/photos/'+name;
    }
    const r=await sb('/rest/v1/products?on_conflict=id',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify(row)});
    return res.status(r.ok?200:500).json({ok:r.ok});
  }
  let o=[];
  if(U){try{o=await (await sb('/rest/v1/products?select=*')).json()}catch{}}
  const m=Object.fromEntries((Array.isArray(o)?o:[]).map(x=>[x.id,x]));
  res.json({admin,products:D.map(p=>({...p,price:m[p.id]?.price??p.price,photo:m[p.id]?.photo||p.photo}))});
};
