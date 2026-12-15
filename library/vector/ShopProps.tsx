/** Original SVG props. Keep the merchandise and the premises on independent paths. */
const ink = '#142445';
const gold = '#ffc448';
const light = '#fff3cf';

export function PropertyKey({metal = gold}: {metal?: string}) {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-27 -36H180L211 -5L188 25H171L162 10H143L132 29H112L101 13H85L73 29H-24Z"
      fill="#ad5c20" stroke={ink} strokeWidth={7}/>
    <path d="M-25 -35H178L206 -8L187 15H173L164 4H140L128 21H113L104 5H83L70 21H-24Z" fill={metal}/>
    <path d="M5 -22H165" stroke="#fffaf0" strokeWidth={7}/>
    <circle cx={-42} cy={-4} r={78} fill="#b86022" stroke={ink} strokeWidth={6}/>
    <circle cx={-43} cy={-12} r={72} fill={metal} stroke={light} strokeWidth={5}/>
    <circle cx={-45} cy={-11} r={55} fill="none" stroke="#e28c2e" strokeWidth={6}/>
    <circle cx={-64} cy={-11} r={17} fill={ink} stroke={light} strokeWidth={4}/>
    <path d="M-36 -43L-9 -19L-16 -19V5H-28V-10H-40V5H-53V-19Z" fill="#ac5320"/>
  </g>;
}

export function HangingCoat({fabric = '#e84230'}: {fabric?: string}) {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-12 -75C-30 -120 45 -119 17 -80L0 -65V-46L118 8Q137 22 111 26H-111Q-137 22 -118 8L0 -46"
      fill="none" stroke={ink} strokeWidth={9}/>
    <path d="M-10 -77C-23 -115 39 -113 13 -81L0 -65V-46L112 9" fill="none" stroke={light} strokeWidth={3}/>
    <path d="M-44 -31L-123 3L-178 163L-113 189L-76 95L-92 270Q0 295 92 270L76 95L113 189L178 163L123 3L44 -31L0 -6Z"
      fill={fabric} stroke={ink} strokeWidth={7}/>
    <path d="M-44 -31L-70 13L-40 19L-53 43L0 115L54 43L40 19L70 13L44 -31L0 -6Z"
      fill="#fff1c4" stroke={ink} strokeWidth={5}/>
    <path d="M-44 -31Q0 16 44 -31L0 79Z" fill={ink}/>
    <path d="M0 98V277" stroke={ink} strokeWidth={5}/>
    {[119,172,225].map(y => <circle key={y} cx={19} cy={y} r={8} fill={gold} stroke={ink} strokeWidth={3}/>)}
    <path d="M-66 197L-33 177M66 197L33 177" stroke={ink} strokeWidth={6}/>
    <path d="M-161 143L-110 164M161 143L110 164" stroke={light} strokeWidth={6}/>
    <path d="M-119 12L-139 88L-97 35Z" fill="white" fillOpacity={0.33}/>
    <path d="M66 83L62 241L-84 261L-90 270Q0 294 89 269Z" fill={ink} fillOpacity={0.24}/>
  </g>;
}
