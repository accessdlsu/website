import { Inter } from "next/font/google";
import s from "./headings.module.css";

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-interx",
  display: "swap",
});

export function HeadingMark({ ticket = false }: { ticket?: boolean }) {
  return (
    <span aria-hidden="true" className={s.mark}>
      {ticket ? (
        <svg className={s.ticket} viewBox="0 0 32 22" shapeRendering="crispEdges">
          <path fill="#d58144" d="M2 2h28v2h2v5h-2v5h2v6h-2v2H2v-2H0v-6h2V9H0V4h2z" />
          <path fill="#ffde83" d="M2 0h28v2h2v5h-2v2h-2v3h2v2h2v4h-2v2H2v-2H0v-4h2v-2h2V9H2V7H0V2h2z" />
          <path fill="#683c2d" d="M20 0h2v3h-2zm0 5h2v3h-2zm0 5h2v3h-2zm0 5h2v3h-2zM11 4h2v3h2v1h3v2h-2v2h-1v4h-2v-2h-2v2H9v-4H8v-2H6V8h3V7h2zm13 1h3v2h-3zm0 4h2v2h-2zm0 4h3v2h-3z" />
          <path fill="#fff5c9" d="M3 1h15v2H3zM1 3h2v3H1z" />
        </svg>
      ) : (
        <svg className={s.console} viewBox="0 0 36 30" shapeRendering="crispEdges">
          <path fill="#10291f" d="M5 1h26v2h2v20h2v5h-2v1H3v-1H1v-5h2V3h2z" />
          <path fill="#559f62" d="M5 3h26v20H5zM3 24h30v3H3z" />
          <path fill="#b5ef80" d="M5 3h25v2H7v16H5zM3 24h30v1H3z" />
          <path fill="#18382e" d="M8 6h20v14H8zM7 26h8v1H7z" />
          <path fill="#2d5141" d="M8 6h20v2H10v12H8z" />
          <path fill="#b5ff8c" d="M12 9h2v2h2v2h2v1h-2v2h-2v2h-2v-3h2v-3h-2zM19 16h6v2h-6z" />
          <path fill="#ffda84" d="M25 21h3v2h-3zM34 4h2v2h-2zM0 9h2v2H0z" />
          <path fill="#fff5c9" d="M5 3h5v1H6v3H5zM3 24h4v1H3z" />
        </svg>
      )}
    </span>
  );
}
