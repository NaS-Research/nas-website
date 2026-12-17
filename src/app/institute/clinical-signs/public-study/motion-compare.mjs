
export function setupMotionComparison(stage,layouts,conditions,change){
 const phone=matchMedia('(max-width:620px)');
 const state={layout:phone.matches?'single':'paired',condition:'normal'};let explicit=false;
 const apply=(animate=false)=>{
  layouts.querySelector(`[value="${state.layout}"]`).checked=true;
  conditions.querySelector(`[value="${state.condition}"]`).checked=true;
  conditions.hidden=state.layout!=='single';
  stage.dataset.layout=state.layout;stage.dataset.condition=state.condition;
  for(const figure of stage.querySelectorAll('figure[data-example]'))figure.hidden=state.layout==='single'&&figure.dataset.example!==state.condition;
  if(animate)change();
 };
 layouts.addEventListener('change',({target})=>{if(target.name==='layout'&&target.checked){explicit=true;state.layout=target.value;apply(true);}});
 conditions.addEventListener('change',({target})=>{if(target.name==='condition'&&target.checked){state.condition=target.value;apply(true);}});
 const sizeChanged=()=>{if(!explicit){state.layout=phone.matches?'single':'paired';apply(true);}};
 phone.addEventListener('change',sizeChanged);
 state.destroy=()=>phone.removeEventListener('change',sizeChanged);
 apply();
 return state;
}
