layout(binding=0) uniform sampler2D photo;
layout(binding=1) uniform sampler2D field;
uniform float t;uniform vec3 fly;
in vec2 p;out vec4 pixel;
vec2 res=vec2(1672.,941.);
vec3 rgb(vec2 a){return texture(photo,a/res).rgb;}
float bell(vec2 xy,vec2 r){xy/=r;return exp(-dot(xy,xy));}
float glow(vec2 d,float r){return bell(d,vec2(r));}
float sp(float x,float r){return exp(-x*x/(r*r));}
float windNoise(vec2 q){vec2 a=fract(q);return texture(field,(floor(q)+a*a*(3.-2.*a)+.5)/256.).x;}
float fb(vec2 q){return .54*windNoise(q)+.26*windNoise(2.13*q+19.)+.14*windNoise(4.29*q-2.)+.06*windNoise(9.1*q+3.);}
vec3 gold=vec3(1.,.60,.26);
vec3 hot=vec3(1.,.74,.44);
vec3 spark(vec2 xy,float a){
 float k=abs(xy.y+xy.x*.22);
 return hot*a*(.44*glow(xy,15.)+.19*glow(xy,61.)+.54*exp(-k*.76-abs(xy.x)*.022)+.41*exp(-abs(xy.x-xy.y*.3)*.55-abs(xy.y)*.12));
}
void main(){
 vec3 c=rgb(p);
 float lum=dot(c,vec3(.3,.6,.1));
 #if SCENE==168
 // Backdrop behind the moving insect. Interpolate only inside the empty night sky between lanterns.
 vec2 q=p-vec2(1207,322);
 if(abs(q.x)<130.&&abs(q.y)<150.){
  float edge=max(smoothstep(1.,.65,length((q-vec2(19.,-31.))/vec2(93.,111.))),smoothstep(1.,.72,length((q-vec2(-42.,-21.))/vec2(62.,35.))));
  vec3 sky=mix(rgb(vec2(1100.,p.y)),rgb(vec2(1315.,p.y)),smoothstep(-107.,108.,q.x));
  sky=mix(sky,mix(vec3(.035,.10,.151),vec3(.13,.185,.229),smoothstep(.36,.73,fb(p*.014))+.16*clamp(-q.y/95.,0.,1.)),.68);
  c=mix(c,sky,edge);
 }
 float pulse=.84+.09*sin(t*3.)+.08*cos(t*7.);
 vec2 f=p-fly.xy;
 c+=gold*(pulse*(.08*glow(f,168.)+.21*glow(f,54.)+.35*glow(f,12.)));
 float rim=bell(p-vec2(727.,399.),vec2(122.,196.));
 float app=clamp((1260.-fly.x)/260.,0.,1.);
 c+=gold*(.022+.105*app)*rim*(.24+1.17*lum);
 c+=hot*(.18+.42*app)*(glow(p-vec2(582.,350.),3.2)+glow(p-vec2(724.,326.),3.));
 c+=vec3(.83,.13,.07)*(.032+.021*sin(t*2.)+.014*cos(t*3.))*(glow(p-vec2(1450.,392.),176.)+glow(p-vec2(940.,250.),95.)+glow(p-vec2(1550.,50.),100.));
 if(p.y>431.&&p.x>895.){
   float k=smoothstep(435.,685.,p.y)*smoothstep(890.,1120.,p.x);
   float line=fb(vec2(p.x*.026+sin(t*2.),p.y*.29+2.*cos(t)+sin(p.x*.031+t)));
   float lamp=sp(p.x-1470.,63.)+sp(p.x-1226.,40.)*.52;
   c+=k*((line-.5)*c*1.22+vec3(1.,.29,.17)*lamp*pow(max(.0,line-.34),2.)*.82);
   c+=k*gold*sp(f.x,38.)*(.05+.47*max(0.,line-.51))*sp(p.y-767.+.23*f.y,175.);
 }
 #elif SCENE==165
 if(p.y>326. && p.y<653. && p.x>1310. && p.x<1500.){
   float u=clamp((p.y-328.)/260.,0.,1.);
   float x=p.x-1397.-13.*u;
   float bound=13.+33.*u;
   float cut=smoothstep(bound+12.,bound-1.,abs(x))*smoothstep(637.,599.,p.y)*smoothstep(325.,328.,p.y);
   float h=p.x-p.y*.061;
   float silk=windNoise(vec2(h*.41,p.y*.009))+.5*windNoise(vec2(h*1.3,p.y*.003));
   vec3 hair=vec3(.062,.024,.053)*(.45+.72*silk)+vec3(.069,.032,.039)*(1.-u);
   float jaw=smoothstep(1396.,1363.,p.x+u*6.);
   vec3 farstrand=vec3(.418,.217,.279)*(.9+.11*silk-.2*u);
   c=mix(c,mix(hair,farstrand,jaw),cut);
 } vec3 cyan=vec3(.38,.75,1.);
 float light=.62+.29*sin(t*2.)+.12*sin(t*3.-1.);
 float moon=glow(p-vec2(276.,146.),234.);
 float veil=fb(p*.004+vec2(2.3*cos(t),1.2*sin(t)));
 c+=vec3(.63,.63,.99)*moon*(veil-.44)*.53;
 if(p.x<940.){
   float k=bell(p-vec2(348.,628.),vec2(410.,54.));
   float fog=fb(p*vec2(.007,.018)+vec2(sin(t)*2.8,cos(t)))+fb(p*vec2(.008,.022)+vec2(cos(t)*2.,sin(t)*1.5));
   c+=vec3(.26,.27,.44)*k*(fog-.74)*.66;
   float flames=0.;
   for(int i=0;i<4;i++){
    vec2 a=vec2[4](vec2(115.,457.),vec2(272.,488.),vec2(361.,505.),vec2(470.,522.))[i];
    float ph=t*4.-float(i)*1.55;
    float f=bell(p-a,vec2(97.,46.)*(i==0?1.:.58))*(.53+.37*sin(ph)+.1*sin(ph*2.));
    flames+=f;
   }
   c+=cyan*flames*(.12+.59*lum);
   for(int i=0;i<4;i++){
    vec2 a=vec2[4](vec2(18.,482.),vec2(430.,504.),vec2(519.,481.),vec2(650.,519.))[i];
    c+=vec3(1.,.36,.12)*glow(p-a,57.)*(.11+.05*cos(t*4.+float(i)*2.4)+.026*cos(7.*t-float(i)));
   }
   if(p.y>654.){
    float k=smoothstep(655.,683.,p.y)*smoothstep(860.,730.,p.y+p.x*.095)*smoothstep(659.,500.,p.x);
    float water=fb(p*vec2(.02,.32)+vec2(1.8*sin(t*2.+p.y*.015),cos(t*2.)));
    c+=k*(water-.45)*(.039+c*.91);
    c+=k*vec3(.73,.75,1.)*(.09+.16*light)*sp(p.x-282.,63.)*smoothstep(.42,.72,water);
   }
 }
 float face=bell(p-vec2(977.,376.),vec2(155.,260.));
 c+=cyan*face*(.01+.055*light)*(.35+lum);
 c+=vec3(1.,.28,.15)*(.09+.21*light)*(glow(p-vec2(1018.,338.),4.)+glow(p-vec2(1209.,315.),4.));
 c+=spark(p-vec2(1398.,309.),pow(max(0.,sin(2.*t-.8)),9.)*.6);
 c+=vec3(.68,.44,1.)*sp(p.x-804.-110.*sin(t)-.35*(p.y-254.),65.)*.105*lum;
 #else
 if(p.x>149. && p.x<761. && p.y<276. && p.y>79.){
  vec3 guide[21]=vec3[21](vec3(166.,218.,4.),vec3(199.,222.,6.),vec3(226.,220.,8.),vec3(249.,209.,9.),vec3(272.,196.,7.),vec3(295.,181.,11.),vec3(323.,169.,14.),vec3(348.,163.,14.),vec3(381.,157.,6.),vec3(416.,151.,12.),vec3(450.,149.,14.),vec3(481.,142.,15.),vec3(510.,141.,12.),vec3(546.,153.,9.),vec3(580.,169.,6.),vec3(607.,184.,9.),vec3(634.,191.,12.),vec3(668.,188.,12.),vec3(703.,176.,12.),vec3(729.,169.,11.),vec3(755.,160.,10.));
  vec2 info=guide[0].yz;
  for(int i=1;i<21;i++)info+=clamp((p.x-guide[i-1].x)/(guide[i].x-guide[i-1].x),0.,1.)*(guide[i].yz-guide[i-1].yz);
  float z=p.y-info.x;float margin=info.y+5.;
  float alpha=smoothstep(margin+7.,margin-3.,abs(z))*smoothstep(152.,181.,p.x)*smoothstep(760.,737.,p.x);
  if(alpha>.0){
   vec3 outside=mix(rgb(vec2(p.x,info.x-margin-9.)),rgb(vec2(p.x,info.x+margin+9.)),smoothstep(-margin-12.,margin+12.,z));
   float strand=windNoise(vec2(p.x*.006,(p.y+p.x*.55)*.32));
   vec3 core=mix(vec3(.385,.372,.405),vec3(.99,.833,.679),smoothstep(376.,735.,p.x));
   core+=.08*(windNoise(p*.012)-.5)+vec3(.24,.185,.1)*(strand-.46)*smoothstep(444.,652.,p.x);
   c=mix(c,mix(core,outside,.18+.82*smoothstep(margin-6.,margin+10.,abs(z))),alpha);
  }
 }


 vec2 sun=vec2(1465.,390.);
 vec2 m=p-sun;
 float wind=sin(t)+.48*sin(2.*t+.5);
 float beam=.5+.5*cos(31.*atan(m.y,m.x)+wind*.52+windNoise(vec2(atan(m.y,m.x)*23.,1.)));
 float sunK=.67+.22*sin(t+.75)+.125*cos(3.*t-1.);
 if(p.x>1080.){
  float v=glow(m,320.)*smoothstep(1080.,1200.,p.x);
  c+=hot*v*((sunK-.6)*.33+sunK*.12*pow(beam,3.)+.35*glow(m,72.)*sunK);
  float fog=fb(p*vec2(.005,.014)+vec2(sin(t)*2.,cos(t)));
  c+=vec3(.79,.82,1.)*(fog-.5)*bell(p-vec2(1450.,715.),vec2(216.,105.))*.26;
 }
 float stripe=sp(p.x+.56*p.y-980.-320.*sin(t-.6)-74.*cos(t*2.),79.);
 c+=stripe*hot*smoothstep(.42,.99,lum)*.3*smoothstep(480.,640.,p.y);
 c+=spark(p-vec2(946.,577.),.87*pow(max(0.,sin(2.*t+.45)),15.));
 c+=spark(p-vec2(669.,454.),.67*pow(max(0.,sin(2.*t-1.4)),16.));
 c+=spark(p-vec2(1193.,627.),pow(max(0.,cos(2.*t+.23)),10.)*.76);
 c+=gold*glow(p-vec2(545.,280.),260.)*(sunK-.54)*.4*lum;
 c+=hot*(.044*cos(t+.2)+.016*cos(2.*t))*glow(p-vec2(1015.,329.),170.)*lum;
 #endif
 pixel=vec4(c,1.);
}
