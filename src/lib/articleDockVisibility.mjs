// A shared reading-position signal for bookmark and Nicole launchers.
export function observeArticleDocks(win,doc,onChange){
 const modulePage=doc.querySelector('[data-module-page]');
 const articleBody=modulePage?null:doc.querySelector('.publication-body');
 if(!modulePage&&!articleBody){onChange({active:false,visible:true});return()=>{};}
 let frame,poll,last;
 const settled=()=>{const intro=articleBody&&win.__nasComputingReveal;return !intro||(intro.isSettled?intro.isSettled():intro.status().finished);};
 function measure(){
  frame=undefined;
  // The respiratory journey swaps lessons without changing the pathname.
  const reading=articleBody||modulePage?.querySelector('[data-module-reading]');
  const ready=settled(), visible=ready&&Boolean(reading&&reading.getBoundingClientRect().top<=96);
  if(last!==visible){last=visible;onChange({active:true,visible});}
  if(ready&&poll!==undefined){win.clearInterval(poll);poll=undefined;}
 }
 const schedule=()=>{if(frame===undefined)frame=win.requestAnimationFrame(measure);};
 const observer=new win.ResizeObserver(schedule);
 observer.observe(modulePage||articleBody);
 const page=articleBody?.closest('.publication-page');
 if(page)observer.observe(page);
 const lessonChanges=modulePage?new win.MutationObserver(schedule):null;
 lessonChanges?.observe(modulePage,{childList:true,subtree:true});
 win.addEventListener('scroll',schedule,{passive:true});win.addEventListener('resize',schedule);win.addEventListener('pageshow',schedule);doc.addEventListener('visibilitychange',schedule);
 measure();if(!settled())poll=win.setInterval(measure,100);
 return()=>{observer.disconnect();lessonChanges?.disconnect();win.removeEventListener('scroll',schedule);win.removeEventListener('resize',schedule);win.removeEventListener('pageshow',schedule);doc.removeEventListener('visibilitychange',schedule);if(frame!==undefined)win.cancelAnimationFrame(frame);if(poll!==undefined)win.clearInterval(poll);};
}
