// The layer is independent of the underlying illustration. All movement uses a 12 s clock.
function drawLightshow(c,t,id){
 const tau=Math.PI*2,u=((t%12)+12)%12/12,a=u*tau,{sin,cos}=Math;
 const frac=n=>n-Math.floor(n);
 const rand=i=>frac(sin(321.51*i+id*7.132)*42178.159);
 function glow(x,y,r,clr,alpha){
   c.globalAlpha=Math.max(0,Math.min(1,alpha));const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,clr);g.addColorStop(.25,clr+'90');g.addColorStop(1,clr+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function line(x0,y0,x1,y1,clr,width,alpha){
   c.globalAlpha=alpha;c.strokeStyle=clr;c.lineWidth=width;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()
 }
 function star(x,y,r,k,b='#ffffff'){
   if(k<.02)return;
   glow(x,y,r*2.8,b,k*.37);c.globalAlpha=k;c.fillStyle=b;
   c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y,x,y-r*1.32);c.quadraticCurveTo(x,y,x+r,y);
   c.quadraticCurveTo(x,y,x,y+r*1.32);c.quadraticCurveTo(x,y,x-r,y);c.fill()
 }
 function points(count,x0,y0,w,h,clr,dir){
   for(let i=0;i<count;i++){
    const v=frac(rand(i+4)+u*(1+i%3)),b=rand(i+58),k=(.2+.8*sin(a*(2+i%3)+i)**2)*sin(v*Math.PI);
    const x=x0+b*w+40*sin(i+a)+dir*65*v,y=y0+h*(1-v)+sin(i*.17+a*2)*11;
    if(i%6===0)star(x,y,3+rand(i+114)*9,k,clr);
    else{c.fillStyle=clr;c.globalAlpha=k*.8;c.beginPath();c.arc(x,y,.8+rand(i+71)*2.7,0,tau);c.fill()}
   }
 }
 function petals(n,color,left=0,limit=1600,high=1000){
  for(let i=0;i<n;i++){
   const v=frac(rand(i+73)+u*(1+i%2)),w=rand(i+33),r=4+rand(3*i+77)*13,ang=tau*(w+v*2);
   const x=left+limit*rand(i+111)+v*280-130+sin(v*9+i)*73,y=high*v+35*sin(ang);
   if(id!==53&&x>745&&x<1375&&y>60&&y<490)continue;
   c.save();c.globalAlpha=sin(Math.PI*v)**.65*(.4+w*.56);c.fillStyle=i%4===0?'#ffffff':color;
   c.translate(x,y);c.rotate(v*tau*2+i);c.scale(r,r*(.15+.54*Math.abs(cos(ang))));
   c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.4,-.9,.72,-.8,1,.14);c.bezierCurveTo(.26,.95,-.6,.65,-1,0);c.fill();
   c.restore()
  }
 }
 function water(cx,cy,w,h,col,n){
  for(let j=0;j<n;j++){
   const r=rand(j+81),x=cx+(rand(j+123)-.5)*w+sin(a*2+j)*5,y=cy+h*r+sin(a*3+j*1.3)*.84;
   const k=.39*Math.max(0,sin(a*(j%4+2)+j))**6,sz=(2+rand(j+45)*11)*(1+.94*r);
   line(x-sz,y,x+sz,y,col,.76+r*.82,k)
  }
 }
 function orbit(cx,cy,rx,ry,tilt,color,initial,shine){
  const pos=b=>{const x=rx*cos(b),y=ry*sin(b);return [cx+x*cos(tilt)-y*sin(tilt),cy+x*sin(tilt)+y*cos(tilt)]};
  const q=a*2+initial;
  for(let i=0;i<73;i++){
   const v=q-i*.023,depth=Math.max(.05,.5+.5*sin(v));
   const [x,y]=pos(v),[X,Y]=pos(v-.026);
   if(id===31&&y<493&&x>755&&x<1445)continue;
   line(x,y,X,Y,color,2.5,(1-i/73)*depth*.98);
   line(x,y,X,Y,color,10,(1-i/73)*depth*.16);
   if(!i&&shine){glow(x,y,58,color,.65*depth);star(x,y,18,depth)}
  }
 }
 c.save();c.lineCap='round';
 if(id===31){
  // Purple moon halo passes behind the fringe, a separate low orbit crosses the jacket.
  c.globalCompositeOperation='screen';
  const p=.5+.5*cos(a*3);
  glow(808,234,268,'#bc73ff',.17+.14*p);
  glow(1364,517,198,'#c275ff',.1+.1*p);
  for(let j=0;j<3;j++){
   const h=frac(u*2+j/3),th=2.57+h*1.49,x=1140+314*cos(th),y=137+263*sin(th);
   star(x,y,8+8*sin(h*3.14),sin(h*3.14)*.87,'#efdfff')
  }
  orbit(1120,781,565,122,-.19,'#d589ff',.8,true);
  orbit(1120,781,563,135,-.19,'#cc8cff',4.2,true);
  points(67,51,50,800,957,'#e8b9ff',1);
  points(29,893,539,646,468,'#da98ff',-1);
  star(1232,456,9,p*.61,'#f3ddff');
 } else if(id===28){
  c.globalCompositeOperation='screen';points(48,20,0,725,1040,'#f6fbff',1);
  orbit(1006,498,210,288,.61,'#7ccfff',1,true);
  glow(937,484,208,'#a69bff',.13+.17*cos(3*a)**2);
  for(let k=0;k<7;k++){const s=.6+.4*cos(a*3+k*.6);line(851+k*13,550-29*s,851+k*13,550+29*s,'#f2f9ff',4,s*.57)}
 }else if(id===32){
  petals(27,'#ffb5cb');c.globalCompositeOperation='screen';water(270,802,481,83,'#fffade',63);glow(87,138,300,'#fff1c0',.17+.1*sin(2*a));
 }else if(id===33){
  c.globalCompositeOperation='screen';
  for(let i=0;i<7;i++){
   const v=frac(u+i*.143),x=1015-1350*v,y=-30+705*v+55*sin(i*5);
   const g=c.createLinearGradient(x,y,x+261,y-137);g.addColorStop(0,'#ffffff');g.addColorStop(.18,'#86e6ff');g.addColorStop(1,'#86bcff00');
   const k=Math.max(0,sin(Math.PI*v))**3;
   line(x,y,x+261,y-137,g,1.8,k);line(x,y,x+261,y-137,g,11,k*.14);star(x,y,9,k);
  }
  points(61,0,55,772,945,'#a7eaff',1);
 }else if(id===34||id===35){
  petals(id===34?22:34,id===34?'#fff3b3':'#ecffec');
  c.globalCompositeOperation='screen';
  if(id===34){water(233,754,388,188,'#ffecb6',86);glow(118,635,220,'#ffc570',.35+.2*sin(2*a))}
  else{points(50,0,116,763,851,'#fff5b9',1);glow(1135,720,228,'#62efdc',.13+.1*sin(a*3))}
 }else if(id===36){
  c.globalCompositeOperation='screen';
  for(let i=0;i<22;i++){
   const x=frac(i*.123456+u*(i%2+1))*1920-230,y=890-(x-442)*.54+sin(i*7)*389;
   const g=c.createLinearGradient(x,y,x-204,y+110);g.addColorStop(0,'#fffaa4');g.addColorStop(1,'#ff8a4900');
   if(x<825||y>610)line(x,y,x-204,y+110,g,i%3*2+1,.25+.23*cos(i+2*a))
  }
  points(34,0,340,701,704,'#ffce9c',1);
 }else if(id===49){
  c.globalCompositeOperation='screen';
  for(let j=0;j<3;j++){const b=a*2+j*tau/3,x=975+401*cos(b),y=525+260*sin(2*b);
   glow(x,y,94,'#9cdcff',.29);star(x,y,18,.48+.25*sin(3*a+j))}
  orbit(966,505,513,243,-.45,'#bfeeff',0,true);
 }else if(id===50){
  c.globalCompositeOperation='screen';
  for(let i=0;i<21;i++){
   c.globalAlpha=.12+.08*cos(i+a);c.lineWidth=.8;c.strokeStyle='#edcb94';c.beginPath();
   for(let x=0;x<=1650;x+=9){const s=x/1600,dy=sin(4*a+s*3+i*.08)*26;
    c.lineTo(x,816-s*641+cos(10*s+a)*124+dy+sin(s*9+a*2)*i*4)}
   c.stroke()
  }
  points(116,80,47,1499,935,'#ffdf9d',1);
 }else if(id===51){
  c.globalCompositeOperation='screen';
  for(let k=0;k<44;k++){const v=frac(rand(k)+u),x=1048-985*v+328*sin(k+2.4),y=793-941*v+132*cos(k*1.42)+43*sin(a*2+k);
   glow(x,y,3+rand(k+7)*22,'#fff3ac',sin(v*Math.PI)*.62)}
  glow(934,441,348,'#ffb200',.21+.12*sin(a*2));
 }else if(id===52){
  c.globalCompositeOperation='screen';
  // A grazing highlight follows the stationary sphere from its lit edge.
  const t1=.5+.5*sin(a-.77),shine=t1**2.4;
  const sx=1158+19*t1,sy=256-23*t1;
  glow(sx,sy,84,'#ffeb96',.15+.26*shine);
  star(sx,sy,6+9*shine,.26+.62*shine,'#fff6da');
  for(let j=0;j<6;j++){
   const x=1113-119*j,y=373+48*j;
   const k=Math.max(0,cos(a*2-.52*j))**6;
   const grad=c.createLinearGradient(x,y,x+288,y);
   grad.addColorStop(0,'#fff5c600');grad.addColorStop(.32,'#fff5c6');grad.addColorStop(1,'#fff5c600');
   line(x,y,x+288,y+4,grad,2.1,.56*k);
  }
  water(1178,861,108,132,'#fff3c1',43);
  points(17,967,109,386,328,'#fffad8',1);
 }else if(id===53){
  c.globalCompositeOperation='screen';
  // A pulse starts at the foot of the tree, follows a bough and diffuses
  // into the crown. Only the existing illuminated foliage receives light.
  const limbs=[[[1090,679],[1154,546],[952,506],[722,408]],[[1090,679],[1202,529],[1006,446],[1011,251]],[[1090,679],[1063,528],[1119,524],[1308,358]]];
  for(let j=0;j<limbs.length;j++){
   const v=frac(u*2+j/3),w=1-v;
   const xy=[0,1].map(k=>{const [a,b,c,d]=limbs[j];return w*w*w*a[k]+3*w*w*v*b[k]+3*w*v*v*c[k]+v*v*v*d[k]});
   glow(...xy,33+68*v,'#ff99df',.24*sin(Math.PI*v)**2);
  }
  for(const [j,[x,y]] of [[573,439],[709,403],[785,306],[911,307],[1093,223],[1191,236],[1293,388],[1451,448],[1152,469],[864,518]].entries()){
   const k=Math.max(0,cos(2*a-j*.87))**5;
   glow(x,y,94,'#ff7fbd',.166*k);star(x,y,6.8,k*.84,'#ffe2ef');
  }
  points(34,25,0,1518,581,'#abaaff',1);
  water(1098,695,81,183,'#ff94dd',31);
  petals(22,'#ff9ed9',553,886,674);
  glow(1090,678,122,'#ea7bdc',.13+.097*cos(a*2));
 }else if(id===54){
  c.globalCompositeOperation='screen';
  for(let i=0;i<19;i++){
   const v=frac(u+i*.157),x=rand(i+4)*1733-50+47*sin(a+i),y=1110-v*1290,r=9+rand(i+1)*34;
   c.strokeStyle='#ffdbfa';c.globalAlpha=.72*sin(Math.PI*v);c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
   c.beginPath();c.strokeStyle='white';c.lineWidth=4;c.arc(x,y,r*.86,3.72,4.39);c.stroke();
   glow(x+.48*r,y+.39*r,r*.62,'#ffb0dd',.67*sin(Math.PI*v))
  }
  star(942,423,22,.47+.46*sin(4*a));star(1372,251,17,.52+.44*cos(3*a));
 }
 c.restore()
}
