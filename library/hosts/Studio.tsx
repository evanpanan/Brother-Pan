import type { ReactNode } from 'react';
import { useId } from 'react';
/** Local viewBox 0 0 540 540. Face, iris, lid, forearm and fingers are articulated.
 * The elbow is a hinge and the cuff and hand share the wrist space. */
const ink = '#16171e',
  skin = '#ffd2ac',
  tan = '#f1a479',
  chalk = '#fff5e7',
  blue = '#c7dfff';
const curve = (d: string, c = 'none', s = ink, w = 3.4) => (
  <path d={d} stroke={s} fill={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);
const el = (x: number, y: number, r: number, h: number, c: string, s = 'none', w = 3) => (
  <ellipse cx={x} cy={y} rx={r} ry={h} fill={c} stroke={s} strokeWidth={w} />
);
const pivot = (x: number, y: number, a: number, child: ReactNode) => (
  <g transform={'rotate(' + a + ' ' + x + ' ' + y + ')'}>{child}</g>
);
function shine(id: string, a: string, b: string) {
  return (
    <linearGradient id={id} x2="0.62" y2="0.88">
      <stop stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
}
export function Studio({
  who,
  f = 0,
  talk = 0,
  look = 0,
  nod = 0,
  arm = 0,
  mood = 0,
  gesture = 'open',
}: {
  who: 'M' | 'F';
  f?: number;
  talk?: number;
  look?: number;
  nod?: number;
  arm?: number;
  mood?: number;
  gesture?: 'point' | 'open' | 'rest' | 'pinch';
}) {
  const m = who === 'M',
    id = 'cast' + useId().replace(/[^a-z0-9]/gi, ''),
    paint = (k: string) => 'url(#' + id + k + ')',
    shirt = paint('s'),
    face = paint('f'),
    hair = paint('h');
  const pulse = (f + (m ? 13 : 64)) % 131,
    blink = Math.min(1, Math.abs(pulse - 71) / 3.4),
    worry = Math.max(0, -mood);
  const eye = (x: number, y: number, w: number, h: number) => (
    <>
      {blink > 0.2 ? (
        <>
          {!m && el(x + 4, y + 1, w + 4, h, '#fffcf5')}
          {el(x + look * 3, y, w, h * blink, '#08090c')}
          {blink > 0.7 && el(x - 3.3 + look * 3, y - 5, 2.85, 3.37, 'white')}
        </>
      ) : null}
      {curve(
        'M' +
          (x - (m ? 23 : 9)) +
          ' ' +
          (y - 2 + (1 - blink) * 6) +
          ' q' +
          (m ? '15 ' : '9 ') +
          (-22 * blink + 7) +
          ' ' +
          (m ? 31 : 28) +
          ' ' +
          (-7 * blink + (m ? 0 : 6)),
        'none',
        '#0c0c0d',
        3.45,
      )}
    </>
  );
  const lips = (x: number, y: number) => (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + (m ? -5 : 6) + ')'}>
      {talk > 0.11 ? (
        <g transform={'scale(' + (1 - 0.24 * talk) + ' ' + (0.47 + talk * 0.78) + ')'}>
          {curve('M-16 -2 Q0 4 16 -3 Q12 15 0 15 Q-11 15 -16 -2Z', '#73292c', '#762f22', 2.2)}
          {curve('M-10 9 Q0 4 10 9 Q1 18 -10 9', '#ff9281', 'none')}
          {curve('M-12 0 Q0 4 12 0 Q5 7 -10 4', '#fff', 'none')}
        </g>
      ) : (
        curve('M-16 0 Q2 ' + (10 + 6 * mood) + ' 16 -1', 'none', '#8b361e', 3.5)
      )}
    </g>
  );
  const male = (
    <>
      {curve(
        'M200 122 Q235 84 309 91 Q375 96 359 173 Q388 155 374 202 Q369 219 359 219 Q352 264 315 277 Q271 287 224 230 C178 244 160 168 201 181Z',
        face,
      )}
      {curve(
        'M222 214 Q190 234 187 192 Q183 236 224 229 Q269 286 316 276 Q335 269 347 248 Q312 287 258 253Z',
        '#f7b588',
        'none',
      )}
      {curve('M191 195 Q202 184 211 207 M365 184 Q373 180 366 202', 'none', tan, 3)}
      {curve(
        'M181 189 Q154 178 160 143 L153 157 Q149 142 158 123 L151 130 Q152 101 178 82 L166 88 Q172 61 216 47 L204 48 Q224 24 261 31 L253 25 Q288 10 318 42 Q344 42 358 66 L345 62 Q379 80 382 111 L375 104 Q386 132 375 157 L374 144 Q371 164 359 171 L358 143 Q356 159 352 160 L339 125 L341 156 L323 131 L328 153 L306 136 Q310 162 305 171 L283 143 L289 163 Q265 144 252 127 L257 158 L230 134 L236 160 L221 148 L217 168 L226 211 Q211 169 181 183Z',
        hair,
        '#101117',
        2,
      )}
      {curve(
        'M184 88 Q202 62 235 55 Q203 59 184 88 M265 35 Q314 44 333 84 Q319 43 265 35 M165 135 Q169 115 193 101 Q173 105 165 135',
        '#363843',
        'none',
      )}
      {pivot(
        256,
        161,
        worry * -14 + mood * 3,
        curve('M231 166 Q245 144 280 158 Q284 167 271 162 Q250 158 231 166Z', '#08080b', '#08080b', 2),
      )}
      {pivot(
        332,
        150,
        11 * worry,
        curve('M317 156 Q331 136 349 143 L350 150 Q335 146 319 159Z', '#07080a', '#07080a', 2),
      )}
      {eye(271, 186, 8, 13)}
      {eye(339, 179, 7.2, 12.5)}
      {curve('M310 190 L319 213 L308 216')}
      {lips(308, 235)}
    </>
  );
  const female = (
    <>
      {curve(
        'M153 314 Q171 271 166 186 Q165 78 237 35 Q288 9 314 29 Q395 20 406 165 Q406 257 446 358 Q463 433 408 451 L150 470 Q107 387 153 314Z',
        hair,
      )}
      {curve('M166 320 Q203 236 192 169 L367 141 Q348 247 420 363Z', '#2e2222', 'none')}
      {curve(
        'M152 327 Q188 272 184 190 M368 100 Q397 175 391 235 Q389 265 425 337',
        'none',
        '#765042',
        5,
      )}
      {curve(
        'M198 153 Q220 67 278 77 Q340 80 344 195 C359 152 390 179 377 206 Q362 237 330 222 Q312 252 269 260 Q235 262 211 228 Q204 220 201 201 C180 191 180 138 198 153Z',
        face,
      )}
      {curve('M350 202 Q356 182 369 193 M194 177 L196 190', 'none', tan, 3)}
      {curve(
        'M206 102 Q182 145 201 192 Q202 141 223 112 M341 114 Q373 161 333 218 Q345 182 341 114',
        '#382520',
        'none',
      )}
      {curve(
        'M221 71 Q264 33 291 66 Q260 48 221 71 M265 44 Q294 36 296 62 Q287 43 265 44 M294 59 Q329 31 360 97 Q328 49 294 59',
        '#25191b',
        'none',
      )}
      {curve('M276 81 L287 64 L281 82', skin, 'none')}
      {pivot(231, 124, worry * 12, curve('M214 123 Q230 114 244 131', 'none', '#09090c', 4.2))}
      {pivot(303, 140, -worry * 10, curve('M280 132 C293 147 310 136 324 149', 'none', '#09090c', 4.5))}
      {eye(223, 162, 8.3, 12.7)}
      {eye(289, 175, 9.2, 13.4)}
      {curve('M214 154 l-4 -4 M314 173 l5 -3 M250 178 Q245 187 240 192 Q241 197 247 199')}
      {lips(255, 218)}
    </>
  );
  const a = Math.max(-1, Math.min(1, arm)),
    sw = gesture === 'rest' ? 1 : 0;
  const palm = m ? (
    <>
      {curve(
        'M218 394 C225 351 234 366 245 342 C250 326 265 335 260 351 Q243 380 277 373 L305 368 Q323 365 317 379 Q342 374 329 392 Q338 403 293 415 Q278 421 248 423 L235 433Z',
        face,
      )}
      {curve('M317 379 Q293 388 271 391 M329 392 Q311 401 278 404', 'none', ink, 2.7)}
      {gesture === 'point' && curve('M294 371 L353 349 Q370 347 359 361 L308 384', skin)}
    </>
  ) : (
    <>
      {curve(
        'M161 366 L159 353 Q107 337 87 310 Q79 299 92 299 Q91 285 109 291 L150 311 Q119 277 141 281 Q149 282 160 300 Q196 316 191 361 Z',
        face,
      )}
      {curve('M93 299 L129 322 M112 311 Q125 328 145 326 Q164 324 175 333', 'none', ink, 2.6)}
      {gesture === 'point' && curve('M131 302 L84 274 Q70 267 75 281 L113 311', skin)}
      {gesture === 'pinch' && curve('M129 324 Q96 286 134 284 L157 301 Q136 300 135 315', skin)}
    </>
  );
  const top = m ? (
    <>
      {curve(
        'M183 407 Q139 416 128 465 L119 464 Q124 337 166 311 Q188 298 224 285 L246 258 L311 274 L332 296 Q395 311 401 365 L423 455 Q424 519 290 516 L179 504Z',
        shirt,
      )}
      {curve(
        'M121 464 Q147 367 165 350 Q202 379 196 407 L138 479 M375 350 Q363 430 360 444 Q379 431 420 458 L416 470 L318 484Z',
        '#a5c1e4',
        'none',
      )}
      {curve('M176 327 Q206 349 205 410 M379 342 Q352 428 352 449 M288 322 Q296 416 289 476')}
      {curve(
        'M224 286 L245 257 L284 281 L313 273 Q338 282 329 327 L309 310 L289 323 L270 308 L248 326Z',
        '#dfedff',
      )}
      {[342, 434].map((y) => (
        <g key={y}>{el(301, y, 4, 4, ink)}</g>
      ))}
      {curve(
        'M318 351 Q332 335 339 342 Q345 350 326 353 M331 345 L320 362 M346 352 Q341 348 337 357 Q339 362 348 351 Q341 365 352 355 L355 351 L352 359 Q363 345 360 356 Q358 363 366 355',
        'none',
        '#122754',
        2.6,
      )}
    </>
  ) : (
    <>
      {curve(
        'M144 430 Q144 308 200 290 L238 279 L325 279 Q399 290 400 361 L420 469 Q412 536 182 499Z',
        shirt,
      )}
      {curve(
        'M184 413 Q221 368 217 312 Q207 440 241 460 Q324 464 363 353 L378 421 L409 445 L411 479 L176 490Z',
        '#f5e1ca',
        'none',
      )}
      {curve('M372 320 Q345 358 330 446')}
      {curve(
        'M285 371 Q304 370 315 347 Q322 334 340 346 Q332 373 300 377 Q287 379 285 371Z',
        '#ed2219',
      )}
      {curve(
        'M315 348 Q316 333 326 335 Q333 336 333 325 Q342 317 337 337 Q347 342 339 350 Q335 341 331 348 Q326 336 315 348Z',
        '#83b727',
      )}
      {curve('M298 371 Q312 364 319 349', 'none', chalk, 2.4)}
    </>
  );
  const neck = (
    <>
      {curve(
        m
          ? 'M249 230 L247 276 Q267 304 290 321 Q322 284 313 280 L311 242Z'
          : 'M246 223 L248 282 L313 277 L306 222Z',
        face,
      )}
      {curve(
        m
          ? 'M248 267 Q287 298 314 294 L312 251 L249 244Z'
          : 'M249 258 Q277 270 308 248 L305 227 L248 223Z',
        '#f5ab7f',
        'none',
      )}
      {!m && (
        <>
          {curve(
            'M231 261 Q236 249 251 256 L251 265 Q282 278 309 263 L309 247 Q334 248 330 277 Q342 302 293 310 Q244 314 230 290Z',
            chalk,
          )}
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              {curve(
                'M' + (241 + i * 12.5) + ' ' + (273 + 6 * Math.sin(i * 0.5)) + ' l' + (i - 3) + ' 15',
                'none',
                '#ecc7a3',
                2.8,
              )}
            </g>
          ))}
        </>
      )}
    </>
  );
  const forearm = pivot(
    m ? 155 : 161,
    m ? 471 : 456,
    (m ? -1 : 1) * (a * 13 - 13 * sw),
    <>
      {m ? (
        <>
          {curve(
            'M120 441 Q137 422 191 407 L213 391 L243 438 L179 493 Q153 516 128 490 Q113 475 120 441',
            shirt,
            'none',
          )}
          {curve(
            'M136 439 Q150 415 190 409 L212 395 M242 438 L180 493 Q143 520 120 477 Q115 461 121 438',
          )}
          {palm}
          {curve('M191 407 L217 390 Q217 412 243 431 L239 441 L217 461 Q190 449 191 407Z', '#dbeaff')}
          {el(220, 443, 4, 4, ink)}
        </>
      ) : (
        <>
          {curve('M154 357 Q182 364 199 353 C232 428 201 504 158 501 Q106 500 125 414Z', shirt)}
          {palm}
          {curve('M154 354 Q176 374 202 351 L205 384 Q175 396 149 383Z', chalk, 'none')}
          {curve('M154 352 Q175 371 201 352 L208 385 M154 354 L148 384')}
          {[155, 168, 181, 194].map((x) => (
            <g key={x}>{curve('M' + x + ' 369 l-2 20', 'none', '#e9c59f', 3)}</g>
          ))}
        </>
      )}
    </>,
  );
  const right = (
    <>
      {curve(
        'M395 443 C369 420 342 463 295 460 L257 463 L260 510 Q410 529 420 469 L417 436Z',
        shirt,
        'none',
      )}
      {curve('M401 444 Q377 424 348 448 Q320 464 291 462 M420 442 Q436 521 289 516')}
      {curve('M' + (m ? '315' : '293') + ' 459 Q352 483 329 513 L270 512 L260 466Z', shirt)}
      {curve(
        'M286 474 C243 462 241 455 209 487 Q190 513 207 514 Q209 522 221 518 Q227 527 238 519 Q246 530 258 521 Q268 513 280 516 Q321 518 297 478Z',
        face,
      )}
      {curve(
        'M207 514 Q213 493 239 482 M221 518 Q228 497 250 491 M238 519 Q243 506 261 501',
        'none',
        ink,
        2.4,
      )}
      {m
        ? el(320, 504, 3.8, 3.8, ink)
        : [0, 1, 2].map((j) => (
            <g key={j}>{curve('M308 ' + (474 + 12 * j) + ' h16', 'none', '#e2bf9d', 3)}</g>
          ))}
    </>
  );
  return (
    <g>
      <defs>
        {shine(id + 's', m ? '#e7f3ff' : '#fffdf8', m ? blue : chalk)}
        {shine(id + 'f', '#ffe1c7', skin)}
        {shine(id + 'h', m ? '#2b2c33' : '#694638', m ? '#0d0d12' : '#422b26')}
      </defs>
      {!m && pivot(279, 252, nod * 0.75, female)}
      {top}
      {neck}
      {m && pivot(277, 250, nod, male)}
      {!m &&
        pivot(
          279,
          252,
          nod * 0.75,
          <g clipPath={'url(#' + id + 'face)'}>
            <defs>
              <clipPath id={id + 'face'}>
                <path d="M179 70 H385 V220 L310 248 Q270 278 225 255 L199 231Z" />
              </clipPath>
            </defs>
            {female}
          </g>,
        )}
      {forearm}
      {right}
    </g>
  );
}
/** Local viewBox 0 0 540 395. The paw and belly rest on the same baseline. */
export function Shiba({ f = 0, raise = 0 }: { f?: number; raise?: number }) {
  const g = '#df9038',
    o = '#edaa4f',
    l = '#ffe3b6',
    s = '#65402a',
    d = '#3a2519',
    h = Math.max(0, Math.min(1, raise)),
    b = Math.abs(((f + 43) % 138) - 68) < 3;
  return (
    <g>
      {pivot(
        392,
        258,
        Math.sin(f * 0.064) * 5 - 9 * h,
        <>
          {curve('M351 217 C391 89 519 126 534 221 Q547 320 433 334 L375 265Z', l, s)}
          {curve(
            'M370 227 Q432 147 474 211 L467 196 Q494 200 508 238 Q541 221 507 163 C578 321 419 347 402 285Z',
            o,
            'none',
          )}
        </>,
      )}
      {curve('M59 317 Q99 155 274 173 C429 160 472 266 459 349 Q451 383 320 371 L177 373Z', o, s)}
      {curve('M185 352 Q302 385 341 287 Q377 370 436 356 Q411 381 180 371Z', l, 'none')}
      {curve(
        'M371 213 Q323 215 319 280 Q321 367 407 362 L448 352 Q448 324 394 306 Q339 259 368 232',
        g,
        'none',
      )}
      {curve('M321 285 Q330 337 363 345 Q311 334 305 370 Q332 380 427 367 Q451 364 454 350', l, s)}
      {curve('M318 368 Q319 359 330 355 M333 369 Q335 359 344 356', 'none', s, 2)}
      {curve(
        'M40 286 Q43 169 138 157 Q256 127 256 326 Q260 399 107 379 Q32 373 6 365 Q-3 340 40 286Z',
        o,
        s,
      )}
      {curve('M48 216 Q42 281 109 338 Q195 284 229 240 L168 262 L190 189Z', l, 'none')}
      {curve(
        'M45 373 Q2 351 51 319 Q72 314 96 373 L95 387 Q55 395 45 373 M104 374 Q152 311 209 333 Q221 350 178 379 Q119 406 104 384Z',
        l,
        s,
        2.5,
      )}
      {curve(
        'M59 385 l-4 -17 M78 389 Q78 377 73 370 M117 388 l11 -17 M138 391 Q139 379 149 373',
        'none',
        s,
        2,
      )}
      {pivot(
        160,
        210,
        6 + 7 * Math.sin(f * 0.024) - 16 * h,
        <g transform={'translate(0 ' + (12 - 12 * h) + ')'}>
          {curve(
            'M59 90 Q73 -11 100 3 Q115 10 129 60 L166 72 Q227 -1 233 35 Q239 49 220 119 Q254 210 163 243 L118 270 L77 245 Q-4 169 59 90',
            o,
            s,
          )}
          {curve('M72 76 Q83 12 97 15 L117 66 M179 83 Q217 19 222 47 L211 113', '#83513a', 'none')}
          {curve(
            'M32 146 Q54 96 90 120 L108 147 L151 128 Q231 119 226 172 Q212 205 161 227 L129 254 Q37 219 32 146Z',
            l,
            'none',
          )}
          {curve(
            'M41 106 Q88 46 126 61 Q113 71 113 112 L91 97 Q51 92 41 106 M132 145 Q161 83 201 114 Q173 111 162 133 L137 153',
            g,
            'none',
          )}
          {curve(
            'M75 103 Q96 88 98 110 Q88 102 75 103 M144 121 Q166 96 179 117 Q165 112 144 121',
            l,
            'none',
          )}
          {[0, 1].map((i) => (
            <g key={i} transform={'translate(' + (90 + i * 64) + ' ' + (115 + i * 16) + ')'}>
              {b ? (
                curve('M-9 0 Q0 6 10 0', 'none', d)
              ) : (
                <>
                  {el(0, 0, 9, 8, d)}
                  {el(-3, -3, 2.6, 2.3, 'white')}
                </>
              )}
            </g>
          ))}
          {el(104, 177, 45, 29, '#ffedcc')}
          {curve('M77 157 Q85 143 105 154 Q114 162 99 176 Q82 182 77 157Z', '#2c2525', d, 2)}
          {curve('M95 177 L96 184 Q76 188 69 178 M96 184 Q126 197 139 180', 'none', d, 2.8)}
          {h > 0.56 && curve('M97 188 Q103 218 118 191Z', '#eb816a', s, 2)}
        </g>,
      )}
    </g>
  );
}
