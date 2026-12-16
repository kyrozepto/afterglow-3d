float roomHash(vec2 cell){
  vec3 p=fract(cell.xyx*vec3(.11369,.13787,.10131));
  p+=dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
}

vec3 waterfront(vec3 wall){
  vec3 normal=normalize(n);
  vec2 q=detail.xy;
  vec2 cell=floor(q);
  float id=roomHash(cell+floor(wall.rb*255.+.5));
  float row=roomHash(vec2(cell.y,floor(wall.r*501.+.5)));
  vec2 panel=fract(q);
  float office=step(25.5,detail.z)*(1.-step(26.5,detail.z));
  float edge=max(abs(panel.x-.5),abs(panel.y-.5));
  float frame=mix(.319,.411,office);
  float aa=min(.19,.45*length(fwidth(q)));
  float window=1.-smoothstep(frame-aa,frame+aa,edge);
  float side=dot(normal,vec3(-.3,.42,-.86));
  float high=smoothstep(16.,225.,p.y);
  float sun=exp(-abs(p.z+.449*p.x)*.0029);
  vec3 c=wall*(.81+.18*side+.21*high);
  c+=vec3(.21,.073,.015)*max(0.,side)*high;
  c*=1.-.21*smoothstep(.76,.86,panel.y);
  vec3 glass=mix(vec3(.10,.131,.283),vec3(.58,.339,.54),high);
  glass+=vec3(.48,.201,.076)*smoothstep(.38,.98,side)*(.53+row*.66)*high;
  if(id+.27*row>.87){
    glass=mix(vec3(.98,.398,.22),vec3(1.,.875,.567),roomHash(cell+81.));
    glass*=.71+.29*panel.y;
    if(id>.85 && panel.x>.52)glass*=.64;
  }
  c=mix(c,glass,window*.84);
  c+=vec3(.051,.024,.077)*row;
  c+=vec3(.29,.127,.075)*sun*(.36+high);
  float distanceFog=smoothstep(500.,2200.,length(p.xz));
  return mix(c,vec3(.72,.38,.61),distanceFog*.31);
}
