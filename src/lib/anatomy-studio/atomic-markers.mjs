// The source GLBs continue their particle names after Z with AA, AB, AC…
export function markers(prefix,count){
 return Array.from({length:count},(_,index)=>{
  let suffix='';
  for(let n=index+1;n>0;n=Math.floor((n-1)/26)){
   suffix=String.fromCharCode(65+(n-1)%26)+suffix;
  }
  return prefix+suffix;
 });
}
