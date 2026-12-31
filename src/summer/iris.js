// Keep the original expression. Only surrounding elements are animated.
function drawIris31(ctx,t) {
  const c=ctx,s=1600/1586;
  const tau=2*Math.PI, phase=t*tau/12;
  c.save();
  c.translate(0,(1000-s*992)*.5);
  c.scale(s,s);
  c.lineCap='round';c.lineJoin='round';

  function glow(x,y,r,color,alpha) {
    const ink=c.createRadialGradient(x,y,0,x,y,r);
    ink.addColorStop(0,color);ink.addColorStop(1,'#f9daff00');
    c.save();c.globalAlpha*=alpha;c.fillStyle=ink;
    c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  // Loose flyaways in the lunar rim light. Smaller strands lead, ends lag.
  function strand(a,b,d,e,w,color) {
    const streak=c.createLinearGradient(...a,...e);
    streak.addColorStop(0,'#4e296700');streak.addColorStop(.26,'#512570d9');
    streak.addColorStop(.48,color);streak.addColorStop(.81,'#f5bcffbe');streak.addColorStop(1,'#fcdaff00');
    c.beginPath();c.moveTo(...a);c.bezierCurveTo(...b,...d,...e);
    c.strokeStyle=streak;c.lineWidth=w;c.stroke();
  }
  const wind=k=>Math.sin(phase*2+k)*.64+Math.sin(phase*3+1.4+k)*.26+Math.cos(phase*5+k)*.1;
  const a=wind(0),b=wind(-.67),d=wind(-1.15);
  strand([959,246],[864,382+21*a],[599+21*b,363+45*b],[676+22*d,497+51*d],1.32,'#ebbaffdf');
  strand([929,294],[837,418+13*a],[612+19*b,378+51*b],[667+29*d,471+58*d],.7,'#e7acffd9');
  strand([934,351],[895,434+18*b],[688-24*a,499+35*d],[787+15*d,563+28*d],1,'#c483ffc7');
  strand([1523,269],[1553,319+14*a],[1600+13*b,469+8*b],[1511+24*d,505+14*d],.83,'#e59cffe6');
  c.restore();
}
