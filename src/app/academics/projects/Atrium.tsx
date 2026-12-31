import s from "./Atrium.module.css";

export function Atrium({ night }: { night: boolean }) {
  return (
    <div className={s.atrium} data-night={night} aria-hidden>
      <div className={s.scene}>
        {[[5,25],[74,30],[95,25],[31,39],[68,39]].map(([x,y]) =>
          <i key={x} className={s.lamp} style={{left:x+"%",top:y+"%"}}/>)}
        {[[46,41],[54,41],[50,38],[12,26],[85,21],[78,70],[23,71]].map(([x,y],i) =>
          <i key={x} className={s.star} style={{left:x+"%",top:y+"%",animationDelay:-i*1.7+"s"}}/>)}
      </div>
    </div>
  );
}
