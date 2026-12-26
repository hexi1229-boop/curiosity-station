/* Four little landscapes. Fixed seed keeps the shore still when a word changes the view. */
window.verseArt = function(view) {
  'use strict';
  const night = view==='garden'||view==='path', storm = view==='lake'||view==='cloud';
  const field = view==='street'||view==='near', far = view==='gone';
  const sky = night?['#10283d','#447478','#98ac99']:storm?['#334f56','#839995','#dfd8b8']:
    ['#b4cfc5','#f1e3be','#fff3d7'];
  const water = night?'#16384a':storm?'#356875':'#609592';
  let seed=873;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const wash=(x,y,rx,ry,color,alpha)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" opacity="${alpha}"/>`;
  function ridge(y,scale,opacity) {
    let line='M-10 300';
    for(let i=-1;i<67;i++)line+=' L'+i*10+' '+Math.round(y-scale*(Math.sin(i*.22+y)+.38*Math.cos(i*.66)+.5*rand()));
    return `<path d="${line} V310H-10Z" fill="${night?'#102939':'#285855'}" opacity="${opacity}"/>`;
  }
  function house(x,y,s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-28 0v-29H29V0Z" fill="${night?'#4d6966':'#f8e9c6'}"/>
      <path d="M-41-22q16 0 24-14h30q14 12 31 12l-8 5h-71Z" fill="#253f41"/>
      <path d="M-19-38h35 M-41-22q38 5 83-2" stroke="#8a9687" stroke-width="2" fill="none"/>
      <path d="M-16-13h8v9h-8zm17 1h10V0H1zM16-13h5v9h-5Z" fill="${night?(view==='garden'?'#243b42':'#f4bd6b'):'#71564a'}"/></g>`;
  }
  function tree(x,y,s,bloom) {
    const colors=night?['#152d3b','#254744','#355654']:bloom?['#ad5643','#d4876d','#fad0a6']:['#285b4d','#558161','#96ab6a'];
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0 0q8-56-14-93M3-32l20-40M5-15l-24-33" fill="none" stroke="#35493e" stroke-width="3"/>
      ${many(s<.7?18:60,i=>{const a=i*1.58,r=rand()*38;return wash(Math.cos(a)*r,-64+Math.sin(a)*r,rand()*12+3,rand()*9+3,colors[i%3],.82);})}</g>`;
  }
  const mountains = ridge(166,49,.19)+ridge(211,45,.32)+ridge(247,33,.44);
  const village = many(17,i=>tree(6+i*23,268-i%5,.3+rand()*.33,i%7===3))+many(6,i=>house(20+i*48,274,i%2?.72:1));
  const shores = `<path fill="url(#river)" d="M0 270H640V450H0Z"/>
     ${many(110,i=>wash(rand()*640,273+rand()*160,rand()*53+3,i%3?.7:1.4,'#ffedc1',rand()*.32))}
     ${view!=='sail'&&!far?village:''}
     <path d="M0 268Q132 274 304 267L405 279L0 286Z" fill="#244d4a" opacity=".82"/>`;
  const lane=`<path d="M0 264L640 272V442H0Z" fill="#bbc282"/>
    <path d="M0 274Q630 255 640 320L0 392Z" fill="#a6b56a"/>
    <path d="M321 268Q431 291 344 321Q235 357 275 442H555Q311 371 400 334Q491 291 332 268" fill="#d8ccb0"/>
    <path d="M0 327L270 284L0 303M640 366L420 343L640 407" fill="#d7cb84"/>
    ${many(235,i=>{const x=rand()*640,y=285+rand()*158;return x<240||x>530?wash(x,y,rand()*8,1,i%4?'#365e3c':'#fff7b2',.5):'';})}
    ${tree(507,282,1.28,false)}${house(565,296,1.95)}${house(624,312,1.63)}
    ${tree(135,330,2.35,false)}${tree(52,338,1.86,true)}${house(201,301,1.21)}
    <g fill="#455755"><path d="M365 317l3-34h4l5 34Z"/><path d="M365 316l-2 9m11-10 2 7" stroke="#243f42" stroke-width="3"/></g>
    <path d="M345 287q20-23 53-4Z" fill="#b44732"/><path d="M370 273v-4m2 15v19" stroke="#553528" stroke-width="2"/>
    <path d="M-16 443Q118 375 262 431L290 450M650 409L451 435L435 448H650" fill="#294f3f"/>
    ${many(56,i=>{const x=i*4,y=432+Math.cos(i*.2)*8;return `<path d="M${x} ${y}q-8-25 -19 -31q20 9 19 31" fill="${i%2?'#67944d':'#456a43'}"/>`;})}`;
  const bud = `<path d="M0 269Q220 203 640 282V443H0Z" fill="#b6966b"/>
    ${many(96,i=>wash(rand()*640,267+rand()*178,rand()*23,rand()*5,i%2?'#856844':'#f3d69f',.45))}
    ${many(14,i=>{const x=rand()*620,y=280+rand()*153;return `<g transform="translate(${x} ${y}) scale(${(y-220)/170})"><path d="M0 0Q-6-43-34-53Q-22-23 0 0 M0 0Q10-62 37-55Q22-51 0 0" fill="#456f33"/><path d="M0 0Q-20-36-4-78Q7-45 0 0" fill="#95b246"/></g>`;})}`;
  const boat=`<g class="boat"><path d="M212 336q94 16 266-5l-32 24H251Z" fill="#182f34"/>
    <path d="M297 340q0-60 34-61h58q26 5 26 58Z" fill="#a18355"/><path d="M297 340q2-60 34-61q30 2 28 61Z" fill="#253d3f"/>
    <path d="M354 279q26 12 25 60m-4-58q20 6 23 56M211 336q94 16 267-5" stroke="#e9c797" fill="none" stroke-width="3"/>
    <path d="M238 341q14-32 24-32q9 0 17 32Z" fill="#a34a2d"/><circle cx="259" cy="304" r="8" fill="#e0b97d"/><path d="M237 304l23-14 19 14z" fill="#59402d"/>
    <path d="M221 289l52 90" stroke="#513729" stroke-width="4"/>
    ${night?'<circle cx="326" cy="316" r="10" fill="#ffe4a2"/><circle cx="326" cy="316" r="38" fill="url(#lamp)"/>':''}</g>
    ${night?many(16,i=>wash(327+Math.sin(i)*3,360+4*i,rand()*14,1.5,'#ffcb75',.7)):''}`;
  const rice=`<path d="M0 265L640 281V450H0Z" fill="#254740"/>
    ${many(21,i=>wash(rand()*640,295+rand()*160,rand()*136,5,i%2?'#7f884b':'#b3b466',.4))}
    <path d="M429 268Q590 312 397 342T372 444H201Q48 376 373 330T420 268Z" fill="#aab493"/>
    ${house(431,274,.73)}${tree(470,276,.56,false)}
    ${many(118,i=>{const x=rand()*640;if(x>120&&x<422)return '';return `<path transform="translate(${x} 450)" d="M0 0q-4 -45 -23 -${40+rand()*50}q28 22 23 60q0-65 24-86q-21 44-24 86" fill="${i%3?'#1b423c':'#607441'}"/>`;})}`;
  const sail=`<g transform="${far?'translate(418 277) scale(.09)':'translate(374 315) scale(.61)'}" opacity="${far?0:1}">
    <path d="M-66 0h122L36 14H-45Z" fill="#704333"/><path d="M0 0v-136" stroke="#3c3a32" stroke-width="4"/>
    <path d="M4-129Q60-77 54-17H4Z" fill="#b75c3a"/><path d="M-6-103Q-50-59-53-17H-6Z" fill="#fff0c8"/></g>
    <path d="M0 313q105 35 149 70l139 59H0Z" fill="#36584b"/>
    ${tree(24,357,2.29,false)}
    <g transform="translate(151 353)"><path d="M-10 0Q-22 45-24 46h44l-9-45" fill="#efe1bc"/><path d="M-9 2q4-13 2-22l12-5 8 19-6 10-19-4Z" fill="#27373a"/><path d="M-10 12l20 5" stroke="#ae5734" stroke-width="6"/></g>`;
  const skies=storm?`<path d="M0 0H640V21Q535 69 477 54Q424 93 351 77Q263 156 164 131Q60 174 0 159Z" fill="#203d48" opacity=".85"/>
   <path d="M0 137Q175 167 279 88Q177 187 0 200Z" fill="#224552" opacity=".55"/>`:night?
    `<circle cx="460" cy="93" r="30" fill="#fff0bf" opacity="${view==='path'?1:0}"/>
     ${view==='path'?many(8,i=>wash(65+rand()*519,16+rand()*108,i%3?1.6:2,1.7,'#fff0b2',.98)):''}`:
    `<circle cx="455" cy="101" r="43" fill="${field?'#f8e4bc':'#db8d59'}" opacity=".83"/>`;
  const drops={street:55,near:37,garden:44,lake:220,path:8}[view]||0;
  const rain=many(drops,i=>`<path class="drop" d="M${Math.round(rand()*725)} -50l-${storm?20:6} ${storm?35:21}" style="--y:${Math.floor(rand()*438+35)}px;animation-delay:-${rand()*3}s"/>`);
  const weather= `<g class="${storm?'squall':'drizzle'}" stroke="#fafff5" stroke-width="${storm?1.8:1.1}">${rain}</g>`+
    (view==='lake'?many(17,i=>`<path class="spray" d="M${219+rand()*238} 338q8 -${rand()*26+9} 16 -${rand()*16+3}" fill="none" stroke="#e8f8e8" stroke-width="1.7" style="animation-delay:-${rand()}s"/>`):'');
  const foreground=field?(view==='near'?bud:lane):view==='path'?rice:shores+((view==='sail'||far)?sail:boat);
  return `<svg viewBox="0 0 640 442" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="wash" x2="0" y2="1">${sky.map((c,i)=>`<stop offset="${i*.34}" stop-color="${c}"/>`).join('')}</linearGradient>
      <linearGradient id="river" x2="0" y2="1"><stop stop-color="${night?'#47706e':sky[2]}"/><stop offset=".93" stop-color="${water}"/></linearGradient>
      <radialGradient id="lamp"><stop stop-color="#ffdb97"/><stop offset="1" stop-color="#ffb842" stop-opacity="0"/></radialGradient>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".49" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <rect width="640" height="442" fill="url(#wash)"/>${skies}${mountains}
    ${many(13,i=>wash(rand()*640,100+rand()*144,rand()*270,6,night?'#7ab4ae':'#faf4d9',.09))}
    ${foreground}${weather}<rect width="640" height="442" filter="url(#grain)" opacity=".13" style="mix-blend-mode:multiply"/>
  </svg>`;
};
