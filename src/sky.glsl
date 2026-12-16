varying vec3 direction;
uniform float time;

float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.11369,.13787,.10131));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 a=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}

float clouds(vec2 q){
  vec2 drift=vec2(time*.006,0.);
  q+=drift;
  q.y+=.58*noise(q*1.23);
  float n=.52*noise(q)+.25*noise(q*2.11-drift*.47);
  q=mat2(1.69,-1.2,1.2,1.69)*q;
  n+=.12*noise(q*2.7)+.064*noise(q*5.7-drift);
  return n+.034*noise(q*12.3)+.019*noise(q*24.);
}

void main(){
  vec3 d=normalize(direction);
  float a=atan(d.x,-d.z), h=d.y;
  vec3 sun=normalize(vec3(1.,.041,-.26));
  float r=length(d-sun);
  float dusk=exp(-r*1.83);
  float west=smoothstep(.17,.92,d.x);
  vec3 blue=mix(vec3(.72,.48,.68),vec3(.22,.29,.61),smoothstep(-.08,.164,h));
  blue=mix(blue,vec3(.061,.109,.317),smoothstep(.13,.40,h));
  vec3 peach=mix(vec3(1.,.492,.45),vec3(.64,.31,.583),smoothstep(.0,.24,h));
  vec3 col=mix(blue,peach,west)+vec3(.4,.188,.057)*dusk;
  col+=vec3(.16,.26,.09)*exp(-abs(h+.005)*9.)*dusk;

  vec2 stars=vec2(a,h)*104.;
  float star=hash(floor(stars));
  if(star>.974) col+=.61*(1.-west)*(.64+.36*sin(time*1.58+star*1634.))*
    (1.-smoothstep(.0,.124,length(fract(stars)-.5)));
  vec2 moon=vec2(a+.106,h-.053);
  col+=vec3(.29,.53,1.)*.4*exp(-length(moon)*31.);
  float crescent=(1.-smoothstep(.020,.021,length(moon)))*smoothstep(.0185,.020,length(moon+vec2(.008,-.005)));
  col=mix(col,vec3(1.,.922,.82),crescent);

  // High wisps and a more slowly rolling bank of backlit cloud.
  vec2 q=vec2(a*4.4,h*16.);
  float veil=clouds(q*vec2(1.1,3.7)+vec2(.006*time,3.6));
  vec3 light=mix(vec3(.78,.57,.74),vec3(1.,.85,.56),west);
  col=mix(col,light,.64*smoothstep(.54,.67,veil));
  q.y+=.86*noise(vec2(a*5.,10.));
  float field=clouds(q);
  float threshold=.51+.108*dusk+.033*west;
  float body=field-threshold;
  vec3 low=mix(vec3(.38,.348,.636),vec3(.78,.35,.46),west);
  low+=vec3(.87,.263,.105)*dusk;
  vec3 high=low+mix(vec3(.33,.165,.102),vec3(.52,.325,.191),west);
  float contour=1.-smoothstep(.0,.084,body);
  vec3 billow=mix(low,high,contour*.54+.14+veil*.29);
  billow+=light*.38*(1.-smoothstep(.002,.019,body))*(.28+dusk);
  col=mix(col,billow,.93*smoothstep(-.008,.002,body));
  col+=vec3(.24,.172,.081)*exp(-r*7.);
  col+=vec3(.06,.071,.029)*exp(-46.*abs(h-.041)-2.*r);
  col=mix(col,vec3(1.,1.,.874),1.-smoothstep(.035,.037,r));

  for(int i=0;i<3;i++){
    float k=float(i);
    float ridge=noise(vec2(a*6.+k,31.41))*.062+noise(vec2(a*39.+k,23.71))*.011-.061-k*.031-.018*west;
    if(h<ridge){
      vec3 hill=mix(vec3(.32,.31,.54),vec3(.165,.181,.37),k*.5);
      col=hill+vec3(.396,.138,.13)*dusk;
    }
  }
  gl_FragColor=vec4(col,1.);
}
