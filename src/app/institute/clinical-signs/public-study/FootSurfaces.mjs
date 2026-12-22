// The floor only receives light. Its soft contact shadow is derived from the
// actual plantar surface in metres, including the arch and individual pads.
export function footFloor(T, geometry, center) {
  const size=384, span=.48, count=size*size;
  const point=geometry.getAttribute('position');
  const near=new Float32Array(count), penumbra=new Float32Array(count);
  for (let i=0;i<point.count;i++) {
    const y=point.getY(i);
    if (y>.115) continue;
    const x=point.getX(i), z=point.getZ(i)-center.z;
    const a=Math.floor(size*(.5+x/span)), b=Math.floor(size*(.5-z/span));
    const k=a+b*size;
    near[k]=Math.max(near[k],Math.exp(-y*95));
    const m=Math.floor(size*(.5+(x+y*.33)/span))+Math.floor(size*(.5-(z+y*.3)/span))*size;
    penumbra[m]=Math.max(penumbra[m],Math.exp(-y*13));
  }
  function blur(input,radius) {
    const output=input.slice(), tmp=new Float32Array(count);
    for(let pass=0;pass<6;pass++) {
      const src=pass%2?tmp:output,dst=pass%2?output:tmp;
      for(let j=0;j<size;j++) {
        let sum=0;
        for(let i=0;i<size;i++){
          if(i+radius<size) sum+=src[j*size+i+radius];
          if(i>radius) sum-=src[j*size+i-radius-1];
          dst[i*size+j]=sum/(2*radius+1);
        }
      }
    }
    return output;
  }
  const contact=blur(near,3), shadow=blur(penumbra,12);
  const map=new Uint8Array(count*4);
  for(let i=0;i<count;i++) {
    const value=Math.round(255*(1-.89*Math.min(1,contact[i]*1.36))*(1-.58*Math.min(1,shadow[i]*1.1)));
    const level=value*(1-.10*Math.min(1,Math.hypot(i%size-size*.4,Math.floor(i/size)-size*.45)/(size*.46)));
    map.set([level,level,level,255],4*i);
  }
  const texture=new T.DataTexture(map,size,size);
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.repeat.setScalar(4/span);
  texture.offset.setScalar(.5-2/span);
  texture.needsUpdate=true;
  const floor=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshBasicMaterial({
    color:0x75949b, map:texture,
  }));
  floor.position.set(0,-.00004,center.z);
  floor.rotation.x=-Math.PI/2;
  return floor;
}

// Object-space variation stays on the same point of skin through both rotation
// and the edema shape key. Vertex colours retain the baked folds and occlusion.
export function footSurface(T, foot, source) {
  const old=foot.material;
  // Sample only a small patch of the synthetic shin for skin grain. There is no
  // projected foot silhouette or screen-space image in the rotatable scene.
  const sample=source?.complete && source.naturalWidth ? new T.Texture(source) : null;
  if (sample) sample.needsUpdate=true;
  const skin=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.58,
    specularIntensity:.41,side:T.DoubleSide});
  skin.onBeforeCompile=shader=>{
    if(sample) shader.uniforms.skinTile={value:sample};
    shader.vertexShader='varying vec3 skinPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nskinPoint = position;');
    shader.fragmentShader=`
      varying vec3 skinPoint;
      uniform sampler2D skinTile;
      float grain(vec3 p){
        p=fract(p*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yxz+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float tone(vec3 p){
        vec3 h=floor(p), a=fract(p);
        a=a*a*(3.-2.*a);
        vec3 x=vec3(1.,0.,0.), y=x.yxz, z=x.zyx;
        return mix(mix(mix(grain(h),grain(h+x),a.x),mix(grain(h+y),grain(h+y+x),a.x),a.y),
                   mix(mix(grain(h+z),grain(h+z+x),a.x),mix(grain(h+y+z),grain(h+x+y+z),a.x),a.y),a.z)-.5;
      }
    ` + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      float warmth=tone(skinPoint*118.0);
      float fine=tone(skinPoint*670.0);
      float detail=tone(skinPoint*1780.0);
      float pores=mix(fine,detail,.56);
      vec2 chart=vec2(skinPoint.x*.83+skinPoint.z*.51+skinPoint.y*.57, skinPoint.z*.78-skinPoint.y*.82-skinPoint.x*.39)*12.4;
      vec2 tile=vec2(.327,.875)+abs(fract(chart)*2.-1.)*vec2(.235,.102);
      float textureGrain=0.;
      ${sample ? 'textureGrain=texture2D(skinTile,tile).g-texture2D(skinTile,tile,1.95).g;' : ''}
      pores+=textureGrain*6.0;
      diffuseColor.rgb*=vec3(1.,.97,.95)+warmth*vec3(.10,.14,.13)+.109*pores;
    `).replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      normal=normalize(normal+vec3(.04*fine+.19*textureGrain,.035*detail,.072*pores));
    `);
  };
  foot.material=skin;
  old.dispose();
  return sample;
}

// Frame the envelope of both states together. The foreground toes and heel
// stay in view through the entire orbit and the cropped shin never shows its cap.
export function footCameraFrame(geometry, center) {
  const p=geometry.attributes.position.array;
  const d=geometry.morphAttributes.position[0].array;
  const sample=[];
  for (let i=0; i<p.length; i+=3*9) {
    for (const f of [0,1]) sample.push(p[i]+f*d[i]-center.x,p[i+1]+f*d[i+1]-center.y,p[i+2]+f*d[i+2]-center.z);
  }
  let lastA,lastB,lastAspect,frame;
  return (a,b,aspect)=>{
    if(lastA===a && lastB===b && lastAspect===aspect) return frame;
    const c=Math.cos(a),s=Math.sin(a),v=Math.sin(b),u=Math.cos(b);
    let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity,edge=Infinity;
    for(let i=0;i<sample.length;i+=3) {
      const x=sample[i],y=sample[i+1],z=sample[i+2];
      const h=-c*x-s*z, t=-s*v*x+u*y+c*v*z;
      if(y>.189) edge=Math.min(edge,t);
      else if(y<.091) {
        low=Math.min(low,t);
        high=Math.max(high,t);
        left=Math.min(left,h);
        right=Math.max(right,h);
      }
    }
    // Fit both clinical states inside the current illustration's viewport
    // without stretching the model or showing the cut end of the shin.
    const half=Math.max(.099,(right-left)*.569);
    const mid=(left+right)*.5;
    const margin=half*.153;
    const height=Math.max(2*half/aspect, high-low+2*margin);
    const radius=height*aspect*.5;
    const top=Math.min(low-margin+height,edge-.008);
    lastA=a;lastB=b;lastAspect=aspect;
    return frame={left:mid-radius,right:mid+radius,top,bottom:top-height};
  };
}
