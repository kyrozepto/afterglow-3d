// A single pixel meters the focus distance.
// Accumulating inverse depth keeps a distant glint from pulling focus off a face.
uniform sampler2D history;
uniform vec2 target;
uniform float response;
uniform bool spot;

float autofocus(){
  vec2 stepUV=.042*min(size.x,size.y)/size;
  float sum=0., weight=0.;
  // A broad central sample avoids snapping to a passing bird or thin cable.
  for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){
    vec2 q=vec2(float(i),float(j));
    float k=1./(1.+.24*dot(q,q));
    sum+=k*inverseDepth(.5+q*stepUV);
    weight+=k;
  }
  // At infinity hold the focus plane near the piers so both the rail line
  // and horizon stay within the usable depth of field at wide angles.
  return max(.234,sum/weight);
}

void main(){
  // Pack into RG8 to avoid requiring a floating point framebuffer on mobile.
  float subject=spot?inverseDepth(target):autofocus();
  float focus=mix(unpackFocus(texture2D(history,vec2(.5))),subject,response);
  float code=round(clamp(focus/6.,0.,1.)*65535.);
  gl_FragColor=vec4(vec2(floor(code/256.),mod(code,256.))/255.,0.,1.);
}
