const floors: Record<number, [string, string, string]> = {
  10: ["Academics research lab", "#164454", "#65f4fa"],
  9: ["Finance vault", "#493747", "#ffca56"],
  8: ["Promotions design studio", "#493261", "#ff83b4"],
  7: ["Logistics warehouse", "#403844", "#ff9155"],
  6: ["Documentation records server", "#203761", "#79afff"],
  5: ["Human Resources lounge", "#244743", "#ade880"],
  4: ["Events production", "#352660", "#c990ff"],
  3: ["Affiliations international office", "#15475a", "#54dcff"],
  2: ["Alliances negotiation", "#393252", "#ff9986"],
};

const ink = "#091428", iron = "#233753", steel = "#55728a";
const mint = "#52eaca", gold = "#ffba50", paper = "#fff3d6";

function box(x: number, y: number, width: number, height: number, fill: string) {
  return <rect {...{ x, y, width, height, fill }} />;
}

function repeat(count: number, draw: (i: number) => React.ReactNode) {
  return Array.from({ length: count }, (_, i) => <g key={i}>{draw(i)}</g>);
}

function worker(x: number, y: number, shirt: string, style: number, task: "type" | "carry" | "point" | "drink") {
  const skin = ["#ffcf99", "#cf805b", "#ffad7d", "#995946"][style];
  const hair = [ink, "#542f40", "#9f4939", ink][style];
  return (
    <g transform={`translate(${x} ${y}) scale(${style % 2 ? -1 : 1} 1)`}>
      {box(-7, -1, 16, 2, ink)}
      <path fill={iron} d="M-4-8h8v7H1v-4h-2v4h-3z" />
      <path fill={paper} d="M-4-2h4v2h-4zm5 0h5v2H1z" />
      <path fill={shirt} d="M-3-14h6v2h2v6h-9v-6h1z" />
      {box(-3, -12, 2, 6, "#13224366")}
      {box(1, -12, 1, 4, ink)}{box(1, -10, 2, 2, paper)}
      <g className="dept-nod">
        {box(-4, -21, 9, 8, skin)}
        <path fill={hair} d="M-5-21h2v-2h7v1h2v3H0v2h-2v3h-3z" />
        {style === 1 && box(-7, -24, 5, 5, hair)}
        {style === 2 && box(-7, -19, 4, 8, hair)}
        {style === 3 && box(-6, -22, 11, 4, hair)}
        {box(3, -18, 1, 2, ink)}
        {style === 0 && <path fill={mint} d="M-2-18h8v3H2v-2h-4z" />}
      </g>
      <g className={task === "carry" ? "" : "dept-hand"}>
        {task === "carry" && <>
          {box(3, -16, 11, 10, "#d68443")}{box(7, -16, 3, 4, gold)}
          {box(10, -10, 3, 2, paper)}
        </>}
        {task === "drink" && <path fill={gold} d="M6-15h5v5H6zm5 1h2v3h-2z" />}
        <path fill={shirt} d="M-4-12h3v2h7v3H-4z" />
        {box(5, -10, 3, 3, skin)}
        {task === "point" && <path fill={paper} d="M7-11h2v-3h2v-3h2v-3h2v3h-2v3h-2v3H9v2H7z" />}
      </g>
    </g>
  );
}

function crate(x: number, y: number) {
  return <g>
    {box(x, y, 18, 13, "#b7613f")}{box(x, y, 16, 11, "#ed9850")}
    {box(x + 6, y, 4, 5, gold)}{box(x + 2, y + 7, 6, 3, paper)}
    {box(x + 3, y + 8, 4, 1, ink)}
  </g>;
}

function plant(x: number) {
  return <g transform={`translate(${x} 63)`}>
    <path fill="#158c80" d="M-1-6v-15h3v8h3v-4h4v6H6v3H2v2z" />
    <path fill={mint} d="M-1-10h-5v-3h-3v-6h5v3h3zm0-9v-6h4v6z" />
    {box(-5, -7, 10, 7, steel)}{box(-6, -7, 12, 2, paper)}
  </g>;
}

function desk(x: number, width: number) {
  return <g>
    {box(x + 2, 55, width - 4, 10, ink)}
    {box(x + 4, 57, width - 8, 6, iron)}
    {box(x, 53, width, 3, steel)}{box(x, 53, width, 1, mint)}
    {box(x + 6, 59, 5, 1, gold)}
  </g>;
}

function monitor(x: number, color: string) {
  return <g>
    {box(x + 8, 48, 4, 5, steel)}{box(x, 37, 20, 14, ink)}
    {box(x + 2, 39, 16, 10, iron)}
    {repeat(3, i => box(x + 4, 41 + i * 2, 11 - i * 3, 1, color))}
    <g className="dept-led">{box(x + 10, 45, 2, 2, paper)}</g>
  </g>;
}

function interior(floor: number, color: string) {
  switch (floor) {
    case 10:
      return <>
        {repeat(3, i => <g transform={`translate(${79 + i * 29} 15)`}>
          <path fill={steel} d="M4 0h16v3h4v31h-4v3H4v-3H0V3h4z" />
          {box(2, 4, 20, 28, ink)}{box(4, 5, 16, 26, "#116778")}
          <g className="dept-float" style={{ animationDelay: `-${i * .6}s` }}>
            {repeat(6, j => box(7 + [0, 2, 4, 2, 0, 2][j], 10 + j * 3, [10, 6, 2, 6, 10, 6][j], 2, i === 1 ? gold : mint))}
            {box(16, 7, 2, 2, paper)}{box(5, 24, 2, 2, color)}
          </g>
          {box(5, 5, 1, 12, color)}{box(8, 33, 8, 2, mint)}
        </g>)}
        {desk(74, 92)}{monitor(31, color)}{desk(21, 40)}
        {repeat(4, i => <g transform={`translate(${185 + i * 9} 53)`}>
          <path fill={paper} d="M2-12h4v6h2v6H0v-6h2z" />
          {box(1, -5, 6, 4, [mint, gold, color, "#ff7989"][i])}
        </g>)}
        {desk(179, 46)}{worker(26, 64, paper, 0, "type")}
        {worker(99, 69, color, 2, "point")}{worker(218, 65, paper, 3, "type")}
      </>;
    case 9:
      return <>
        {repeat(2, side => <g transform={`translate(${side ? 166 : 14} 19)`}>
          {box(0, 0, 60, 40, ink)}
          {repeat(3, row => <g>
            {repeat(4, i => <g>
              {box(2 + i * 14, row * 13 + 2, 13, 11, steel)}
              {box(4 + i * 14, row * 13 + 4, 10, 8, iron)}
              {box(7 + i * 14, row * 13 + 6, 4, 2, gold)}
            </g>)}
          </g>)}
        </g>)}
        <path fill={steel} stroke={ink} strokeWidth="4" d="M104 14h32l10 10v24l-10 10h-32L94 48V24z" />
        <path fill={iron} stroke={gold} strokeWidth="2" d="M108 20h24l8 8v16l-8 8h-24l-8-8V28z" />
        <g transform="translate(120 36)">
          <g className="dept-wheel">
            <path fill={gold} d="M-2-14h4v28h-4zM-14-2h28v4h-28z" />
            {box(-5, -5, 10, 10, ink)}{box(-3, -3, 6, 6, paper)}
          </g>
        </g>
        {desk(16, 54)}{monitor(24, mint)}
        {repeat(10, i => <g>
          {box(166 + i % 5 * 10, 59 - Math.floor(i / 5) * 6, 9, 5, gold)}
          {box(167 + i % 5 * 10, 59 - Math.floor(i / 5) * 6, 7, 2, paper)}
        </g>)}
        {worker(49, 65, mint, 1, "type")}{worker(83, 65, color, 0, "point")}
        <g className="dept-walk">{worker(162, 72, paper, 3, "carry")}</g>
      </>;
    case 8:
      return <>
        {box(77, 15, 86, 41, ink)}{box(80, 18, 80, 35, iron)}
        {box(91, 20, 53, 31, "#7954a7")}
        {box(118, 23, 15, 15, gold)}
        <path fill={color} d="M91 44h6v-6h6v-6h6v-6h6v6h6v6h6v6h8v6H91z" />
        <path fill={mint} d="M110 51v-5h6v-5h6v-5h6v-5h6v5h5v6h5v9z" />
        {repeat(5, i => box(148, 21 + i * 6, 8, 5, [paper, gold, mint, color, ink][i]))}
        <g className="dept-slide"><path fill={paper} stroke={ink} d="M102 33v12l3-3 3 5 3-2-3-5h5z" /></g>
        {repeat(3, i => <g transform={`translate(${173 + i * 16} ${19 + i % 2 * 4})`}>
          {box(0, 0, 14, 20, paper)}{box(1, 1, 12, 14, [gold, mint, color][i])}
          {box(4, 4, 6, 7, iron)}{box(2, 17, 8, 1, steel)}
        </g>)}
        {monitor(22, color)}{monitor(43, mint)}{desk(18, 50)}
        {desk(172, 51)}{box(181, 50, 22, 3, paper)}
        {worker(33, 67, color, 2, "type")}{worker(154, 64, gold, 1, "point")}
        {worker(209, 65, mint, 3, "type")}
      </>;
    case 7:
      return <>
        {repeat(2, side => <g transform={`translate(${side ? 166 : 14} 15)`}>
          {box(0, 0, 60, 49, iron)}
          {repeat(3, j => <g>
            {repeat(3, i => (i + j + side) % 4 !== 0 && crate(2 + i * 19, 2 + j * 16))}
            {box(0, 15 + j * 16, 60, 2, color)}
          </g>)}
        </g>)}
        {box(78, 16, 82, 4, steel)}
        <g className="dept-slide">
          {box(99, 16, 18, 6, gold)}{box(107, 22, 2, 10, ink)}
          {crate(99, 32)}
        </g>
        {box(64, 54, 112, 8, ink)}
        {repeat(14, i => box(66 + i * 8, 56, 5, 4, steel))}
        <g className="dept-slide">{crate(80, 41)}{crate(134, 41)}</g>
        {worker(54, 68, gold, 0, "type")}{worker(185, 67, mint, 1, "point")}
        <g className="dept-walk">{worker(117, 74, color, 2, "carry")}</g>
      </>;
    case 6:
      return <>
        {repeat(6, i => <g transform={`translate(${15 + i * 36} 15)`}>
          {box(0, 0, 30, 47, steel)}{box(2, 2, 26, 43, ink)}
          {repeat(6, j => <g transform={`translate(4 ${4 + j * 7})`}>
            {box(0, 0, 22, 5, iron)}
            {box(2, 2, 11, 1, steel)}
            <g className="dept-led" style={{ animationDelay: `-${(i + j * 3) * .17}s` }}>
              {box(15, 1, 2, 2, j % 3 ? mint : gold)}{box(19, 1, 2, 2, color)}
            </g>
          </g>)}
        </g>)}
        {desk(80, 79)}{monitor(92, color)}{monitor(114, mint)}
        {repeat(5, i => box(139, 51 - i * 2, 14 - i, 2, i % 2 ? steel : paper))}
        {worker(45, 65, mint, 0, "point")}{worker(111, 68, color, 3, "type")}
        <g className="dept-walk">{worker(188, 70, gold, 1, "carry")}</g>
      </>;
    case 5:
      return <>
        {plant(23)}{plant(215)}
        {box(40, 25, 28, 29, ink)}{box(42, 27, 24, 9, steel)}
        {box(47, 29, 13, 4, gold)}{box(51, 45, 8, 7, paper)}
        <g className="dept-led">{box(54, 37, 2, 8, gold)}</g>
        {desk(35, 39)}
        {box(90, 42, 83, 21, "#247b72")}
        {repeat(3, i => box(94 + i * 25, 44, 23, 12, color))}
        {box(87, 51, 8, 13, mint)}{box(168, 51, 8, 13, mint)}
        {worker(105, 63, gold, 2, "drink")}{worker(157, 63, iron, 3, "drink")}
        {worker(74, 65, color, 1, "type")}
        {box(114, 59, 34, 4, "#de8957")}{box(118, 63, 3, 6, ink)}{box(141, 63, 3, 6, ink)}
        {box(127, 54, 7, 5, paper)}
        <g className="dept-float">{box(128, 49, 2, 3, paper)}{box(132, 46, 1, 4, paper)}</g>
      </>;
    case 4:
      return <>
        {repeat(2, i => <g transform={`translate(${i ? 222 : 18} 15) scale(${i ? -1 : 1} 1)`}>
          {box(0, 0, 18, 47, ink)}
          {repeat(2, j => <g>
            {box(2, 3 + j * 22, 14, 17, steel)}{box(4, 5 + j * 22, 10, 13, iron)}
            <g className="dept-led">{box(7, 9 + j * 22, 4, 5, color)}</g>
          </g>)}
          {box(34, 0, 13, 6, gold)}
          <path className="dept-slide" fill={i ? mint : color} opacity=".32" d="M34 6h13l54 39H51z" />
        </g>)}
        {repeat(19, i => <g transform={`translate(${74 + i * 5} 48)`}>
          <g className="dept-beat" style={{ animationDelay: `-${i * .21}s` }}>
            {box(0, -12 - i * 7 % 19, 4, 12 + i * 7 % 19, [mint, color, gold][i % 3])}
          </g>
        </g>)}
        {desk(73, 95)}
        {repeat(16, i => box(80 + i * 5, 49 + i % 3, 3, 2, i % 2 ? gold : mint))}
        {worker(64, 66, gold, 2, "point")}{worker(120, 68, color, 0, "type")}
        {worker(181, 65, mint, 3, "point")}
      </>;
    case 3:
      return <>
        {box(71, 15, 98, 40, ink)}{box(73, 17, 94, 36, "#245284")}
        {repeat(9, i => box(80 + i * 10, 17, 1, 36, "#386596"))}
        {repeat(3, i => box(73, 23 + i * 11, 94, 1, "#386596"))}
        <path fill={mint} d="M77 21h25v5h-5v5h-8v4h-5v-6h-7zm13 14h12v4h-4v6h-4v5h-3zm23-10h7v-4h36v6h-7v5h-8v6h-4v-7h-9v-4h-8v4h-7zm-5 7h16v8h-4v7h-5v-8h-7zm36 9h12v7h-12z" />
        <path fill="none" stroke={paper} strokeDasharray="2 2" d="M86 27L117 35 143 26 150 44" />
        <g className="dept-led">{[86, 117, 143, 150].map((x, i) => <rect key={x} x={x - 2} y={[25, 33, 24, 42][i]} width="4" height="4" fill={gold} />)}</g>
        {repeat(2, i => <g transform={`translate(${i ? 178 : 19} 17)`}>
          {repeat(3, j => <g>
            {box(j * 15, 0, 12, 12, paper)}
            {box(j * 15 + 5, 2, 2, 5, ink)}{box(j * 15 + 5, 6, 2 + j * 2, 2, ink)}
          </g>)}
        </g>)}
        {desk(17, 47)}{monitor(37, color)}{desk(177, 46)}{monitor(183, mint)}
        {worker(28, 65, gold, 2, "type")}{worker(132, 64, color, 1, "point")}
        {worker(210, 65, paper, 3, "type")}
      </>;
    case 2:
      return <>
        {plant(22)}{plant(218)}
        {repeat(2, i => <g transform={`translate(${i ? 179 : 46} 15)`}>
          <path fill={i ? color : mint} d="M0 0h15v31H10v4H5v-4H0z" />
          {box(4, 9, 7, 7, paper)}{box(6, 11, 3, 3, iron)}
        </g>)}
        <g className="dept-float">
          <path fill="none" stroke={mint} strokeWidth="4" d="M120 25v-4H96v14h20v-6" />
          <path fill="none" stroke={color} strokeWidth="4" d="M120 31v5h24V22h-20v6" />
        </g>
        {worker(86, 62, mint, 0, "point")}{worker(154, 62, color, 1, "point")}
        {desk(72, 96)}{box(100, 51, 40, 2, paper)}
        {box(115, 49, 11, 2, gold)}
        {worker(104, 71, color, 2, "type")}{worker(136, 71, mint, 3, "type")}
      </>;
  }
}

export function DepartmentArt({ floor }: { floor: number }) {
  if (!floors[floor]) return null;
  const [name, wall, color] = floors[floor];
  return (
    <svg viewBox="0 0 240 80" width="100%" style={{ display: "block", height: "auto" }}
      role="img" aria-label={name} shapeRendering="crispEdges">
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .dept-led { animation: deptBlink 1.3s steps(2) infinite alternate }
          .dept-nod { animation: deptBob 2s steps(2) infinite alternate }
          .dept-hand { animation: deptBob .65s steps(2) infinite alternate }
          .dept-float { animation: deptRise 2s steps(4) infinite alternate }
          .dept-slide, .dept-walk { animation: deptMove 3s steps(16) infinite alternate }
          .dept-wheel { animation: deptTurn 9s steps(32) infinite }
          .dept-beat { animation: deptPulse .8s steps(6) infinite alternate }
        }
        @keyframes deptBlink { to { opacity: .3 } }
        @keyframes deptBob { to { transform: translateY(-1px) } }
        @keyframes deptRise { to { transform: translateY(-4px) } }
        @keyframes deptMove { to { transform: translateX(16px) } }
        @keyframes deptTurn { to { transform: rotate(360deg) } }
        @keyframes deptPulse { to { transform: scaleY(.35) } }
      `}</style>
      {box(0, 0, 240, 80, ink)}{box(6, 8, 228, 54, wall)}
      {repeat(7, i => <g>
        {box(13 + i * 31, 12, 28, 42, "#08162840")}
        {box(13 + i * 31, 12, 28, 1, steel)}
      </g>)}
      {repeat(2, i => <g transform={`translate(${i ? 227 : 5} 8)`}>
        {box(0, 0, 8, 55, iron)}{box(2, 1, 2, 49, steel)}
        {repeat(4, j => box(0, 4 + j * 14, 8, 3, ink))}
        {box(1, 22, 6, 9, ink)}{box(3, 24, 2, 5, gold)}
      </g>)}
      {box(6, 60, 228, 15, iron)}
      {repeat(3, i => box(6, 61 + i * 6, 228, 1, ink))}
      {repeat(12, i => <g>
        {box(8 + i * 19, 62, 1, 5, steel)}{box(16 + i * 19, 68, 1, 5, steel)}
        {box(6 + i * 19, 2, 16, 3, iron)}
      </g>)}
      {box(6, 75, 228, 1, color)}
      {repeat(4, i => <g>
        {box(19 + i * 56, 6, 34, 5, ink)}
        {box(21 + i * 56, 7, 30, 2, color)}
        {box(24 + i * 56, 8, 24, 1, paper)}
      </g>)}
      {interior(floor, color)}
    </svg>
  );
}

