// Keep the original expression. Only surrounding elements are animated.
function drawCoral(ctx,t) {
  const c=ctx,s=1600/1586;
  const tau=2*Math.PI, phase=t*tau/12;
  c.save();
  c.translate(0,(1000-s*992)*.5);
  c.scale(s,s);
  c.lineCap='round';c.lineJoin='round';

  function glow(x,y,r,color,alpha) {
    const ink=c.createRadialGradient(x,y,0,x,y,r);
    ink.addColorStop(0,color);ink.addColorStop(1,'#79dcff00');
    c.save();c.globalAlpha*=alpha;c.fillStyle=ink;
    c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  // The surface light is refracted over the open column of water, ending
  // before the figure. Fine streaks have a different phase from broad shafts.
  const sin=Math.sin, cos=Math.cos;
  c.save();c.globalCompositeOperation='screen';
  for(let i=0;i<7;i++){
    let x=589+45*i+14*sin(phase*2+i),dx=158+73*sin(phase+i*3.12),
        y=313+80*cos(phase*2+i),w=15+11*sin(i*3.6);
    const beam=c.createLinearGradient(x,0,x-dx,y);
    beam.addColorStop(0,'#60eaff00');beam.addColorStop(.19,'#84efff8d');
    beam.addColorStop(1,'#56acff00');
    c.globalAlpha=.095+.062*sin(phase*3+i*1.8);
    c.fillStyle=beam;
    c.beginPath();c.moveTo(x,-8);c.lineTo(x+w*.32,-8);c.lineTo(x-dx+w,y);
    c.lineTo(x-dx-w*.63,y);c.closePath();c.fill();
  }
  c.restore();
  // The bell in the painting remains fixed. Its gonads glow in sequence,
  // and a compression wave runs down the independently drawn filaments.
  const beat=phase*4-.38;
  glow(676,313,149,'#359eff',.17+.13*sin(beat));
  glow(708,277,60,'#f9dcff',.17+.2*(1+sin(beat+.14)));
  glow(579,425,117,'#50dcff',.13+.11*sin(beat-1.45));
  function silk(points,w,color,glint) {
    const [x,y,x1,y1,x2,y2,a,b]=points;
    const line=c.createLinearGradient(x,y,a,b);
    line.addColorStop(0,'#aaf6ff00');line.addColorStop(.19,color);
    line.addColorStop(.54,glint);line.addColorStop(.8,color);line.addColorStop(1,'#7fcfff00');
    c.strokeStyle=line;c.lineWidth=w;c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(x1,y1,x2,y2,a,b);c.stroke();
  }
  for(let i=0;i<6;i++) {
    let a=beat-i*.69, b=phase*2-i*.44;
    silk([562+41*i,323+9*i,606+40*i+39*sin(a),445+26*cos(a),286+i*51+60*cos(b),361+i*25+48*sin(b),335+i*29+52*sin(b+.33),563+32*i+58*cos(b-.33)],i%2?.92:.68,'#80dbffc5','#cdf7fffa');
  }
  // The hair has a slower, heavier current than the fine jelly filaments.
  function current(k){return .66*sin(phase*2-k)+.24*sin(phase+2-k*.76)+.10*cos(phase*3-1-k*1.38)}
  const a=current(.2),b=current(.96),d=current(1.83),v=current(2.4);
  const hair='#9bd5ffbc',rim='#f6f7ff';
  silk([1048,161,1000+19*a,352,790+30*b,314+14*a,852+19*d,449+40*b],1.13,hair,rim);
  silk([1039,229,994+20*a,399,786+35*b,294+22*b,865+15*d,488+41*d],.81,hair,rim);
  silk([1017,388,929+12*b,597+33*a,572+35*d,446+55*b,634+39*d,720+47*d],1.55,hair,rim);
  silk([986,409,914+24*b,636+43*a,621+27*d,386+51*b,615+31*d,724+47*d],.87,hair,rim);
  silk([1012,468,890,708+91*a,748+13*d,484+62*b,670+57*d,738+69*d],2.12,'#70d0ffab',rim);
  silk([969,564,774+18*a,883+73*b,532+43*d,482+87*d,380+37*v,744+93*v],2.17,'#679eff99','#cdfaffd9');
  silk([922,588,715,904+80*b,556+63*d,503+101*d,364+46*v,782+97*v],1.1,hair,rim);
  silk([935,697,676,1119+68*a,393,573+117*d,165+68*v,864+103*v],1.5,hair,rim);
  silk([1355,276,1453+9*b,387,1377+21*d,456+17*a,1518+31*d,568+31*b],.92,hair,rim);
  silk([1397,388,1438+7*a,585,1395+26*b,636+25*b,1598+18*v,660+42*d],1.42,hair,rim);
  // Living moon jellies in the distance, all geometry drawn at the current
  // pulse. The trailing oral arms respond after the bell relaxes.
  function medusa(x,y,size,tilt,p,opacity) {
    const swell=sin(p),w=38+4.2*swell,h=27-3.2*swell;
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(size,size);c.globalAlpha*=opacity;
    glow(0,-9,63,'#639bff',.4+.18*swell);
    for(let i=0;i<9;i++){
      const k=i-4,start=k*w*.18,u=phase*3+.4*k;
      const tail=80+29*cos(k*1.52)+9*sin(p-2+i*.44);
      silk([start,-5,start+14*sin(p-i*.27),32,start-22*sin(u),55,start+27*sin(u-2),tail],
        Math.abs(k)>1?.83:3.4,'#91ccffbc','#8ae6feaa');
    }
    const dome=c.createRadialGradient(-3,-h*.54,.8,0,-3,w);
    dome.addColorStop(0,'#d7edfff2');dome.addColorStop(.37,'#a2b9ff95');
    dome.addColorStop(.76,'#5d99ff65');dome.addColorStop(1,'#c8fdffcc');
    c.beginPath();c.moveTo(-w,0);
    c.bezierCurveTo(-w,-h*1.35,w,-h*1.35,w,0);
    for(let i=0;i<8;i++){
      let x=w*(1-i*.25);c.quadraticCurveTo(x-w*.12,5+sin(beat+i),x-w*.25,0);
    }
    c.fillStyle=dome;c.fill();c.lineWidth=1.08;c.strokeStyle='#a7edffdf';c.stroke();
    c.strokeStyle='#bae9ff9e';c.lineWidth=.7;
    for(let i=-3;i<=3;i++){
      c.beginPath();c.moveTo(0,-h*.77);c.quadraticCurveTo(i*8,-h*.54,i*10,1.4);c.stroke();
    }
    c.strokeStyle='#ffddffc2';c.lineWidth=1.9;
    for(const i of [-1,1]){
      c.beginPath();c.ellipse(i*w*.13,-h*.68,6,2.5,i*.25,0,tau);c.stroke();
    }
    c.restore();
  }
  medusa(401+29*sin(phase+.3),193+51*cos(phase)+5*sin(beat),.77+.09*sin(phase),.28+.2*sin(phase+1.6),beat,.44+.10*cos(phase));
  medusa(311+19*sin(phase+1.6),253+35*cos(phase-.42)+3*sin(beat+1),.38,-.22+.3*sin(phase+.4),beat+1,.32);
  medusa(1497+29*sin(phase-1),714+36*cos(phase-.86)+6*sin(phase*3),.66,.31+.21*cos(phase),phase*3,.57);
  // Looping air trails. Every bubble is completely off the canvas when
  // wrapping. Their horizontal spans exclude the face.
  for(let i=0;i<41;i++){
    const row=i%5,iter=i%4===0?2:1;
    const u=(t*iter/12+i*.618034+.07)%1, y=1027-1066*u;
    const k=phase*iter+i*2.5;
    const x=[470,816,1494,250,711][row]+[101,66,65,132,106][row]*sin(i*47.3)+15*sin(k)+9*sin(k*3.0);
    const r=(i%6===0?9.7:i%4===1?4.4:1.65)+1.14*sin(i*1.79);
    c.save();c.translate(x,y);c.globalAlpha*=(row===3?.43:.79)*(.73+.24*sin(k*2));
    const film=c.createRadialGradient(-r*.22,-r*.26,.31*r,0,0,r);
    film.addColorStop(0,'#0087e812');film.addColorStop(.7,'#245bac21');film.addColorStop(.88,'#a0e9ff92');film.addColorStop(1,'#86ceffc0');
    c.fillStyle=film;c.beginPath();c.arc(0,0,r,0,tau);c.fill();
    if(r>2.3){
      c.strokeStyle='#e9fbffed';c.lineWidth=.85;c.beginPath();c.arc(0,0,r*.78,3.72,4.83);c.stroke();
      c.strokeStyle='#a6bdff';c.beginPath();c.arc(0,0,r*.84,.64,1.18);c.stroke();
      c.fillStyle='#d8f4ff';c.beginPath();c.arc(-r*.32,-r*.49,r*.14,0,tau);c.fill();
    }
    c.restore();
  }
  // The jewel and the pendant reflect light from the surface.
  function glimmer(x,y,strength){
    if(strength<=0)return;
    glow(x,y,21,'#adefff',strength*.58);
    c.save();c.translate(x,y);c.rotate(.20*sin(phase));c.globalAlpha*=strength;
    c.fillStyle='#f0fcff';c.beginPath();c.moveTo(0,-13);c.quadraticCurveTo(.77,-.7,9,0);
    c.quadraticCurveTo(.7,.6,0,13);c.quadraticCurveTo(-.6,.75,-9,0);
    c.quadraticCurveTo(-.54,-.69,0,-13);c.fill();c.restore();
  }
  glimmer(1376,196,Math.pow(Math.max(0,cos(phase*2-1.6)),11));
  glimmer(1371,443,Math.pow(Math.max(0,cos(phase*2-2.35)),18));
  glimmer(1366,513,Math.pow(Math.max(0,cos(phase*2-2.95)),11));
  c.restore();
}
