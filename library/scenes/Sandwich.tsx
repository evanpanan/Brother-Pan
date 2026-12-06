// Original SVG artwork for the price pass-through episode. The build value runs from 0 to 1.
export function Sandwich({x,y,scale=1,build=1}:{x:number;y:number;scale?:number;build?:number}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#152f2c" strokeWidth="5" strokeLinejoin="round">
  <ellipse cx="3" cy="104" rx="190" ry="24" fill="#152f2c" opacity=".15" stroke="none"/>
  <path d="M-171 58 70 34l115 23-8 31Q7 117-169 92Z" fill="#c98d54"/>
  <path d={`M-169 ${55-22*(1-build)}Q-146 30-112 51q26-29 56-7 27-20 57-1 28-22 48-4 46-21 70 2 29-12 59 11l-5 13q-145 25-341 11Z`} fill="#648451"/>
  <path d={`M-156 ${42-48*(1-build)} 98 34l66 20-83 16-88-6-58 10Z`} fill="#cb6044"/>
  <g transform={`translate(0 ${-85*(1-build)})`}>
   <path d="M-179 40q19-62 66-80 61-29 147-27 78 2 146 100l-5 22q-146 34-348 9Z" fill="#d39553"/>
   <path d="M-174 38q24-57 67-73 123-64 223 3l58 63Q32 65-174 55Z" fill="#f2c67e"/>
   <path d="m-108 11 12-7m26-16 10-4m40 24 15 3m33-38 13 4m28 31 15-2m28 16 14 4" stroke="#ae713d" strokeWidth="4" strokeLinecap="round"/>
  </g>
 </g>;
}
