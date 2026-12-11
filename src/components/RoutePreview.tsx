import {useState,useRef} from 'react';
import route from '../data/route.json';
import places from '../data/places.json';
import {MiniMap} from './MiniMap';
import './OpenMap.css';
type Coord=[number,number];
export function RoutePreview({destinationName,useRealRoute,interactive=true}:{destinationName:string;useRealRoute:boolean;interactive?:boolean}){
 const [zoom,setZoom]=useState(1);
 const [offset,setOffset]=useState({x:0,y:0});
 const drag=useRef<{x:number;y:number;ox:number;oy:number}|null>(null);
 const known=places.places.find(p=>p.name===destinationName);
 if(!useRealRoute&&!known)return <MiniMap stepIndex={0} destinationName={destinationName} interactive={interactive}/>;
 const coords:Coord[]=useRealRoute?route.coordinates as Coord[]:[[places.center.lon,places.center.lat],[known!.lon,known!.lat]];
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const ratio=Math.cos((minY+maxY)/2*Math.PI/180);
 const k=Math.min(240/Math.max(.00001,(maxX-minX)*ratio),145/Math.max(.00001,maxY-minY));
 const project=(p:Coord):Coord=>[156+(p[0]-(minX+maxX)/2)*ratio*k,108-(p[1]-(minY+maxY)/2)*k];
 const a=project(coords[0]),b=project(coords[coords.length-1]);
 return <div className="open-map route-preview"><svg className="open-map__canvas" viewBox="0 0 312 224" role="img" aria-label={useRealRoute?'저장된 실제 도보 경로':'출발지와 목적지 위치'} style={{touchAction:interactive?'none':'auto'}} onPointerDown={e=>{if(!interactive)return;drag.current={x:e.clientX,y:e.clientY,ox:offset.x,oy:offset.y};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current)return;const d=drag.current,rect=e.currentTarget.getBoundingClientRect();setOffset({x:d.ox+(e.clientX-d.x)*312/rect.width,y:d.oy+(e.clientY-d.y)*224/rect.height})}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
 <g transform={`translate(${156+offset.x} ${112+offset.y}) scale(${zoom}) translate(-156 -112)`}>
 {useRealRoute&&<><polyline points={coords.map(p=>project(p).join(',')).join(' ')} fill="none" stroke="var(--card)" strokeWidth="13" strokeLinejoin="round" strokeLinecap="round"/><polyline points={coords.map(p=>project(p).join(',')).join(' ')} fill="none" stroke="var(--text)" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/></>}
 <circle cx={a[0]} cy={a[1]} r="9" fill="var(--orange)" stroke="var(--card)" strokeWidth="3"/>
 <g transform={`translate(${b[0]-12} ${b[1]-29})`}><path d="M12 32S0 20 0 12a12 12 0 1 1 24 0c0 8-12 20-12 20Z" fill="var(--text)" stroke="var(--card)" strokeWidth="2"/><circle cx="12" cy="11" r="4" fill="var(--card)"/></g>
 <text x={Math.max(40,Math.min(272,a[0]))} y={Math.min(215,a[1]+22)} textAnchor="middle" fontSize="13" fill="var(--text)">마두역</text>
 <text x={Math.max(65,Math.min(247,b[0]))} y={Math.max(14,b[1]-35)} textAnchor="middle" fontSize="13" fill="var(--text)">{destinationName}</text>
 </g></svg>{interactive&&<div className="mini-map__tools"><button type="button" aria-label="확대" onClick={()=>setZoom(v=>Math.min(3,v+.25))}>+</button><button type="button" aria-label="축소" onClick={()=>setZoom(v=>Math.max(1,v-.25))}>−</button></div>}<div className="open-map__attrib">{useRealRoute?'저장된 실제 경로 · © OpenStreetMap 기여자':'실제 경로 미확보 · 위치 표시'}</div></div>
}
