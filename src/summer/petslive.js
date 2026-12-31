// Transparent overlay for the 1600 × 1000 pet series. All motion phases divide 12s.
function drawPets(ctx,t,id) {
  const c=ctx,{sin,cos,PI,pow,abs,sqrt,floor}=Math,tau=2*PI;
  const frac=v=>v-floor(v), u=frac(t/12), a=tau*u;
  const seed=n=>frac(sin(5.124+n*72.242)*8357.315);
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const fade=(p,attack=.14,release=.24)=>smooth(p/attack)*smooth((1-p)/release);
  const oval=(x,y,rx,ry,col,rot=0)=>{
    c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);c.fillStyle=col;c.fill();
  };
  const stroke=(color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke()};
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    oval(x,y,r,r,g);
  }
  function shine(x,y,r,col='#fffdee'){
    if(r<.8)return;
    c.save();c.translate(x,y);c.scale(r,r);
    glow(0,0,1.22,col+'9c');
    c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.054,-.075,.86,0);
    c.quadraticCurveTo(.054,.075,0,1);c.quadraticCurveTo(-.054,.075,-.86,0);
    c.quadraticCurveTo(-.054,-.075,0,-1);c.fillStyle=col;c.fill();c.restore();
  }
  c.save();c.lineCap='round';c.lineJoin='round';
  if(id===37){
    // The beats radiate out from each physical ear cup, leaving the face clear.
    function chime(x,y,size,angle,pair,shade){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
      const g=c.createLinearGradient(-14,-23,10,24);
      g.addColorStop(0,'#ffffff');g.addColorStop(.34,shade[0]);g.addColorStop(.74,shade[1]);g.addColorStop(1,shade[2]);
      function note(d,paint){
        c.save();c.translate(0,d);
        c.beginPath();c.moveTo(-7,12);c.lineTo(-7,-14);
        if(pair){c.lineTo(15,-20);c.lineTo(15,7)}
        else{c.bezierCurveTo(2,-6,11,-13,11,-1);c.bezierCurveTo(6,-9,-3,-6,-7,-14)}
        stroke(paint,6);
        oval(-13,12,10.5,7,paint,-.44);
        if(pair){oval(9,7,10.5,7,paint,-.44);c.beginPath();c.moveTo(-7,-10);c.lineTo(15,-16);stroke(paint,5)}
        c.restore();
      }
      note(3,shade[2]);note(0,g);
      oval(-16,9,4.8,1.6,'#ffffffda',-.4);
      if(pair)oval(6,4,4.8,1.6,'#ffffffdc',-.4);
      c.beginPath();c.moveTo(-8,-13);c.lineTo(-8,5);stroke('#ffffff94',1.4);
      c.restore();
    }
    const colors=[['#fff6cc','#ffda79','#ef9858'],['#fff5ff','#ffbde2','#c688db'],['#f5ffff','#a8eeff','#338ad1']];
    for(let side=-1;side<=1;side+=2){
      const left=side<0,x=left?845:1264,y=left?404:484;
      for(let i=0;i<3;i++){
        const p=frac(u*6+i/3+side*.05);
        c.save();c.translate(x,y);c.scale(side,1);c.rotate(-.12);
        c.globalAlpha=.8*fade(p,.23,.65);c.beginPath();
        c.ellipse(0,0,69+p*98,99+p*69,0,-.54,.55);
        stroke('#effcff',5-2.4*p);c.restore();
      }
      for(let i=0;i<4;i++){
        const p=frac(u*2+i/4+(left?.09:.21));
        const xx=x+side*(78+(left?288:186)*p+24*sin(6*p+4*i));
        const yy=y-302*p+27*sin(7*p+i*3.1)-(left?8:27);
        c.globalAlpha=fade(p,.14,.26)*.97;
        chime(xx,yy,(.83+seed(i+side)*.60)*(.68+.5*sin(PI*p)),.29*sin(10*p+i)+side*.17,i%2,colors[(i+1+side)%3]);
        shine(xx+side*39,yy-23,11*pow(.5+.5*sin(15*p+i),2));
      }
    }
    c.globalAlpha=.94;
    const p=frac(u*3+.23);
    shine(962+210*p,228-37*sin(PI*p)+16*p,24*fade(p,.16,.36),'#f8feff');
  }
  if(id===38){
    // Partial crests travel away from the head and feet, never through the animal.
    function crest(x,y,r,start,span,p,opacity){
      c.save();c.translate(x,y);c.rotate(start);
      c.globalAlpha=opacity*fade(p,.19,.5);
      for(let j=0;j<2;j++){
        c.beginPath();
        for(let k=0;k<=40;k++){
          const h=span*k/40,rr=r+4*sin(7*h+a*2)+2*sin(h*18-a*3)+j*3;
          c.lineTo(rr*cos(h),rr*sin(h));
        }
        stroke(j?'#fffef4':'#03959165',j?2.5:5);
      }
      c.restore();
    }
    for(let i=0;i<3;i++){
      let p=frac(3*u+i/3);
      crest(1145,292,143+135*p,-3.12+.11*sin(p*4),2.09,p,.61);
      crest(1145,292,147+135*p,-.89+.08*sin(5*p),1.62,p,.53);
      p=frac(4*u+i/3+.13);
      crest(948,765,49+129*p,-.62,2.49,p,.58);
      crest(726,690,44+113*p,2.95,1.83,p,.53);
    }
    for(let i=0;i<26;i++){
      const p=frac(u*(i%3+3)+seed(i)),b=seed(i+42);
      const zone=i%3,side=zone===0?-1:1;
      const x=[698,985,1296][zone]+side*(24+135*b+65*p)+11*sin(7*p+i),y=[687,782,346][zone]-(60+113*seed(i+4))*p+38*sin(i*.93);
      const r=(4+13*pow(seed(10+i),2))*(.53+.53*p);
      if(p<.76){
        c.globalAlpha=fade(p/.76,.23,.08)*.89;
        const g=c.createRadialGradient(x-r*.18,y-r*.25,r*.23,x,y,r);
        g.addColorStop(0,'#b9ffef0b');g.addColorStop(.66,'#42c6b040');
        g.addColorStop(.85,'#087c8757');g.addColorStop(1,'#faffff9c');
        oval(x,y,r,r,g);oval(x-.32*r,y-.48*r,r*.42,r*.18,'#ffffffed',-.63);
        oval(x+.3*r,y+.56*r,r*.23,r*.093,'#fff7be',-.54);
        c.beginPath();c.arc(x,y,r*.92,.2,2.56);stroke('#ffffffaa',1.3);
      }else{
        const f=(p-.76)/.24;c.globalAlpha=.84*fade(f);
        c.beginPath();c.arc(x,y,r*(1+1.8*f),0,tau);stroke('#fffff7',1.8*(1-.75*f));
      }
    }
    for(let i=0;i<13;i++){
      const z=frac(u*3+seed(i)),x=1145+cos(i*2.4)*202,y=282+sin(i*2.4)*182;
      if(x<1120&&y>335)continue;
      c.globalAlpha=.92;shine(x+z*26,y-z*11,21*pow(sin(PI*z),8));
    }
    shine(1088,395,14*pow(.5+.5*sin(4*a),3),'#fff8bc');
  }
  if(id===39){
    // A butterfly hovers by the tulips, with the wings folding along the thorax.
    function butterfly(x,y,sz,tilt,phase){
      c.save();c.translate(x,y);c.rotate(tilt);c.scale(sz,sz);
      const flap=.55+.43*cos(phase);
      for(let s=-1;s<=1;s+=2){
        c.save();c.scale(s*flap,1);
        const g=c.createLinearGradient(0,2,31,-32);
        g.addColorStop(0,'#d68857');g.addColorStop(.4,'#ffb75f');g.addColorStop(.76,'#fff5aa');g.addColorStop(1,'#fffff6');
        c.beginPath();c.moveTo(0,-3);c.bezierCurveTo(9,-20,33,-39,37,-26);
        c.bezierCurveTo(41,-12,32,-3,17,2);c.bezierCurveTo(38,8,18,30,10,20);
        c.quadraticCurveTo(2,15,0,1);c.fillStyle=g;c.fill();stroke('#ffe4ad',1.1);
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(20,-15,35,-25);c.moveTo(3,3);c.lineTo(23,0);c.moveTo(2,3);c.lineTo(15,16);
        stroke('#9c4d2344',1);
        oval(29,-16,3.7,5,'#fffbea',.59);oval(23,-9,2.4,2.3,'#ffeea2');
        oval(16,12,2.9,2.5,'#fffde9');
        c.restore();
        c.beginPath();c.moveTo(0,-9);c.quadraticCurveTo(s*1,-14,s*8,-19);stroke('#975638',1.1);
      }
      oval(0,2,2.45,13.3,'#7e472c');oval(0,-9,3.3,3.3,'#925735');c.restore();
    }
    const bx=673+136*sin(a)+24*sin(4*a),by=243+94*sin(2*a+.7)+12*sin(7*a);
    glow(bx,by,66,'#fff4ab59');butterfly(bx,by,1+.17*cos(2*a),.58*cos(a)-.22*sin(4*a),a*46+2*sin(3*a));
    for(let i=0;i<16;i++){
      const p=frac((i%2+1)*u+seed(i)),v=seed(i+61);
      const x=(i%5?535+394*v:1588-69*v)-238*p+67*sin(9*p+i*2.5);
      const y=-46+1110*p+10*sin(18*p+3*i);
      c.save();c.globalAlpha=(.6+.38*v)*fade(p,.12,.24);c.translate(x,y);c.rotate(.6+sin(i+11*p)*1.38);
      const size=.42+1.07*seed(i+13);
      c.scale(size*(.68+.32*cos(p*17+i)),size);
      const g=c.createLinearGradient(-8,-18,10,17);
      g.addColorStop(0,'#fff4dc');g.addColorStop(.49,'#ffb8b1');g.addColorStop(.9,'#f28a93');g.addColorStop(1,'#fff9d9');
      c.beginPath();c.moveTo(-2,19);c.bezierCurveTo(-6,8,-21,-11,-4,-18);c.bezierCurveTo(10,-24,20,6,-2,19);c.fillStyle=g;c.fill();
      c.beginPath();c.moveTo(-2,18);c.quadraticCurveTo(6,1,-4,-17);stroke('#fff2d873',1.25);c.restore();
    }
    for(let i=0;i<21;i++){
      const p=frac(2*u+seed(i)),x=505+335*seed(17+i)+42*sin(p*5+i),y=608*seed(i+26)+298-240*p;
      c.globalAlpha=.77*fade(p);glow(x,y,9+5*sin(8*p+i),'#ffeaa68c');
      oval(x,y,2.4,2.4,'#fff8cc');
    }
  }
  if(id===40){
    // Low-angle sunlight and a crest of spray, followed by smaller impacts.
    const sx=607,sy=467;
    glow(sx,sy,133+25*cos(3*a),'#ffe0a859');
    glow(sx,sy,54+9*sin(5*a),'#fff4a27e');
    for(let i=0;i<72;i++){
      const z=seed(i+5),r=seed(i+70),p=frac(u*(2+i%4)+seed(i));
      const x=sx+(r-.5)*(42+155*z)+16*sin(a*3+i),y=511+z*469+15*p;
      c.globalAlpha=fade(p,.35,.45)*(.33+.58*r);
      oval(x,y,(2+z*18)*(.51+.58*r),.7+2*z,'#fff4bf',sin(i)*.08);
      if(i%7===0)shine(x,y,21*pow(sin(PI*p),4),'#fffbe0');
    }
    // Projected ballistic paths. Each spray subsides into ripples at its own landing point.
    for(let i=0;i<109;i++){
      const side=i%2?1:-1,near=i%5!==2,k=seed(17+i),v=seed(i+112);
      const origin=side===1?1193:(near?877:1074);
      const y0=(side===1?820:near?805:822)+35*(seed(i+302)-.45);
      const p=frac(u*(3+i%3)+.17*seed(i+30)+(side===1?.35:.03)+floor(i/19)*.371);
      const dist=side*(near?(53+310*v):(40+124*v)),h=22+pow(k,1.62)*(near?249:112);
      const z=p/.8,r=1.28+4.35*pow(seed(i+16),2),depth=18+66*seed(i+32);
      if(z<1){
        const x=origin+dist*z,y=y0+depth*z-4*h*z*(1-z);
        const angle=Math.atan2(depth+4*h*(2*z-1),dist);
        c.globalAlpha=fade(z,.14,.09)*(.55+.44*v);
        oval(x,y,r*(1+.86*abs(2*z-1)),r*.78,'#ffefc6b6',angle);
        oval(x-r*.28,y-r*.46,r*.62,r*.42,'#fffee3',angle);
        if(r>4)shine(x,y,12*pow(sin(PI*z),4),'#fffcd5');
      }else if(i%3===1){
        const f=(p-.8)/.2;
        c.globalAlpha=fade(f,.09,.64)*.69;
        c.beginPath();c.ellipse(origin+dist,y0+depth,5+36*f,1+6*f,0,0,PI*1.85);stroke('#fff6e4',1.8);
      }
    }
    c.globalAlpha=.9;
    for(let i=0;i<10;i++){
      const x=i%2?1342+159*seed(i):697+142*seed(i),y=449+342*seed(i+20);
      shine(x,y,(11+13*seed(i+52))*pow(.5+.5*sin(a*4+13*i),6),'#fffbd5');
    }
  }
  if(id===41){
    // A sequence of soft paw impressions crosses the pink paper toward the peeking kitten.
    function print(x,y,s,tilt,color){
      c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);
      c.fillStyle=color;c.beginPath();c.moveTo(0,14);
      c.bezierCurveTo(-9,14,-21,21,-20,9);c.bezierCurveTo(-20,1,-9,-10,0,-10);
      c.bezierCurveTo(9,-10,20,1,20,9);c.bezierCurveTo(21,21,9,14,0,14);c.fill();
      for(let j=0;j<4;j++)oval([-20,-8,8,20][j],[-11,-21,-21,-11][j],5.6,8.1,color,(j-1.5)*.36);
      c.restore();
    }
    const tracks=[[330,881],[416,784],[497,823],[585,717],[695,753]];
    for(let i=0;i<tracks.length;i++){
      const p=frac(u*2+.35-i*.077),[x,y]=tracks[i];
      if(p>.7)continue;
      const s=.96+.14*sin(p*33)*Math.exp(-p*8);
      c.globalAlpha=fade(p/.7,.065,.6)*.57;
      print(x,y+2.2,s,.88,'#fff9f7');print(x,y,s,.88,'#de778a');
    }
    function heart(x,y,s,angle,p){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(s*(.94+.06*cos(11*p)),s);
      const g=c.createRadialGradient(-7,-13,2,0,-4,32);
      g.addColorStop(0,'#fff6f0');g.addColorStop(.25,'#ffafba');g.addColorStop(.55,'#ff668b');
      g.addColorStop(.86,'#dc3564');g.addColorStop(1,'#ffa2bf');
      c.beginPath();c.moveTo(0,-11);c.bezierCurveTo(-13,-29,-34,-13,-21,4);
      c.bezierCurveTo(-15,12,-5,19,0,22);c.bezierCurveTo(4,20,18,10,22,2);
      c.bezierCurveTo(32,-17,10,-27,0,-11);c.closePath();c.fillStyle=g;c.fill();
      c.beginPath();c.moveTo(-19,-4);c.quadraticCurveTo(-19,-12,-13,-13);stroke('#fff6f7ce',3);
      oval(12,-13,4,1.9,'#fff8f5bb',.1);
      c.beginPath();c.moveTo(16,7);c.quadraticCurveTo(9,15,1,19);stroke('#ffd7e8ac',1.6);
      c.restore();
    }
    for(let i=0;i<6;i++){
      const p=frac(2*u+i/6+.07),left=i%3!==2;
      let x,y;
      if(left){
        x=851-259*smooth(p/.39)-103*p+41*sin(p*9+i);
        y=843-622*pow(p,1.32)+18*sin(p*10+i);
      }else{
        x=966+493*smooth(p/.66)+31*sin(9*p+i);
        y=849+66*sin(p*4.7)-333*pow(p,2);
      }
      const z=(.66+.67*seed(i+11))*(.32+smooth(p/.13)*.69)*(.85+.18*sin(p*11));
      c.globalAlpha=.97*fade(p,.13,.26);
      heart(x,y,z,.35*sin(p*9+i*3),p);
      shine(x+z*22,y-18*z,14*pow(.5+.5*sin(p*13+i),4));
    }
    const tap=frac(6*u+.42);
    c.globalAlpha=.92*fade(tap,.1,.62);
    for(let i=0;i<3;i++){
      const angle=1.62+.42*i,r=63+tap*61,dr=(1-tap)*23;
      c.beginPath();c.moveTo(922+r*cos(angle),784+r*sin(angle));
      c.lineTo(922+(r+dr)*cos(angle),784+(r+dr)*sin(angle));stroke('#fff6f3',6-3*tap);
    }
  }
  if(id===42){
    // Sea glints sit below the distant glacier. Snow has three independent depths.
    for(let i=0;i<33;i++){
      const p=frac(u*(2+i%2)+seed(i)),x=67+491*seed(i+11)+45*p,y=534+435*seed(i+50)+3*sin(i+a*4);
      c.globalAlpha=.65*fade(p,.35,.54);oval(x,y,12+16*seed(i),1.1,'#e2fffd');
      if(i%5===0)shine(x,y,13*pow(sin(PI*p),4),'#f3feff');
    }
    for(let i=0;i<114;i++){
      const front=i%9===0,mid=!front&&i%3===0;
      const z=seed(6+i),p=frac((front?2:1)*u+seed(i+3));
      const x=-185+1780*seed(i+10)+(front?277:142)*p+(front?53:24)*sin(9*p+i)+17*sin(a*2);
      const y=-40+p*1090,r=(front?5.8:mid?3.1:1.65)*(.62+.72*z);
      const face=smooth((Math.hypot((x-1104)*.67,y-413)-81)/76);
      c.globalAlpha=fade(p,.09,.14)*(.53+.42*z)*face;
      if(front){glow(x,y,r*2.5,'#ffffffb0');oval(x,y,r*.73,r*.7,'#ffffffb2')}
      else oval(x,y,r,r*1.26,'#ffffff',-.23);
    }
    for(let i=0;i<6;i++){
      const p=frac(u+i/6+.08),x=[493,710,125,1340,244,662][i]+94*p+51*sin(7*p+3*i),y=1050*p-31;
      const r=12+11*seed(i);
      c.save();c.globalAlpha=.77*fade(p);c.translate(x,y);c.rotate(i+p*3.7);
      c.scale(r,r*(.76+.19*sin(9*p+2*i)));c.beginPath();
      for(let j=0;j<6;j++){
        c.moveTo(0,0);c.lineTo(0,-1);c.moveTo(-.24,-.83);c.lineTo(0,-.59);c.lineTo(.24,-.83);
        c.moveTo(-.15,-.48);c.lineTo(0,-.32);c.lineTo(.15,-.48);c.rotate(PI/3);
      }
      stroke('#ffffff',.102);c.restore();
    }
    c.globalAlpha=.97;
    for(const [x,y,k] of [[727,674,0],[1298,734,1.2],[799,846,2.4],[1488,781,3.6]])
      shine(x,y,22*pow(.5+.5*sin(k+3*a),6),'#f1ffff');
  }
  c.restore();
}
