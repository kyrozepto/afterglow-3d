uniform sampler2D meter,soft,light;
uniform float aberration,bloom,grain,vignette,seconds;

vec3 halo(float lod){
  vec2 h=vec2(.8,.31)/vec2(textureSize(light,int(lod)));
  vec2 k=vec2(-h.y,h.x);
  return .25*(textureLod(light,v+h,lod).rgb+textureLod(light,v-h,lod).rgb
              +textureLod(light,v+k,lod).rgb+textureLod(light,v-k,lod).rgb);
}

vec3 exposed(vec2 uv,float focus){
  vec3 sharp=texture2D(frame,uv).rgb;
  if(aperture<=0.)return sharp;
  float radius=abs(blurRadius(uv,focus));
  vec4 disk=texture2D(soft,uv);
  return mix(sharp,disk.rgb,max(disk.a,smoothstep(.35,2.65,radius)));
}

void main(){
  vec2 q=v*2.-1.;
  float shorter=min(size.x,size.y);
  float r2=dot(q,q);
  vec4 reading=texture2D(meter,vec2(.5));
  float focus=unpackFocus(reading);
  vec3 c=exposed(v,focus);
  if(aberration>0.){
    // Lateral dispersion grows towards the rim. The green plane stays fixed.
    vec2 shift=q*r2*aberration*shorter*.0019/size;
    c.r=exposed(v+shift,focus).r;
    c.b=exposed(v-shift*.85,focus).b;
  }
  if(bloom>0.){
    vec3 haze=.31*halo(1.)+.43*halo(3.);
    c+=bloom*haze*(1.-c)*vec3(1.,.81,.69);
  }
  // Preserve the illustrated color grade even with lens effects off.
  c=mix(c,c*c*(3.-2.*c),vec3(.34,.29,.23));
  c*=1.-vignette*r2*(.066+.05*r2);
  float phase=mod(floor(seconds*24.),128.);
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy+phase*vec2(3.1,7.5),vec2(.06711,.00584))))-.5;
  gl_FragColor=vec4(c+grain*.068*noise,1.);
}
