type AnalogClockProps = {
  x: number;
  y: number;
  r?: number;
  hour: number;
  minute?: number;
  t?: number;
  goldFace?: boolean;
};

const ink = '#152f2c';
const cream = '#fff1cd';
const gold = '#f0bc65';

// Place inside an SVG. Pass elapsed seconds as t to animate the accent hand.
export function AnalogClock({
  x, y, r = 115, hour, minute = 0, t = 0, goldFace = false,
}: AnalogClockProps) {
  const ticks = Array.from({length: 12}, (_, index) => index);

  return (
    <g transform={`translate(${x} ${y}) scale(${r / 110})`}>
      <circle cy="8" r="115" fill={ink} opacity=".36" />
      <circle r="116" fill={goldFace ? '#f0bd70' : '#86a397'} stroke={ink} strokeWidth="5" />
      <circle r="102" fill="#24453e" stroke={ink} strokeWidth="3" />
      {ticks.map((tick) => {
        const quarterHour = tick % 3 === 0;
        return (
          <path
            key={tick}
            d={quarterHour ? 'M0-92v18' : 'M0-91v8'}
            stroke={cream}
            strokeWidth={quarterHour ? 5 : 3}
            transform={`rotate(${tick * 30})`}
            strokeLinecap="round"
          />
        );
      })}
      <path d="M0 9v-67" stroke={cream} strokeWidth="8" transform={`rotate(${hour * 30 + minute * 0.5})`} strokeLinecap="round" />
      <path d="M0 8v-86" stroke={cream} strokeWidth="5" transform={`rotate(${minute * 6})`} strokeLinecap="round" />
      <path d="M0 15v-92" stroke="#e59b6a" strokeWidth="3" transform={`rotate(${t * 27})`} strokeLinecap="round" />
      <circle r="7" fill={gold} />
    </g>
  );
}
