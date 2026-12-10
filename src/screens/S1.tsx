import { useEffect, useRef, useState } from 'react';
import type { FlowAction } from '../app/flow';
import { COPY } from '../copy';
import './S1.css';

export interface S1Props {
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
  captureMode?: boolean;
  stageMode?: boolean;
}

export function S1({ dispatch, onLongPressLogo, captureMode = false, stageMode = false }: S1Props) {
  const holdRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const lines = [COPY.s1.title.replace(/,$/, ''), COPY.s1.desc];
  const total = lines[0].length + lines[1].length;
  const [count, setCount] = useState(captureMode ? total : 0);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (captureMode) return;
    const timers: number[] = [];
    let cancelled = false;
    const later = (fn:()=>void, ms:number) => { timers.push(window.setTimeout(()=>{if(!cancelled)fn()},ms)); };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const begin = () => {
      if(cancelled)return;
      if(reduced){setCount(total);later(()=>{if(!pausedRef.current)dispatch({type:'START_SETUP'})},1800);return;}
      for(let i=1;i<=total;i++) later(()=>setCount(i),1600+i*82+(i>lines[0].length?270:0));
      const end=1600+total*82+270;
      later(()=>{if(!pausedRef.current)setLeaving(true)},end+950);
      later(()=>{if(!pausedRef.current)dispatch({type:'START_SETUP'})},end+1250);
    };
    // Wait briefly for the brand typeface, with a bounded fallback.
    if(document.fonts) Promise.race([document.fonts.load('400 18px MaruBuri'),new Promise(resolve=>later(()=>resolve(null),450))]).then(begin,begin);
    else begin();
    return ()=>{cancelled=true;timers.forEach(window.clearTimeout);if(holdRef.current!==null)window.clearTimeout(holdRef.current)};
  },[captureMode,dispatch,total,stageMode]);
  const clearHold=()=>{if(holdRef.current!==null){window.clearTimeout(holdRef.current);holdRef.current=null}};
  return <div className={`screen s1-screen${leaving?' is-leaving':''}${captureMode?' is-static':''}`}>
    <div className="s1-brand">
      <button type="button" className="s1-logo-btn" aria-label="나비아" onPointerDown={()=>{clearHold();holdRef.current=window.setTimeout(()=>{pausedRef.current=true;onLongPressLogo()},1500)}} onPointerUp={clearHold} onPointerLeave={clearHold} onPointerCancel={clearHold}>
        <img src={`${import.meta.env.BASE_URL}logos/navia-wordmark-white.svg`} alt="나비아" className="s1-logo s1-logo--fallback"/>
        <span className="s1-logo-layers" aria-hidden="true">
          <span className="s1-wing-flight"><img src={`${import.meta.env.BASE_URL}logos/navia-splash-wing.svg`} className="s1-wing-flap" alt=""/></span>
          <img src={`${import.meta.env.BASE_URL}logos/navia-splash-word.svg`} className="s1-word" alt=""/>
        </span>
      </button>
      <h1 className="s1-slogan" aria-label={lines.join(' ')}>
        {lines.map((line,index)=><span className="s1-slogan-line" key={index} aria-hidden="true">{Array.from(line).map((char,i)=><span key={i} className={count>i+(index?lines[0].length:0)?'is-typed':''}>{char}</span>)}</span>)}
      </h1>
    </div>
  </div>;
}
