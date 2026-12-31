// Transparent motion for the six holiday photographs. All anchors use the 1600×1000 stage.
function drawVoyage(ctx,t,id) {
  const {sin,cos,PI,abs,imul}=Math, tau=PI*2;
  const frac=x=>x-Math.floor(x);
  const phase=frac((t%12)/12), a=tau*phase;
  function noise(i){
    let x=imul(i+8513,0x9e3779b1);
    x=imul(x^(x>>>16),0x21f0aaad);
    return ((x^(x>>>15))>>>0)/4294967296;
  }
  function ease(x){
    x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);
  }
  const fade=(u,k=.16)=>ease(u/k)*ease((1-u)/k);
  // Linear transforms apply only to light, never to the photograph.
  function halo(x,y,w,h,color,alpha,tilt=0){
    ctx.save();
    ctx.translate(x,y);if(tilt)ctx.rotate(tilt);
    ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.36,color+'86');g.addColorStop(1,color+'00');
    ctx.fillStyle=g;ctx.globalAlpha=alpha;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  function dash(x,y,rx,ry,alpha,tilt=0){
    if(alpha<.012)return;
    ctx.globalAlpha=alpha;ctx.beginPath();ctx.ellipse(x,y,rx,ry,tilt,0,tau);ctx.fill();
  }
  ctx.save();
  try {
    if(+id===43){
      // An opening V of churned foam trails the stern. Smaller wavelets outlive it.
      ctx.fillStyle='#edffff';
      for(let i=0;i<298;i++){
        const d=frac(phase*(1+i%2)+noise(i)),r=noise(720+i);
        const x=859-d*920;
        const y=651+293*d+(i%3===1?-1:1)*(3+62*d)+
          (r-.5)*(13+d*67)+6*sin(24*d+4*r+2*a);
        const s=.6+noise(i+380)*2.3;
        dash(x,y,s*(1.6+d),s*.62,fade(d,.06)*(.23+.65*r)*(1-d*.87),-.32);
      }
      // Refracted light in the shallows, below and to starboard of the hull.
      ctx.lineCap='round';ctx.strokeStyle='#d7ffef';
      for(let i=0;i<92;i++){
        const p=noise(i+127)*tau, b=p+a*(2+i%4);
        const x=860+noise(i+81)*756+10*cos(a*(1+i%2)+p);
        const y=675+noise(i+12)*348+6*sin(b);
        const w=12+noise(i+77)*35;
        ctx.globalAlpha=.14*(.5+.5*sin(b));
        ctx.lineWidth=1.2+noise(93+i)*1.8;ctx.beginPath();
        ctx.moveTo(x-w,y+5);ctx.quadraticCurveTo(x,y-18*cos(b),x+w,y-14);
        ctx.stroke();
      }
      ctx.fillStyle='#ffffff';
      for(let i=0;i<232;i++){
        const r=noise(i+540),p=tau*noise(i+930);
        const x=(i%3?670:35)+r*(i%3?945:702)+6*cos(p+3*a);
        const y=(i%3?668:332)+noise(i+370)*(i%3?346:642)+4*sin(p+a*5);
        const hot=(.5+.5*cos(a*(6+i%7)+p))**7;
        const s=hot*(.9+noise(i+621)*3.4);
        dash(x,y,s*1.9,s*.52,hot*.92,-.28);
        if(s>2.2){
          halo(x,y,s*7,s*3,'#c9ffff',hot*.38,-.29);
          dash(x,y,s*.24,s*1.65,hot*.8,.08);
        }
      }
    }
    else if(+id===44){
      // Contain the curtains above the Icelandic ridgeline and the ice silhouette.
      ctx.save();ctx.beginPath();ctx.moveTo(300,0);ctx.lineTo(1600,0);
      ctx.lineTo(1600,389);ctx.lineTo(1390,393);ctx.lineTo(1288,410);
      ctx.lineTo(1140,371);ctx.lineTo(975,433);ctx.lineTo(822,446);
      ctx.lineTo(705,493);ctx.lineTo(300,492);ctx.closePath();ctx.clip();
      for(let layer=0;layer<2;layer++){
        const col=layer?'#c691ff':'#ff92d8';
        const edge=x=>462-.166*(x-532)-42*layer+
          (19+layer*6)*sin(x*.011-a+layer*2)+14*sin(.018*x-2*a+layer)+
          8*sin(.033*x+a)+12*cos(a+layer);
        const height=x=>132+82*sin(.009*x+2*a+layer)+72*(1+sin(.014*x-a));
        for(let i=0;i<149;i++){
          const x=427+i*8,y=edge(x),h=height(x),skew=28+24*sin(x*.007+a);
          const pulse=.62+.23*sin(.067*x+3*a)+.12*sin(x*.122-a*2);
          const alpha=ease((x-427)/520)*pulse*(layer?.20:.4);
          if(alpha<.014)continue;
          const g=ctx.createLinearGradient(x,y+5,x+skew,y-h);
          g.addColorStop(0,col+'00');g.addColorStop(.12,col);g.addColorStop(.32,col+'9a');g.addColorStop(1,col+'00');
          ctx.fillStyle=g;ctx.globalAlpha=alpha;ctx.beginPath();
          ctx.moveTo(x-10,y+5);ctx.lineTo(x+10,y+5);ctx.lineTo(x+skew+3,y-h);
          ctx.lineTo(x+skew-4,y-h);ctx.closePath();ctx.fill();
        }
      }
      ctx.restore();
      const ice=.5+.5*sin(2*a+.9);
      halo(1156,553,249,92,'#ffa1ed',.08+.24*ice,-.61);
      halo(886,724,161,54,'#bda8ff',.09+.19*(1-ice),-.54);
      halo(1460,590,118,106,'#ff89e6',.19*ice);
      ctx.fillStyle='#ffd0fc';
      for(let i=0;i<74;i++){
        const z=frac(phase*(2+i%3)+noise(78+i));
        const x=1456+(noise(i)-.5)*172+7*sin(i+3*a);
        dash(x,507+187*z,4+15*noise(61+i),.55+z*.96,fade(z)*(.1+.36*(.5+.5*sin(a*7+i))));
      }
      // Thin undertow travelling around the left side of the crystal.
      for(let i=0;i<5;i++){
        const u=frac(phase*2+i*.2);
        ctx.strokeStyle='#deedff';ctx.lineWidth=1.5+u*1.9;
        ctx.globalAlpha=.17*fade(u,.36);ctx.beginPath();
        ctx.moveTo(637,620+27*u);
        ctx.bezierCurveTo(530,667+70*u,259-100*u,737+42*u,481,778+67*u);
        ctx.bezierCurveTo(657,834+38*u,829,880+25*u,987,920+28*u);ctx.stroke();
      }
    }
    else if(+id===45){
      // A flock climbs in the warm updraft. Flaps alternate with gliding.
      for(let i=0;i<9;i++){
        const u=frac(phase+noise(670+i)*.105+.34);
        const x=-60+1720*u,y=109+49*noise(i)-48*sin(PI*u)+16*sin(tau*u+i*.6);
        const size=9+10*noise(552+i),glide=ease(.6+sin(a*(2+i%3)+i));
        const beat=sin((24+i%7)*a+i)*glide;
        ctx.save();ctx.translate(x,y+beat*1.1);
        ctx.rotate(-.11+cos(i+a*3)*.12);ctx.scale(size,size);
        ctx.globalAlpha=fade(u,.08)*(.52+.36*noise(77+i));ctx.fillStyle='#492f27';
        ctx.beginPath();ctx.moveTo(-1,-.29+beat*.64);
        ctx.quadraticCurveTo(-.58,-.37+beat*.32,0,-.065);
        ctx.quadraticCurveTo(.56,-.37+beat*.32,1,-.29+beat*.64);
        ctx.quadraticCurveTo(.45,-.19+beat*.25,.05,.09);
        ctx.lineTo(-.11,.06);ctx.quadraticCurveTo(-.52,-.17+beat*.25,-1,-.29+beat*.64);
        ctx.fill();ctx.restore();
      }
      const ray=.5+.5*sin(a);
      halo(970+18*sin(a),485,76,128,'#ffe196',.04+.29*ray);
      halo(975,489,145,14,'#ffe9b7',.11*ray);
      // Swaths of wind pass in sequence through the foreground grass.
      for(let j=0;j<4;j++){
        const u=frac(phase+j*.25),x=-170+1850*u;
        halo(x,990-x*.23+28*sin(5*u),350,57,'#efdb67',.15*fade(u),-.26);
      }
      ctx.lineCap='round';ctx.strokeStyle='#ffeb82';ctx.lineWidth=1.55;
      for(let i=0;i<210;i++){
        const x=205+948*noise(i), y=951-.21*x+115*noise(1090+i);
        const bend=sin(a*4-x*.014-y*.018)+.42*sin(a*7-i);
        ctx.globalAlpha=.11+.08*bend+.02;
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+1,y-4,x+3+5*bend,y-7-noise(i+378)*7);ctx.stroke();
      }
    }
    else if(+id===46){
      // Some petals drift past the lens; smaller ones settle on the lake.
      for(let i=0;i<37;i++){
        const u=frac(phase*(i%7===0?2:1)+noise(i+331));
        const p=tau*noise(i+77),land=i%3===1,end=land?.78:1;
        const v=Math.min(1,u/end), drift=1150+noise(i+89)*474;
        const x0=drift-(492+noise(i+831)*688)*v+49*sin(13*v+p)+15*cos(23*v+p);
        const y0=-51+(land?698+218*noise(i):1120)*v+15*sin(18*v+p);
        const water=Math.max(0,(u-end)/(1-end||1));
        const x=x0-38*water,y=y0+4*sin(water*4);
        const size=(land?4.5:7.5)+noise(500+i)*(land?5:10);
        if(water>0){
          ctx.lineWidth=1.4;ctx.strokeStyle='#fff2ef';
          for(let j=0;j<2;j++){
            const v=water-.19*j;if(v<=0)continue;
            ctx.globalAlpha=.65*fade(v,.25)*(1-v);ctx.beginPath();
            ctx.ellipse(x0,y0,3+v*65,1+v*10,0,0,tau);ctx.stroke();
          }
        }
        ctx.save();ctx.translate(x,y);
        ctx.rotate(water?0:p+v*7+sin(17*v+p)*.9);
        ctx.scale(size,water?size*.27:size*(.2+.8*abs(cos(v*12+p))));
        ctx.globalAlpha=fade(u,.08)*(.7+.27*noise(i+440));
        ctx.fillStyle=i%3?'#ffb8d1':'#ffe0ed';ctx.strokeStyle='#e481a3';ctx.lineWidth=.065;
        ctx.beginPath();ctx.moveTo(-1,0);ctx.bezierCurveTo(-.44,-.7,.91,-.81,.98,-.14);
        ctx.lineTo(.71,.01);ctx.lineTo(.94,.19);
        ctx.bezierCurveTo(.81,.72,-.15,.7,-1,0);ctx.fill();ctx.stroke();
        ctx.fillStyle='#e980a9';ctx.globalAlpha*=.48;
        ctx.beginPath();ctx.moveTo(-1,0);ctx.quadraticCurveTo(0,.24,.71,.01);
        ctx.quadraticCurveTo(.34,.66,-1,0);ctx.fill();ctx.restore();
      }
    }
    else if(+id===47){
      // Airborne sand follows the near ridge, crossing from right to left.
      const ridge=x=>967-.216*x+23*sin(x*.003+.7);
      const sun=.5+.5*sin(a);
      halo(1204,373,226,156,'#ffdc70',.1+.19*sun);
      halo(1204,373,269,12,'#ffed94',.1*sun);
      for(let i=0;i<14;i++){
        const u=frac(phase+noise(i+770)),x=1920-2060*u;
        const lift=sin(PI*u)*(18+66*noise(i));
        halo(x,ridge(x)-lift,220+135*noise(i+3),15+lift*.51,'#ffbf65',.13*fade(u),-.22);
      }
      ctx.fillStyle='#ffdb91';
      for(let i=0;i<295;i++){
        const u=frac(phase*(1+i%2)+noise(i+44)),x=1650-1495*u;
        const z=noise(i+731),lift=z*z*105*(.72+.28*sin(i+17*u));
        const y=ridge(x)-lift+12*sin(u*27+i);
        dash(x,y,1.2+noise(i)*3.1,.55+noise(i+854)*.72,fade(u)*(.2+.48*z),-.19);
      }
      for(const [x,y] of [[1080,665],[1216,657],[966,606],[1327,613]]){
        const flicker=.5+.28*sin(a*8+x)+.16*cos(a*15+x)+.06*sin(a*24);
        halo(x,y,44,58,'#ffb435',.15+.32*flicker);
        halo(x,y,15,20,'#fff7b1',.21+.43*flicker);
      }
      ctx.fillStyle='#ffe19d';
      for(let i=0;i<27;i++){
        const u=frac(phase*(3+i%3)+noise(i+504));
        const x=(i%2?1082:1215)-u*56+8*sin(6*u+i);
        dash(x,666-(54+73*noise(i))*u,1,1.8,fade(u,.3)*.8,-.5);
      }
    }
    else if(+id===48){
      // The pool mirrors the color and position of each illuminated tower.
      const lanes=[[900,'#ffc2a0'],[1005,'#85ddff'],[1150,'#caa5ff'],[1204,'#ffeaff'],[1334,'#76f5ff'],[1455,'#ff7bdc']];
      for(let j=0;j<lanes.length;j++){
        const [center,col]=lanes[j],pulse=.5+.5*sin(a*2+j);
        halo(center,723,59,132,col,.05+.1*pulse);
        ctx.fillStyle=col;
        for(let i=0;i<60;i++){
          const k=j*97+i,u=frac(noise(k)+phase*(1+i%2));
          const x=center+(noise(k+715)-.5)*(54+u*132)+10*sin(38*u+a*3+j);
          const floor=Math.min(1007,1440-.42*x);
          const y=596+(floor-596)*u;
          const s=(.5+.5*cos(a*(4+i%6)+i+u*14))**2;
          dash(x,y,(5+19*s)*(.6+u),.8+1.3*u,fade(u,.09)*(.11+.65*s),.04*sin(i+3*a));
        }
      }
      // Aircraft warning beacons, then an aircraft crossing the clear left sky.
      for(const [x,y] of [[1197,42],[1050,271],[1306,216],[1507,264]]){
        const blink=(.5+.5*cos(a*8+x*.017))**13;
        halo(x,y,16,16,'#ff427c',blink*.9);ctx.fillStyle='#fff3f3';
        dash(x,y,2.1,2.1,.21+.78*blink);
      }
      const u=frac(phase+.19),x=-38+1090*u,y=299-215*u+31*sin(u*PI);
      const lit=fade(u,.13),blink=(.5+.5*sin(a*12))**18;
      halo(x,y,27,15,'#88dfff',lit*(.34+.44*blink));
      ctx.fillStyle='#ecffff';dash(x,y,3.2,1.8,.94*lit,-.2);
      ctx.fillStyle='#ff6285';dash(x-9,y+2,2.7,1.3,lit*(.32+.67*blink));
      halo(x-9,y+2,14,9,'#ff377d',lit*blink);
      ctx.fillStyle='#87fff4';dash(x+3,y-3,1.4,1.1,lit*.72);
    }
  } finally {ctx.restore()}
}
