"use client";

import * as LucideIcons from "lucide-react";
import Card from "../card";
import { PlaceholderProps } from "./types";
import s from "./placeholder.module.css";

export function Placeholder({
  title = "Coming Soon",
  message = "This content is currently being developed. Please check back later.",
  icon = "History",
  className = "",
  cardSize = "full",
  children,
}: PlaceholderProps) {
  // Dynamically get the icon component from Lucide icons with proper typing
  const IconComponent = LucideIcons[icon] as React.ComponentType<
    React.SVGProps<SVGSVGElement>
  >;
  const Icon = IconComponent || LucideIcons.History;

  return (
    <Card size={cardSize} className={`${s.panel} ${className}`}>
      <div className={s.frame}>
        <span className={s.tag} aria-hidden="true">NEXT LEVEL</span>
        <div className={s.screen}>
          <span className={s.scan} aria-hidden="true" />
          <Icon className={s.icon} strokeWidth={2.5} />
          <span className={s.cursor} aria-hidden="true" />
        </div>
        <div className={s.lights} aria-hidden="true"><i /><i /><i /></div>
      </div>
      <div className={s.copy}>
        <h2>{title}</h2>
        <p>{message}</p>
        {children}
      </div>
      <div className={s.status}>
        <span aria-hidden="true">READY TO LOAD</span>
        <span className={s.loader} aria-hidden="true" />
      </div>
    </Card>
  );
}

export default Placeholder;
