// Keep the original expression. Only surrounding elements are animated.
function drawMint(ctx,t){
  let c=ctx;const {sin,cos,PI,pow,abs,sqrt,min,max,hypot}=Math,tau=2*PI;
  const fract=v=>v-Math.floor(v),u=fract(t/12),phase=tau*u,S=1600/1586;
  const mix=(a,b,f)=>a+(b-a)*f;
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const fade=(x,start=.14,end=.27)=>ease(x/start)*ease((1-x)/end);
  c.save();c.translate(0,(1000-992*S)/2);c.scale(S,S);c.lineCap='round';c.lineJoin='round';
  function fill(shape,color){c.fillStyle=color;c.fill(shape)}
  function line(shape,color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke(shape)}
  function oval(x,y,w,h,color,angle=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fill();
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function linear(x,y,X,Y,tones){
    const g=c.createLinearGradient(x,y,X,Y);tones.forEach((color,i)=>g.addColorStop(i/(tones.length-1),color));return g;
  }
  function shine(x,y,r){
    if(r<.08)return;
    glow(x,y,1.6*r,'#fff7ea9d');
    c.save();c.translate(x,y);c.scale(r,r);c.fillStyle='#fffefb';
    c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.06,-.065,.79,0);c.quadraticCurveTo(.06,.08,0,1);
    c.quadraticCurveTo(-.06,.08,-.79,0);c.quadraticCurveTo(-.06,-.065,0,-1);c.fill();c.restore();
  }
  // Pearlescent sound rings follow the actual tilt and perspective of each cup.
  const beat=.5+.5*sin(phase*16-.8);
  function ring(x,y,rx,ry,tilt,bias){
    c.save();c.translate(x,y);c.rotate(tilt);
    glow(0,0,ry+16,'#73fff956');
    const edge=new Path2D();edge.ellipse(0,0,rx,ry,0,0,tau);
    line(edge,'#cefefbb5',4+beat*2);
    const arc=new Path2D(),p=phase*3+bias;
    arc.ellipse(0,0,rx,ry,0,p,p+.93);line(arc,'#ffffffda',3.5);
    shine(rx*cos(p),ry*sin(p),5+4*beat);
    for(let i=0;i<2;i++){
      const wave=fract(u*7+i*.5+bias),r=new Path2D();
      r.ellipse(0,0,rx+26*wave,ry+27*wave,0,0,tau);
      c.globalAlpha=.66*fade(wave,.24,.68);line(r,'#efffff',3.8-2*wave);
    }
    c.restore();
  }
  ring(722,486,24,76,-.182,.2);ring(1465,439,24,76,.098,.53);
  for(const [x,y,ofs] of [[918,585,.4],[924,638,.7],[1330,543,.10],[1328,597,.26],[1275,221,.9],[1322,282,.23]]){
    const h=pow(.5+.5*cos(phase*4+ofs*tau),5);
    shine(x,y,3+18*h);glow(x,y,32,'#ffffff33');
  }
  function note(x,y,z,angle,paired,mint){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(z,z);
    const colors=mint?['#e3fffc','#98fcf9','#43d8e1','#279ac9']:['#fffaff','#ffc2dd','#fa80b0','#c54e94'];
    const g=linear(-17,-20,6,19,colors);
    const symbol=new Path2D();symbol.moveTo(-7,11);symbol.lineTo(-7,-13);
    if(paired){symbol.lineTo(17,-21);symbol.lineTo(17,3)}
    else symbol.bezierCurveTo(1,-12,9,-8,10,-1);
    for(let j=0;j<2;j++){
      const paint=j?g:'#fffefd';c.save();c.translate(0,j?0:1.2);
      line(symbol,paint,j?6:9.5);oval(-13,11,j?10:12,j?6.9:9,paint,-.48);
      if(paired)oval(11,3,j?10:12,j?6.9:9,paint,-.48);
      c.restore();
    }
    oval(-16,8,4,1.45,'#fff5f8',-.43);if(paired)oval(7,0,4,1.35,'#f6ffff',-.46);
    c.restore();
  }
  for(let i=0;i<5;i++){
    const p=fract(2*u+i/5+.15);
    c.save();c.globalAlpha=.87*fade(p,.15,.25);
    const x=681-337*p+30*sin(7*p+i),y=497-361*p+36*sin(p*7+2*i);
    note(x,y,.83+.33*cos(i*2)+.22*sin(PI*p),.3*sin(8*p+i),i%3===0,i%2);
    shine(x-38,y+10,13*pow(.5+.5*sin(16*p),2));
    c.restore();
  }
  // A puff of small, glossy hearts rises with the beat; a few others drift in the negative space.
  function heart(x,y,r,angle,alpha){
    if(alpha<=0)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);c.globalAlpha=alpha;
    const f=new Path2D('M0 -.37 C-.54 -1.12 -1.55 -.34 0 .84 C1.55 -.34 .54 -1.12 0 -.37Z');
    const g=linear(-.52,-.6,.38,.78,['#fff7ff','#ffa6d0','#ff87a7','#e44b8c']);
    fill(f,g);line(f,'#fff6fc',.063);
    oval(-.38,-.37,.113,.055,'#ffffff',-.69);c.restore();
  }
  for(let i=0;i<4;i++){
    const p=fract(u*2+i/4+.09);
    const x=i%2?1520+28*sin(8*p+i):151+284*p+54*sin(i+6*p);
    const y=i%2?784-355*p:890-513*p;
    heart(x,y,13+13*sin(PI*p),.37*sin(9*p),fade(p)*.59);
  }
  for(let i=0;i<5;i++){
    const p=(t-5.924-.079*i)/1.45;
    if(p<=0||p>=1)continue;
    const x=912-(144+202*cos(i*1.24+5.8)**2)*p,y=490-(69+218*sin(4*i+1))*p-91*sin(PI*p);
    heart(x,y,(12+16*sin(i*1.9)**2)*(.4+.74*ease(p/.3)),.38*sin(6*p+i),fade(p,.15,.5)*.94);
    shine(x+23,y-17,16*pow(sin(p*PI),4));
  }
  for(let i=0;i<10;i++){
    const p=fract(u+i*.319),x=60+511*(.5+.5*sin(i*71.14))+51*sin(p*8+i),y=936-877*p;
    const r=6+21*pow(sin(i*7.75),2);
    c.save();c.globalAlpha=.54*fade(p);
    const bubble=c.createRadialGradient(x,y,r*.21,x,y,r);
    bubble.addColorStop(0,'#ffffff00');bubble.addColorStop(.7,'#b4ffff23');bubble.addColorStop(.9,'#fff7fa97');bubble.addColorStop(1,'#fdfcff');
    oval(x,y,r,r,bubble);oval(x-r*.41,y-r*.63,r*.27,r*.098,'#fffef9',-.55);c.restore();
  }
  c.restore();
}
