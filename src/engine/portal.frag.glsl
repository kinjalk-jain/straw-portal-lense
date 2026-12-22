#version 300 es
precision highp float;
uniform sampler2D src,tagT;
uniform vec2 res,fit,fo,C;
uniform float mir,tpp,R,S,tagY,on;
uniform int np;
uniform vec3 pal[8];
out vec4 o;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec2 uvOf(vec2 p){vec2 u=p/vec2(1080.,1920.);if(mir>.5)u.x=1.-u.x;return clamp(u,0.,1.)*fit+fo;}
vec3 straw(float r){return pal[min(int(r*float(np)),np-1)];}
float vn(vec2 g){vec2 i=floor(g),f=fract(g);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 cn(vec2 i){return straw(h1(i+17.3));}
/* light bleeding between neighbouring straws: soft clouds of straw colour */
vec3 cloud(vec2 g){vec2 i=floor(g),f=fract(g);f=f*f*(3.-2.*f);return mix(mix(cn(i),cn(i+vec2(1,0)),f.x),mix(cn(i+vec2(0,1)),cn(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)*1080./res.x;
  vec3 col=texture(src,uvOf(p)).rgb;
  if(on>.5){
    vec2 q=p-C;float len=length(q),px=1080./res.x;
    col*=1.-.30*smoothstep(R*.16,-R*.05,length(q-vec2(R*.015,R*.05))-R);
    vec3 far=textureLod(src,uvOf(C),7.5).rgb;
    float amb=clamp(lu(far)*.85+.20,.24,.95);
    vec3 light=mix(vec3(1.),far/max(lu(far),.05),.35)*amb;
    /* hand-packed hex lattice, slightly warped like a real bundle */
    vec2 g0=q/S;
    vec2 w=.34*vec2(sin(g0.y*.13+1.)+sin(g0.x*.08+g0.y*.05),sin(g0.x*.11)+sin(g0.y*.09-g0.x*.06+2.));
    vec2 g=g0+w,rr=vec2(1.,1.7320508),hh=rr*.5;
    vec2 a=mod(g,rr)-hh,b=mod(g-hh,rr)-hh,l=dot(a,a)<dot(b,b)?a:b;
    vec2 id=floor((g-l)*vec2(2.,1.1547005)+.5),ctr=q-l*S;
    float d=length(l)*2.,e=length(ctr)-R,aa=2.2*px/S;
    float rim=smoothstep(-S*2.6,-S*.5,e);
    if(e<-.30*S&&(e<-1.5*S||d<1.05)){
      vec3 sc=straw(h1(id+7.));
      float rn=h1(id),r2=h1(id+29.);
      /* how well each straw points at the lens: drifts across the disc, best in the middle */
      float mid=1.-smoothstep(.30,1.,len/R);
      float n=vn(g0*.115+4.)*.62+vn(g0*.27+9.)*.38;
      float m=clamp((n-.30)*1.55+mid*.60-.12,0.,1.);
      m*=mix(1.,.40,step(.86,rn));
      m*=1.-.75*rim;
      if(on>1.5)m*=.22; /* filter thumbnails show the straws themselves */
      /* the picture arrives slightly bent and doubled */
      vec2 bend=(vec2(vn(g0*.20+31.),vn(g0*.20+57.))-.5)*S*1.1+(vec2(h1(id+3.),h1(id+5.))-.5)*S*.42;
      vec2 at=C+ctr+l*S*.55+bend;
      float lod=max(log2(max(S*tpp,1.))-1.7,0.);
      vec2 gh=vec2(.95,-.55)*S;
      vec3 i1=textureLod(src,uvOf(at),lod).rgb*.70+textureLod(src,uvOf(at+gh),lod+.4).rgb*.18+textureLod(src,uvOf(at-gh*.8),lod+.6).rgb*.12;
      vec3 i2=textureLod(src,uvOf(at),lod+2.6).rgb;
      float y=lu(i1);
      m=max(m,smoothstep(.52,.95,y)*.85*(1.-.6*rim));
      vec3 img=mix(i2,i1,.40+.60*m);img=max(mix(vec3(lu(img)),img,1.12),0.)*1.03;
      float dark=1.-smoothstep(.05,.50,y);
      vec3 cl=cloud(g0*.33)*.6+cloud(g0*.71+40.)*.4;
      vec3 haze=cl*light*.66+img*.34;
      /* inside of the tube: image down the middle, tinted wall around it */
      float wall=smoothstep(.10,.85,d);
      vec3 mis=sc*light*(.20+.34*wall)+img*.26;
      vec3 c=mix(mix(mis,haze,.46),img,.12+.88*m);
      c=mix(c,haze,.10);
      c+=sc*light*wall*(.05+.12*dark)*(1.-.5*m);
      c*=mix(.86+.20*wall,1.03-.10*wall,m);
      /* cut end of the tube: a thin translucent ring that catches the light */
      float rb=.42+1.0*r2*r2;
      vec3 rc=mix(sc,vec3(1.),.30+.25*r2)*light*rb+img*.22;
      vec3 rl=mix(c*mix(.94,.80,smoothstep(.2,.7,y)),rc,mix(.86,.16,m)*(.62+.38*dark));
      float band=smoothstep(.74-aa,.74+aa,d)*(1.-smoothstep(.97-aa,.97+aa,d));
      c=mix(c,rl,band);
      c=mix(c,c*mix(.45,.64,m),smoothstep(.97-aa,.97+aa,d)*.85);
      /* outermost straws are lit from the side and glow */
      float th=atan(q.y,q.x),lit=vn(vec2(cos(th),sin(th))*3.2+20.);
      vec3 pop=mix(sc,vec3(1.),.12)*(amb*.9+.25)*(.65+.6*h1(id+51.));
      float edge=smoothstep(-S*(1.2+3.2*lit),-S*.4,e)*smoothstep(.30,.72,lit*.8+h1(id+61.)*.42);
      c=mix(c,mix(pop,pop*.62+img*.2,(1.-wall)*.8),edge*.82);
      col=c;
    }else if(len<R+R*.014){
      /* cream elastic cord wound round the bundle */
      float t=(len-R)/(R*.014),th=atan(q.y,q.x);
      float fib=.93+.07*sin(th*420.+t*5.);
      vec3 cord=vec3(1.,.93,.76)*(amb*.95+.16)*fib*(.92-.20*q.y/R)*(1.-.45*smoothstep(.0,1.,t));
      cord*=mix(.55,1.,smoothstep(-.8,.1,t));
      col=mix(col,cord,1.-smoothstep(1.-1.4*px/(R*.014),1.,t));
    }
  }
  float ty=(p.y-tagY)/200.;
  if(tagY>0.&&ty>0.&&ty<1.){vec4 tg=texture(tagT,vec2(p.x/1080.,ty));col=col*(1.-tg.a)+tg.rgb;}
  o=vec4(col,1.);
}
