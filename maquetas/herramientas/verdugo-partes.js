// Cadena de verdad: eslabones alternos (uno de frente, otro de canto) a lo largo de una curva.
function chain(x0,y0,cx,cy,x1,y1,sz=6.5){
  const B=t=>[(1-t)**2*x0+2*(1-t)*t*cx+t*t*x1,(1-t)**2*y0+2*(1-t)*t*cy+t*t*y1];
  let len=0,prev=B(0);const pts=[[0,0]];
  for(let i=1;i<=60;i++){const q=B(i/60);len+=Math.hypot(q[0]-prev[0],q[1]-prev[1]);pts.push([i/60,len]);prev=q}
  const n=Math.max(2,Math.round(len/(sz*1.55)));let s='';
  for(let i=0;i<=n;i++){
    const d=i/n*len;let k=pts.findIndex(p=>p[1]>=d);if(k<1)k=1;
    const [ta,la]=pts[k-1],[tb,lb]=pts[k],t=ta+(tb-ta)*((d-la)/((lb-la)||1));
    const [x,y]=B(t),[xa,ya]=B(Math.max(0,t-.01)),[xb,yb]=B(Math.min(1,t+.01));
    const a=(Math.atan2(yb-ya,xb-xa)*180/Math.PI).toFixed(1),X=x.toFixed(1),Y=y.toFixed(1);
    s+=i%2
      ?`<rect x="${(x-sz).toFixed(1)}" y="${(y-2).toFixed(1)}" width="${sz*2}" height="4" rx="2" fill="#55555e" stroke="#1d1a1c" stroke-width="1.6" transform="rotate(${a} ${X} ${Y})"/>`
      :`<g transform="rotate(${a} ${X} ${Y})"><ellipse cx="${X}" cy="${Y}" rx="${sz}" ry="${sz*.62}" fill="none" stroke="#1d1a1c" stroke-width="5"/><ellipse cx="${X}" cy="${Y}" rx="${sz}" ry="${sz*.62}" fill="none" stroke="#6d6d77" stroke-width="2.4"/><path d="M${x-sz*.6} ${y-sz*.42} Q${X} ${y-sz*.75} ${x+sz*.6} ${y-sz*.42}" fill="none" stroke="#b9b9c4" stroke-width="1.2"/></g>`;
  }
  return s;
}
const P={
 thigh:`<path class="f skin" d="M142 260 C118 292 108 334 112 376 L152 382 C160 346 176 312 188 280 Z"/>
  <path class="skinSh" d="M142 270 C126 298 118 334 120 372 L132 374 C130 336 138 304 152 280 Z"/>
  <path class="skinSh" opacity=".7" d="M176 300 C168 322 162 344 158 368 L152 380 C152 352 160 326 170 300Z"/>
  <path class="skinHl" opacity=".6" d="M154 292 C146 312 142 330 142 348 C152 332 160 314 162 296Z"/>
  <path class="l" d="M130 304 C122 330 122 350 126 366 M162 294 C150 318 146 342 146 360 M150 350 C158 358 158 370 152 378"/>
  <path class="f skin" stroke-width="2.6" d="M124 368 C130 358 146 360 150 371 C146 382 130 382 124 368 Z"/><path class="skinHl" opacity=".7" d="M130 366 C136 362 142 363 145 367 C139 368 134 368 130 366Z"/>`,
 shin:`<path class="f skin" d="M118 368 C100 394 100 428 110 454 L146 454 C144 428 152 400 154 378 Z"/>
  <path class="skinSh" d="M118 378 C106 400 106 428 114 450 L124 450 C118 426 120 402 128 384 Z"/>
  <path class="skinHl" opacity=".55" d="M136 392 C132 410 132 428 136 444 C140 428 142 410 140 392Z"/>
  <path class="l" d="M142 392 C138 414 138 432 142 448 M114 396 C110 412 112 428 118 440"/>`,
 foot:`<path class="f skin" d="M112 444 C100 452 84 460 78 468 C76 478 88 482 104 482 L148 482 C152 470 150 456 146 446 Z"/>
  <path class="skinSh" d="M130 452 C138 462 144 472 148 482 L134 482 C134 470 132 460 130 452Z"/>
  <path class="l" d="M118 452 C124 456 128 458 132 456"/>
  <path d="M90 474 C89 478 89 481 90 482 M100 473 C99 478 99 481 100 482 M111 473 C110 478 110 481 111 482 M124 472 C123 477 123 480 124 482" fill="none" stroke="#1d1a1c" stroke-width="2" stroke-linecap="round"/>
  ${[[85,478,3.4],[95,478,3.6],[105,478,3.8],[117,478,4.2],[136,477,6]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.7}" fill="#e3eaf3" stroke="#1d1a1c" stroke-width="1.2" opacity=".85"/>`).join('')}`,
 upper:`<path class="f skin" d="M98 148 C120 136 146 144 150 168 C150 198 132 222 118 238 L80 232 C74 206 80 170 98 148 Z"/>
  <path class="skinSh" d="M90 168 C82 192 82 214 86 232 L98 234 C94 212 96 190 104 170 Z"/>
  <path class="skinSh" opacity=".75" d="M86 186 C100 194 118 192 132 180 C126 194 110 200 92 196Z"/>
  <path class="skinHl" opacity=".7" d="M108 154 C124 150 138 156 142 168 C130 164 118 162 108 154Z"/>
  <path class="skinHl" opacity=".5" d="M120 202 C126 210 126 220 122 228 C118 220 118 210 120 202Z"/>
  <path class="l" d="M84 188 C100 196 118 194 134 182 M138 194 C142 208 136 222 124 232"/>
  <path d="M108 206 C112 214 110 222 114 230" fill="none" stroke="#1d1a1c" stroke-width="1.5" opacity=".55"/>
  ${chain(80,212,112,224,146,200,5.6)}${chain(82,200,112,212,146,188,5.6)}`,
 fore:`<path class="f skin" d="M70 280 L112 284 L108 300 L72 298 Z"/>
  <path class="f leather" d="M62 226 C80 222 108 224 124 230 L118 288 C100 292 78 290 60 284 Z"/>
  <path class="leatherSh" d="M61 266 C80 270 102 272 120 270 L118 288 C100 292 78 290 60 284Z"/>
  <path class="leatherHl" opacity=".5" d="M70 230 L84 230 L80 286 L66 285Z"/>
  <path class="l" d="M62 244 C82 250 104 252 122 248 M61 262 C82 268 104 270 120 266"/>
  <path d="M66 236 L116 238 M65 256 L118 258 M63 276 L116 278" stroke="#c9a27e" stroke-width="1.3" stroke-dasharray="3 3" opacity=".7"/>
  <path d="M96 232 L104 246 M78 270 L86 262" stroke="#2a1a12" stroke-width="1.4" opacity=".6"/>
  <circle class="rivet" cx="72" cy="238" r="2.6"/><circle class="rivet" cx="112" cy="241" r="2.6"/><circle class="rivet" cx="70" cy="278" r="2.6"/><circle class="rivet" cx="108" cy="281" r="2.6"/>`,
 hand:`<path class="f skin" d="M62 292 C52 304 52 322 60 330 C64 339 74 339 78 334 C82 341 90 341 93 335 C97 341 105 339 107 332 C113 324 113 306 110 296 C96 288 78 288 62 292 Z"/>
  <path class="skinSh" d="M58 304 C56 318 58 328 64 334 C70 336 74 334 76 330 C68 326 64 316 64 304Z"/>
  <path class="l" d="M78 334 C77 328 77 322 79 318 M93 335 C92 329 92 323 94 319 M64 312 C74 316 92 316 108 310"/>
  <path class="skinHl" opacity=".8" d="M66 324 C68 320 72 320 74 324 C72 326 68 326 66 324Z M81 326 C83 322 88 322 90 326 C88 328 83 328 81 326Z M96 325 C98 321 102 321 104 324 C102 327 98 327 96 325Z"/>
  <path class="f skin" stroke-width="3" d="M68 298 C78 284 100 286 108 294 C100 302 82 304 68 298 Z"/><path class="skinSh" d="M74 300 C86 302 98 300 106 296 C98 304 84 305 74 300Z"/><path d="M96 289 C101 289 105 291 106 294 C101 295 98 293 96 289Z" fill="#e3eaf3" stroke="#1d1a1c" stroke-width="1.2"/>`,
 blade:`<g><path class="f wood" d="M30 262 L44 252 L92 304 L78 314 Z"/><path d="M40 260 L50 270 M48 268 L58 278 M56 276 L66 286" stroke="#2a1a12" stroke-width="2"/><circle class="f" cx="33" cy="257" r="7" fill="#8a8580" stroke-width="3"/><circle cx="31" cy="255" r="2.4" fill="#d8d2ca"/>
  <path class="f iron" d="M56 330 L106 312 L122 360 L74 382 Z"/>
  <path d="M60 334 L104 318" stroke="#c48a5c" stroke-width="2" opacity=".7"/>
  <path class="edge" d="M74 382 L122 360 L125 367 L110 371 L106 368 L102 374 L77 389Z"/>
  <path d="M80 356 C86 350 94 352 96 358 M98 330 C102 336 108 334 110 340" fill="none" stroke="#3a2016" stroke-width="2" opacity=".55"/>
  <circle class="f" cx="108" cy="326" r="3.6" fill="var(--paper)"/>
  <circle class="rivet" cx="66" cy="336" r="2.2"/><circle class="rivet" cx="96" cy="325" r="2.2"/>
  <path class="rune" d="M74 344 L83 357 M83 344 L74 357 M92 352 L101 360 L92 367"/></g>`,
 torso:`<path class="f skin" d="M116 168 C128 148 160 138 200 138 C240 138 272 148 284 168 C294 200 278 232 260 262 L140 262 C122 232 106 200 116 168 Z"/>
  <path class="skinSh" d="M120 182 C118 212 130 240 144 260 L158 260 C146 238 138 212 138 186Z"/>
  <path class="skinSh" d="M280 182 C282 212 270 240 256 260 L242 260 C254 238 262 212 262 186Z"/>
  <path class="skinSh" d="M148 204 C166 218 186 222 198 212 C190 230 164 230 148 204Z"/><path class="skinSh" d="M252 204 C234 218 214 222 202 212 C210 230 236 230 252 204Z"/>
  <path class="skinHl" opacity=".7" d="M158 188 C172 182 188 186 196 196 C182 198 168 196 158 188Z"/><path class="skinHl" opacity=".7" d="M242 188 C228 182 212 186 204 196 C218 198 232 196 242 188Z"/>
  ${[[222,236],[238,250],[252,262]].map(([a,b])=>`<path class="skinSh" opacity=".6" d="M180 ${b-2} C188 ${b+1} 196 ${b} 199 ${b-2} L199 ${b+2} C192 ${b+4} 184 ${b+3} 180 ${b-2}Z M220 ${b-2} C212 ${b+1} 204 ${b} 201 ${b-2} L201 ${b+2} C208 ${b+4} 216 ${b+3} 220 ${b-2}Z"/><path class="skinHl" opacity=".5" d="M184 ${a+3} C190 ${a+1} 196 ${a+2} 197 ${a+5} C192 ${a+6} 187 ${a+6} 184 ${a+3}Z M216 ${a+3} C210 ${a+1} 204 ${a+2} 203 ${a+5} C208 ${a+6} 213 ${a+6} 216 ${a+3}Z"/>`).join('')}
  <path class="l" d="M148 204 C166 218 186 222 198 212 M252 204 C234 218 214 222 202 212 M200 182 L200 260 M178 236 C188 238 196 236 200 234 C204 236 212 238 222 236 M180 250 C190 252 196 250 200 248 C204 250 210 252 220 250 M176 222 C172 236 172 250 178 262 M224 222 C228 236 228 250 222 262"/>
  <path d="M146 222 L158 228 M148 232 L160 238 M152 242 L164 246 M254 222 L242 228 M252 232 L240 238 M248 242 L236 246 M164 248 C170 256 176 262 180 264 M236 248 C230 256 224 262 220 264" fill="none" stroke="#1d1a1c" stroke-width="2" stroke-linecap="round" opacity=".75"/>`,
 mantle:`<path class="f cloth" d="M134 176 C140 152 166 140 200 140 C234 140 260 152 266 176 L256 184 L246 178 L236 192 L222 182 L210 196 L200 186 L190 196 L178 182 L164 192 L154 178 L144 186 Z"/>
  <path class="clothSh" d="M144 180 L154 172 L164 182 L178 172 L190 186 L200 178 L210 186 L222 172 L236 182 L246 168 L256 176 L256 184 L246 178 L236 192 L222 182 L210 196 L200 186 L190 196 L178 182 L164 192 L154 178 L144 186Z"/>
  <path d="M146 166 C150 158 156 152 164 150 M236 150 C244 152 250 158 254 166 M160 196 L164 208 M176 200 L178 214" fill="none" stroke="#1d1a1c" stroke-width="1.8" opacity=".6"/>`,
 strap:`<path class="f leather" d="M244 176 L268 184 L178 264 L156 256 Z"/><path class="leatherHl" opacity=".6" d="M250 182 L260 185 L174 260 L166 257Z"/>
  <path d="M248 186 L168 258 M262 190 L182 262" stroke="#c9a27e" stroke-width="1.2" stroke-dasharray="3 3" opacity=".7"/>
  <circle class="rivet" cx="230" cy="204" r="2.4"/><circle class="rivet" cx="204" cy="228" r="2.4"/>
  <path class="f leather" d="M246 142 L290 136 L306 180 L262 192 Z"/><path class="leatherSh" d="M262 192 L306 180 L302 170 L258 181Z"/><path class="leatherHl" opacity=".5" d="M250 146 L286 141 L289 148 L253 153Z"/>
  <path d="M262 156 L272 170 M284 152 L288 164" stroke="#2a1a12" stroke-width="1.5" opacity=".6"/>
  <circle class="rivet" cx="256" cy="150" r="2.6"/><circle class="rivet" cx="284" cy="146" r="2.6"/><circle class="rivet" cx="294" cy="174" r="2.6"/><circle class="rivet" cx="266" cy="182" r="2.6"/>`,
 chains:`${chain(140,168,168,198,200,200)}${chain(200,200,232,198,254,178)}${chain(146,266,176,298,214,290)}${chain(214,290,244,284,258,264)}
  <path class="f" stroke-width="3" d="M193 194 C193 182 207 182 207 194" fill="none" stroke="#8a8580"/>
  <path class="f gold" d="M190 194 L210 194 L210 213 L190 213 Z"/><path d="M193 197 L207 197" stroke="#f2d77a" stroke-width="2"/><circle cx="200" cy="203" r="2.2" class="lineFill"/><path d="M200 204 L200 209" stroke="#1d1a1c" stroke-width="2"/>`,
 belt:`<path class="f leather" d="M138 244 L262 244 L264 264 L136 264 Z"/><path class="leatherSh" d="M137 257 L263 257 L264 264 L136 264Z"/><path class="leatherHl" opacity=".5" d="M140 247 L260 247 L260 250 L140 250Z"/>
  <path d="M142 249 L184 249 M216 249 L258 249 M142 260 L184 260 M216 260 L258 260" stroke="#c9a27e" stroke-width="1.2" stroke-dasharray="3 3" opacity=".7"/>
  <circle cx="232" cy="254" r="1.8" class="lineFill"/><circle cx="242" cy="254" r="1.8" class="lineFill"/>
  <rect x="186" y="241" width="28" height="26" rx="3" fill="none" stroke="#1d1a1c" stroke-width="8"/><rect x="186" y="241" width="28" height="26" rx="3" fill="none" stroke="var(--edgeC)" stroke-width="4"/><path d="M200 246 L200 262" stroke="#1d1a1c" stroke-width="3"/>`,
 cloth:`<path class="f cloth" d="M150 262 L250 262 L246 300 L236 330 L226 316 L214 372 L206 352 L198 406 L190 360 L178 372 L170 320 L158 330 L152 296 Z"/>
  <path class="clothSh" d="M196 264 L212 264 L214 372 L206 352 L198 406 L200 340Z"/><path class="clothSh" opacity=".6" d="M160 268 L172 268 L176 314 L170 320 L164 300Z"/>
  <path class="l" d="M172 276 L176 314 M226 276 L222 306 M186 280 L188 330"/>
  <path d="M184 340 L188 346 M224 300 L230 304" stroke="#1d1a1c" stroke-width="1.6" opacity=".6"/>`,
 head:`<path class="f hood" d="M154 166 C142 118 164 82 200 78 C236 82 258 118 246 166 C230 178 170 178 154 166 Z"/>
  <path class="hoodSh" d="M200 78 C236 82 258 118 246 166 C240 170 232 172 224 172 C236 132 228 96 200 72Z"/>
  <path d="M176 96 C186 88 194 85 200 84 C193 90 186 96 180 104Z" fill="#8a8486" opacity=".7"/>
  <path class="l" d="M166 160 C162 132 166 108 178 92 M234 160 C238 134 234 110 222 92 M160 150 C164 138 168 130 172 126"/>
  <path class="f" d="M178 122 C178 96 222 96 222 122 C222 146 213 160 200 162 C187 160 178 146 178 122 Z" fill="var(--hs)"/>
  <path d="M180 122 C180 98 220 98 220 122" fill="none" stroke="#8a8486" stroke-width="2.5" opacity=".8"/>
  <path class="face" d="M186 120 C186 104 214 104 214 120 C214 136 208 146 200 147 C192 146 186 136 186 120 Z"/>
  <path d="M190 112 C192 106 198 104 203 105" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>`
};
