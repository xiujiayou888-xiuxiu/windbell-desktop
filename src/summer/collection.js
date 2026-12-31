// 环境层以 1600 × 1000 的桌面坐标绘制。每个图案保持原画的构图和比例。
function drawCollection(c,t,id){
 const TAU=2*Math.PI,cycle=(t%12)/12,a=TAU*cycle;
 const rnd=k=>{const z=Math.sin(k*72.133+id*87.1)*18283.561;return z-Math.floor(z)};
 const ping=(p,n=1)=>Math.pow(.5-.5*Math.cos(TAU*p),n);
 function bloom(x,y,r,tint,op){
  if(op<.002)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,tint);g.addColorStop(.25,tint+'9a');g.addColorStop(1,tint+'00');
  c.fillStyle=g;c.globalAlpha=op;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function sparkle(x,y,r,op,color='#ffffff'){
  if(op<.01)return;
  bloom(x,y,r*2,color,.5*op);c.fillStyle=color;c.globalAlpha=op;
  c.beginPath();c.moveTo(x,y-1.5*r);c.quadraticCurveTo(x,y,x+r,y);
  c.quadraticCurveTo(x,y,x,y+1.5*r);c.quadraticCurveTo(x,y,x-r,y);
  c.quadraticCurveTo(x,y,x,y-1.5*r);c.fill();
 }
 function surf(x,y,w,h,n,tint){
  c.lineCap='round';c.strokeStyle=tint;
  for(let i=0;i<n;i++){
   const f=rnd(i+3),z=rnd(i+2.5),u=(cycle*(2+i%4)+rnd(i))%1;
   const X=x+z*w+(u-.5)*43,Y=y+h*f+1.4*Math.sin(a*3+i);
   c.globalAlpha=.82*ping(u,4);c.lineWidth=.75+2.1*f;
   c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+7,Y-1,X+6+rnd(i+31)*19,Y+.5);c.stroke();
   if(i%9===0)sparkle(X,Y,6+5*f,ping(u,14),tint);
  }
 }
 function petals(count,red){
  for(let i=0;i<count;i++){
   const z=rnd(i*2+2),d=(cycle*(1+i%2)+rnd(2*i+1))%1;
   const x=(red?140:0)+(red?950:800)*rnd(i+3.5)+470*d+55*Math.sin(a*2+i);
   const y=-65+1130*d+30*Math.sin(a*3+i);
   const small=4+z*10;
   c.save();c.translate(x,y);c.rotate(a*(1+i%3)+i);
   c.scale(small,small*(.65+.43*Math.sin(a*3+i*8)));c.beginPath();
   c.moveTo(-1,0);c.bezierCurveTo(-.43,-.9,.45,-.75,1,0);c.bezierCurveTo(.1,.4,-.43,.94,-1,0);
   const tint=c.createLinearGradient(-1,0,1,0);
   tint.addColorStop(0,red?'#df3627':'#ed6283');tint.addColorStop(1,red?'#ffc75f':'#fff5e0');
   c.fillStyle=tint;c.globalAlpha=(.3+.52*z)*Math.min(1,ping(d)*6);c.fill();c.restore();
  }
 }
 c.save();
 if(id===60){
  // 锦鲤鳞片、须梢的点金和水面反光
  petals(14,true);c.globalCompositeOperation='screen';
  for(const [i,x,y] of [[0,786,77],[1,1041,154],[2,1327,307],[3,1192,503],[4,997,568],[5,1460,670],[6,899,184],[7,722,556]])
    sparkle(x,y,12,ping(cycle*2-i*.154,5),'#fff3b2');
  bloom(855,810,88,'#ffd45d',.32+.18*Math.sin(a*2));surf(562,865,673,99,72,'#ffedb8');
 }else if(id===61){
  // 白鹤掠过的金线，弦上的流光沿原画曲线传递
  c.globalCompositeOperation='screen';
  bloom(731,77,115,'#fff5ca',.22+.1*Math.cos(a));
  bloom(834,830,58,'#ff9a2a',.43+.32*Math.sin(a*5));
  for(let i=0;i<18;i++){
   const u=(cycle*3-i*.006+1)%1,v=1-u;
   const x=834*v*v*v+3*576*v*v*u+3*391*v*u*u+27*u*u*u;
   const y=830*v*v*v+3*855*v*v*u+3*610*v*u*u+530*u*u*u;
   bloom(x,y+2*Math.sin(i+a*3),i?7:24,'#ffb54e',ping(u)*(.87-i*.04));
   if(!i)sparkle(x,y,10,ping(u),'#fff1bd');
  }
  surf(45,706,304,105,50,'#ffc56a');
  for(let i=0;i<27;i++){
   const u=(rnd(i)+cycle*(1+i%3))%1;
   bloom(265+rnd(i+2)*1200+11*Math.cos(a*3+i),941-352*u,3+5*rnd(i+1),'#ffc764',ping(u)*.95);
  }
 }else if(id===62||id===65){
  // 景深分层的雪花，近景有逆光，玻璃水汽上的心形保留可见
  if(id===62){c.globalCompositeOperation='screen';bloom(798,181,118,'#ffc472',.28+.05*Math.sin(a*5));c.globalCompositeOperation='source-over'}
  const bright=id===65;
  for(let i=0;i<116;i++){
   const z=rnd(i*11),u=(rnd(i+1)+cycle*(1+(z>.69?1:0)))%1;
   const x=-100+1800*rnd(i+4.6)+Math.sin(a*(1+i%3)+i)*26+(u-.5)*(52+z*110);
   const y=-34+1070*u;
   const fade=(x>901&&x<1390&&y>110&&y<615)?.18:1;
   const r=.85+z*z*3.8;
   const op=(.52+z*.42)*fade*Math.min(1,12*ping(u));
   if(i%8===1)bloom(x,y,r*3.75,'#f7faff',op*.79);
   else{c.globalAlpha=op;c.fillStyle='#fcfcff';c.beginPath();c.ellipse(x,y,r*.82,r,.3,0,TAU);c.fill()}
  }
  if(bright)bloom(474,184,300,'#fff9e3',.11+.08*Math.sin(a));
 }else if(id===63){
  c.globalCompositeOperation='screen';
  for(const [x,y] of [[417,403],[638,443],[780,491],[574,466]]){
    bloom(x,y,77,'#ff5399',.53+.22*Math.sin(a*3+x));
  }
  bloom(383,82,163,'#d7cbff',.22+.095*Math.sin(a*2));
  surf(45,630,573,114,83,'#ffabdc');
  for(let i=0;i<32;i++){
   const u=(cycle*(i%2+1)+rnd(i))%1;
   const x=124+720*rnd(i+22)+81*Math.sin(a*2+i)+u*104;
   const y=585-440*u+43*Math.cos(i+a*3);
   bloom(x,y,19,'#7585ff',ping(u)*.82);sparkle(x,y,6,ping(u,3),'#99eeff');
  }
 }else if(id===64){
  c.globalCompositeOperation='screen';
  surf(5,508,825,166,155,'#f0ffff');
  surf(32,459,735,53,88,'#b6eeff');
  for(let i=0;i<16;i++)sparkle(90+690*rnd(i),507+138*rnd(i+101),7+rnd(i+5)*11,ping(3*cycle+rnd(3*i),15));
  bloom(188,45,364,'#fff3d4',.18+.12*Math.cos(a));
 }else if(id===66){
  petals(26,false);
  c.globalCompositeOperation='screen';
  bloom(551,235,110,'#ffe488',.16+.12*Math.cos(a*2));
  for(let i=0;i<16;i++){
   const u=(rnd(i)+cycle*2)%1;
   sparkle(36+1294*rnd(i+.6)+82*Math.sin(a+i*2),600-623*u,7,ping(u,7),'#fff5ba');
  }
 }
 c.restore();
}
