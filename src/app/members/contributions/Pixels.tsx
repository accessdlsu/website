import type { SVGProps } from "react";

function sprite(path: string) {
  return function Pixel({ size = 16, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
    return (
      <svg viewBox="0 0 16 16" width={size} height={size} shapeRendering="crispEdges"
        role={props["aria-label"] ? "img" : undefined} {...props}>
        <path d={path} fill="currentColor" fillRule="evenodd" />
      </svg>
    );
  };
}

export const BookMarked = sprite("M2 1h12v14H2zM4 3v7h8V3h-2v5L8 6 6 8V3zM4 12v1h8v-1z");
export const Users = sprite("M3 2h5v1h1v4H8v1H3V7H2V3h1zM2 9h7v1h2v4H0v-4h2zM11 3h3v4h-3zM11 9h4v1h1v4h-3v-4h-2z");
export const GitCommitHorizontal = sprite("M0 7h3V5h2V3h6v2h2v2h3v2h-3v2h-2v2H5v-2H3V9H0zM5 6v4h1v1h4v-1h1V6h-1V5H6v1z");
export const CircleDot = sprite("M4 1h8v2h2v2h1v6h-1v2h-2v2H4v-2H2v-2H1V5h1V3h2zM5 3v2H3v6h2v2h6v-2h2V5h-2V3zM6 6h4v4H6z");
export const GitPullRequest = sprite("M1 1h5v5H5v5h1v4H1v-4h2V6H1zM11 0v2h3v2h1v7h1v4h-5v-4h2V5h-2v2L7 4z");
export const GitMerge = sprite("M1 1h5v5H5v5h1v4H1v-4h2V6H1zM6 6h2v2h3V7h5v5h-5v-2H7V8H6z");
export const Star = sprite("M7 0h2v3h1v2h6v2h-2v2h-2v3h1v3h-2v-1H9v-1H7v1H5v1H3v-3h1V9H2V7H0V5h6V3h1z");
export const GitFork = sprite("M1 1h5v5H5v1h6V6h-1V1h5v5h-2v3H9v2h2v4H5v-4h2V9H3V6H1z");
export const GitBranch = sprite("M1 1h5v4H5v4h3V7h3V5h-1V1h5v4h-2v4h-3v2H5v1h1v3H1v-3h2V5H1z");
export const MessageSquare = sprite("M1 1h14v11H8v1H6v2H3v-3H1zM3 3v7h10V3z");
export const CheckCircle2 = sprite("M0 7h3v2h2v2h1V9h2V7h2V5h2V3h3v3h-1v2h-2v2h-2v2H8v2H4v-2H2v-2H0z");
