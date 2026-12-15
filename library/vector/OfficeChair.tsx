/** Side view desk chair. Origin at floor centre. Fits x ±212, y −396…0.
 * Roll in world units. The angled spoke marks rotate with the caster hubs.
 * Keep the back tilt within the physical stops while preserving the seat height. */
export function OfficeChair({
  roll = 0,
  recline = 0,
  fabric = "#eb513b",
  trim = "#952c3d",
  ink = "#182038",
}: {
  roll?: number;
  recline?: number;
  fabric?: string;
  trim?: string;
  ink?: string;
}) {
  const lean = -Math.max(0, Math.min(12, recline));
  return (
    <g
      stroke={ink}
      strokeWidth={7}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g fill="#627997">
        <path d="M-14 -152H17V-43L111 -31V-19L3 -32L-108 -19V-32L-14 -43Z" />
        <path d="M-18 -154H21V-96H-18Z" fill="#ccdcea" />
        <path d="M-17 -79H21V-45H-17Z" fill={ink} />
        <path d="M-10 -49L35 -24H8L-11 -32Z" fill="#b5d1d9" />
        {[-105, 20, 108].map((x) => (
          <g key={x} transform={"translate(" + x + " -15)"}>
            <circle r={12} fill={ink} />
            <g transform={"rotate(" + ((roll / 15) * 180) / Math.PI + ")"}>
              <circle r={6} fill="#cedbe2" stroke="none" />
              <path d="M0 0V-7" strokeWidth="3" />
            </g>
          </g>
        ))}
      </g>
      <path d="M-103 -151L-98 -236H20V-221H-80V-148Z" fill="#4a596e" />
      <g transform={"rotate(" + lean + " -90 -170)"}>
        <path
          d="M-28 -144H-110Q-123 -144 -124 -163L-120 -273H-99L-96 -170H-28Z"
          fill="#576f91"
        />
        <path
          fill={trim}
          d="M-116 -187Q-135 -221 -143 -345Q-147 -377 -115 -377L-83 -377Q-67 -369 -65 -344L-57 -216Q-53 -182 -87 -181Z"
        />
        <path
          fill={fabric}
          d="M-92 -186Q-109 -207 -119 -344Q-123 -373 -100 -376H-83Q-67 -373 -65 -344L-50 -219Q-45 -187 -68 -184Z"
        />
        <path
          d="M-105 -341Q-106 -360 -88 -360"
          stroke="#ffcca3"
          fill="none"
          strokeWidth={5}
        />
        {[-314, -278, -242].map((y) => (
          <path
            key={y}
            d={"M-100 " + y + "l32 -1"}
            stroke={trim}
            strokeWidth={4}
          />
        ))}
      </g>
      <path
        fill={trim}
        d="M-110 -149Q-121 -174 -95 -185Q-71 -194 -33 -188L101 -196Q138 -196 142 -166Q149 -142 123 -137L-85 -136Q-105 -136 -110 -149Z"
      />
      <path
        fill={fabric}
        d="M-110 -160Q-126 -185 -99 -189Q-71 -196 -33 -188L101 -196Q142 -199 142 -166Q141 -157 125 -156L-90 -152Q-110 -151 -110 -160Z"
      />
      <path
        d="M64 -183L108 -185Q124 -185 126 -172"
        fill="none"
        stroke="#ffd99c"
        strokeWidth={6}
      />
      <path fill="#8298ae" d="M-37 -169H-19V-232H-37Z" />
      <rect x="-84" y="-245" width="151" height="23" rx="11" fill="#43516b" />
      <path d="M-66 -236H40" stroke="#a1bfd5" strokeWidth={4} />
      <path d="M20 -130L54 -107H84" fill="none" />
    </g>
  );
}
