// Painted cube co-ordinates, measured before cropping off the overlaps.
vec3 lighting(vec3 color) {
  vec2 p = vec2(st.x-.5, .5-st.y)*1062.712 + 627.;
  float t = time;

  #ifdef LEFT_FACE
    // The physical pendulum swings in front of the wall.
    if(abs(p.x-901.)<22. && p.y>480. && p.y<566.){
      vec2 wall = st;
      float mask = smoothstep(0.,3.,min(p.y-480.,22.-abs(p.x-901.)));
      if(abs(p.x-901.)<5.) wall.x += .009;
      vec3 blank = texture2D(paint,wall).rgb;
      if(p.y>521.){
        vec3 lo = texture2D(paint,vec2(st.x,st.y+(p.y-566.)/1062.712)).rgb;
        vec3 hi = texture2D(paint,wall+vec2(0.,(p.y-520.)/1062.712)).rgb;
        blank=mix(hi,lo,(p.y-521.)/45.);
      }
      color = mix(color,blank,mask);
    }
    // Flicker from the dial of the old radio and warm spill from the desk.
    float dial = length((p-vec2(827.,846.))/vec2(15.,1.6));
    color += exp(-dial*dial)*vec3(.35,.16,.03)*(.85+.15*sin(2.4*t));
    color += vec3(.055,.026,.012)*exp(-length(p-vec2(181.,737.))*.014);
  #endif

  #ifdef BACK_FACE
    vec2 water = p-vec2(594.,658.);
    if(abs(water.x)<163. && water.y>0. && water.y<143.){
      // Bands of refracted light on the gravel, and broad shafts in the water.
      float x = water.x + .22*water.y;
      float wave = sin(x*.164+sin(x*.08+t)+1.6*t)+sin(water.y*.39+sin(x*.2+t)*1.5-t);
      float glint = pow(max(0.,wave*.5),4.);
      float shaft = sin(x*.072+sin(t+water.y*.016)) + sin(x*.115-t*.7);
      color += vec3(.34,.69,.61) * (
        glint*(.1+.14*smoothstep(110.,130.,water.y)) + shaft*.043 +
        .28*sin(water.y*1.7+wave+t)*exp(-water.y*.16)
      );
    }
    color += vec3(.008,.026,.026) * exp(-length(p-vec2(590.,647.))*.006) * (1.+sin(t*1.6));
  #endif

  #ifdef RIGHT_FACE
    // Town lights in the valley across the window.
    if(p.y>670. && p.y<737. && p.x>555. && p.x<1100.){
      float light = smoothstep(.14,.36,color.r-color.b);
      float twinkle = sin(t*2.2+p.x*.27)*sin(p.y*.31+t*.85);
      color += vec3(.16,.21,.075)*twinkle*light;
    }
    float halo = exp(-length(p-vec2(740.,637.))*.011);
    color += vec3(.07,.039,.022)*halo*(.65+.35*sin(.88*t));
    // Thin wisps lifting from the mug on the table.
    float height = 891.-p.y;
    if(height>0. && height<76. && abs(p.x-1032.)<37.){
      float curl = sin(height*.131-2.3*t) + .58*sin(height*.2-2.8*t);
      float path = p.x-1030.+curl*(1.+height*.074)-height*.15;
      float density = exp(-pow(abs(path)/(2.2+height*.094),2.));
      density += .57*exp(-pow(abs(path-9.+2.*curl)/(2.8+height*.06),2.));
      float steam = density*(1.-smoothstep(8.,73.,height))*smoothstep(0.,9.,height)*(.72+.28*cos(t*3.-height*.15));
      color = mix(color,vec3(1.,.9,.78),steam*.37);
    }
  #endif

  #ifdef DOWN_FACE
    // Only lift the warm, lit patches, leaving the shadow values alone.
    float light = smoothstep(.18,.45,color.r-color.b)*smoothstep(190.,380.,p.y);
    float sway = sin(.047*p.x+.6*t)+sin(.05*p.y+.8*t)+sin(.03*p.x+.046*p.y-t*1.4);
    color += light*sway*vec3(.013,.014,.007);
  #endif

  #ifdef FRONT_FACE
    // Only the distant buildings above the movie frame.
    if(p.x>928. && p.x<1120. && p.y>565. && p.y<626.){
      color += smoothstep(.0,.2,color.r-color.b)*vec3(.2,.13,.04)*sin(.8*p.x+.42*p.y+t*1.75);
    }
  #endif

  return color;
}
