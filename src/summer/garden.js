// Sakura at dusk. The painting is never displaced. Coordinates below refer
// to a 1000 by 625 view of the garden, including the lamp reflections.
function drawGarden(c,seconds){
 const tau=Math.PI*2,u=(seconds/12)%1,a=u*tau,{sin,cos,min,max}=Math;
 const fract=x=>x-Math.floor(x),noise=n=>fract(sin(1.713+n*84.36)*47323.249);
 const w=v=>max(0,min(1,v)),ease=v=>{const q=w(v);return q*q*(3-2*q)};
 c.save();c.scale(1.6,1.6);
 function halo(x,y,rx,ry,color,power){
  if(power<.004)return;
  c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha=power;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(.36,color+'99');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 // Cold air at different distances, below the ridgeline.
 c.globalCompositeOperation='screen';
 for(let j=0;j<5;j++){
  const x=72+96*j+43*sin(a+j*1.26),y=338+(j%3)*20+6*cos(a+j);
  halo(x,y,145,14+j*2,'#ffdae6',.03+.027*cos(2*a-.64*j));
 }
 const dusk=.49+.23*cos(a-.21)+.29*cos(2*a-.26);
 halo(270,201,168,52,'#ffb77a',.038+.082*dusk);
 halo(246,495,132,31,'#ff9a69',.046+.052*dusk);
 // Local lamp intensities and their reflections share a time signal.
 const lamps=[[284,367,424,7],[324,364,427,10],[525,362,438,16],[604,315,469,15],[676,323,461,26],[782,322,489,25],[758,195,0,16],[636,224,0,12],[660,231,0,9],[864,406,0,26],[916,302,0,10]];
 for(let j=0;j<lamps.length;j++){
  const [x,y,reflect,r]=lamps[j],k=j*3.7;
  const flame=.53+.21*sin(5*a+k)+.12*sin(9*a+k*.8)+.073*cos(16*a+k)+.05*sin(23*a+.19*k);
  halo(x,y,r*1.57,r*1.43,'#ffa74b',flame*.32);
  halo(x,y,r*.66,r*.72,'#fff2a9',flame*.25);
  if(!reflect)continue;
  halo(x,reflect,r*1.1,r*1.29,'#ff8223',.19*flame);
  for(let l=0;l<12;l++){
   const t=2*noise(l+j*37)-1,z=reflect+t*r*1.14;
   const f=.5+.5*sin(a*(l%4+3)+k+l*17.1);
   c.fillStyle=l%2?'#ffe694':'#ffa13a';
   c.globalAlpha=f*f*flame*.42*(1-.46*Math.abs(t));
   const w2=(.12+.29*f)*r;
   c.fillRect(x-w2+sin(31*l+j)*r*.34,z,2*w2,.64+.34*f)
  }
 }
 // Distant swallows have a short flapping phase followed by a glide.
 c.globalCompositeOperation='source-over';
 for(let j=0;j<3;j++){
  const v=fract(u+.011*j),k=1.7*j;
  const x=-40+597*v-j*24,y=152-63*v+22*sin(tau*v+k*.3)+12*j;
  const flap=sin(tau*32*v+k)*ease(1.24+1.28*cos(tau*3*v+k*.32));
  c.save();c.translate(x,y);c.rotate(.075*cos(tau*v)-.061+j*.031);
  const b=(.69+.23*noise(144+j))*(1-v*.48);c.scale(b,b);
  c.globalAlpha=.66*ease(v/.16)*ease((.843-v)/.17);c.fillStyle='#442138';
  for(const side of [-1,1]){
   c.save();c.scale(side,1);const tip=-1.68+4.43*flap;
   c.beginPath();c.moveTo(-.2,.82);c.quadraticCurveTo(2.57,-2.4+flap*1.82,6.81,tip);
   c.quadraticCurveTo(2.36,flap*1.68-.37,-.1,1.75);c.closePath();c.fill();c.restore()
  }
  c.restore()
 }
 // The curl in each petal and its foreshortening are independent of its
 // flight path. Near petals turn slowly. Distant ones flash as they tip.
 for(let j=0;j<58;j++){
  const k=noise(j+100)*tau,feed=noise(j+252),depth=noise(j+736);
  const v=fract(u*(depth>.76?2:1)+noise(j+430)),d=depth*depth;
  const gust=sin(2*a+1.71*k-v*2.9);
  const bank=.63*sin(v*tau*2+k)+.31*cos(3*a+k);
  const x=457+768*feed-(317+187*depth)*v+26*bank+(23+24*d)*gust;
  const y=-63+737*v+14*sin(v*12+k)+8*bank;
  if(x< -18||x>1018||y< -18||y>644)continue;
  const fold=tau*v*(3+Math.floor(3*feed))+k;
  const size=1.6+1.1*feed+5.24*d;
  const opacity=(.43+.36*depth)*ease(v*9)*ease((1-v)*10);
  const light=sin(fold);
  c.save();c.translate(x,y);c.rotate(.83*bank+.36*gust+v*tau*(j%3+1)+k);
  c.scale(size,size*(.161+.76*Math.abs(cos(fold))));
  const hue=.5+.5*light;
  c.globalAlpha=opacity;c.fillStyle='rgb('+Math.round(236+19*hue)+' '+Math.round(146+89*hue)+' '+Math.round(174+63*hue)+')';
  c.beginPath();c.moveTo(-1.,.11);c.bezierCurveTo(-.54,-.35,.31,-.99,.91,-.38);
  c.lineTo(.74,-.09);c.lineTo(1.,.04);c.bezierCurveTo(.92,.72,-.25,.81,-1.,.11);c.closePath();c.fill();
  if(size>3.4){
    c.globalAlpha=opacity*.52;c.fillStyle='#fff1e0';
    c.beginPath();c.moveTo(-.93,.093);c.quadraticCurveTo(.15,-.158,.74,-.09);c.quadraticCurveTo(.11,.194,-.93,.093);c.fill()
  }
  c.restore()
 }
 c.restore();
}
