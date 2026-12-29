import Link from "next/link";
import PageHeader from "@/components/ui/page-header";
import s from "./ComingSoonStage.module.css";

export type StageVariant =
  | "upcoming-events"
  | "past-events"
  | "workshops"
  | "competitions"
  | "tutorials"
  | "projects"
  | "mentorship"
  | "members"
  | "officers"
  | "alumni";

const META: Record<
  StageVariant,
  { code: string; status: string; paths: readonly (readonly [string, string])[] }
> = {
  "upcoming-events": {
    code: "EVT-01",
    status: "STANDBY",
    paths: [
      ["currentColor", "M4 6h24v22H4z"],
      ["#090b10", "M6 12h20v14H6z"],
      ["currentColor", "M9 3h3v5H9zm11 0h3v5h-3zM9 15h4v4H9zm6 0h4v4h-4zm6 0h3v4h-3zm-12 6h4v3H9z"],
      ["#ffda84", "M15 21h4v3h-4z"],
    ],
  },
  "past-events": {
    code: "EVT-02",
    status: "ARCHIVED",
    paths: [
      ["currentColor", "M2 7h28v18H2z"],
      ["#090b10", "M4 9h24v12H4z"],
      ["currentColor", "M8 12h6v6H8zm10 0h6v6h-6zM14 14h4v2h-4z"],
      ["#090b10", "M10 14h2v2h-2zm10 0h2v2h-2z"],
      ["#ffda84", "M7 22h18v2H7z"],
    ],
  },
  workshops: {
    code: "EVT-03",
    status: "BUILDING",
    paths: [
      ["currentColor", "M3 10h26v14H3z"],
      ["#090b10", "M5 12h22v10H5z"],
      ["currentColor", "M7 14h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2zM7 18h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2z"],
      ["#ffda84", "M12 5h8v5h-8zM8 24h4v3H8zm12 0h4v3h-4z"],
    ],
  },
  competitions: {
    code: "EVT-04",
    status: "ARENA IDLE",
    paths: [
      ["currentColor", "M8 4h16v3h4v6h-3v3h-4v3h-3v4h4v3h2v3H8v-3h2v-3h4v-4h-3v-3H7v-3H4V7h4z"],
      ["#090b10", "M6 9h2v3H6zm18 0h2v3h-2z"],
      ["#fff5c9", "M11 7h3v5h-3zm2-4h2v2h-2z"],
    ],
  },
  tutorials: {
    code: "ACA-01",
    status: "BUFFERING",
    paths: [
      ["currentColor", "M2 5h28v19H18v3h5v2H9v-2h5v-3H2z"],
      ["#090b10", "M4 7h24v15H4z"],
      ["currentColor", "M13 10h2v1h2v1h2v1h2v2h-2v1h-2v1h-2v1h-2z"],
      ["#ffda84", "M6 9h3v2H6z"],
    ],
  },
  projects: {
    code: "ACA-02",
    status: "BLUEPRINT",
    paths: [
      ["currentColor", "M6 6h20v20H6z"],
      ["#090b10", "M9 9h14v14H9z"],
      ["currentColor", "M12 12h8v8h-8zM9 2h2v4H9zm6 0h2v4h-2zm6 0h2v4h-2zM9 26h2v4H9zm6 0h2v4h-2zm6 0h2v4h-2zM2 9h4v2H2zm0 6h4v2H2zm0 6h4v2H2zm24-12h4v2h-4zm0 6h4v2h-4zm0 6h4v2h-4z"],
      ["#ffda84", "M14 14h4v4h-4z"],
    ],
  },
  mentorship: {
    code: "ACA-03",
    status: "CONNECTING",
    paths: [
      ["currentColor", "M4 6h10v10H4zm14 10h10v10H18z"],
      ["#090b10", "M6 8h6v6H6zm14 10h6v6h-6z"],
      ["currentColor", "M14 10h6v2h-6zm4 2h2v4h-2zM10 16h2v6h-2zm2 4h6v2h-6z"],
      ["#ffda84", "M8 10h2v2H8zm14 10h2v2h-2z"],
    ],
  },
  members: {
    code: "MEM-01",
    status: "INDEXING",
    paths: [
      ["currentColor", "M3 6h26v20H3z"],
      ["#090b10", "M5 8h22v16H5z"],
      ["currentColor", "M7 10h7v7H7zm9 1h9v2h-9zm0 4h9v2h-9zm-9 4h18v3H7z"],
      ["#ffda84", "M9 12h3v3H9z"],
    ],
  },
  officers: {
    code: "MEM-02",
    status: "COMMAND",
    paths: [
      ["currentColor", "M9 3h14v2h4v4h2v11h-2v5h-4v3h-4v2h-6v-2H9v-3H5v-5H3V9h2V5h4z"],
      ["#090b10", "M11 6h10v2h3v3h1v8h-1v4h-3v2H11v-2H8v-4H7v-8h1V8h3z"],
      ["#ffda84", "M11 10h2v4h2v-4h2v4h2v-4h2v8H11z"],
      ["#fff5c9", "M13 18h6v2h-6z"],
    ],
  },
  alumni: {
    code: "MEM-03",
    status: "ORBITING",
    paths: [
      ["currentColor", "M10 4h12v2h4v4h2v12h-2v4h-4v2H10v-2H6v-4H4V10h2V6h4z"],
      ["#090b10", "M11 6h10v2h3v3h2v10h-2v3h-3v2H11v-2H8v-3H6V11h2V8h3z"],
      ["currentColor", "M14 6h4v20h-4zM6 14h20v4H6z"],
      ["#090b10", "M15 8h2v16h-2zM8 15h16v2H8z"],
      ["#ffda84", "M14 14h4v4h-4zM24 3h4v4h-4z"],
    ],
  },
};

export function ComingSoonStage({
  variant,
  title,
  description,
  emptyTitle,
  emptyDescription,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: {
  variant: StageVariant;
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  const { code, status, paths } = META[variant];
  return (
    <main className={s.page} data-variant={variant}>
      <div className={s.inner}>
        <PageHeader title={title} description={description} />

        <section className={s.stage} aria-label={emptyTitle}>
          <div className={s.bar}>
            <span>
              <span className={s.statusDot} aria-hidden="true" />
              {code}
            </span>
            <span>{status}</span>
          </div>
          <div className={s.body}>
            <div className={s.emblem} aria-hidden="true">
              <svg width="64" height="64" viewBox="0 0 32 32" shapeRendering="crispEdges" focusable="false">
                {paths.map(([fill, d], i) => (
                  <path key={i} fill={fill} fillRule="evenodd" d={d} />
                ))}
              </svg>
            </div>
            <h2>{emptyTitle}</h2>
            <p>{emptyDescription}</p>
            <div className={s.actions}>
              <Link href={primaryHref} className={s.primaryKey}>
                {primaryLabel}
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges">
                  <path d="M2 3h3v2h2v2h2v2H7v2H5v2H2v-2h2V9h2V7H4V5H2zm7 0h2v2h2v2h2v2h-2v2h-2v2H9v-2h2V9h2V7h-2V5H9z" fillRule="evenodd" />
                </svg>
              </Link>
              {secondaryHref && secondaryLabel && (
                <Link href={secondaryHref} className={s.secondaryKey}>
                  {secondaryLabel}
                </Link>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
