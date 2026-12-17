// Lighting in room coordinates, in the shared display palette.
uniform vec2 sunSlope;
float spot(vec3 at,vec3 size){
  vec3 d=(p-at)/size;
  return exp(-dot(d,d));
}

float bulb(vec3 source, float reach, vec3 N){
  vec3 L=source-p;
  float d=dot(L,L);
  float diffuse=max(0.,dot(L,N)*inversesqrt(d+.1));
  return (.19+.81*diffuse)/(1.+d/(reach*reach));
}

vec3 illuminate(vec3 base,vec3 N,vec3 eye){
  // The light probe is fixed in the room. Specular light follows the viewer.
  vec3 fromProbe=p-vec3(0.,212.,0.);
  vec4 probe=textureCube(shading,fromProbe);
  float hidden=smoothstep(3.,13.,length(fromProbe)-probe.a*560.);
  vec3 shade=probe.rgb;
  if(hidden>0.){
    // A broad sample recovers the light around the occluder. Its contact
    // shadow applies only to surfaces visible from the original probe.
    vec2 indirect=textureLod(shading,fromProbe,5.8).gb;
    shade=mix(shade,vec3(.025,indirect),hidden);
  }
  float kind=floor(detail.z+.5);
  vec3 sun=normalize(vec3(1.,sunSlope.yx));
  vec2 window=p.zy+(245.-p.x)*sunSlope;
  vec2 aperture=smoothstep(vec2(0.),vec2(3.),vec2(158.,97.5)-abs(window-vec2(-49.,170.5)));
  float beam=aperture.x*aperture.y*(1.-shade.g);
  float normalSun=max(0.,dot(N,sun));
  float warm=beam*(.16+.84*smoothstep(-.06,.59,normalSun));
  // Cool skylight, with a narrow second band for the painted edges.
  float fill=dot(N,vec3(.39,.78,-.47));
  float sky=.60+.152*fill+.145*smoothstep(.06,.14,fill);
  vec3 c=base*sky*vec3(.77,.93,1.06)+vec3(.013,.009,.047);
  c+=vec3(.019,.016,.009)*max(0.,-N.y);
  float sill=spot(vec3(0.,133.,-364.),vec3(157.,114.,99.));
  c+=vec3(.125,.066,.106)*sill*(.58+.42*fill);

  // Light reflected off the walls, and the last sun through the balcony.
  float bounce=spot(vec3(223.,153.,-54.),vec3(141.,153.,201.));
  float low=spot(vec3(-51.,34.,-161.),vec3(151.,114.,166.));
  c+=vec3(.243,.088,.031)*bounce+vec3(.12,.037,.015)*low;
  c+=vec3(.088,.041,.022)*spot(vec3(-154.,126.,-122.),vec3(62.,114.,94.));
  vec2 canopy=window*.008+vec2(.012*sin(time*.76+p.z*.04),.004*time);
  float dapples=texture2D(grain,canopy).g;
  warm*=.64+.36*smoothstep(.32,.56,dapples);
  // The cook shields the hob. The countertop catches a little reflected light.
  float hob=spot(vec3(-168.,85.,-260.),vec3(49.,35.,54.));
  warm*=1.-.97*hob;
  if(kind==4.)warm*=.66;
  if(p.x< -139. && p.z> -167.)warm*=.85;
  c+=warm*(vec3(.443,.265,.065)*(.29+base)+vec3(.088,.052,.017));
  if(kind==4. || kind==5.){
    c+=bounce*vec3(.26,.124,.019)*(.55+.45*abs(N.x));
    c+=beam*vec3(.22,.21,.04)*(1.-normalSun);
  }
  // The range hood has a broad diffuser above the hanging utensils.
  float hood=spot(vec3(-187.,150.,-246.),vec3(51.,80.,65.))
             *(1.-smoothstep(165.,176.,p.y));
  float counter=spot(vec3(-166.,85.,-252.),vec3(54.,46.,68.));
  c+=vec3(.805,.394,.084)*hood*(.74+.26*N.y);
  c+=vec3(.14,.095,.04)*counter;
  c*=1.-vec3(.24,.19,.08)*hob;
  c+=vec3(.0,.061,.186)*spot(vec3(-168.,79.,-261.),vec3(20.,12.,21.))*(.93+.07*sin(12.*time));
  // Pendants bounce off the beams above them. Low lamps cast pools on the walls.
  float lamps=bulb(vec3(182.,81.,80.),42.,N)+bulb(vec3(-177.,113.,165.),38.,N)
             +bulb(vec3(-303.,192.,84.),42.,N);
  float pendants=bulb(vec3(-57.,238.,-211.),59.,N)+bulb(vec3(105.,226.,102.),59.,N);
  c+=vec3(.89,.453,.128)*lamps+vec3(.49,.286,.108)*pendants;
  c+=vec3(.26,.138,.05)*spot(vec3(-362.,137.,85.),vec3(57.,52.,58.));
  if(kind==8.) c=base*vec3(1.22,1.16,1.04)+vec3(.23,.095,.01);
  float festoon=spot(vec3(-12.,139.,-370.),vec3(122.,29.,48.));
  c+=vec3(.24,.097,.018)*festoon;
  float water=spot(vec3(23.,114.,241.),vec3(112.,82.,73.));
  if(p.z>178.){
    vec2 uv=vec2(p.x,p.y+p.z*.56);
    vec2 drift=vec2(.017,-.021)*time;
    float wave=texture2D(grain,uv/94.+drift).g+texture2D(grain,uv/146.-drift).g;
    float ripple=1.-smoothstep(.0,.06,abs(wave-1.));
    c+=vec3(.0,.164,.195)*water;
    c+=vec3(.0,.076,.093)*water*(ripple+.62*wave);
  }
  // The neighboring lights reach the floor through the frosted panes.
  if(p.x< -205. && p.y<9.){
    vec2 uv=abs(vec2(p.z-84.+.07*(p.x+300.),p.x+294.));
    vec2 pane=smoothstep(vec2(0.),vec2(6.),uv)*(1.-smoothstep(vec2(19.,23.),vec2(28.,34.),uv));
    c+=vec3(.44,.188,.043)*pane.x*pane.y;
  }
  if(p.y>74.8 && p.y<76.7 && p.x> -6. && p.z> -247.){
    float table=spot(vec3(37.,75.,-218.),vec3(13.,5.,14.))
           +spot(vec3(3.,75.,-229.),vec3(9.,4.,8.))
           +spot(vec3(17.,75.,-236.),vec3(6.,4.,6.))
           +spot(vec3(70.,75.,-227.),vec3(11.,4.,12.))
           +spot(vec3(93.,75.,-187.),vec3(13.,4.,14.))
           +spot(vec3(104.,75.,-224.),vec3(11.,4.,11.));
    c*=1.-.54*min(1.,table);
  }

  // Soft contact shadows under the furniture.
  if(p.y<8.){
    float contact=spot(vec3(-16.,0.,-204.),vec3(14.,6.,13.))*.65
      +spot(vec3(183.,0.,-49.),vec3(59.,9.,119.))*.6
      +spot(vec3(24.,0.,220.),vec3(105.,9.,47.))*.54
      +spot(vec3(59.,0.,-188.),vec3(89.,9.,75.))*.34;
    c*=1.-min(.66,contact);
    float edge=min(min(p.x+207.,244.-p.x),min(p.z+384.,258.-p.z));
    c*=1.-.28*exp(-abs(edge)*.034);
  }
  if(p.y>76. && p.y<80. && p.x< -136. && p.z< -165.){
    float burner=spot(vec3(-168.,78.,-261.),vec3(15.,5.,15.));
    float milk=spot(vec3(-152.,77.,-189.),vec3(13.,4.,8.));
    c*=1.-.48*max(burner,milk);
  }
  c*=1.-.23*exp(-max(p.y,0.)*.078)*(1.-max(0.,N.y));
  if(p.y>279.)c*=.69+.31*smoothstep(0.,118.,min(245.-abs(p.x),310.-abs(p.z+60.)));
  c=finishLight(c,N,warm,eye,shade.r);
  c=mix(vec3(dot(c,vec3(.25,.61,.14))),c,1.12);
  c=c*1.06-.023;
  float air=shade.b*(.65+.35*dapples);
  c=mix(c,vec3(1.,.615,.273),air*.148);
  // Roll hot surfaces into cream, keeping a little color in the light.
  vec3 high=max(c-.81,0.);
  c=c-high+high/(1.+high*3.7);
  return c;
}
