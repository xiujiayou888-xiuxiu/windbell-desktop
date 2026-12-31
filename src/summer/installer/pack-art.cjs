// Browser previews stay standalone. The native view loads raster resources on demand.
const fs=require('node:fs'),crypto=require('node:crypto');
const folder='build/pictures',names=new Set();
fs.mkdirSync(folder,{recursive:true});
const full=fs.readFileSync('build/app.html','utf8');
const view=full.replace(/data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/]+=*)/g,(uri,type,b64)=>{
  if(b64.length<4096)return uri;
  const data=Buffer.from(b64,'base64');
  if(data.toString('base64')!==b64)throw Error('Invalid raster');
  const id=crypto.createHash('sha256').update(data).digest('hex')+'.'+type;
  if(!names.has(id))fs.writeFileSync(folder+'/'+id,data);
  names.add(id);
  return 'https://shanhai.invalid/pictures/'+id;
});
fs.writeFileSync('build/native.html',view);
fs.writeFileSync('build/pictures.rsp',[...names].map(id=>'/resource:build\\pictures\\'+id+',picture.'+id).join('\r\n')+'\r\n');
console.log('Native page',Buffer.byteLength(view),'bytes;',names.size,'lazy images');
