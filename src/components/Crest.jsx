// The logo as a solid 3D object: darker copies stacked behind the face give it thickness, and stars twinkle on its corners.
const depth = [9, 8, 7, 6, 5, 4, 3, 2, 1];
const stars = [[1138, 497, 1, 2.6], [637, 812, 0.8, 3.9], [1625, 540, 0.75, 4.7], [1786, 790, 1, 3.3], [1262, 1072, 0.85, 5.4], [905, 560, 0.5, 6]]; // x, y, size, delay

export default function Crest() {
  return (
    <div className="crest"><div className="crest-body">
      {depth.map(z => <img key={z} src="/assets/logo.webp" alt="" style={{ transform: `translateZ(calc(${-z} * min(1.5px,.2vw)))` }} />)}
      <svg viewBox="140 200 2140 1110" role="img" aria-label="Merlyn Family Salon and Bridal Studio">
        <defs>
          <path id="strand" pathLength="1" d="M1077 221C1081 228 1094 247 1100 262C1106 277 1112 295 1111 310C1110 325 1103 342 1095 350C1087 358 1074 361 1062 360C1050 359 1033 353 1026 345C1019 337 1017 322 1022 312C1027 302 1040 292 1055 287C1070 282 1092 281 1110 283C1128 285 1150 290 1165 300C1180 310 1198 328 1200 345C1202 362 1192 386 1180 400C1168 414 1152 423 1130 430C1108 437 1083 441 1045 440C1007 439 949 432 900 422C851 412 793 394 750 382C707 370 672 360 640 353C608 346 588 342 560 343C532 344 495 349 470 360C445 371 425 388 410 410C395 432 387 463 380 490C373 517 369 548 370 570C371 592 378 606 385 620C392 634 402 654 410 657C418 660 429 648 431 640C433 632 428 619 420 610C412 601 400 592 385 588C370 584 352 581 330 585C308 589 273 596 250 612C227 628 204 652 190 680C176 708 168 747 165 780C162 813 167 850 175 880C183 910 199 940 215 960C231 980 251 990 270 998C289 1006 311 1010 330 1010C349 1010 374 1007 385 1000C396 993 400 978 397 970C394 962 382 953 370 951C358 949 337 952 325 960C313 968 303 985 300 1000C297 1015 298 1032 305 1050C312 1068 322 1090 340 1105C358 1120 383 1133 410 1138C437 1143 473 1133 500 1135C527 1137 551 1140 570 1148C589 1156 605 1170 612 1185C619 1200 619 1223 612 1235C605 1247 585 1254 570 1256C555 1258 532 1252 520 1245C508 1238 499 1222 499 1212C499 1202 510 1190 520 1187C530 1184 547 1185 560 1192C573 1199 592 1220 600 1230C608 1240 609 1240 606 1250C603 1260 586 1284 582 1291"/>
          <linearGradient id="wipe-edge"><stop offset=".86" stopColor="#fff"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
          <mask id="m-strand" maskUnits="userSpaceOnUse" x="140" y="200" width="2140" height="1110">
            <use href="#strand" className="strand"/><use href="#strand" className="strand" transform="matrix(-1 0 0 1 2421 0)"/>
          </mask>
          <mask id="m-name" maskUnits="userSpaceOnUse" x="630" y="485" width="1165" height="620">
            <rect className="wipe" x="600" y="480" width="1400" height="640" fill="url(#wipe-edge)"/>
          </mask>
          <clipPath id="c-tag"><rect x="640" y="1140" width="1140" height="75"/></clipPath>
        </defs>
        <g mask="url(#m-strand)"><image href="/assets/logo.webp" x="140" y="200" width="2140" height="1110"/></g>
        <g mask="url(#m-name)"><image href="/assets/logo.webp" x="140" y="200" width="2140" height="1110"/></g>
        <g className="tag" clipPath="url(#c-tag)"><image href="/assets/logo.webp" x="140" y="200" width="2140" height="1110"/></g>
      </svg>
      <svg className="stars" viewBox="140 200 2140 1110" aria-hidden="true">
        <radialGradient id="star-glow"><stop stopColor="#fff6d2" stopOpacity=".9"/><stop offset=".35" stopColor="#f7dc8c" stopOpacity=".35"/><stop offset="1" stopColor="#f7dc8c" stopOpacity="0"/></radialGradient>
        <radialGradient id="star-core"><stop offset=".15" stopColor="#fff"/><stop offset=".45" stopColor="#fff0bd"/><stop offset="1" stopColor="#e9c56a"/></radialGradient>
        {stars.map(([x, y, size, delay]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
            <g className="star" style={{ animationDelay: `${delay}s` }}><circle r="70" fill="url(#star-glow)"/><path d="M0-84C5-16 16-5 84 0C16 5 5 16 0 84C-5 16-16 5-84 0C-16-5-5-16 0-84Z"/></g>
          </g>
        ))}
      </svg>
    </div></div>
  );
}
