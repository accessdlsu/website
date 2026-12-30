export function EastShops({ dark }: { dark: boolean }) {
  const mint = dark ? "#acfff6" : "#59fadd";
  const pink = dark ? "#ffabf7" : "#ff69be";
  const glass = dark ? "#ffcc63" : "#558798";
  const shine = dark ? "#fff3ae" : "#a9e2da";

  return <g>
    {/* Arcade: stepped marquee and recessed storefront */}
    <path d="M276 52h6v-8h8v-6h58v5h7v6h7v63l-11 6h-75Z"/>
    <path fill="#483667" d="M352 55l8-5v61l-8 4Z"/>
    <path fill="#9460bf" d="M278 54h6v-8h8v-6h52v6h6v70h-72Z"/>
    <path fill="#62478f" d="M344 40l9 5 6 5-9 5v-9h-6Z"/>
    <path fill="#d99bff" d="M284 46h60v3h-60ZM278 54h72v2h-72Z"/>
    <path fill="#533b80" d="M278 76h72v40h-72Z"/>
    <path fill={mint} d="M355 80l3-2v19l-3 2ZM285 50h58v2h-58Z"/>
    <path fill="#302350" d="M354 103l5-3v8l-5 3Z"/>
    <path stroke="#8566a3" strokeWidth="2" d="M355 105l4-2m-4 5 4-2"/>

    {/* Controller */}
    <path d="M301 47V32h26v15h-5V36h-16v11ZM310 24v-9h4v-3h10v4h-9v8Z"/>
    <path fill={pink} d="M312 20v-4h2v-2h8v1h-9v5Z"/>
    <path d="M290 42V29h3v-7h4v-4h34v4h4v7h3v13h-4v4h-9v-3h-4v-4h-14v4h-4v3h-9v-4Z"/>
    <path fill={mint} d="M292 40V30h3v-7h4v-3h30v3h4v7h3v10h-4v3h-6v-3h-4v-3h-16v3h-4v3h-6v-3Z"/>
    <path fill="#392664" d="M295 38v-7h3v-6h3v-2h26v2h3v6h3v7h-3v2h-3v-3h-3v-3h-20v3h-3v3h-3v-2Z"/>
    <path fill="#fffbee" d="M302 25h3v3h3v3h-3v3h-3v-3h-3v-3h3ZM311 31h2v1h-2Zm4 0h2v1h-2Z"/>
    <path fill={pink} d="M320 29h4v4h-4Zm5-4h4v4h-4ZM281 32h3v-4h2v4h3v2h-3v4h-2v-4h-3Z"/>
    <path fill="#ffe377" d="M340 23h3v-3h2v3h3v2h-3v3h-2v-3h-3Z"/>

    <path d="M274 56h4v-4h72v4h4v24h-80Z"/>
    <path fill="#ae448c" d="M354 57l10-6v23l-10 6Z" stroke="#292841" strokeWidth="2"/>
    <path fill={pink} d="M276 58h4v-4h68v4h4v17h-76Z"/>
    <path fill="#281d47" d="M278 60h4v-4h64v4h4v13h-72Z"/>
    <text x="314" y="69" fontWeight="900" fontSize="13" letterSpacing="1" fill="#fff1fa">ARCADE</text>
    <path fill={mint} d="M280 61h3v2h2v4h-2v2h-3v-2h2v-4h-2ZM348 61h-3v2h-2v4h2v2h3v-2h-2v-4h2Z"/>
    <path stroke="#ffe493" strokeWidth="2" strokeDasharray="3 4" d="M278 77h73"/>
    <path d="M282 81h64v32h-64Z"/>
    <path fill={dark ? "#583497" : "#3b416d"} d="M284 83h18v26h-18Zm42 0h18v26h-18Z"/>
    {[286, 328].map((x, i) => <g key={x} transform={`translate(${x} 84)`}>
      <path d="M0 0h14v8h-1v6h2v12H0V14h2V8H0Z"/>
      <path fill={i ? pink : mint} d="M1 1h12v3H1ZM3 6h8v7H3ZM1 17h13v2H1Z"/>
      <path fill="#483770" d="M2 20h11v5H2ZM4 9h2V8h3v1h1v2H9v-1H5v1H4Z"/>
      <path fill="#ffbe4d" d="M3 14h2v2H3Zm6 1h3v1H9Zm-3 6h2v2H6Z"/>
      <path fill="white" opacity=".6" d="M1 1h5L1 6Z"/>
    </g>)}
    <path fill="#aa7ddd" d="M304 81h20v34h-20Z"/>
    <path fill={dark ? "#ff83cf" : "#5083ae"} d="M306 83h16v29h-16Z"/>
    <path fill="white" opacity=".36" d="M306 92l9-9h5l-14 14ZM316 103l6-6v4l-6 6Z"/>
    <path d="M313 83h2v30h-2ZM306 89h16v2h-16ZM302 113h24v3h-24Z"/>
    <path fill="#fff4c9" d="M310 99h2v5h-2Zm6 0h2v5h-2Z"/>
    <path fill={mint} d="M279 82h2v26h-2Zm68 0h2v26h-2ZM300 116h28v2h-28Z"/>
    <path fill={pink} d="M280 113h20v2h-20Zm48 0h20v2h-20Z"/>

    {/* Foundry stacks and sawtooth skylights */}
    {[421, 438].map((x, i) => <g key={x} transform={`translate(${x} ${i ? 13 : 22})`}>
      <path d="M0 0h14v6h-2v37H2V6H0Z"/>
      <path fill="#a45140" d="M4 5h6v35H4Z"/>
      <path fill="#ffae62" d="M4 5h2v31H4Z"/>
      <path fill="#fee3ac" d="M4 10h6v4H4Zm0 9h6v4H4Z"/>
      <path fill="#82929a" d="M2 2h10v2H2Z"/>
    </g>)}
    <path d="M374 54l29-19 11 4v6l20-13 12 5v8l14 8v60l-11 5h-75Z"/>
    <path fill="#864437" d="M448 51l10 4v57l-10 4Z"/>
    <path fill="#c96938" d="M376 56l26-17v14l31-17v17h13v63h-70Z"/>
    <path fill="#714042" d="M404 38l8 3v5l-8 5ZM435 35l9 4v12h-9Z"/>
    <path fill={glass} d="M385 53l15-10v10Zm27 0 19-12v12Z"/>
    <path stroke="#292841" strokeWidth="2" d="M393 47v7m28-8v8m5-11v11"/>
    <path stroke="#ffbd64" strokeWidth="2" d="M376 55l26-17m1 15 30-18"/>
    <path fill="#f69846" d="M376 55h70v59h-70Z"/>
    <path fill="#ae5033" d="M376 70h70v6h-70Zm0 38h70v8h-70Z"/>
    <path d="M372 54h78v18h-78Z"/>
    <path fill="#ffe1a2" d="M374 56h74v14h-74Z"/>
    <text x="411" y="67" fontWeight="900" fontSize="11" letterSpacing=".7">WORKSHOP</text>
    <path stroke="#804139" strokeWidth="2" d="M376 59h2m-2 8h2m66-8h2m-2 8h2"/>
    <path d="M450 56l12 5v12l-12-1Z"/>
    <path fill="#a45637" d="M450 58l10 4v9l-10-2Z"/>

    {/* External steam line */}
    <path fill="none" stroke="#292841" strokeWidth="7" d="M447 79h8v22h-5v13"/>
    <path fill="none" stroke="#9bb4ae" strokeWidth="3" d="M447 79h8v22h-5v13"/>
    <path d="M451 85h8v3h-8Zm0 9h8v3h-8Z"/>
    <path fill="#dfe4bf" d="M452 85h5v1h-5Zm0 9h5v1h-5Z"/>

    {/* Raised roller door, pegboard and workbench */}
    <path d="M379 74h44v42h-44Z"/>
    <path fill="#61747b" d="M381 76h40v11h-40Z"/>
    <path stroke="#b2c2b9" d="M381 77h40m-40 4h40m-40 4h40"/>
    <path stroke="#ffbd42" strokeWidth="4" strokeDasharray="4 4" d="M381 89h40"/>
    <path fill={dark ? "#975135" : "#714346"} d="M382 92h38v13h-38Z"/>
    <path fill={shine} d="M385 92h12v2h-12Z"/>
    <path fill="#ffc455" d="M388 98h2v6h-2Zm8-3h2v8h-2Z"/>
    <path fill="#d4e4dc" d="M385 96h7v3h-7Zm10 5h4v3h-4Zm7-7h2v3h2v-3h2v5h-2v5h-2v-5h-2Z"/>
    <path fill="#ba5339" d="M383 108h18v7h-18Z"/>
    <path fill="#ffbc67" d="M381 105h40v2h-40Zm5 5h12v1h-12Zm0 3h12v1h-12Z"/>
    <path fill="#7ba4a5" d="M412 94h6v2h-1v7h2v2h-9v-2h5v-5h-3Z"/>
    <path fill="#dad9af" d="M413 98h1v3h-1ZM378 116h46v2h-46Z"/>
    <path d="M425 92h19v24h-19Z"/>
    <path fill={glass} d="M427 94h15v13h-15Z"/>
    <path fill={shine} d="M427 94h12l-12 10Z"/>
    <path d="M433 94h2v13h-2ZM427 99h15v2h-15Z"/>
    <path fill="#497076" d="M427 109h15v6h-15Z"/>
    <path fill="#ffd16d" d="M438 110h3v2h-3Z"/>
    {[[433, 82, 1], [442, 76, .65]].map(([x, y, scale]) => <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#b5c7bc" stroke="#292841" strokeWidth="2" d="M-2-8h4v2l2 1 2-1 2 3-2 1v4l2 1-2 3-2-1-2 1v2h-4V6l-2-1-2 1-2-3 2-1v-4l-2-1 2-3 2 1 2-1Z"/>
      <path d="M-3-3h6v6h-6Z"/>
      <path fill="#ffb34a" d="M-1-1h2v2h-2Z"/>
    </g>)}
  </g>;
}
