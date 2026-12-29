"use client";

import { useId, useRef } from "react";
import Image from "next/image";
import s from "./ArchiveStory.module.css";

export function ArchiveSlide({ src, label }: { src: string; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  return (
    <figure className={s.slide}>
      <button
        ref={trigger}
        type="button"
        className={s.slideButton}
        aria-label={`Enlarge: ${label}`}
        onClick={() => dialog.current?.showModal()}
      >
        <span className={s.photo}>
          <Image src={src} alt="" fill sizes="(max-width: 640px) 92vw, (max-width: 1100px) 45vw, 30vw" />
        </span>
      </button>
      <figcaption className={s.slideCaption}>{label}</figcaption>
      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby={titleId}
        onClose={() => trigger.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className={s.dialogPhoto}>
          <Image src={src} alt={label} fill sizes="(min-width: 1000px) 88vw, 96vw" />
        </div>
        <div className={s.dialogBar}>
          <p id={titleId}>{label}</p>
          <button type="button" className={s.close} aria-label="Close photo" onClick={() => dialog.current?.close()}>
            Close
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges">
              <path d="M2 2h2v2h4V2h2v2H8v4h2v2H8V8H4v2H2V8h2V4H2z" />
            </svg>
          </button>
        </div>
      </dialog>
    </figure>
  );
}
