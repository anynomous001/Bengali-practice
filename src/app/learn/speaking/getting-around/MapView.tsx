"use client";

import { useId } from "react";
import { placeRect, px, viewBoxOf, walk, type Dir, type RoadMap, type Route } from "@/lib/directions";

const DEG: Record<Dir, number> = { N: 0, E: 90, S: 180, W: 270 };
export type Mark = "right" | "wrong" | "target";

/** One of our own maps: roads, places with Bengali names, a "you are here" arrow and, if asked, a route. Places can be tapped (`onPlace`). */
export default function MapView({ map, route, marks = {}, onPlace, label, flag }: {
  map: RoadMap;
  /** Draw this route on the map. */
  route?: Route;
  marks?: Record<string, Mark>;
  onPlace?: (id: string) => void;
  label: string;
  /** Put a flag on this place (the end of a drawn route). */
  flag?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const vb = viewBoxOf(map);
  const path = route ? walk(map, route).points.map((p) => px(map, p)) : null;
  const [sx, sy] = px(map, map.start);
  return (
    <svg className="dm-svg" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="group" aria-label={label}>
      <defs>
        <marker id={`${uid}-ar`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="dm-arrow" /></marker>
      </defs>
      {map.roads.map((e, i) => { const [a, b] = [px(map, e[0]), px(map, e[1])]; return <line key={i} className="dm-road" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />; })}
      {map.roads.map((e, i) => { const [a, b] = [px(map, e[0]), px(map, e[1])]; return <line key={`c${i}`} className="dm-road-mid" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />; })}
      {path && <polyline className="dm-path" points={path.map((p) => p.join(",")).join(" ")} markerEnd={`url(#${uid}-ar)`} />}
      {map.places.map((p) => {
        const r = placeRect(map, p);
        const mark = marks[p.id];
        const cls = "dm-place" + (mark ? ` is-${mark}` : "") + (onPlace ? " is-tap" : "");
        const cx = r.x + r.w / 2;
        const lines = p.label;
        const inner = (
          <>
            {onPlace && <rect className="dm-hit" x={r.x - 5} y={r.y - 5} width={r.w + 10} height={r.h + 10} />}
            <rect className="dm-box" x={r.x} y={r.y} width={r.w} height={r.h} rx="8" />
            <text className="dm-name" lang="bn" x={cx} y={lines.length === 1 ? r.y + r.h / 2 + 4.5 : r.y + r.h / 2 - 3} textAnchor="middle">{lines[0]}</text>
            {lines[1] && <text className="dm-name" lang="bn" x={cx} y={r.y + r.h / 2 + 12} textAnchor="middle">{lines[1]}</text>}
            {flag === p.id && <g transform={`translate(${r.x + r.w - 4},${r.y - 2})`}><line className="dm-pole" x1="0" y1="0" x2="0" y2="-18" /><path className="dm-flag" d="M0,-18 L13,-13 L0,-8 z" /></g>}
          </>
        );
        return onPlace ? (
          <g key={p.id} className={cls} role="button" tabIndex={0} aria-label={p.label.join(" ")}
            onClick={() => onPlace(p.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPlace(p.id); } }}>{inner}</g>
        ) : <g key={p.id} className={cls}>{inner}</g>;
      })}
      <g className="dm-you" transform={`translate(${sx},${sy}) rotate(${DEG[map.heading]})`} aria-hidden>
        <circle r="11" className="dm-you-dot" />
        <path d="M0,-17 L7,-5 L-7,-5 z" className="dm-you-arrow" />
      </g>
    </svg>
  );
}
