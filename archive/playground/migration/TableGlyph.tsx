type TableGlyphName = "view" | "edit" | "copy" | "download" | "more" | "settings" | "reset" | "search";

export function TableGlyph({ name }: { name: TableGlyphName }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" shapeRendering="crispEdges" aria-hidden="true">
      {name === "view" && <>
        <path fill="currentColor" d="M1 8h2V6h2V5h8v1h2v2h2v2h-2v2h-2v1H5v-1H3v-2H1z" />
        <path fill="#081815" d="M7 7h4v1h1v3h-1v1H7v-1H6V8h1z" />
        <path fill="currentColor" d="M8 8h2v3H8z" />
      </>}
      {name === "edit" && <>
        <path fill="currentColor" d="M3 13h2v2h-2zM5 11h2v2H5zm2-2h2v2H7zm2-2h2v2H9zm2-2h2v2h-2zm2-2h2v2h-2z" />
        <path fill="currentColor" d="M2 14h3v2H2z" />
        <path fill="#081815" d="M3 14h2v1H3z" />
      </>}
      {name === "copy" && <>
        <path fill="currentColor" d="M5 2h9v2h2v12H7v-2H5z" />
        <path fill="#081815" d="M7 4h6v1h1v9H8v-1H7z" />
        <path fill="currentColor" d="M2 5h3v2H4v7h3v2H2z" />
      </>}
      {name === "download" && <>
        <path fill="currentColor" d="M8 2h3v7h3l-5 5-5-5h4zM2 15h14v2H2z" />
        <path fill="#081815" d="M8 4h3v5h-3z" />
      </>}
      {name === "more" && <path fill="currentColor" d="M2 3h14v3H2zm0 5h14v3H2zm0 5h14v3H2z" />}
      {name === "settings" && <>
        <path fill="currentColor" d="M2 3h14v2H2zm0 5h14v2H2zm0 5h14v2H2z" />
        <path fill="#081815" d="M5 2h3v4H5zm6 5h3v4h-3zm-5 5h3v4H6z" />
        <path fill="currentColor" d="M6 3h1v2H6zm6 5h1v2h-1zm-5 5h1v2H7z" />
      </>}
      {name === "reset" && <>
        <path fill="currentColor" d="M8 2h5v2H8V3H5v2H3v6h2v2h3v2H5v-1H3v-2H1V6h2V4h2V2z" />
        <path fill="currentColor" d="M13 5h3v3h-2V6h-1zM10 8h6v2h-6z" />
      </>}
      {name === "search" && <>
        <path fill="currentColor" d="M3 2h7v2h2v2h2v6h-2v2h-2v2H4v-2H2V5h1z" />
        <path fill="#081815" d="M5 4h4v2h2v4H9v2H5v-2H4V6h1z" />
        <path fill="currentColor" d="M12 12h2v2h-2zm2 2h2v2h-2z" />
      </>}
    </svg>
  );
}
