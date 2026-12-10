import {useState,useRef} from 'react';
import './MiniMap.css';

export interface MiniMapProps {
  stepIndex: number;
  destinationName?: string;
  interactive?: boolean;
}

const WAYPOINTS = [
  { x: 46, y: 154 },
  { x: 118, y: 154 },
  { x: 118, y: 84 },
  { x: 256, y: 52 },
];

export function MiniMap({ stepIndex, destinationName = '고양아람누리',interactive=false }: MiniMapProps) {
  const [zoom,setZoom]=useState(1);const [offset,setOffset]=useState({x:0,y:0});const drag=useRef<{x:number;y:number;ox:number;oy:number}|null>(null);
  const safeIndex = Math.max(0, Math.min(stepIndex, WAYPOINTS.length - 1));
  const current = WAYPOINTS[safeIndex];

  return (
    <div className="mini-map" role="img" aria-label={`현재 ${safeIndex + 1}단계 이동 중, 목적지 ${destinationName}`}>
      <svg className="mini-map__svg" viewBox="0 0 312 200" width="312" height="200" style={{touchAction:interactive?"none":"auto"}} onPointerDown={e=>{if(!interactive)return;drag.current={x:e.clientX,y:e.clientY,ox:offset.x,oy:offset.y};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current)return;const d=drag.current;setOffset({x:d.ox+(e.clientX-d.x)*312/e.currentTarget.clientWidth,y:d.oy+(e.clientY-d.y)*200/e.currentTarget.clientHeight})}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}><g transform={`translate(${156+offset.x} ${100+offset.y}) scale(${zoom}) translate(-156 -100)`}>
        {/* Background */}
        <rect x="0" y="0" width="312" height="200" rx="14" className="mini-map__ground" />

        {/* Calm road network */}
        <path d="M 16 154 H 296" className="mini-map__road" />
        <path d="M 118 20 V 184" className="mini-map__road" />
        <path d="M 118 84 H 296" className="mini-map__road" />

        {/* Major blocks */}
        <rect x="26" y="34" width="70" height="44" rx="8" className="mini-map__block" />
        <rect x="144" y="106" width="84" height="32" rx="8" className="mini-map__block" />
        <rect x="218" y="24" width="76" height="44" rx="8" className="mini-map__block" />

        {/* Walking route */}
        <polyline
          points="46,154 118,154 118,84 256,52"
          fill="none"
          className="mini-map__route"
        />

        {/* Labels (17px in 312x200 1:1 coordinate space) */}
        <text x="26" y="184" className="mini-map__label">출발</text>
        <text x="130" y="103" className="mini-map__label">경유지</text>
        <text x="238" y="28" textAnchor="end" className="mini-map__dest">{destinationName}</text>

        <circle cx="118" cy="154" r="7" className="mini-map__waypoint"/><circle cx="118" cy="84" r="7" className="mini-map__waypoint"/>
        {/* Destination pin */}
        <g transform="translate(244 20)"><path d="M12 32S0 20 0 12a12 12 0 1 1 24 0c0 8-12 20-12 20Z" fill="#1F504A" stroke="white" strokeWidth="2"/><circle cx="12" cy="11" r="4" fill="white"/></g>

        {/* Current position */}
        <circle cx={current.x} cy={current.y} r="13" className="mini-map__pulse" />
        <circle cx={current.x} cy={current.y} r="10" className="mini-map__current" />
      </g></svg>{interactive&&<div className="mini-map__tools"><button type="button" aria-label="확대" onClick={()=>setZoom(v=>Math.min(3,v+.25))}>+</button><button type="button" aria-label="축소" onClick={()=>setZoom(v=>Math.max(1,v-.25))}>−</button></div>}<span className="mini-map__notice">시연용 개략도</span>
    </div>
  );
}
