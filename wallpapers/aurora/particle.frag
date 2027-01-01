layout(binding=0) uniform sampler2D photo;
in vec2 uv;in vec4 c;in vec2 par;out vec4 pixel;
void main(){
 int ty=int(par.x+.5);float k=par.y;
 float r=length(uv);
 vec4 outc=c;
 if(ty==0){outc.a*=exp(-r*r*4.)*smoothstep(1.,.65,r);}
 if(ty==1){outc.a*=(.56*exp(-r*r*3.5)+.44*smoothstep(.84,.51,r));}
 if(ty==2){
  vec3 a=texture(photo,(vec2(1080.,156.)+uv)/vec2(1672.,941.)).rgb;
  float m=smoothstep(.19,.51,a.r)*smoothstep(-.04,.055,a.r-a.b);
  if(uv.x<130.+max(0.,166.-uv.y)*.45&&uv.y<166.||uv.y>190.+.12*(uv.x-150.)||uv.x>198.||uv.y<75.)m=0.;
  outc=vec4(a*c.rgb+vec3(.13,.066,.026)*k,m*c.a);
 }
 if(ty==3){outc.a*=smoothstep(1.,.16,abs(uv.y))*smoothstep(1.,.63,abs(uv.x));}
 if(ty==4){
  float a=atan(uv.y,uv.x)+1.570796;
  float l=1.-abs(a)/3.8;
  float theta=mod(a+3.141593,6.283186)-3.141593;
  float spoke=cos(9.*theta);
  float leaf=(.66+.27*spoke+.042*cos(36.*theta)+.03*cos(71.*theta))*(1.-smoothstep(1.68,2.72,abs(theta)));
  float blur=k+.014;
  float vein=pow(max(spoke,0.),56.)*.25;
  float alpha=smoothstep(leaf+blur,leaf-blur,r);
  outc.rgb*=.81+vein+.22*uv.x+.21*r;
  outc.a*=max(alpha,smoothstep(.03+blur,.01,abs(uv.x))*step(.0,uv.y)*.85);
 }
 if(ty==5){
  float m=abs(uv.x+uv.y*uv.y*.26-.13)*1.96+pow(abs(uv.y),1.45);
  outc.a*=smoothstep(1.+k,.88-k,m);
  outc.rgb*=1.+.15*sin(uv.y*3.)-.39*uv.x+.23*exp(-abs(uv.x)*30.);
 }
 if(ty==6){
  outc.a*=smoothstep(1.,.67,abs(uv.y));
  outc.rgb*=1.+.16*sin(uv.y*9.)+.23*pow(abs(uv.y),6.);
 }
 if(ty==10){
   float r0=abs(uv.y);
   float l=sin(6.*uv.x+uv.y*.55);
   outc.a*=smoothstep(1.,.925,r0);
   outc.rgb*=1.+.16*uv.y*l+.011*cos(uv.y*78.)+.029*cos(uv.x*22.+uv.y*3.);
   outc.rgb+=vec3(.31,.19,.12)*pow(r0,12.)*(.53+.49*l);
 }
 if(ty==7){
  outc.a*=smoothstep(1.,.75,abs(uv.y));
  outc.rgb*=.78+.22*sin(uv.y*96.+sin(uv.x*5.)*4.)+.24*pow(abs(uv.y),5.);
 }
 if(ty==8){
   outc.a*=exp(-abs(r-.72)*k)*smoothstep(.0,.34,abs(uv.y));
 }
 if(ty==9){
  outc.a*=exp(-abs(uv.y)*k)*smoothstep(1.,.85,abs(uv.x));
 }
 pixel=outc;
}
