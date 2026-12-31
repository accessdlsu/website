export function Orbit() {
  return (
    <svg
      viewBox="0 0 480 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect width="480" height="180" fill="#071328" />

      <g fill="#9cecff">
        <rect x="18" y="19" width="2" height="2" />
        <rect x="42" y="122" width="2" height="2" />
        <rect x="74" y="28" width="3" height="2" />
        <rect x="102" y="14" width="2" height="2" />
        <rect x="126" y="121" width="2" height="2" />
        <rect x="171" y="26" width="2" height="2" />
        <rect x="206" y="111" width="3" height="2" />
        <rect x="244" y="20" width="2" height="2" />
        <rect x="277" y="52" width="2" height="2" />
        <rect x="302" y="22" width="3" height="2" />
        <rect x="347" y="32" width="2" height="2" />
        <rect x="389" y="18" width="2" height="2" />
        <rect x="430" y="52" width="2" height="2" />
        <rect x="459" y="27" width="3" height="2" />
      </g>
      <g fill="#42739b">
        <rect x="30" y="81" width="1" height="1" />
        <rect x="91" y="103" width="1" height="1" />
        <rect x="154" y="43" width="1" height="1" />
        <rect x="228" y="83" width="1" height="1" />
        <rect x="265" y="12" width="1" height="1" />
        <rect x="366" y="71" width="1" height="1" />
        <rect x="444" y="115" width="1" height="1" />
      </g>

      <g transform="translate(424 36)">
        <rect x="0" y="3" width="12" height="2" fill="#d8f6ff" />
        <rect x="2" y="1" width="8" height="6" fill="#a6d8e8" />
        <rect x="4" y="0" width="4" height="1" fill="#effdff" />
        <rect x="1" y="7" width="10" height="1" fill="#42739b" />
      </g>

      <path fill="none" stroke="#70d8fc" opacity=".5" strokeDasharray="3 5"
        d="M-6 148Q214 3 490 51"/>
      <g data-satellite="">
        <g transform="translate(157 76) rotate(-15)">
          {[-1, 1].map(side => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path fill="#799ab6" d="M16-3h22v7H16z"/>
              <path fill="#e6f2ff" d="M16-3h22v3H16z"/>
              <path fill="#feae43" d="M30-19h74v38H30z"/>
              <path fill="#ffec94" d="M30-19h74v2H30z"/>
              {Array.from({length: 6}, (_,i) => (
                <g key={i} transform={`translate(${33 + i * 12} -15)`}>
                  <path fill="#182c68" d="M0 0h9v30H0z"/>
                  <path fill="#497ccc" d="M1 1h7v8H1zm0 10h7v8H1zm0 10h7v8H1z"/>
                  <path fill="#82d7ff" d="M1 1h7v2H1zm0 10h7v2H1zm0 10h7v2H1z"/>
                </g>
              ))}
            </g>
          ))}
          <path fill="#7896b5" d="M-23-15h46v31h-6v6h-34v-6h-6z"/>
          <path fill="#fff5cf" d="M-23-16h46v23h-46z"/>
          <path fill="#e47b36" d="M-19-15h6v31h-6zm32 0h6v31h-6z"/>
          <path fill="#112445" d="M-9-9H9V9H-9z"/>
          <path fill="#89ffda" d="M-5-5H5V5H-5z"/>
          <path fill="#228691" d="M-3-1h6v4h-6z"/>
          <path fill="#bfd7dc" d="M-3-24h6v9h-6zm-13-11h32v5h-4v4H7v3H-7v-3h-5v-4h-4z"/>
          <path fill="#fff8d8" d="M-16-36h32v3h-32zm15-8h2v9h-2z"/>
          <path fill="#ff7654" d="M-3-47h6v5h-6z"/>
        </g>
      </g>
      <g transform="translate(-183 -73) scale(1.52)">
      <path fill="none" stroke="#3cdcff" strokeWidth="4" opacity=".6" d="M260 180a94 86 0 0 1 188 0"/>
      <path d="M233 180h214l-3-18-6-17-9-15-13-13-15-10-18-7-21-4-21 1-20 5-18 9-15 12-12 15-8 17-5 25Z" fill="#0c2c51" />
      <path d="M242 180h199l-3-17-7-17-10-15-13-12-16-10-18-7-20-3-20 1-18 5-17 9-15 12-11 15-8 17-4 22Z" fill="#164875" />
      <path d="M243 180h198l-3-16-7-16-10-14-14-12-16-10-18-6-20-3-20 1-18 5-17 8-15 12-11 14-8 17-4 20Z" fill="#205986" />

      <path d="M239 180h207M243 172h198M246 164h191M250 155h183M256 146h171M264 137h155M275 127h133M290 118h102M310 110h62" fill="none" stroke="#42e7ed" strokeWidth="2" />
      <path d="M255 180h189M260 171h181M267 161h169M276 151h154M287 141h137M301 131h119M319 122h93" fill="none" stroke="#9afff5" strokeWidth="1" />
      <path d="M240 180h210" stroke="#d7ffff" strokeWidth="2" />

      <path d="M303 128h14v-5h12v-4h13v7h11v7h9v8h-13v5h-18v-4h-13v-5h-15Z" fill="#70b879" />
      <path d="M369 119h12v5h9v8h-6v7h-12v-5h-8v-8h5Z" fill="#98c86c" />
      <path d="M283 153h11v-6h12v6h9v8h-7v6h-18v-4h-7Z" fill="#4d9c72" />
      <path d="M345 164h10v-5h13v5h8v7h-7v5h-24Z" fill="#74b779" />
      <path d="M404 145h10v6h8v8h-7v5h-14v-8h-5v-6h8Z" fill="#5eaa78" />
      <path d="M291 123h8v-4h10v5h-6v5h-12ZM382 157h8v-5h9v6h-5v6h-12Z" fill="#c1d979" />

      <path d="M270 141h18v3h11v4h-9v3h-15v-3h-8v-4h3ZM332 112h18v3h12v4h-8v3h-18v-4h-7v-3h3ZM395 132h15v3h10v4h-8v3h-16v-4h-6v-3h5Z" fill="#d9f5ec" />
      <path d="M250 166h20v3h10v4h-14v3h-18v-4h-5v-3h7ZM362 137h17v3h12v4h-8v3h-19v-4h-6v-3h4Z" fill="#b4e4e6" />

      <g opacity=".85" fill="#5be9ee">
        <rect x="250" y="177" width="3" height="3" />
        <rect x="258" y="174" width="2" height="2" />
        <rect x="272" y="177" width="2" height="3" />
        <rect x="292" y="172" width="3" height="2" />
        <rect x="317" y="176" width="2" height="3" />
        <rect x="338" y="173" width="3" height="2" />
        <rect x="371" y="177" width="2" height="3" />
        <rect x="393" y="174" width="3" height="2" />
        <rect x="422" y="177" width="2" height="3" />
      </g>
      </g>
    </svg>
  );
}
