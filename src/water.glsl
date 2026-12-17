uniform sampler2D grain,reflection;
varying vec2 at,observer;
varying vec4 projected;

void main(){
  // Waves stay in world space, while the glint follows the moving eye.
  vec2 ray=at-observer;
  float range=length(ray);
  vec2 horizon=observer+ray*(4370./range);
  float angle=atan(horizon.x,horizon.y);
  float slope=cameraPosition.y/range;
  float depth=smoothstep(.051,.36,slope);
  // Two crossing wave trains. Their horizontal spacing contracts toward
  // the far bank and the mip chain filters distant ripples into thin bands.
  vec2 q=at*vec2(.0017,.0034);
  vec4 a=texture2D(grain,q+vec2(.008,-.035)*time);
  vec4 b=texture2D(grain,q*vec2(1.71,.63)+vec2(-.018,.021)*time);
  float chop=a.b+b.b-1.+.33*(a.a+b.a-1.);
  float roll=a.g+b.g-1.;
  float wave=chop+.61*roll;
  float crest=smoothstep(.1,.49,wave);

  vec3 c=panorama(angle+.033*wave,shore+max(0.,slope+shore)*1.36+.057*wave);
  c=mix(c,vec3(.116,.182,.405),.17+.63*depth);
  c+=vec3(.15,.11,.12)*wave;
  // Long glitter path tapering back towards the sun.
  float spread=.022+.125*depth;
  float dist=abs(angle-sunBearing+.066*roll+.027*chop);
  float gold=exp(-dist/spread);
  float flash=smoothstep(.42,.56,gold*.85+chop+.47*roll);
  c=mix(c,vec3(1.,.46,.19),gold*.61);
  c+=vec3(1.12,.935,.62)*flash*gold*(1.-.47*depth);
  c+=vec3(.24,.126,.065)*crest;

  vec2 lookup=projected.xy/max(.001,projected.w)*.5+.5;
  vec2 wobble=vec2(.015*wave,.071*chop+.056*roll)*(.36+depth);
  vec4 image=texture2D(reflection,lookup+wobble);
  image=mix(image,texture2D(reflection,lookup+wobble*.59),.39);
  vec2 border=min(lookup,1.-lookup);
  image*=smoothstep(0.,.046,min(border.x,border.y));
  // Fine floating flecks of light break the outlines of reflected objects.
  vec3 glass=image.rgb*vec3(.75,.74,.91)+vec3(.043,.041,.107)*image.a;
  c=mix(c,glass,.84*image.a);
  c+=vec3(.149,.093,.062)*image.a*crest;
  gl_FragColor=vec4(c,1.);
}
