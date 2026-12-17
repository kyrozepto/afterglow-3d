// Gather at half resolution using the signed circle of confusion (near is
// positive). A foreground sample must cover this pixel to contribute to it.
uniform sampler2D meter;
void main(){
  float focus=unpackFocus(texture2D(meter,vec2(.5)));
  float coc=blurRadius(v,focus);
  // A defocused foreground silhouette also covers pixels on the far side
  // of its edge. Probe just outside the pixel before choosing the disk.
  vec2 stepUV=min(4.,.5*aperture)/size;
  vec2 x=vec2(stepUV.x,0.),y=vec2(0.,stepUV.y);
  float nearRadius=max(max(blurRadius(v+x,focus),blurRadius(v-x,focus)),
                       max(blurRadius(v+y,focus),blurRadius(v-y,focus)));
  float radius=max(abs(coc),nearRadius);
  vec3 center=texture2D(frame,v).rgb;
  if(radius<.55){
    gl_FragColor=vec4(center,0.);
    return;
  }

  vec3 sum=center*center;
  float total=1.,coverage=0.;
  // A sunflower disk gives even coverage without visible rings. Integrate
  // in approximate linear light, letting bright windows make luminous disks.
  vec2 direction=vec2(1.,0.);
  const mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
  for(int i=1;i<=22;i++){
    direction=turn*direction;
    float r=sqrt(float(i)/22.)*radius;
    vec2 q=v+direction*r/size;
    float other=blurRadius(q,focus);
    float cover=smoothstep(r-.8,r+.3,abs(other));
    float farther=smoothstep(.2,1.5,coc-other);
    float local=1.-smoothstep(abs(coc),abs(coc)+.45,r);
    float foreground=step(0.,other)*cover;
    coverage+=foreground*smoothstep(.75,2.65,other);
    vec3 c=textureLod(frame,q,0.).rgb;
    float light=smoothstep(.66,1.,dot(c,vec3(.32,.57,.11)));
    float w=mix(foreground,mix(cover,1.,farther),local)*(1.+light*light*1.65);
    sum+=c*c*w;
    total+=w;
  }
  gl_FragColor=vec4(sqrt(sum/total),coverage/22.);
}
