export function WavingAce({ hand }: { hand: string }) {
  return (
    <>
      <path fill="#092220" d="M7 0h4v1h1v2h1v3h1v8H3V9h1V6h1V3h1V1h1z" />
      <path fill="#16ba83" d="M7 1h4v2h1v4h1v6H4V9h1V7h1V3h1z" />
      <path fill="#fff" d="M7 2h4v4H7zm0 6h4v1H7z" />
      <path fill="#193455" d="M8 3h2v3H8zM6 7h1v1h4V7h1v1h-1v1H7V8H6z" />
      <path fill="#09533f" d="M8 10h2v1h1v2h-1v-1H8v1H7v-2h1z" />
      <g className={hand}>
        <path fill="#092220" d="M13 9h1V5h1V4h3v1h1v4h-1v2h-2v1h-3z"/>
        <path fill="#21d698" d="M13 10h2V6h1V5h1v1h1v2h-1v2h-2v1h-2z"/>
      </g>
    </>
  );
}
