import { useId } from 'react';

// Original vector study: fixed lids and clipped globes; only the iris and pupil translate.
export default function Eyes({ displacement }) {
  const id = useId();
  const insets = [0, 1];
  const aperture = 'M17 83 Q60 37 112 50 Q144 55 167 80 Q129 112 84 113 Q44 111 17 83Z';
  const rayCount = 58;
  return (
    <svg viewBox="0 0 383 153" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={id+'cast'} cx=".51" cy=".47" r=".53"><stop stopColor="#584137" stopOpacity=".7"/><stop offset="1" stopColor="#16141b" stopOpacity="0"/></radialGradient>
        <linearGradient id={id+'sclera'} x1="80" y1="48" x2="80" y2="119" gradientUnits="userSpaceOnUse"><stop stopColor="#68534f"/><stop offset=".37" stopColor="#a88e83"/><stop offset=".7" stopColor="#e3c5af"/><stop offset="1" stopColor="#93726a"/></linearGradient>
        <radialGradient id={id+'iris'}><stop stopColor="#362925"/><stop offset=".37" stopColor="#7d5235"/><stop offset=".67" stopColor="#a98861"/><stop offset=".84" stopColor="#553d30"/><stop offset="1" stopColor="#1f1b22"/></radialGradient>
        <linearGradient id={id+'lid'} x1="79" y1="51" x2="79" y2="109" gradientUnits="userSpaceOnUse"><stop stopColor="#805b51"/><stop offset=".56" stopColor="#2e2529"/><stop offset="1" stopColor="#c48773"/></linearGradient>
        <clipPath id={id+'aperture'}><path d={aperture}/></clipPath>
      </defs>
      <rect x="0" y="0" width="383" height="153" fill={'url(#'+id+'cast)'}/>
      {insets.map((side) => (
        <g key={side} transform={side === 0 ? 'translate(10 1)' : 'translate(373 1) scale(-1 1)'}>
          <path d="M10 64 Q56 21 111 30 Q140 34 168 56 Q137 43 111 44 Q58 33 10 64Z" fill="#76554b" opacity=".5"/>
          <path d="M16 74 Q54 30 112 42 Q141 47 166 65" stroke="#aa7c66" strokeOpacity=".4" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M15 84 Q50 129 106 123 Q146 120 169 83" stroke="#89574f" strokeOpacity=".37" strokeWidth="3"/>
          <path d={aperture} fill={'url(#'+id+'sclera)'} stroke="#0d0d13" strokeWidth="5"/>
          <g clipPath={'url(#'+id+'aperture)'}>
            <path d="M161 72 Q165 78 169 81 Q155 89 149 92 Q148 81 161 72Z" fill="#bd857e" opacity=".64"/>
            <g transform={`translate(${92 + (side === 0 ? displacement : -displacement)} 80)`}>
              <circle r="34" fill="#0f1016"/>
              <circle r="32" fill={'url(#'+id+'iris)'}/>
              {Array.from({ length: rayCount }, (_, i) => {
                const a = i * 360 / rayCount;
                return <path key={i} transform={`rotate(${a})`} d={`M0 ${-14-i%5} Q${(i%3)-1} -24 ${1-i%4} ${-29+(i%3)}`} stroke={i%3 === 0 ? '#e0b889' : i%2 === 0 ? '#533f36' : '#c8986f'} opacity={.29 + (i%4)*.09} strokeWidth={i%5 === 0 ? 1.05 : .52}/>;
              })}
              <circle r="14" fill="#0b0c15" stroke="#825f48" strokeWidth="1.1"/>
              <ellipse cx={side === 0 ? -10 : 10} cy="-12" rx="6.5" ry="3.5" fill="#fff4dd" opacity=".79"/>
              <circle cx={side === 0 ? 3 : -3} cy="7" r="1.5" fill="#d7baa8" opacity=".49"/>
            </g>
            <path d="M16 83 Q59 37 112 50 Q144 55 167 80" stroke="#231a1e" strokeOpacity=".4" strokeWidth="16"/>
          </g>
          <path d={aperture} stroke={'url(#'+id+'lid)'} strokeWidth="2.2"/>
          <path d="M18 82 Q61 34 112 49 Q143 54 165 78" stroke="#0b0c12" strokeWidth="3.5" strokeLinecap="round"/>
          <path d="M38 103 Q79 120 116 107" stroke="#e3a68d" strokeWidth="1" strokeOpacity=".45" strokeLinecap="round"/>
        </g>
      ))}
    </svg>
  );
}
