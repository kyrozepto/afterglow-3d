uniform sampler2D grain, paper;
uniform samplerCube shading;
varying vec3 detail;

// Break up the outer edge of each crown with small clusters of leaves.
// Use one set of coordinates across neighbouring clumps of the same tree.
vec3 canopy(vec3 c,vec3 eye){
  vec2 uv=vec2(p.x>400.?p.z:p.x,p.y);
  uv.x+=.91*sin(time*.93+uv.y*.14)+.39*cos(time*1.36+uv.x*.12);
  vec4 patchwork=texture2D(grain,uv/166.);
  vec4 leaves=texture2D(grain,uv/64.);
  float d=dot(normalize(n),eye);
  float edge=patchwork.b+.62*(leaves.b-.5)+.27*(leaves.a-.5);
  if(d<.54+(edge-.5)*.96)discard;
  float lit=patchwork.g*.44+patchwork.b*.23+leaves.b*.36+leaves.a*.11+.13*n.y;
  vec3 sun=p.x>400.?vec3(.21,.105,.132):vec3(.029,.103,.151);
  float dab=smoothstep(.63,.67,lit)*.42+smoothstep(.725,.752,lit)*.5;
  return c*(.75+.29*patchwork.g)+sun*dab;
}

vec3 skyline(vec3 c){
  float horizon=smoothstep(470.,1880.,length(p.xz));
  float facing=smoothstep(.49,1.,normalize(p.xz).x);
  vec3 haze=mix(vec3(.32,.39,.7),vec3(.9,.51,.65),facing);
  float height=smoothstep(-12.,161.,p.y);
  float sunset=exp(-abs(p.z+.28*p.x)*.003)*facing;
  c*=.76+.23*height;
  c+=vec3(.071,.048,.057)*(n.z+.5)*facing;
  return mix(c,haze,horizon*.36+sunset*(.058+height*.18));
}

vec2 plane(vec3 N){
  vec3 a=abs(N);
  if(a.y>max(a.x,a.z))return p.xz;
  if(a.x>a.z)return vec2(-p.z,p.y);
  return p.xy;
}
// Paper flecks, cut timber and fabric have a fixed scale in room space.
// Use local UVs only for illustrations, to allow individually tilted prints.
vec3 surfaceColor(vec3 c,vec3 N){
  vec2 uv=plane(N);
  vec4 fibers=texture2D(grain,uv/58.);
  float kind=floor(detail.z+.5);
  if(kind>9.5 && kind<18.5){
    float tile=kind-10.;
    vec2 square=vec2(mod(tile,3.),2.-floor(tile/3.));
    vec3 ink=texture2D(paper,(square+.045+.91*detail.xy)/3.).rgb;
    c*=mix(vec3(.92,.93,1.),ink,vec3(.87,.83,.69));
  }
  if(kind==1.){
    vec2 board=uv/vec2(135.,49.);
    if(p.y<=.02){
      float id=floor((p.z+1.)/16.);
      board+=vec2(.397,.143)*id;
      board.y+=.023*sin(board.x*7.+id);
      c*=vec3(1.05,.94,.87);
    }
    float wood=texture2D(grain,board).r-.55;
    c+=vec3(.185,.134,.09)*wood+vec3(.055,.043,.026)*(fibers.g-.5);
  }
  if(kind==7. && p.x< -130. && p.y>7.){
    vec2 grille=fract(uv*1.32)-.5;
    float holes=1.-smoothstep(.25,.4,length(grille));
    float fade=1.-smoothstep(.38,.92,length(fwidth(uv)));
    c*=.93-.26*holes*fade;
    float band=fract((uv.x+.42*uv.y)*.026);
    c+=vec3(.094,.122,.167)*(1.-smoothstep(.093,.118,abs(band-.5)));
    c+=vec3(.091,.098,.123)*(1.-smoothstep(.012,.028,abs(band-.675)));
  }
  if(kind==21.){
    // Slightly uneven, staggered hand-glazed tiles.
    vec2 t=uv/vec2(19.,9.5);
    t.x+=.5*mod(floor(t.y),2.);
    vec2 edge=.5-abs(fract(t)-.5);
    float tile=texture2D(grain,(floor(t)+.5)/47.).g;
    c+=vec3(.1,.19,.17)*(tile-.5)+.032*(fibers.r-.5);
    c+=.085*(1.-smoothstep(.03,.092,edge.y))*sign(fract(t.y)-.5);
    c=mix(vec3(.23,.26,.34),c,smoothstep(.08,.24,min(edge.x*19.,edge.y*9.5)));
  }
  if(kind==2. || kind==5. || kind==6. || kind==22. || kind==23.){
    vec2 weave=uv*9.42;
    float thread=sin(weave.x)*sin(weave.y);
    c+=.031*thread*(1.-smoothstep(.1,2.2,length(fwidth(weave))));
    c+=.033*(fibers.b-.5);
    if(kind==22.){
      vec2 u=vec2(p.x+42.,p.z+284.);
      float border=max(abs(u.x)-35.,abs(u.y)-16.);
      vec2 a=abs(fract((u+vec2(5.,4.))/vec2(10.,8.))-.5);
      float diamond=dot(a,vec2(1.));
      float stitching=1.-smoothstep(.035,.08,abs(diamond-.36));
      c=mix(c,vec3(.82,.68,.49),.54*stitching+.71*(1.-smoothstep(.27,.59,abs(border))));
      c+=.075*cos(u.x*1.43)*smoothstep(.0,.8,border);
    }
    if(kind==23.){
      vec2 t=detail.xy*vec2(53.,159.);
      vec2 band=abs(fract(t/vec2(13.25,19.))-.5);
      float cell=band.x+band.y;
      float border=min(min(t.x,53.-t.x),t.y);
      float line=1.-smoothstep(.016,.044,abs(cell-.31));
      c=mix(c,vec3(.93,.67,.44),.82*line+.53*(1.-smoothstep(.05,.107,cell)));
      if(border<3.8 || t.y<9.) c=mix(vec3(.43,.263,.38),vec3(.87,.69,.55),smoothstep(.3,.52,cos(2.63*border)));
    }
    if(kind==6.){
      vec2 a=mat2(.707,.707,-.707,.707)*uv;
      vec2 stitch=abs(fract(a*.113)-.5);
      c=mix(c,vec3(.96,.71,.54),.61*smoothstep(.402,.48,max(stitch.x,stitch.y)));
    }
  }
  if(kind==4.)c*=.85+.25*fibers.g+.12*fibers.b;
  if(kind==8.)c*=.91+.09*cos(atan(N.x,N.z)*30.);
  c+=(fibers.a-.5)*.027+(fibers.b-.5)*.023+(fibers.g-.5)*.036;
  return c;
}

float windowReflection(vec2 at,vec2 size,float blur){
  vec2 edge=smoothstep(-blur,blur,size-abs(at));
  float sash=smoothstep(1.,4.+blur,abs(at.x-size.x*.18));
  return edge.x*edge.y*mix(.13,1.,sash);
}

vec3 finishLight(vec3 c,vec3 N,float warmth,vec3 eye,float occlusion){
  float facing=abs(dot(eye,N));
  float fresnel=pow(1.-min(facing,1.),3.);
  float kind=floor(detail.z+.5);
  bool gloss=kind==3. || kind==7. || kind==20. || kind==21. || kind==24.;
  if(gloss || kind==1.){
    vec3 R=reflect(-eye,N);
    vec3 a=p+R*(245.-p.x)/max(.001,R.x);
    vec3 b=p+R*(386.+p.z)/max(.001,-R.z);
    float width=kind==1.?27.:kind==7.?2.:9.;
    float west=windowReflection(a.zy+vec2(49.,-171.),vec2(155.,95.),width);
    float north=windowReflection(b.xy+vec2(3.,-172.),vec2(117.,76.),width);
    if(R.x<0.)west=0.;
    if(R.z>0.)north=0.;
    vec3 reflection=vec3(1.,.62,.33)*west+vec3(.51,.78,1.)*north;
    if(gloss){
      float hot=max(0.,dot(R,normalize(vec3(-188.,167.,-246.)-p)));
      float glint=pow(hot,32.)*.18+smoothstep(.987,.998,hot)*.39;
      float chrome=kind==24.?1.:kind==20.?.72:0.;
      vec3 tint=kind==20.?vec3(1.,.71,.31):vec3(.87,.94,1.);
      c+=tint*(reflection*(.21+.35*fresnel+.28*chrome)+.146*fresnel);
      c+=vec3(1.,.84,.57)*glint*(.52+chrome);
      c+=chrome*(.086*sin(R.y*9.)+.19*smoothstep(.72,.91,R.y));
      if(kind==7.) c+=vec3(.067,.094,.19)*(1.-facing);
    }else{
      float varnish=texture2D(grain,p.xz/vec2(88.,25.)).r;
      c+=reflection*(.042+.19*fresnel)*(.61+.94*varnish);
      c+=vec3(.12,.067,.047)*warmth*varnish;
    }
  }
  if(kind==4.)c+=vec3(.22,.205,.07)*warmth*(.28+fresnel);
  c+=vec3(.009,.019,.045)*(1.-warmth)*max(0.,N.y);
  c*=1.-vec3(.79,.72,.53)*occlusion;
  return c;
}
