"use client";

import { DragLift, ThemeToggle } from "@accessdlsu/ui";
import styles from "./HardwareActions.module.css";

export function ThemeToggleSpecimen() {
  return (
    <section className={styles.specimen} aria-labelledby="theme-toggle-specimen-title">
      <div className={styles.heading}>
        <div>
          <p className={`${styles.pixel} ${styles.eyebrow}`}>01 / OVERWORLD</p>
          <h2 id="theme-toggle-specimen-title" className={styles.title}>Day and night</h2>
        </div>
        <span className={`${styles.pixel} ${styles.chip}`}>1 BIT</span>
      </div>

      <div className={styles.dioramaFrame}>
        <div
          className={styles.diorama}
          role="img"
          aria-label="A tiny pixel terrain with a communications tower, changing from day to night with the theme toggle"
        >
          <div className={styles.sky} />
          <div className={styles.cloud} />
          <div className={styles.sun} />
          <div className={styles.moon} />
          <div className={styles.backRidge} />
          <div className={styles.frontRidge} />
          <div className={`${styles.tree} ${styles.treeOne}`}><i /></div>
          <div className={`${styles.tree} ${styles.treeTwo}`}><i /></div>
          <div className={styles.tower}>
            <span className={styles.towerMast} />
            <span className={styles.towerHead} />
            <span className={styles.towerBody} />
            <span className={styles.towerSignal} />
          </div>
          <div className={styles.ground} />
          <div className={`${styles.pixel} ${styles.dioramaReadout}`}>
            <span>ACCESS-01</span>
            <span className={styles.modeReadout} />
          </div>
        </div>
      </div>

      <div className={styles.controlBar}>
        <div>
          <p className={styles.bodyCopy}>Switch themes to change the sky.</p>
          <p className={`${styles.pixel} ${styles.hint}`}>LIGHT / DARK</p>
        </div>
        <ThemeToggle className={styles.themeToggle} />
      </div>
    </section>
  );
}

export function DragLiftSpecimen() {
  return (
    <section className={styles.specimen} aria-labelledby="drag-lift-specimen-title">
      <div className={styles.heading}>
        <div>
          <p className={`${styles.pixel} ${styles.eyebrow}`}>02 / MOTHERBOARD</p>
          <h2 id="drag-lift-specimen-title" className={styles.title}>CPU socket</h2>
        </div>
        <span className={`${styles.pixel} ${styles.chip}`}>8 BIT</span>
      </div>

      <div className={styles.cpuStage}>
        <div className={`${styles.pixel} ${styles.slotLabel}`}>SLOT_17 / CPE_CORE</div>
        <div className={styles.socket} aria-hidden="true">
          <span className={styles.socketLatch} />
          <span className={styles.socketRail} />
        </div>
        <div className={styles.cpuCardSlot}>
          <DragLift label="Lift the socketed ACCESS CPU module">
            <div className={styles.cpuCard}>
              <div className={styles.cpuHeader}>
                <span className={`${styles.pixel} ${styles.cpuLabel}`}>CPE / CORE-08</span>
                <span className={`${styles.pixel} ${styles.readyLight}`}>READY</span>
              </div>
              <div className={styles.cpuDie}>
                <span className={styles.dieCore}>A</span>
                <span className={styles.dieTraceOne} />
                <span className={styles.dieTraceTwo} />
                <span className={styles.dieTraceThree} />
              </div>
              <div className={styles.cpuFooter}>
                <span className={`${styles.pixel} ${styles.cpuLabel}`}>ACCESS DLSU</span>
                <span className={`${styles.pixel} ${styles.cpuLabel}`}>8-BIT I/O</span>
              </div>
            </div>
          </DragLift>
        </div>
        <div className={`${styles.pixel} ${styles.liftHint}`}>PRESS ENTER TO LIFT</div>
      </div>

      <p className={styles.bodyCopy}>Drag the CPU or press Enter to lift it. Press Escape to reset.</p>
    </section>
  );
}
