type ShareReturnTrackProps = {
  progress: number;
  direction?: 'sell' | 'return';
  ticker: string;
  label: string;
};

const ink = '#152f2c';

// Draw inside an SVG. Progress runs from 0 to 1 for either direction.
export function ShareReturnTrack({progress, direction = 'sell', ticker, label}: ShareReturnTrackProps) {
  const phase = Math.max(0, Math.min(1, progress));
  const isSale = direction === 'sell';
  const x = 270 + 540 * (isSale ? phase : 1 - phase);
  const y = 770 - 100 * Math.sin(phase * Math.PI);
  const angle = (isSale ? 1 : -1) * (8 - 16 * Math.sin(phase * Math.PI));
  const tickerSize = Math.min(51, 210 / Math.max(1, ticker.length) * 1.45);

  return (
    <g>
      <path d="M192 843Q540 455 894 843" fill="none" stroke="#d4ae6e" strokeWidth="6" strokeDasharray="19 13" opacity=".75" />
      <path d={isSale ? 'M853 810l41 33-44 11' : 'M237 810l-45 33 44 11'} fill="none" stroke="#d4ae6e" strokeWidth="8" strokeLinejoin="round" />
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(.8)`}>
        <path d="M-138-81h242l39 25v149h-281Z" fill={ink} opacity=".26" transform="translate(9 12)" />
        <path d="M-138-81h242l33 26v142h-275Z" fill="#f6dda7" stroke={ink} strokeWidth="5" strokeLinejoin="round" />
        <path d="M104-81v25h32M-112-51H65M-111 58H108" fill="none" stroke="#997849" strokeWidth="3" />
        <g textAnchor="middle" fontFamily="Head, PingFang SC, sans-serif" fontWeight="750" fill={ink}>
          <text x="0" y="-15" fontSize="27">{label}</text>
          <text x="0" y="39" fontSize={tickerSize}>{ticker}</text>
        </g>
      </g>
    </g>
  );
}
