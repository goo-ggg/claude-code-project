// كل تأثيرات البكسل. الإحداثيات p من 0 لـ 1 والـ y لتحت؛ q = p مضروبة في نسبة العرض للطول.
const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
// الكاميرا (بعد المراية) + قناع الجسم في الـ alpha
const FS_IN=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uV,uM;uniform float uMir;
void main(){vec2 p=vec2(mix(v.x,1.-v.x,uMir),v.y);o=vec4(texture(uV,p).rgb,smoothstep(.25,.75,texture(uM,p).r));}`;
const FS_COPY=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uF;void main(){o=texture(uF,vec2(v.x,1.-v.y));}`;
// بيتعلم الخلفية من المناطق اللي مفيهاش جسم
const FS_BG=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uF,uB;
void main(){vec2 t=vec2(v.x,1.-v.y);vec4 f=texture(uF,t),b=texture(uB,t);float m=f.a;
for(int i=0;i<8;i++){float a=float(i)*.785;m=max(m,texture(uF,t+vec2(cos(a),sin(a))*.018).a);}
float k=m<.06?(b.a<.5?1.:.12):0.;o=vec4(mix(b.rgb,f.rgb,k),max(b.a,step(.01,k)));}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D uF,uB,uH0,uH1,uH2,uG,uBn;uniform vec4 uOrb[2],uLit[2];uniform vec3 uLc;uniform vec2 uArm[2];uniform float uT,uA,uP;uniform vec3 uC;
uniform vec3 uL[42];uniform vec4 uHand[2]; // المركز، المقاس، الظهور
uniform vec3 uWave[2];uniform vec2 uQ[4];uniform float uQk;
uniform float xray,fire,portal,cloak,clones,hole,holo,heat,mist,rain,back;
const ivec2 S[23]=ivec2[23](ivec2(1,2),ivec2(2,3),ivec2(3,4),ivec2(5,6),ivec2(6,7),ivec2(7,8),ivec2(9,10),ivec2(10,11),ivec2(11,12),ivec2(13,14),ivec2(14,15),ivec2(15,16),ivec2(17,18),ivec2(18,19),ivec2(19,20),ivec2(0,1),ivec2(0,5),ivec2(0,9),ivec2(0,13),ivec2(0,17),ivec2(5,9),ivec2(9,13),ivec2(13,17));
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}
vec4 F(vec2 p){return texture(uF,vec2(p.x,1.-p.y));}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
// المسافة لأقرب إيد مقسومة على مقاسها (سالب = جوه الإيد)
float hand(vec2 q){float d=9.;for(int h=0;h<2;h++){vec4 H=uHand[h];if(H.w<.05||distance(q,H.xy)>H.z*3.4)continue;float m=9.;
for(int i=0;i<23;i++){vec3 a=uL[h*21+S[i].x],b=uL[h*21+S[i].y];vec2 pa=q-a.xy,ba=b.xy-a.xy;float t=clamp(dot(pa,ba)/(dot(ba,ba)+1e-6),0.,1.);m=min(m,length(pa-ba*t)-mix(a.z,b.z,t));}
d=min(d,m/H.z+(1.-H.w)*.4);}return d;}
float edge(vec2 p){vec2 e=vec2(.0016,.0016*uA);float a=lum(F(p+vec2(e.x,0)).rgb)-lum(F(p-vec2(e.x,0)).rgb),b=lum(F(p+vec2(0,e.y)).rgb)-lum(F(p-vec2(0,e.y)).rgb);return clamp(length(vec2(a,b))*4.,0.,1.);}
vec3 fireCol(float t){t=clamp(t,0.,1.2);return vec3(min(1.35,t*2.1),t*t*1.15,pow(t,4.5)*.75);}
float seg(vec2 p,vec2 a,vec2 b){vec2 c=p-a,d=b-a;return length(c-d*clamp(dot(c,d)/(dot(d,d)+1e-6),0.,1.));}
vec3 ramp(float t){t=clamp(t,0.,1.);return clamp(vec3(smoothstep(.2,.65,t),smoothstep(.5,.95,t)+.5*smoothstep(.0,.25,t)*(1.-smoothstep(.25,.5,t)),smoothstep(0.,.3,t)*(1.-smoothstep(.35,.6,t))+smoothstep(.88,1.,t)),0.,1.);}
vec3 drops(vec2 q,float n,float sp){vec2 g=q*vec2(n,n*.45);g.y-=uT*sp;float c=floor(g.x);g.y+=h1(vec2(c,3.))*9.;vec2 id=floor(g),f=fract(g)-.5;vec2 r=h2(id);
float y=(fract(uT*.18*sp+r.y)-.5)*.5;vec2 d=(f-vec2((r.x-.5)*.6,y))*vec2(1.,2.2);float k=smoothstep(.2,.08,length(d))*step(.4,r.y);
float tr=smoothstep(.07,.0,abs(f.x-(r.x-.5)*.6))*smoothstep(y,y-.45,f.y)*step(.4,r.y)*.4;return vec3(d*k,max(k,tr));}
void main(){vec2 p=v,A=vec2(uA,1.),q=p*A;float glow=0.,dark=0.;vec3 disk=vec3(0.);
for(int i=0;i<2;i++){vec3 w=uWave[i];if(w.z<1.2){vec2 d=q-w.xy;float l=length(d)+1e-4,r=w.z*1.3,k=exp(-pow((l-r)*11.,2.))*(1.-w.z/1.2);q-=d/l*k*.09;glow+=k*.5;}}
if(hole>0.)for(int h=0;h<2;h++){vec4 H=uHand[h];if(H.w<.05)continue;vec2 d=q-H.xy;float r=H.z*.62*uP*H.w,l=length(d)+1e-4;float k=r*r/(l*l);float a=k*1.4;
if(l<r*5.){float f=smoothstep(r*5.,r*2.,l);a*=f;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;q=H.xy+d*(1.-min(k,.98)*f);}
dark=max(dark,smoothstep(r*1.02,r*.94,l));vec2 e=(v*A-H.xy)*vec2(1.,3.2);float an=atan(e.y,e.x),le=length(e);
float ph=exp(-pow((l-r*1.05)/(r*.035),2.));float dk=exp(-pow((le-r*2.1)/(r*.62),2.))*(.25+1.1*fbm(vec2(an*2.+uT*2.2,le/r*8.)))*(e.y>0.?1.:1.-smoothstep(r*1.05,r*.95,l));dk*=1.+.8*e.x/(le+1e-4);disk+=(fireCol(.35+dk*.75)*dk*1.5+vec3(1.,.86,.7)*ph)*hole*H.w;}
vec3 rd=vec3(0.);if(rain>0.){vec2 q0=v*A;rd=drops(q0,9.,.55)+drops(q0+3.7,17.,.35)+drops(q0+9.1,30.,.08);float wipe=smoothstep(.05,.5,hand(q0));rd*=wipe;q+=rd.xy*.22*uP;}
p=q/A;p=abs(p);p=1.-abs(1.-p);
vec4 f=F(p);vec3 c=f.rgb;float body=f.a;
if(rain>0.){vec3 b=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.4;b+=F(p+vec2(cos(a),sin(a)*uA)*.0045*sqrt(float(i))).rgb;}float w=smoothstep(.05,.5,hand(v*A));c=mix(c,b/12.*.8+vec3(.03,.045,.05),w*(1.-clamp(rd.z,0.,1.)));c+=clamp(-rd.y,0.,1.)*1.2;}
if(cloak>0.){vec4 b=texture(uB,vec2(p.x,1.-p.y));float n=fbm(q*7.+uT*.4);vec3 glass=F(p+vec2(n-.5,fbm(q*7.-uT*.3)-.5)*.16).rgb*.9;vec3 bg=mix(glass,b.rgb,b.a);float rim=body*(1.-body)*4.;c=mix(c,bg,body*min(1.,uP));c+=uC*rim*.22*(.6+.4*sin(uT*3.+p.y*40.));}
if(back>0.){vec3 b=vec3(0.);if(back<1.5){float n=0.;for(int i=0;i<40;i++){float t=float(i)*2.4,r=.0065*sqrt(float(i)+.5)*uP;vec4 s=F(p+vec2(cos(t),sin(t)*uA)*r);float w=1.02-s.a;b+=s.rgb*w;n+=w;}b/=n;}else b=texture(uG,p).rgb;c=mix(b,c,body);}
if(clones>0.){vec3 k=c;vec2 o0=vec2(.27*uP,0.);vec4 a=texture(uH2,vec2(p.x,1.-p.y)+o0*1.0),b=texture(uH1,vec2(p.x,1.-p.y)-o0),e=texture(uH0,vec2(p.x,1.-p.y));
k=mix(k,mix(e.rgb,uC,.45),e.a*.6);k=mix(k,a.rgb,a.a*step(p.x+o0.x,1.));k=mix(k,b.rgb,b.a*step(0.,p.x-o0.x));c=mix(k,c,body);}
if(holo>0.){float g=step(.97,h1(vec2(floor(p.y*60.),floor(uT*9.))));vec4 s=F(p+vec2(g*.03,0.));float e=edge(p),ln=.65+.35*sin(p.y*900.+uT*9.);vec3 hc=uC*(lum(s.rgb)*1.15+.08)*ln+uC*e*1.1*uP+vec3(1.)*e*.25;vec4 b=texture(uB,vec2(p.x,1.-p.y));vec3 bg=mix(c*.3,b.rgb*.3,b.a);c=mix(c*.3,bg+hc*(.88+.12*sin(uT*31.)),max(s.a,body));}
if(heat>0.){float l=lum(c)*.62+body*.3+.04;l+=.14*smoothstep(.1,-.12,hand(q));c=ramp(l);}
if(portal>0.&&uQk>.01){vec2 s=v*A;float w=1.,d=9.;bool in_=false;for(int i=0,j=3;i<4;j=i++){vec2 a=uQ[i],b=uQ[j];d=min(d,seg(s,a,b));if((a.y>s.y)!=(b.y>s.y)&&s.x<(b.x-a.x)*(s.y-a.y)/(b.y-a.y)+a.x)in_=!in_;}
if(in_){vec2 z=s-(uQ[0]+uQ[1]+uQ[2]+uQ[3])*.25;float l=length(z)+.02,an=atan(z.y,z.x);float tn=fbm(vec2(an*1.9+sin(uT*.3)*2.,.35/l+uT*1.1)),st=0.;for(int i=0;i<3;i++){vec2 g=s*(14.+9.*float(i))+uT*.25*float(i+1);vec2 r=h2(floor(g));st+=smoothstep(.09,.0,length(fract(g)-r*.8-.1))*step(.7,r.x);}
vec3 w2=uC*pow(tn,2.2)*1.7+vec3(1.,.35,.2)*pow(fbm(s*5.-uT*.3),4.)*2.2+st*.9;w2+=(uC*.6+.4)*edge(p)*1.1;c=mix(c,w2,uQk);}
glow+=(exp(-d*d*9000.)*1.6+exp(-d*26.)*.45)*uQk;}
for(int i=0;i<2;i++){vec4 L=uLit[i];if(L.w<=0.)continue;vec2 d=v*A-L.xy;float k=L.w/(1.+dot(d,d)/(L.z*L.z)*2.2);c=c*(1.-.36*min(1.,L.w))+c*uLc*k*1.15+uLc*k*k*.05;}
if(xray>0.||fire>0.||mist>0.){vec2 s=v*A;float d=hand(s);
if(xray>0.){float ar=9.,fd=0.;vec2 z=s*9.;for(int h=0;h<2;h++){vec4 H=uHand[h];if(H.w<.05)continue;vec2 w=uL[h*21].xy,b=uArm[h]-w,a=s-w;float t=dot(a,b)/(dot(b,b)+1e-6);if(t>-.1){float e=(length(a-b*clamp(t,0.,1.))-mix(.21,.27,clamp(t,0.,1.))*H.z)/H.z+(1.-H.w);if(e<ar){ar=e;fd=smoothstep(.35,1.,t);}}
if(distance(s,H.xy)<H.z*3.){vec2 u=normalize(uL[h*21+9].xy-w);z=vec2(dot(a,u),dot(a,vec2(-u.y,u.x)))/H.z;}}
float m=min(d,ar),k=smoothstep(.05,-.02,m)*(d<ar?1.:1.-fd),th=clamp(-m/.15,0.,1.),ts=sqrt(max(0.,1.-(1.-th)*(1.-th)));
float bn=texture(uBn,v).r;float tr=.72+.42*ns(z*vec2(34.,70.))+.25*(ns(z*95.)-.5)+.22*(fbm(z*7.)-.5);
float I=ts*(.20+.05*fbm(z*5.))+bn*tr*.82;I=1.-exp(-I*1.55);vec3 x=mix(vec3(.012,.02,.028),vec3(.90,.965,1.),pow(I,1.12)*1.18);x+=(h1(v*913.+fract(uT))-.5)*.035;
c*=1.-.18*xray;c+=vec3(.35,.62,.75)*exp(-max(m,0.)*7.)*.16*(1.-fd);c=mix(c,x,k*min(1.,.97*uP));}
if(mist>0.){float m=fbm(s*2.2+vec2(uT*.09,-uT*.04)+fbm(s*3.-uT*.07));m=(.35+.75*smoothstep(.2,.65,m))*uP*smoothstep(.05,1.3,d);c=mix(c,vec3(.8,.86,.88)*(.55+.45*m),clamp(m*1.25,0.,.94));}
if(fire>0.){float z=.25;for(int h=0;h<2;h++)if(distance(s,uHand[h].xy)<uHand[h].z*3.)z=uHand[h].z;float iz=.27/z;float n=fbm(vec2(s.x*9.*iz,s.y*6.5*iz+uT*2.7)),n2=fbm(vec2(s.x*21.*iz,s.y*14.*iz+uT*4.6));vec2 qn=vec2((n-.5)*.75,(.2+n*1.05)*uP);float up=hand(s+qn*z),up2=hand(s+vec2((n2-.5)*.35,(.1+n2*.45)*uP)*z);
float fl=smoothstep(.40,-.16,min(up,d+.14)+(n2-.35)*.6),co=smoothstep(.22,-.1,up2+(n-.5)*.4);fl=max(fl*.8,co*fl*1.15);fl*=smoothstep(-.34,.03,d)*.86+.14;
float sm=smoothstep(.55,.0,hand(s+vec2((n-.5)*1.1,.9+n*1.3)*z))*fbm(s*6.+vec2(0.,uT*1.4))*(1.-fl);c=mix(c,vec3(.10,.09,.085),sm*.5);
c=c*(1.-fl*.75)+fireCol(fl)*smoothstep(0.,.25,fl)*1.15;}}
for(int i=0;i<2;i++){vec4 O=uOrb[i];if(O.w<.01)continue;vec2 d=v*A-O.xy;float l=length(d)/O.z;if(l>5.)continue;vec3 gc=uC*.85+.1;if(l<1.){float z=sqrt(1.-l*l);vec3 n=vec3(d/O.z,z);float a=uT*.55;n.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*n.xz;a=uT*.31;n.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*n.yz;
vec3 b=F(clamp((O.xy-d*(.55-.25*z))/A,0.,1.)).rgb*(.35+.25*uC);float w1=fbm(n.xy*2.6+n.z*1.7+uT*.35),w2=fbm(n.yz*3.4-n.x*2.+w1*1.6-uT*.5);float f1=pow(1.-abs(w1*2.-.95),14.),f2=pow(1.-abs(w2*2.-.95),20.);
vec3 pl=gc*(f1*1.5+f2*1.3)+vec3(1.)*(f1*f2*1.4+f2*.45);pl+=mix(gc,vec3(1.),.7)*exp(-l*l*7.)*1.5+gc*(w1*.35+pow(l,5.)*.95);float sp=pow(max(0.,dot(normalize(vec3(d/O.z,z)),normalize(vec3(-.45,-.6,.66)))),60.);c=mix(c,b+pl+sp*.9,O.w*smoothstep(1.,.965,l));}
c+=gc*(exp(-max(l-1.,0.)*3.6)*.42*step(1.,l)+exp(-max(l-1.,0.)*20.)*.6*step(1.,l))*O.w;}
c=mix(c,vec3(0.),dark);c+=disk+(uC*.75+.25)*glow*(1.-dark*.6);c=mix(c,1.-exp(-c*1.25),smoothstep(.7,1.4,max(c.r,max(c.g,c.b))));
c*=1.-.28*pow(length(v-.5)*1.3,3.);o=vec4(c,1.);}`;
