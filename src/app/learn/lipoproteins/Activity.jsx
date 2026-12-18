"use client";
import {useState} from "react";

import LipidModel from "./LipidModel";
const components=[
 ["Triglycerides","Orange droplets in the core carry fatty acids that tissues can use or store."],
 ["Cholesteryl esters","Gold clusters represent cholesterol joined to a fatty acid. The ester fits deep inside."],
 ["Phospholipids","Teal heads meet plasma. Two tails per head point inward in a single layer."],
 ["Free cholesterol","Ivory molecules sit among the phospholipids near the water."],
 ["Apolipoprotein","Coral ApoB-100 wraps around this LDL-like particle. Different surface proteins support, activate or identify it."]
];

function Particle({x=180,y=136,r=98,focus=-1,share=.6,protein="#ef8e88",extra=false}){
  const visible=i=>focus===-1||i===focus?1:.17;
  return <g transform={`translate(${x} ${y}) scale(${r/100})`}>
    <circle r="98" fill="url(#core)"/>
    {Array.from({length:38},(_,i)=>{
      const t=i*2.4,d=Math.sqrt(i)*12;
      const fat=(i*13%38)/38<share;
      return <g key={i} opacity={visible(fat?0:1)} transform={`translate(${Math.cos(t)*d} ${Math.sin(t)*d})`}>
        {fat?<circle r="7" fill="url(#tg)"/>:<path d="M0 -7 6 0 0 7 -6 0Z" fill="url(#ce)"/>}
      </g>;
    })}
    {Array.from({length:48},(_,i)=><g transform={"rotate("+i*7.5+")"} key={i}>
      <g opacity={visible(2)}><path stroke="#7cbcca" strokeWidth="2" d="M-2 -94V-80 M2 -94V-80"/><circle cy="-97" r="5.5" fill="url(#head)"/></g>
      {i%4===0&&<rect x="5" y="-96" width="4" height="15" rx="2" fill="#ffcf53" opacity={visible(3)}/>}
    </g>)}
    <path d="M-97 26 Q-90 92 -32 89 T49 82 Q105 62 102 -15 T50 -88" stroke={protein} strokeLinecap="round" strokeWidth="10" fill="none" opacity={visible(4)}/>
    {extra&&<path d="M101 5 Q144 -8 120 -36 T143 -66 T120 -95 T132 -122" fill="none" stroke="#ca9eff" strokeWidth="9" strokeLinecap="round"/>}
  </g>;
}
const routes=[
 [["Intestine","ApoB-48 supports a large triglyceride-rich chylomicron."],["Lacteal","The package enters lymph in a villus."],["Thoracic duct","Lymph drains into a vein. The particle is now in blood."],["Capillary","LPL releases fatty acids for muscle or fat tissue. The particle shrinks."],["Liver","ApoE helps the liver take in the remnant. ApoB-48 is still there."]],
 [["VLDL","The liver sends triglycerides into blood on a particle with ApoB-100."],["Capillary","GPIHBP1 positions LPL. Fatty acids leave for tissues."],["IDL","This remnant has two possible fates. Choose a destination below."],["Liver uptake","ApoE helps the liver clear IDL. This particle never becomes LDL."],["LDL","Further triglyceride loss leaves a smaller particle rich in cholesteryl esters. ApoB-100 remains."]],
 [["Binding","The blue LDL receptor catches ApoB-100 at the cell surface."],["Pocket","Membrane curves around the bound pair."],["Vesicle","The pocket closes. Both travel inside the cell."],["Endosome","Acidification releases LDL from the receptor."],["Sorting","Receptor returns to the surface. Lysosomal enzymes free cholesterol for cell membranes."]],
 [["HDL","ApoA-I helps HDL accept cholesterol from cells. HDL varies in size."],["LDL","ApoB-100 is the scaffold and can bind the LDL receptor."],["Lp(a)","The purple apo(a) strand attaches to ApoB-100 on an LDL-like particle."]]
];
function Palette({prefix=""}){
 return <defs>
 {Object.entries({core:["#9f5927","#432111","#100e15"],tg:["#fff5bc","#fb953b","#aa361b"],ce:["#fffbe6","#ffe189","#ae630c"],head:["#eeffff","#55d6db","#04677b"],cell:["#f69376","#883944","#32182c"],shell:["#305667","#153949","#0a1823"],blood:["#481521","#973345","#290c1a"],lymph:["#103432","#2d7769","#0a2528"]}).map(([k,[a,b,c]])=>
 <radialGradient key={k} id={prefix+k} cx=".34" cy=".28" r=".8"><stop stopColor={a}/><stop offset=".52" stopColor={b}/><stop offset="1" stopColor={c}/></radialGradient>)}
 </defs>
}
function Tissue({liver}){
 return <g>
 {Array.from({length:8},(_,i)=><g key={i} transform={"translate("+(i*52-4)+" 221)"}>
 <rect x="-26" width="52" y="-24" height="48" rx={liver?16:8} fill="url(#cell)" stroke="#ff9c852f"/>
 <ellipse rx="11" ry="8" cy="3" fill="#4c233c" stroke="#c2768866"/>
 </g>)}
 </g>
}
function Transport({step:s,liver}){
 const sizes=liver?[65,52,42,42,32]:[67,67,67,42,42];
 const stage=liver?["VLDL enters blood","LPL releases fatty acids","IDL at the branch","IDL enters the liver","LDL remains in blood"]:["Intestinal cell","Lacteal","Lymph enters venous blood","LPL releases fatty acids","Remnant enters the liver"];
 const release=s===(liver?1:3),uptake=s===(liver?3:4),branch=liver&&s>=2;
 const x=branch?101:release?129:180;
 return <g key={s}>
  <text x="180" y="25">{stage[s]}</text>
  <rect y="47" width="360" height="145" rx="5" fill={!liver&&s<2?"url(#lymph)":"url(#blood)"} opacity=".7"/>
  {(!liver&&s===0)&&<g><rect y="46" width="360" height="147" fill="url(#cell)"/>{Array.from({length:58},(_,i)=><path key={i} d={"M"+(i*6+7)+" 53v-14"} stroke="#da8272" strokeLinecap="round" strokeWidth="4"/>)}</g>}
  {(!liver&&s===2)&&<path d="M-16 36 Q47 133 150 118" fill="none" stroke="#4eab9a" strokeWidth="44"/>}
  {(!liver&&s===1)&&<path d="M26 49 Q105 67 108 112 M26 190 Q105 165 108 123" stroke="#78c9a9" strokeWidth="4" fill="none"/>}
  {(!branch||uptake)&&<Tissue liver={uptake||liver&&!s}/>}
  {(liver||s>1)&&[[-4,85,30],[26,157,-32],[318,65,12],[353,155,47],[211,71,30],[60,63,0],[283,181,-22]].map(([cx,cy,a],i)=><g key={i} opacity=".52" transform={"translate("+cx+" "+cy+") rotate("+a+")"}><ellipse rx="17" ry="10" fill="url(#cell)"/><ellipse rx="10" ry="4.5" fill="#631529"/></g>)}
  <circle cx={x} cy="120" r={sizes[0]} stroke="#fff8" strokeDasharray="2 5" fill="none"/>
  <Particle x={x} y={120} r={sizes[s]} share={(liver?[.84,.62,.42,.42,.14]:[.9,.9,.9,.39,.39])[s]}/>
  {release?<g>
   <path d="M156 195v-17l-13 -8 10 -12 12 6 6 17z" fill="#81efc2"/>
   <text x="208" y="180">LPL</text>
   {Array.from({length:4},(_,i)=><path key={i} d={"M"+(238+21*i)+" "+(141+i*10)+"l6 6 -6 6 6 6 -6 6"} stroke="#ffb35c" strokeWidth="4" strokeLinecap="round" fill="none"/>)}
   <text x="268" y="106">Fatty acids</text><text x="268" y="125">↓</text>
  </g>:branch?<g>
   {[0,1].map(i=><g key={i} opacity={s===2||s===3+i?1:.32}>
    <path d={i?"M149 120 Q184 120 201 159H235l-6 -6m6 6 -6 6":"M149 120 Q184 120 201 81H235l-6 -6m6 6 -6 6"} stroke="#ffe3ab" strokeWidth="2" fill="none"/>
    <text x="289" y={i?164:86}>{i?"B   LDL":"A   Liver"}</text></g>)}
   <text x="101" y="70">{s===4?"LDL":"IDL"}</text>
  </g>:<g><text x="300" y="118">{uptake?"ApoE ↓":liver?"VLDL →":s===2?"Blood →":s?"Lymph →":"ApoB-48"}</text></g>}
  <text x="180" y="266">{liver?"ApoB-100":"ApoB-48"} · {release?"Muscle or adipose tissue":uptake?"ApoE recognition":branch?s===4?"Cholesterol-rich cargo":"Two possible routes":liver?"Liver":"Chylomicron"}</text>
 </g>
}
function Membrane({fold}){
 return <g>
 {Array.from({length:fold?64:46},(_,i)=>{
 const a=(i-32)*Math.PI/34;
 const curved=fold&&i>=15&&i<=49;
 const x=curved?180+60*Math.sin(a):fold?i<15?i*8:240+8*(i-49):i*8;
 const y=curved?91+67*Math.cos(a):91;
 return <g key={i} transform={"translate("+x+" "+y+") rotate("+(curved?-a*180/Math.PI:0)+")"}>
 <path d="M-1 -6V6M1 -6V6" stroke="#d1a468" strokeWidth="1.5"/>
 <circle cy="-7" r="3.6" fill="url(#ce)"/><circle cy="7" r="3.6" fill="url(#ce)"/>
 </g>})}
 </g>
}
function Uptake({step:s}){
  const [x,y]=[[180,47],[180,109],[180,163],[200,169],[270,177]][s];
  return <>
    <text x="46" y="34">Plasma</text>
    <rect y="93" width="360" height="187" fill="#265163" opacity=".25"/>
    <Membrane fold={s===1}/>
    {s===0&&<text x="270" y="58">ApoB-100</text>}
    {s===3&&<text x="66" y="139">Receptor</text>}
    {s===4&&<path d="M169 190Q92 200 94 106l-6 8m6 -8 6 8" stroke="#6cdce8" strokeDasharray="4 4" fill="none" strokeWidth="2"/>}
    {s>=2&&<circle cx={s===4?270:180} cy={s===4?177:163} r={s===4?48:62} fill="url(#shell)" stroke="#85a2cc" strokeWidth="2"/>}
    {s<4?<Particle x={x} y={y} r={30} share={.16}/>:Array.from({length:9},(_,i)=><circle key={i} cx={249+i%3*21} cy={156+Math.floor(i/3)*21} r="6" fill="url(#ce)"/>)}
    <path transform={["translate(180 90)","translate(180 158)","translate(180 223)","translate(121 163) rotate(90)","translate(94 91)"][s]} d="M0 6V-13L-14 -25M0 -13L14 -25" stroke="#67dbef" strokeWidth="6" fill="none"/>
    {s===4&&<text x="94" y="51">Reused</text>}
    <text x="180" y="259">{["Liver cell","Membrane fold","Vesicle","Acidic endosome","Free cholesterol in lysosome"][s]}</text>
  </>;
}
function Samples(){
  const [i,choose]=useState(2);
  const count=[2,3,4,6,12][i];
  return <section className="rs-feature lipid-lab">
    <h2>Same LDL-C, different particle counts</h2>
    <p>Both samples contain 12 units of cholesterol in equal volumes. Each blue sphere is one particle.</p>
    <div className="lp-samples">{[3,count].map((n,j)=><div key={j}>
      <h3>Sample {j?"B":"A"}</h3>
      <svg viewBox="0 0 300 230" role="img" aria-label={n+" particles with "+12/n+" units each"}>
        <Palette prefix={"sample"+j}/>
        {Array.from({length:n},(_,k)=>{
          const cols=n===2?2:n>6?4:3;
          return <g key={k} transform={`translate(${(k%cols+.5)*300/cols} ${(Math.floor(k/cols)+.5)*230/Math.ceil(n/cols)})`}>
            <circle r={22+2*12/n} fill={"url(#sample"+j+"shell)"} stroke="#80dbe3" strokeWidth="2"/>
            {Array.from({length:12/n},(_,m)=><circle key={m} cx={12*Math.cos(m*n*Math.PI/6)} cy={12*Math.sin(m*n*Math.PI/6)} r="5.5" fill={"url(#sample"+j+"ce)"}/>)}
          </g>})}
      </svg>
      <p aria-live="polite">{n} particles × {12/n} units = 12</p>
    </div>)}</div>
    <label>Particles in B · {count}<input type="range" min="0" max="4" value={i} aria-valuetext={count+" particles"} onChange={e=>choose(+e.target.value)}/></label>
    <p role="status">{count===3?"Equal counts and equal loads.":count>3?"B has more particles. Each carries less cholesterol.":"B has fewer particles. Each carries more cholesterol."} These are illustrative units.</p>
  </section>;
}
export default function Activity({index}){
  const [s,choose]=useState(0);
  if(index===5)return <Samples/>;
  const stages=index===0?components:routes[index-1];
  return <section className="rs-feature lipid-lab">
    <h2>{["Inspect the particle","Follow a meal","Choose the fate of IDL","Trace the receptor","Compare protein signatures"][index]}</h2>
    <div className="lp-layout">
      {index===0?<LipidModel focus={s}/>:<svg viewBox="0 0 360 280" role="img" aria-label={stages[s].join(". ")}>
        <Palette/>
        {(index===1||index===2)&&<Transport step={s} liver={index===2}/>}
        {index===3&&<Uptake step={s}/>}
        {index===4&&<g key={s}><text x="180" y="28">{stages[s][0]}</text><Particle r={s?78:49} share={.15} protein={s?"#ef8e88":"#6edcaa"} extra={s===2}/><text x="180" y="256">{["ApoA-I","ApoB-100","ApoB-100 + apo(a)"][s]}</text></g>}
      </svg>}
      <div><div className="rs-labels" role="group" aria-label="Diagram views">
        {stages.map(([label],i)=><button type="button" key={label} onClick={()=>choose(i)} aria-pressed={i===s}><span>{index===2&&i>=3?i===3?"A":"B":i+1}</span>{label}</button>)}
      </div>
      <p role="status">{stages[s][1]}</p>
      </div>
    </div>
    <small>{index===0?"LDL cutaway · NaS 3D Studio. Select a component to highlight it.":"Schematic view. Sizes and molecule counts are illustrative."}{[1,2].includes(index)?" The dotted circle marks the starting size.":""}</small>
  </section>;
}
