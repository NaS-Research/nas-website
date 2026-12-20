"use client";
import {useState,useRef} from "react";
import {terms} from "./course.mjs";

function Choices({name,items,index,choose}){
  return <div className="ins-choices" role="group" aria-label={name}>
    {items.map((item,i)=><button key={item} type="button" aria-pressed={index===i} onClick={()=>choose(i)}>{item}</button>)}
  </div>;
}

function Cell({stage,onPart}){
  return <div className="ins-cell" data-step={stage}>
    <svg viewBox="0 0 560 488" role="img" aria-label={[
      "A gold insulin signal and a green glucose molecule are outside a muscle cell. A blue receptor spans the membrane. GLUT4 is stored inside.",
      "Insulin stays bound outside. A signal inside the cell brings a glucose transporter to the membrane.",
      "Glucose moves through GLUT4 into the muscle cell. Insulin remains outside, bound to the receptor."
    ][stage]}>
      <defs>
        <linearGradient id="ins-blue" x2="1" y2=".5"><stop stopColor="#19729d"/><stop offset=".55" stopColor="#87dcff"/><stop offset="1" stopColor="#276699"/></linearGradient>
        <radialGradient id="ins-amber" cx=".32" cy=".26" r=".8"><stop stopColor="#fff4be"/><stop offset=".55" stopColor="#fbb550"/><stop offset="1" stopColor="#93441e"/></radialGradient>
        <linearGradient id="ins-green" x2="1" y2=".45"><stop stopColor="#167270"/><stop offset=".52" stopColor="#93edd4"/><stop offset="1" stopColor="#236763"/></linearGradient>
        <pattern id="ins-lipid" width="18" height="68" patternUnits="userSpaceOnUse">
          <path d="M5 11l3 10-4 11M12 10l3 10-4 12M6 58l-3-11 4-10M13 58l-3-11 4-10" fill="none" stroke="#32616d" strokeWidth="3"/>
          <circle cx="9" cy="8" r="7" fill="#568995"/><circle cx="9" cy="60" r="7" fill="#46747e"/>
        </pattern>
      </defs>
      <path d="M0 224H560V488H0Z" fill="#051015"/>
      <g className="ins-compartment" fill="#afc5cc" textAnchor="middle" fontSize="19"><text x="280" y="33">Outside the cell</text><text x="280" y="476">Inside the cell</text></g>
      <rect y="204" width="560" height="68" fill="url(#ins-lipid)"/>
      <g aria-hidden="true">
        {[-1,1].map(side=><g key={side} transform={"translate(140 0) scale("+side+" 1)"}>
          <path d="M16 301V210 Q16 195 44 174 Q73 141 32 133 L23 147" stroke="#0c2538" strokeWidth="32" fill="none"/>
          <path d="M16 301V210 Q16 195 44 174 Q73 141 32 133 L23 147" stroke="url(#ins-blue)" strokeWidth="23" strokeLinecap="round" fill="none"/>
          <ellipse cx="17" cy="297" rx="16" ry="22" fill="url(#ins-blue)"/>
        </g>)}
      </g>
      <g className="ins-peptide" fill="url(#ins-amber)">
        {[[121,71],[135,65],[153,67],[161,79],[144,82],[128,85],[149,57]].map(([x,y])=><circle key={x} cx={x} cy={y} r="12"/>)}
        <text x="219" y="81" fontSize="20" fill="#ffcf83">Insulin</text>
      </g>
      <path className="ins-relay" d="M184 299 Q273 352 371 283m-23 2 23-2-8 22" stroke="#ffd48e" strokeWidth="3.5" strokeDasharray="6 6" fill="none"/>
      <g className="ins-carrier">
        <rect x="374" y="192" width="92" height="92" rx="35" fill="#081b20"/>
        {[-1,1].map(side=><path key={side} transform={"translate(420 0) scale("+side+" 1)"} d="M16 201 Q40 232 16 274 Q58 294 57 243 T16 201" fill="url(#ins-green)" stroke="#5dc9b8" strokeWidth="2"/>)}
      </g>
      <g className="ins-sugar">
        <path d="M420 96l19 11v22l-19 11-19-11v-22Z" fill="#68e8c2" stroke="#ceffed" strokeWidth="2"/>
        <path d="M406 111l14-8 12 7" fill="none" stroke="#c7fff1" strokeWidth="3"/>
        <text x="420" y="78" opacity={stage===2?0:1} textAnchor="middle" fontSize="20" fill="#90f4d6">Glucose</text>
      </g>
    </svg>
    <button type="button" className="ins-hot ins-receptor" aria-pressed={stage===1} onClick={()=>onPart(1)}>Receptor</button>
    <button type="button" className="ins-hot ins-transporter" aria-pressed={stage===2} onClick={()=>onPart(2)}>Transporter</button>
  </div>;
}

function Signal(){
  const [prediction,predict]=useState(-1),[stage,step]=useState(0),[hint,say]=useState("");
  const [after,toggle]=useState(1);
  function reset(){step(0);predict(-1);say("")}
  function visit(n){
    if(prediction<0)return say("Make a prediction first. You can change your mind.");
    if(n===2 && !stage)return say("The transporter is still inside the cell. Select the receptor first to send the signal.");
    say("");step(n);
  }
  return <>
    <h2>At the muscle cell</h2>
    <div className="ins-panel ins-grid ins-first">
      <div className="ins-side">
        <h3>Which one passes through GLUT4?</h3>
        <Choices name="Predict what crosses" items={["Insulin","Glucose"]} index={prediction} choose={i=>{predict(i);step(0);say("")}}/>
        <div className="ins-story" role="status">
          {prediction<0?<p>The gold cluster is insulin. The green hexagon is glucose. Make a prediction, then select the two proteins on the cell.</p>:<>
            <p>{prediction===1?"Exactly. Glucose is the cargo.":"Follow the gold cluster. Insulin binds outside. Glucose is the cargo."}</p>
            <h3>{["Find the receptor","The message gets through","Glucose enters"][stage]}</h3>
            <p>{["Select Receptor on the blue protein. Watch where the insulin stops.",
              "Insulin binds outside. Inside, the signal brings more GLUT4 transporters to the surface. Select Transporter to follow glucose.",
              "GLUT4 changes shape to help glucose cross. The insulin molecule stays outside during this step. Fat cells also use GLUT4."][stage]}</p>
          </>}
          {hint&&<p className="ins-note">{hint}</p>}
        </div>
        <button type="button" className="ins-reset" onClick={reset}>Start over</button>
      </div>
      <Cell stage={stage} onPart={visit}/>
    </div>
    <div className="ins-panel ins-grid ins-organ">
      <svg viewBox="0 0 440 236" role="img" aria-label={after?"Fewer glucose symbols leave the liver after the meal.":"Between meals the liver releases glucose into the bloodstream."}>
        <defs><linearGradient id="ins-liver" x2=".7" y2="1"><stop stopColor="#ffb78b"/><stop offset=".35" stopColor="#b55545"/><stop offset="1" stopColor="#4b1d2b"/></linearGradient></defs>
        <path d="M41 160Q11 61 92 41C141 28 180 64 234 56Q237 99 164 115Q111 122 76 169Q51 193 41 160" fill="url(#ins-liver)"/>
        <path d="M137 45Q166 73 150 118M75 121Q110 78 145 93L190 83" stroke="#572630" fill="none" strokeWidth="4"/>
        <path d="M355 18V194" strokeWidth="73" stroke="#572434"/><path d="M355 18V194" strokeWidth="58" stroke="#341a28"/>
        <path d="M187 135h125m-12-10 12 10-12 10" stroke="#95bdb2" fill="none" strokeWidth="2"/>
        {[195,229,263,297,355].map((x,i)=><path key={x} opacity={after&&i!==2&&i!==4?0:1} transform={"translate("+x+" 108)"} d="M0-12 11-6V6L0 12-11 6V-6Z" fill="#7be2c1"/>)}
        <g fill="#f9eedd" fontSize="20" textAnchor="middle"><text x="112" y="218">Liver</text><text x="355" y="218">Blood</text></g>
      </svg>
      <div className="ins-side">
        <h3>What changes in the liver?</h3>
        <Choices name="Liver glucose release" items={["Between meals","After breakfast"]} index={after} choose={toggle}/>
        <p role="status">{after?"After breakfast, rising insulin helps the liver release less glucose. Here the arrow points out of the liver, toward the blood.":"Between meals the liver supplies glucose to the blood. Switch to breakfast and notice how many green symbols are leaving."}</p>
        <small>Conceptual illustration. Symbols show direction and relative change.</small>
      </div>
    </div>
  </>;
}
const patterns=[
  ["Type 1","Little or no insulin","Too little signal","The immune system attacks insulin-producing beta cells. Very little insulin reaches muscle and fat cells. The missing insulin has to be replaced."],
  ["Type 2","Often more at first","Weaker response","Cells respond less strongly to the signal. The pancreas may release extra insulin to compensate. This reduced response is called insulin resistance."],
  ["Type 2 over time","May fall short","Weaker response","Insulin resistance can persist as beta cells become less able to keep up. A person can have both reduced response and too little insulin for their needs."]
];
const compare=[
  ["The pancreas releases very little insulin because beta cells have been lost.",0,"The first clue is how much insulin is made. This pattern is typical of type 1 diabetes.","The clue is about beta cells making insulin. Look at the supply side."],
  ["Muscle cells take up less glucose than before in response to the same insulin signal.",1,"The message is present, but the cells respond less. That is insulin resistance.","The signal stayed the same. What changed in the receiving tissue?"],
  ["Cells still respond weakly, and the pancreas can no longer keep up.",2,"Both limits can occur together in type 2 diabetes over time.","There are two clues here. Consider the cell’s response and the pancreas’s output."]
];
const follow=[
  ["“If I feel shaky, sweaty or confused, I can explain what my clinician’s plan says about a possible low.”",1,"These are possible warning signs. Jordan is connecting them to his own plan. Symptoms alone cannot confirm a low.","Look at what Jordan is feeling. Which conversation covers those clues?"],
  ["“I can find the instructions for this pen before and after I start using it.”",2,"An unopened and an in-use pen can have different storage instructions. The exact label matters.","Which part of the label might distinguish an unopened pen from one in use?"],
  ["“I can explain how this device fits my routine and when my care team expects me to use it.”",0,"Knowing his own device and timing is more useful than memorizing someone else’s routine.","Jordan is describing equipment and timing. Which topic covers both?"]
];
function Match({rows,labels,title}){
  const statement=useRef(null);
  const [page,go]=useState(0),[answers,set]=useState([]);
  const [prompt,key,yes,no]=rows[page], answer=answers[page], ok=key===answer;
  const total=rows.filter((r,i)=>answers[i]===r[1]).length;
  const next=rows.findIndex((r,i)=>r[1]!==answers[i]);
  function move(){
    requestAnimationFrame(()=>statement.current?.focus());
    if(total===rows.length){set([]);go(0);return}
    go(next);
  }
  return <section className="ins-panel ins-match" aria-label={title}>
    <div className="ins-caption"><span>{title}</span><span>{total} of {rows.length} matched</span></div>
    <div role="group" aria-label="Choose a statement" className="ins-dots">{rows.map((r,i)=>
      <button type="button" key={i} aria-label={"Statement "+(i+1)+(r[1]===answers[i]?", matched":"")} aria-pressed={page===i} onClick={()=>go(i)}>{i+1}{r[1]===answers[i]?" ✓":""}</button>)}</div>
    <h3 ref={statement} tabIndex={-1} aria-live="polite">{prompt}</h3>
    <Choices name={title} items={labels} index={answer} choose={i=>{const a=answers.slice();a[page]=i;set(a)}}/>
    <div className="ins-story" role="status">{answer===undefined?"Choose the best match.":ok?"Matched. "+yes:"Try again. "+no}</div>
    {ok&&<button type="button" className="ins-next" onClick={move}>{total===rows.length?"Match again":"Next statement"}</button>}
  </section>;
}
function Patterns(){
  const [i,choose]=useState(0),p=patterns[i];
  return <>
    <h2>Sending and receiving</h2>
    <div className="ins-panel ins-patterns">
      <Choices name="Compare insulin patterns" items={patterns.map(p=>p[0])} index={i} choose={choose}/>
      <div className="ins-pair">
        <div>
          <svg viewBox="0 0 250 164" role="img" aria-label={"Insulin supply. "+p[1]}>
            <defs>
              <radialGradient id="ins-cyt"><stop stopColor="#417a90"/><stop offset=".9" stopColor="#183c52"/><stop offset="1" stopColor="#5a94ae"/></radialGradient>
              <radialGradient id="ins-dot" cx=".35" cy=".3" r=".72"><stop stopColor="#ffecb9"/><stop offset=".6" stopColor="#edb956"/><stop offset="1" stopColor="#9b5f23"/></radialGradient>
            </defs>
            <ellipse cx="67" cy="82" rx="51" ry="61" fill="url(#ins-cyt)"/>
            <ellipse cx="53" cy="83" rx="25" ry="29" fill="#112442" stroke="#7292b1" strokeWidth="2"/>
            {[32,49,67,84,103,119,130].map((y,j)=><circle key={j} cx={j%2?89:78} cy={y} r="5" fill="url(#ins-dot)" opacity={i===0 ? 0.16 : 1}/>)}
            <path d="M126 82H226m-10-9 10 9-10 9" stroke="#75989d" strokeWidth="2" fill="none"/>
            {[[137,64],[165,38],[199,51],[169,104],[138,123],[213,120]].map(([x,y],j)=><circle key={x} cx={x} cy={y} r="9" fill="url(#ins-dot)" opacity={j<[1,6,3][i]?1:0}/>)}
          </svg>
          <small>Beta cell output</small><strong>{p[1]}</strong>
        </div>
        <div>
          <svg viewBox="0 0 250 164" role="img" aria-label={"Muscle cell. "+p[2]}>
            <rect x="17" y="67" width="217" height="81" rx="37" fill="#123d40" stroke="#477e7a" strokeWidth="2"/>
            {[80,95,110,125,140].map(y=><path key={y} stroke="#2b565e" strokeWidth="2" d={"M45 "+y+"h155"}/>)}
            {[69,125,181].map((x,j)=><g key={j} transform={"translate("+x+" 0)"}>
              <path d="M-13 43Q0 70 13 43M0 56V82" stroke="#8accea" strokeWidth="8" strokeLinecap="round" fill="none"/>
              <circle cx="0" cy="36" r="9" fill="url(#ins-dot)" opacity={i===0?0:1}/>
              <path d="M0 92v30m-7-7 7 7 7-7" stroke="#91ffde" strokeWidth="4" fill="none" opacity={i===0 ? 0.12 : j===1 ? 0.8 : 0.25}/>
            </g>)}
          </svg>
          <small>At the muscle</small><strong>{p[2]}</strong>
        </div>
      </div>
      <p role="status">{p[3]}</p>
      <small>Gold dots represent insulin. Arrows show signaling inside muscle. These are examples, not measured levels or a fixed sequence.</small>
    </div>
    <h2>Which process changed?</h2>
    <Match rows={compare} labels={["Supply","Response","Both"]} title="Match the mechanism"/>
  </>;
}

function Pharmacy(){
  const [selection,set]=useState(null), low=selection??0;
  return <>
    <h2>What can change</h2>
    <div className="ins-panel ins-grid">
      <svg viewBox="0 0 470 300" role="img" aria-label={low?"Glucose falls below the shaded goal range.":"Glucose falls into the shaded goal range."}>
        <rect x="24" y="123" width="426" height="70" rx="6" fill="#18403d"/>
        <path d="M24 123H450M24 193H450" stroke="#72b8a8" strokeDasharray="4 5"/>
        <text x="32" y="165" fontSize="19" fill="#beeadf">Goal range</text>
        <text x="25" y="31" fontSize="19" fill="#c9dbdf">Blood glucose</text>
        <path key={low} className={selection===null?"ins-curve":"ins-curve is-changed"} pathLength="1" d={low?"M32 65C165 23 218 82 292 177S372 226 435 249":"M32 65C165 23 210 164 300 162S365 131 435 156"} stroke={low?"#ffbd84":"#8be4c7"} strokeWidth="5" strokeLinecap="round" fill="none"/>
        <circle cx="435" cy={low?249:156} r="7" fill={low?"#ffbd84":"#8be4c7"}/>
        <text x="32" y="284" fontSize="19" fill="#c9dbdf">Time →</text>
        <text x="436" textAnchor="end" y={low?282:112} fontSize="20" fill={low?"#ffbd84":"#8be4c7"}>{low?"Below range":"In range"}</text>
      </svg>
      <div className="ins-side">
        <Choices name="Compare glucose patterns" items={["In range","Below range"]} index={low} choose={set}/>
        <p role="status">{low?"Glucose can fall too low. Shaking, sweating or confusion can be clues, though some people have few warning signs. Jordan’s low-glucose plan comes from his clinician.":"Insulin can lower glucose effectively. Here glucose moves into an individual goal range. Select Below range to see why lowering it further isn’t always better."}</p>
        <small>Illustrative curves only. The shaded band is personal to the example.</small>
      </div>
    </div>
    <p>Clinicians have used insulin for many years. Some people gain weight while using it. Injections and pumps can also bring new equipment and routines to learn. Jordan’s pharmacist gives him time to talk through each concern.</p>
    <h2>In Jordan’s own words</h2>
    <p>Match each reply to the topic the pharmacist is checking. Each reply describes a different part of the conversation.</p>
    <Match rows={follow} labels={["Device and timing","Low glucose","Storage"]} title="Match the teach-back"/>
    <aside className="ins-caution">The Drug Library examples below are separate products. Neither identifies Jordan’s prescription. Storage, timing and device instructions can differ.</aside>
  </>;
}
export default function Activity({id}){
  return <div className="ins-lab">
    {id==="signal"?<Signal/>:id==="response"?<Patterns/>:<Pharmacy/>}
    <details className="rs-details"><summary>Key terms for this lesson</summary>
      <dl>{terms[id].map(([term,meaning])=><div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl>
    </details>
  </div>;
}
