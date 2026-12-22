// Dimensionless, equal boluses. Volume of distribution is held constant.
export const UNTIL=108;
export const USUAL=9;
export const SLOW=24;
export const doseTimes=interval=>[0,interval,interval*2,interval*3];

export function remaining(times, halfLife, time, before=false) {
  return times.reduce((total,start)=>
    total+((start<time||(!before&&start===time)) ? 2**((start-time)/halfLife) : 0),0);
}

// Each new dose adds a vertical step. Sample the decay between the steps.
export function trajectory(times, halfLife) {
  const points=[];
  for(let time=0;time<=UNTIL;time+=.5){
    if(times.includes(time)) points.push([time,remaining(times,halfLife,time,true)]);
    points.push([time,remaining(times,halfLife,time)]);
  }
  return points;
}
