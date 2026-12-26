// Keep the view steady when one detail changes.
window.verseArt=function(view){
  'use strict';
  let seed=2025;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const use=(id,x,y,s=1,r=0,fill='')=>`<use href="#${id}" transform="translate(${x|0} ${y|0}) rotate(${r|0}) scale(${s.toFixed(2)})" fill="${fill||'inherit'}"/>`;
  const grad=(id,a,b)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  function lake(){
    return `<defs>${grad('sky','#a0cec3','#fff2cf')}${grad('pool','#e0e7be','#42948d')}</defs>
      <rect width="640" height="250" fill="url(#sky)"/>
      <circle cx="405" cy="110" r="39" fill="#fff7d3"/>
      <path d="M0 70L110 82 152 126 217 90 240 108 269 101 341 158 409 139 430 148 486 111 521 119 601 58 640 32V207H0" fill="#89b8ad" opacity=".52"/>
      <path d="M0 100Q42 72 176 163Q221 170 270 146L362 177Q465 189 522 135T640 94V220H0" fill="#719f96" opacity=".65"/>
      <path d="M59 170Q228 142 336 176L524 168 612 179H0M240 136Q354 116 513 136Z" fill="#fff4d6" opacity=".68"/>
      <path d="M0 155Q124 169 159 182L197 176 225 189 317 186 347 197Q509 190 563 145L640 126V214H0Z" fill="#547f70"/>
      <path d="M0 174Q103 199 229 195T452 196L521 180 595 175 640 157V224H0Z" fill="#98ad76"/>
      <rect y="206" width="640" height="236" fill="url(#pool)"/>
      <path d="M0 207L255 211 136 220 168 228 0 239ZM640 205L456 214 538 218 492 230 640 241Z" fill="#4e9282" opacity=".5"/>
      <g stroke-linecap="round">${many(110,()=>`<path d="M${rand()*640|0} ${207+rand()*232|0}h${12+rand()*88|0}" stroke="${rand()<.74?'#fffae3':'#266969'}" stroke-width="${rand()*1.8+.4}" opacity=".36"/>`)}
      ${many(38,()=>`<path d="M${369+rand()*52|0} ${211+rand()*147|0}h${3+rand()*38|0}" stroke="#fff5c6" opacity=".64" stroke-width="2"/>`)}</g>`;
  }
  function river(ducks){
    const peach=(x,y,s)=>use('bloom',x,y,s,rand()*80);
    const bamboo=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">${many(7,i=>use('blade',i*8,i*-3,.7+rand()*.6,i%2?44:rand()*-42,i%3?'#285e50':'#48825a'))}</g>`;
    const duck=(x,y,s,body,head)=>`<g transform="translate(${x} ${y}) scale(${s})">
      <g fill="none" stroke="#fff9d2" stroke-width="2"><path d="M-143 -11Q-32 22 42 6T20 -3M-122 6Q-100 19 5 15"/></g>
      <path fill="#307670" d="M-64 -5Q-35 21 25 6L57 4 34 -6Z"/>
      <path d="M-66 -28L-33 -23Q10 -35 17 -48Q48 -47 43 -19Q43 8 -19 -2Q-38 0 -66 -28" fill="${body}"/>
      <path d="M-56 -22Q-16 -34 11 -19Q-3 -2 -40 -15" fill="#b39f81"/><path d="M-48 -19Q-19 -15 -6 -22Q-14 -12 -44 -15" fill="#3a5050"/>
      <path d="M14 -37Q20 -45 18 -51A16 16 0 1 1 46 -40L41 -30Q20 -28 14 -37" fill="${head}"/>
      <path d="M15 -38Q21 -30 41 -31" stroke="#fffce7" fill="none" stroke-width="3"/>
      <path d="M45 -47L65 -42Q60 -34 44 -40Z" fill="#e39a3b"/><circle cx="38" cy="-52" r="2.8" fill="#141c1f"/><circle cx="39" cy="-53" r="1" fill="white"/>
    </g>`;
    return lake()+`<defs><path id="blade" d="M0 0Q46 -18 79 13Q44 -1 0 0"/>
      <g id="bloom">${many(5,i=>`<path d="M0 1Q-14 -8 -4 -16L0 -14 3 -16Q12 -8 0 1" transform="rotate(${72*i})" fill="${i%2?'#ffced0':'#f79ea5'}"/>`)}
      <circle r="5" fill="#dd5a62"/>${many(6,i=>`<circle r="1.4" cx="6" transform="rotate(${60*i})" fill="#fff0b4"/>`)}</g></defs>
      <g transform="rotate(-9 120 442)">${[16,68,100].map((x,i)=>`<path d="M${x} -80V469" stroke="${i===0?'#204d47':'#3a7352'}" stroke-width="${17-i*3}"/><path d="M${x-9} ${36*i}h17 m-17 118h17 m-17 125h17 m-17 123h17" stroke="#b6c87b" stroke-width="3"/>`).join('')}</g>
      ${bamboo(32,122,17)}${bamboo(43,239,14)}${bamboo(33,344,24)}${bamboo(-10,43,15)}
      <path d="M-5 21L83 57 141 41 209 65 255 58 300 71 254 64 204 73 142 55 89 71 132 115 203 129 227 143 125 125 72 77 -8 60Z" fill="#603f36"/>
      <path d="M135 48L173 25 213 24 247 8M201 69L240 92 310 95 351 75M158 125L209 109 240 116M98 39L92 -5" stroke="#603f36" stroke-width="4" fill="none"/>
      ${[[61,52,1.24],[83,30,1.05],[111,51,1],[152,45,1.1],[170,25,1.2],[196,28,.72],[225,16,.92],[195,65,.75],[229,67,1.1],[251,60,.7],[276,67,.6],[239,90,.9],[270,98,.8],[301,94,.65],[323,84,.65],[346,76,.45],[130,111,1.22],[152,125,1.07],[182,116,1],[201,132,.92],[221,111,.72],[226,143,.58]].map(v=>peach(...v)).join('')}
      <path d="M0 284Q128 341 157 395L276 442H0" fill="#296254"/>
      ${many(62,()=>use('blade',rand()*202-30,373+rand()*111,.55+rand()*.9,rand()*88-95,rand()<.5?'#376c4e':'#7fa058'))}
      ${many(22,()=>use('blade',611+rand()*89,434+rand()*60,1.05+rand(),rand()*54-142,rand()<.5?'#36694f':'#658e55'))}
      ${many(15,()=>`<ellipse cx="${rand()*540|0}" cy="${234+rand()*194|0}" rx="6" ry="2.6" fill="#ffc3b9" opacity=".86"/>`)}
      ${ducks?`<g class="glide">${duck(295,277,.7,'#bd8456','#785139')}${duck(451,298,1.03,'#fff3d3','#13564c')}${duck(325,354,1.25,'#f6ead2','#1c5048')}</g>`:''}`;
  }
  function willow(close){
    const stem=(x,y,h)=>`<g transform="translate(${x} ${y}) scale(${h/280})">
      <path d="M0 0Q46 98 11 276" fill="none" stroke="#4d7c45" stroke-width="2"/>
      ${many(17,i=>use('willow',4+Math.sin(i*.16)*21,i*15,.87+rand()*.4,i%2?12:-30,i%4?'#6a9c3e':'#a9bb48'))}</g>`;
    return lake()+`<defs><g id="willow"><path d="M0 0Q-16 19 -4 46Q0 37 0 0"/><path d="M0 1Q-8 19 -4 44" stroke="#dde78b" stroke-width=".65" fill="none"/></g></defs>
      <path d="M0 331L187 360 277 410 324 442H0Z" fill="#698047"/>
      <path d="M-5 398Q151 341 86 90L44 -10 75 -10 136 81 249 18 339 5 481 38 297 29 161 108 222 102 284 76 409 85 272 95 153 148Q200 352 80 397Z" fill="#554331"/>
      ${many(24,i=>stem(i*18-18,-34+rand()*37,132+rand()*191))}
      ${close?`<rect width="640" height="442" fill="#ecedcf" opacity=".83"/><path d="M178 -15Q292 89 671 173" stroke="#507835" stroke-width="6" fill="none"/>${use('willow',360,93,7,33,'#75a440')}${use('willow',493,128,6,-14,'#439151')}`:''}`;
  }
  function summer(wide,flying){
    const pad=(x,y,w,a=0)=>`<g transform="translate(${x|0} ${y|0}) rotate(${a|0}) scale(${w/100} ${w/303})">${use('pad',0,0,1,rand()*130,rand()>.5?'#448556':'#216b59')}</g>`;
    const flower=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -4L10 70" stroke="#245947" stroke-width="4"/>${many(7,i=>`<path d="M0 0Q-28 -22 0 -54Q25 -25 0 0Z" fill="url(#petal)" stroke="#fff0cb" stroke-width=".8" transform="rotate(${[0,25,-25,54,-54,73,-73][i]}) scale(${1-i*.065})"/>`)}</g>`;
    const defs=`<defs>${grad('petal','#ce4362','#ffd4c4')}${grad('unopened','#d4e368','#31774d')}${grad('water','#b7d9a2','#2d8889')}
      <g id="pad"><path d="M0 0L-49 83A98 98 0 1 1 -16 98Z" stroke="#9bb554" stroke-width="2"/>
      ${many(12,i=>`<path d="M0 0Q44 -6 96 0" transform="rotate(${i*29+124})" stroke="#a4c375" opacity=".5" stroke-width="1.3" fill="none"/>`)}</g></defs>`;
    if(wide)return defs+lake()+many(6,row=>{
      const size=16+row*17,y=208+row*10+row*row*6.8;
      return many(Math.ceil(640/size)+2,i=>pad(i*size,y+rand()*size*.26,size*1.04,rand()*17-8))+
        (row<5?many(3,i=>flower(i*212+rand()*161+25,y,(row+1)*.2)):flower(378,402,1.36));
    });
    return defs+`<rect width="640" height="442" fill="url(#water)"/>
      ${many(38,()=>`<circle cx="${rand()*640|0}" cy="${rand()*360|0}" r="${rand()*15+3}" fill="#fffdcf" opacity=".21"/>`)}
      ${pad(500,60,153,6)}${pad(70,196,145,8)}${pad(612,273,116,-8)}${pad(88,396,196,-8)}${pad(542,433,136,6)}
      <g fill="none" stroke="#dbf0c8" opacity=".8"><ellipse cx="320" cy="366" rx="83" ry="11"/><ellipse cx="320" cy="366" rx="107" ry="19" opacity=".64"/><path d="M141 312H286M322 265H406M174 332H237M395 379H482"/></g>
      <path d="M317 365Q332 309 310 225" fill="none" stroke="#436932" stroke-width="6"/>
      <path d="M311 243Q280 205 297 169Q338 211 311 243" fill="url(#unopened)" stroke="#55843d" stroke-width="1.8"/>
      <path d="M311 243Q315 193 297 169Q321 183 324 204Q326 229 311 243" fill="#6e9c38" stroke="#d3dc67" stroke-width="1.5"/>
      <g transform="translate(${flying?386:297} ${flying?132:169})">
        <g class="${flying?'hovering':''}">
          <path d="M-2 -19L-9 -9 1 0M6 -22L12 -8 0 0M9 -22L21 -8 2 0" stroke="#432d2e" stroke-width="2" fill="none"/>
          <g transform="translate(4 -25) rotate(-9)">
          <path d="M2 0Q76 7 141 -5L142 -10Q74 -4 6 -13Z" fill="#b83b2c"/>
          ${many(10,i=>`<path d="M${17+i*13} -8v6" stroke="#77332c" stroke-width="2"/>`)}
          ${[-56,-22,-146,-106].map(a=>`<g transform="rotate(${a})"><path d="M0 -5C49 -17 103 -21 97 -6Q80 6 0 -5" fill="#fffadd" opacity=".78" stroke="#827855" stroke-width="1.6"/><path d="M2 -5L94 -8M74 -10L82 -11" stroke="#99774c" opacity=".85"/></g>`).join('')}
          <ellipse cy="-4" rx="19" ry="10" fill="#d8542a"/><circle cx="-16" cy="-4" r="10" fill="#683431"/><circle cx="-19" cy="-8" r="3" fill="#e9cc78"/>
          </g>
        </g>
      </g>`;
  }
  function autumn(close) {
    let seed = 277;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const many = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
    const leaf = (x,y,s,a,c) => `<use href="#aLeaf" transform="translate(${x|0} ${y|0}) rotate(${a|0}) scale(${s.toFixed(2)})" fill="${c}"/>`;
    const crown = (x,y,r,colors,n) => many(n, () => {
      const a = rand()*6.28, d = Math.sqrt(rand())*r;
      return leaf(x+Math.cos(a)*d, y+.74*Math.sin(a)*d, r*(.016+rand()*.018), a*57, colors[Math.floor(rand()*colors.length)]);
    });
    const red = ['#a13020','#bc3821','#d24b24','#e37326','#ea5827'], gold = ['#b64c21','#d78524','#e59f33','#f1b145','#de5523'];
    const grove = (x,y,s) => `<use href="#aGrove" transform="translate(${x} ${y}) scale(${s})"/>`;
    const haze = `<path fill="#fff6de" d="M-30 0 Q58 -13 97 -5 C153 1 146 -28 217 -18 S290 -2 338 1 C264 10 239 5 185 9 S53 8 -30 0"/>`;
    return `<defs>
      <linearGradient id="aSky" x2="0" y2="1"><stop stop-color="${close?'#df9269':'#bcbdad'}"/><stop offset=".48" stop-color="#ffdf9b"/><stop offset="1" stop-color="#fff5dd"/></linearGradient>
      <linearGradient id="aMist" x2="0" y2="1"><stop stop-color="#526767"/><stop offset=".8" stop-color="#d5c3a4"/><stop offset="1" stop-color="#fae7c9"/></linearGradient>
      <linearGradient id="aHill" x2=".2" y2="1"><stop stop-color="#76664b"/><stop offset="1" stop-color="#473829"/></linearGradient>
      <g id="aLeaf"><path d="M0 6L-9 9 -6 5 -15 1 -12 0 -15 -7 -5 -3 -6 -12 -3 -10 0 -20 4 -9 6 -11 5 -3 15 -7 12 -1 15 1 7 5 10 9 1 6 1 14 -.5 14Z"/><path d="M0 9V-13M0 4L12 -4M0 4L-11 -4" stroke="#ffce86" opacity=".55" stroke-width=".6" fill="none"/></g>
      <g id="aGrove">
        <path d="M-3 0L-1 -31 -14 -49 -1 -35 1 -69 3 -40 16 -56 3 -34 4 0" fill="#50362c"/>
        ${crown(-13,-49,17,red,18)}${crown(12,-55,19,gold,18)}${crown(-2,-69,18,red,18)}
      </g>
      <g id="aHouse">
        <path d="M-20 0V-20L-9 -34 24 -19V0Z" fill="#fff2cb"/><path d="M-20 0V-18L-9 -32 2 -19V0Z" fill="#d0a77d"/>
        <path d="M-26 -18Q-18 -21 -11 -35Q3 -33 16 -35Q20 -27 31 -21L2 -19 -10 -31 -20 -18Z" fill="#574842"/>
        <path d="M-15 0V-14H-7V0 M7 -14H12V-6H7 M16 -14H21V-6H16" fill="#735543"/>
        <path d="M-9 -34L2 -21 30 -22" fill="none" stroke="#fff0c2"/>
      </g>
    </defs>
    <rect width="640" height="442" fill="url(#aSky)"/>
    <circle cx="424" cy="95" r="43" fill="#fff6ce"/>
    <path d="M215 95Q288 80 327 88T460 96Q285 102 215 95M459 52Q523 38 640 42V49Z" fill="#ffefd0" opacity=".6"/>
    <path d="M0 62L56 30 82 55 112 64 169 127 223 80 247 96 286 75 319 118 355 140 395 123 440 154 506 88 531 104 595 32 640 66V310H0Z" fill="#ae8c79" opacity=".6"/>
    <path d="M0 29L57 81 113 98 163 169 199 181 235 141 251 148 295 195 325 187 376 210 455 173 520 132 556 82 585 86 640 13V303H0Z" fill="url(#aMist)"/>
    <path d="M640 33L577 129 516 161 549 127 567 95 585 90ZM0 40L110 106 171 189 76 126 81 143 0 102Z" fill="#f6deb6" opacity=".22"/>
    <g opacity=".67" transform="translate(53 178) scale(.8 1)">${haze}</g>
    <g opacity=".85" transform="translate(307 193)">${haze}</g>
    <path d="M0 163Q90 172 141 222L211 257 355 242 413 212 496 179 520 166 580 151 640 114V348H0Z" fill="#807965"/>
    <g transform="translate(0 238)" opacity=".88">${haze}</g>
    <g transform="translate(389 225) scale(1.4 .85)" opacity=".85">${haze}</g>
    <g transform="${close?'translate(132 79) scale(.72)':'translate(-92 -79) scale(1.29)'}">
      <path d="M109 304Q308 224 465 239L525 278V370H109Z" fill="#777452"/>
      ${grove(292,252,.7)}${grove(383,239,.65)}${grove(431,246,.42)}
      <use href="#aHouse" transform="translate(373 241) scale(.81)"/><use href="#aHouse" transform="translate(313 251) scale(.64)"/><use href="#aHouse" transform="translate(345 257)"/>
      ${grove(412,258,.6)}${grove(269,268,.48)}
    </g>
    <path d="M0 188Q70 220 125 248T290 276L357 257 397 261Q517 214 640 204V442H0Z" fill="url(#aHill)"/>
    <path d="M0 241L91 257 138 302 211 320 189 329 283 375 0 398Z M640 248L547 262 521 292 382 310 480 341 429 361 640 418Z" fill="#bc8047" opacity=".41"/>
    <path d="M${close?'372 262':'352 252'}Q365 267 303 274C234 283 267 296 367 306C510 325 444 336 337 354Q151 381 141 442H256C235 409 325 396 414 374C551 341 537 305 384 295C228 282 315 283 355 271Q372 266 ${close?'377 262':'356 252'}" fill="#e5bb80"/>
    <path d="M156 441L237 433 186 430 218 415 285 399 223 408 281 387 360 375 312 379 387 361 247 386 181 408ZM396 318L441 329 395 341 466 333 461 322Z" fill="#fff0b0" opacity=".67"/>
    ${grove(235,292,.64)}${grove(186,310,.89)}${grove(103,319,1.15)}${grove(452,282,.79)}${grove(504,270,1.14)}${grove(551,287,1.36)}
    ${close ? `${grove(128,364,1.63)}${grove(565,368,2.12)}
      <path d="M0 404Q62 353 38 219L30 159 0 127V85L42 127 66 172 107 143 183 121 235 53 245 52 205 112 286 93 212 126 123 154 74 200Q74 309 113 379L148 407 42 399Z" fill="#3f2925"/>
      <path d="M50 362Q75 327 57 194L65 221 71 310 90 368 69 342" fill="#926042"/>
      ${crown(25,28,119,red,76)}${crown(141,38,99,red,69)}${crown(231,47,74,gold,49)}${crown(277,87,39,red,28)}${crown(168,106,57,red,25)}${crown(73,153,39,gold,24)}
      ${leaf(234,166,1.07,126,'#be3c20')}${leaf(173,198,.71,222,'#d8561b')}${leaf(319,82,.64,58,'#d6551c')}
    `: `<g transform="translate(-19 263)" opacity=".83">${haze}</g><g transform="translate(457 249)" opacity=".75">${haze}</g>${grove(38,378,2.1)}${grove(602,345,1.64)}`}
    <path d="M0 365L49 341 80 352 115 350 159 387 97 429 76 442H0ZM640 311L583 339 571 359 511 362 426 416 366 442H640Z" fill="#493a2b"/>
    ${crown(76,393,72,red,38)}${crown(541,433,102,gold,47)}${crown(627,365,82,red,49)}
    ${many(20,()=>leaf(94+rand()*375,364+rand()*78,.2+.4*rand(),rand()*360,red[0|rand()*5]))}`;
  }

  function winter(close) {
    let seed = 53;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const many = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
    const trees = (x,y,count,s) => many(count,i => `<use href="#wPine" transform="translate(${x+i*9} ${Math.round(y+Math.sin(i*.27)*6)}) scale(${(s*(.44+rand()*.75)).toFixed(2)})"/>`);
    return `<defs>
      <linearGradient id="wSky" x2="0" y2="1"><stop stop-color="#86a2af"/><stop offset=".52" stop-color="#eef1ec"/></linearGradient>
      <linearGradient id="wFog" x2="0" y2="1"><stop stop-color="#567283"/><stop offset="1" stop-color="#e6edec"/></linearGradient>
      <linearGradient id="wLake" x2=".13" y2="1"><stop stop-color="#cadad9"/><stop offset=".48" stop-color="#a3bfc4"/><stop offset="1" stop-color="#598592"/></linearGradient>
      <g id="wPine">
        <path d="M-1 0V-55H1V0ZM0 -74L-10 -48 -6 -50 -15 -31 -9 -34 -19 -12 0 -18 19 -12 10 -34 15 -32 7 -52 10 -48Z" fill="#294557"/>
        <path d="M0 -76L-11 -48 0 -55 9 -50ZM0 -50L-15 -32 0 -39 15 -32ZM-1 -35L-20 -13 -2 -21 3 -20 19 -13Z" fill="#f7fbf9"/>
      </g>
    </defs>
    <rect width="640" height="442" fill="url(#wSky)"/>
    <circle cx="402" cy="87" r="40" fill="#f7f6e9" opacity=".65"/>
    <path d="M0 101L47 54 81 72 122 24 201 105 222 94 249 119 303 74 316 76 364 122 405 114 423 131 493 89 510 101 566 46 602 75 640 42V229H0Z" fill="#eff4f3"/>
    <path d="M0 104L47 58 69 81 56 79 78 104 122 29 96 96 128 77 146 102 188 126 224 98 211 127 248 164 280 146 304 78 323 107 308 100 332 144 372 132 405 117 423 140 491 92 470 141 513 108 566 51 532 127 585 85 640 49V221H0Z" fill="url(#wFog)" opacity=".56"/>
    <path fill="url(#wFog)" d="M0 67L50 92 107 150 137 126 166 144 211 171 228 165 262 192 297 168 336 180 359 169 391 192 486 145 510 148 538 117 555 126 594 76 640 38V251H0Z"/>
    <path fill="#edf3f2" d="M0 66L51 90 107 148 136 121 167 142 201 165 147 143 140 129 94 171 79 148 89 151 43 107ZM390 193L486 141 508 145 538 112 554 122 594 71 640 35V63L593 89 553 148 534 126 503 156 478 154Z"/>
    <path fill="#edf3f2" d="M0 182Q76 149 133 185T323 225Q429 219 505 199T640 157V305H0Z"/>
    <path d="M0 267Q173 238 328 247Q450 253 640 218V442H0Z" fill="url(#wLake)"/>
    <g opacity=".63">${trees(449,224,23,.5)}${trees(-5,221,18,.52)}</g>
    <path fill="#738d97" d="M0 171Q90 194 134 229L243 253 116 277 0 294ZM640 166L548 196 442 244 513 259 640 269Z"/>
    <path fill="#f6f9f6" d="M0 158Q75 179 133 222L258 253 75 261 0 279ZM640 155L548 192 421 244 568 252 640 260Z"/>
    <path stroke="#b6c9cc" stroke-width="2" fill="none" d="M37 176Q112 203 62 219T193 251 M605 179Q498 227 552 223T482 242"/>
    ${many(80,()=>`<path d="M${Math.floor(rand()*640)} ${Math.floor(264+rand()*181)}h${Math.floor(12+rand()*67)}" stroke="#edf6f3" opacity="${(.18+rand()*.42).toFixed(2)}"/>`)}
    ${close? `<g transform="translate(274 344) scale(1.08)">
      <path d="M-140 3Q-44 -1 114 3L64 8 91 13 2 17 35 24 -49 30 -92 26 -57 16 -116 12Z" fill="#405b61" opacity=".5"/>
      <path d="M-113 -32Q-35 1 96 -24L66 -1Q2 8 -86 0Z" fill="#243844"/>
      <path d="M-113 -32Q-35 1 96 -24L72 -12Q-30 5 -99 -21Z" fill="#805642"/>
      <path d="M-114 -33Q-35 -1 95 -25" fill="none" stroke="#e5e9dd" stroke-width="3"/>
      <path d="M-78 -23L-64 -31 -49 -30 -41 -18Z" fill="#936947"/><path d="M-72 -26Q-60 -46 -50 -26" fill="none" stroke="#72523c" stroke-width="2"/>
      <path d="M-34 -36Q12 -51 23 -34L33 -20 44 -19 45 -14H19L8 -27 -15 -18 -36 -24Z" fill="#233341"/>
      <path d="M-25 -61Q-13 -91 4 -73L9 -63 6 -62 4 -54 -10 -55 -11 -45Z" fill="#b37b57"/>
      <path d="M-2 -63L6 -59 3 -40 -7 -52 -13 -48 -14 -64Z" fill="#fff3d5"/>
      <path d="M-24 -61L-5 -60Q-6 -50 18 -41L10 -34 -25 -43Z" fill="#34495a"/>
      <path d="M-26 -66Q-47 -44 -46 -19L-39 -24 -38 -18 -30 -25 -29 -18 -21 -21 -20 -17 -17 -22 -10 -19 -11 -26 -2 -22 -6 -31 9 -28 -9 -60Z" fill="#997046"/>
      ${many(14,i=>`<path d="M${-26+i} -60Q${-37+i*2} -45 ${-44+3.3*i} ${-21-(i%3)*3}" fill="none" stroke="#dab67a" stroke-width="1.3"/>`)}
      <path d="M-41 -61L-13 -88 18 -70Q-3 -65 -41 -61Z" fill="#5c4536"/>
      <path d="M-41 -64L-13 -89 18 -71Z" fill="#c49857"/>
      <path d="M-39 -65L-13 -91 14 -74 -13 -85Z" fill="#fffbef"/>
      <path d="M10 -35Q93 -106 158 -87" fill="none" stroke="#382e24" stroke-width="1.8"/>
      <path d="M158 -87V10" stroke="#304753" fill="none" stroke-width="1.1"/>
      <path d="M16 -44L22 -46 23 -41 15 -38Z" fill="#c08c5f"/>
      <g stroke="#e9f7f1" fill="none"><ellipse cx="158" cy="10" rx="14" ry="2"/><ellipse cx="158" cy="10" rx="24" ry="4" opacity=".6"/><path d="M-133 4H-31M-53 11H81M35 3H108"/></g>
    </g>` : `<path d="M0 267L137 243 314 280 0 331Z" fill="#f7faf8"/>
      <path d="M640 234Q465 281 340 316T64 442H640Z" fill="#e9eff1"/>
      <path d="M640 267Q447 284 497 314C511 331 610 323 535 353S195 383 204 444H297C270 389 485 394 568 351S485 329 504 306Q514 286 640 273Z" fill="#b0c6cc"/>
      ${trees(574,318,10,1.2)}`}
    ${trees(-6,320,8,1.4)}
    <path d="M0 288Q72 328 153 333L98 351 0 356Z" fill="#f8faf7"/>
    <path d="M640 372Q555 393 482 409L436 442H640Z" fill="#f8faf7"/>
    ${many(135,()=>`<circle class="flake" cx="${Math.floor(rand()*640)}" cy="${Math.floor(rand()*442)}" r="${(.7+rand()*1.8).toFixed(1)}" fill="white" opacity=".73"/>`)}`;
  }
  const scenes={
    river:['竹外桃花开了几枝，江面上游着几只鸭子。',()=>river(true)],
    bank:['竹子和桃花下，江面空了。',()=>river(false)],
    willow:['岸边垂柳的枝条一条条垂向水面。',()=>willow(false)],
    leaf:['枝上又细又长的柳叶。',()=>willow(true)],
    pond:['一只蜻蜓的脚刚好触到一片卷着的嫩荷叶顶端。',()=>summer(false,false)],
    flight:['蜻蜓还在空中，离嫩荷叶有一段距离。',()=>summer(false,true)],
    lotus:['阳光下满湖红荷，翠绿的叶子铺向远方。',()=>summer(true,false)],
    hill:['晚霞下，一条山路穿过红得似火的枫林。',()=>autumn(true)],
    path:['小路向上蜿蜒，白云间露出几间屋子。',()=>autumn(false)],
    snow:['戴斗笠、披蓑衣的老人坐在小船上，手里握着钓竿，四周大雪纷飞。',()=>winter(true)],
    empty:['白雪覆着空山小径，四周没有人影和飞鸟。',()=>winter(false)]
  };
  const [label,paint]=scenes[view];
  return '<svg viewBox="0 0 640 442" role="img" aria-label="'+label+'" xmlns="http://www.w3.org/2000/svg">'+paint()+
    '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="2" stitchTiles="stitch"/></filter>'+
    '<rect width="640" height="442" filter="url(#grain)" opacity=".13" style="mix-blend-mode:multiply"/></svg>';
};
