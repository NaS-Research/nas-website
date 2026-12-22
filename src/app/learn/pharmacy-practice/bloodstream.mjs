// A cutaway of flowing blood. The cells are background anatomy. Only the
// luminous tracers represent drug, with the same visual scale in both views.
const tau=Math.PI*2;
const fract=n=>n-Math.floor(n);
function noise(seed){return fract(Math.sin(seed*173.78+1.73)*43758.5453)}

function vessel(w,h) {
  const surface=document.createElement('canvas');
  surface.width=w;surface.height=h;
  const c=surface.getContext("2d");
  const wall=c.createLinearGradient(0,0,0,h);
  for(const [offset,color] of [[0,"#0d0b0f"],[.06,"#49212a"],[.105,"#b15b50"],[.12,"#5c282a"],
    [.17,"#31151c"],[.37,"#1a0e18"],[.53,"#100e17"],[.78,"#221019"],[.88,"#472126"],
    [.9,"#8a463d"],[.94,"#37181e"],[1,"#0d0b0f"]]) wall.addColorStop(offset,color);
  c.fillStyle=wall;c.fillRect(0,0,w,h);
  for(let i=0;i<200;i++){
    const y=(i%2?.106:.9)+.105*(noise(i)-.5);
    c.fillStyle="rgba(240,136,104,"+noise(i+10)*.095+")";
    c.beginPath(); c.ellipse(noise(i+60)*w,y*h,h*(.025+noise(i+80)*.32),h*.009,noise(i+3)*.06-.03,0,tau);c.fill();
  }
  const dim=c.createLinearGradient(0,0,w,0);
  dim.addColorStop(0,"#08090ec9");dim.addColorStop(.18,"#120a1000");
  dim.addColorStop(.8,"#120a1000");dim.addColorStop(1,"#08090ec9");
  c.fillStyle=dim;c.fillRect(0,0,w,h);
  return surface;
}

// Sample a biconcave disc as two surfaces. Rotate and shade the mesh once
// per viewing angle, then reuse the frames as the cells turn in the flow.
const frames=[];
function cellFrame(index) {
  if(frames[index]) return frames[index];
  const size=128;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d");
  const angle=index*Math.PI/64, cos=Math.cos(angle),sin=Math.sin(angle);
  const faces=[];
  const rings=13, segments=36;
  function vertex(i,j){
    const a=Math.PI*i/(2*rings), b=tau*j/segments, r=Math.sin(a);
    const x=r*Math.cos(b), y=r*Math.sin(b);
    const z=Math.cos(a)*(.105+1.0*r*r-.55*r**4);
    return [x,y*cos-z*sin,y*sin+z*cos];
  }
  for(let i=0;i<2*rings;i++){
    for(let j=0;j<segments;j++){
      const p=vertex(i,j),q=vertex(i+1,j),s=vertex(i+1,j+1),t=vertex(i,j+1);
      const [a,b,c]=s.map((v,k)=>v-p[k]), [d,e,f]=t.map((v,k)=>v-q[k]);
      const nx=b*f-c*e,ny=c*d-a*f,nz=a*e-b*d;
      if(nz<=0)continue;
      const norm=Math.hypot(nx,ny,nz);
      const diffuse=Math.max(0,(-.42*nx-.74*ny+.5*nz)/norm);
      const gloss= Math.max(0,(-.24*nx-.42*ny+.875*nz)/norm)**18;
      const rim=(1-nz/norm)**3;
      const color="rgb("+[50+115*diffuse+65*gloss+58*rim,9+26*diffuse+58*gloss+18*rim,19+22*diffuse+46*gloss+18*rim].map(Math.round).join(",")+")";
      faces.push({corners:[p,q,s,t],depth:p[2]+s[2],color});
    }
  }
  ctx.lineWidth=1.1;ctx.lineJoin="round";
  for(const face of faces.sort((a,b)=>a.depth-b.depth)){
    ctx.fillStyle=ctx.strokeStyle=face.color;ctx.beginPath();
    for(const v of face.corners)ctx.lineTo(64+61*v[0],64+61*v[1]);
    ctx.closePath();ctx.fill();ctx.stroke();
  }
  return frames[index]=canvas;
}

function tracer(color){
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=64;
  const ctx=canvas.getContext("2d"),light=ctx.createRadialGradient(31,31,0,32,32,32);
  for(const [stop,col] of [[0,"#ffffff"],[.14,color],[.23,color],[.28,color+"88"],[.55,color+"28"],[1,color+"00"]])light.addColorStop(stop,col);
  ctx.fillStyle=light;ctx.fillRect(0,0,64,64);
  return canvas;
}

export function makeStream(canvas,color){
  const ctx=canvas.getContext("2d"),glow=tracer(color);
  let background=null;
  return function draw(time,amount){
    const w=canvas.width,h=canvas.height;
    if(!background||background.width!==w||background.height!==h)background=vessel(w,h);
    ctx.drawImage(background,0,0);
    for(let i=0;i<10;i++){
      const depth=(i+1)/10;
      const radius=Math.min(w/9.5,h*.21)*(.48+.55*depth);
      const x=fract(i*.618+time*(.003+.001*depth))*(w+2*radius)-radius;
      const y=h*(.28+.44*noise(i+30)+.037*Math.sin(time*.12+i));
      ctx.save();
      ctx.translate(x,y);ctx.rotate(i*4.1+.2*Math.cos(i+time*.06));
      ctx.globalAlpha=.25+.63*depth;
      const frame=Math.floor(fract(i*.28+time*.004)*64);
      ctx.drawImage(cellFrame(frame),-radius,-radius,2*radius,2*radius);
      ctx.restore();
    }
    const count=amount*30;
    ctx.globalCompositeOperation="lighter";
    for(let i=0;i<count;i++){
      const y=.19+.62*fract(.47+i*.569840291);
      const x=fract(i*.754877666+.09+time*(.006-.003*(y-.5)**2));
      const r=Math.min(w/18,h*.105)*(.7+.5*noise(i+206));
      ctx.globalAlpha=Math.min(1,count-i)*Math.min(1,x*24,(1-x)*24);
      ctx.drawImage(glow,x*w-r,h*(y+.02*Math.sin(i+time*.15))-r,r*2,r*2);
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation="source-over";
  };
}
