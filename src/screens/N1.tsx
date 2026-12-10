import { useEffect,useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { speak, stopSpeech } from '../app/speech';
import { DEMO_NEARBY_PLACES,DEFAULT_DESTINATION } from '../demo';
import { Button } from '../components/Button';
import { ChoiceRow } from '../components/ChoiceRow';
import { TopBar } from '../components/TopBar';
import './N1.css';
export interface N1Props {state:FlowState;dispatch:React.Dispatch<FlowAction>;onLongPressLogo:()=>void;}
export function N1({state,dispatch,onLongPressLogo}:N1Props){
 const [mode,setMode]=useState('도보');const [minutes,setMinutes]=useState(30);const [results,setResults]=useState(false);
 const places=[...DEMO_NEARBY_PLACES,{id:DEFAULT_DESTINATION.id,name:DEFAULT_DESTINATION.name,walkLabel:DEFAULT_DESTINATION.durationLabel,reason:'공연과 문화생활을 즐길 수 있어요',destination:DEFAULT_DESTINATION}].filter(p=>p.destination.totalMinutes<=minutes);
 useEffect(()=>{if(state.soundOn)speak(results?'가고 싶은 곳을 골라 주세요':'오늘은 어떻게 이동하고 싶으세요?');return()=>stopSpeech()},[results,state.soundOn]);
 return <div className="screen n1-screen"><TopBar onBack={()=>results?setResults(false):dispatch({type:'BACK'})} onLongPressLogo={onLongPressLogo} soundOn={state.soundOn} onToggleSound={()=>dispatch({type:'TOGGLE_SOUND'})}/>
 <p className="guide-eyebrow">장소 탐색</p><h1 className="screen-title">{results?'이런 곳은 어떠세요?':'어떻게 떠나볼까요?'}</h1>
 <div className="screen-body">{results?<><p className="n1-hint">{mode} · {minutes}분 이내</p>{mode==='도보'?places.map(p=><ChoiceRow key={p.id} title={p.name} meta={p.walkLabel} description={p.reason} onClick={()=>{dispatch({type:'SELECT_DESTINATION',destinationId:p.id});dispatch({type:'NAVIGATE',to:'G2'})}}/>):<p className="small-note">대중교통 추천은 아직 시연용 경로가 준비되지 않았어요. 도보로 조건을 바꿔 주세요.</p>}{mode==='도보'&&!places.length&&<p className="small-note">이 시간 안에 추천할 시연 장소가 없어요.</p>}</>:<><section className="n1-condition"><h2>이동 수단</h2><div className="n1-options">{['도보','대중교통'].map(v=><button key={v} aria-pressed={mode===v} onClick={()=>setMode(v)}>{v}</button>)}</div></section><section className="n1-condition"><h2>편도 이동 시간</h2><div className="n1-options">{[10,20,30].map(v=><button key={v} aria-pressed={minutes===v} onClick={()=>setMinutes(v)}>{v}분 이내</button>)}</div></section></>}</div>
 <div className="screen-actions"><Button variant="primary" onClick={()=>setResults(v=>!v)}>{results?'조건 다시 선택하기':'장소 추천받기'}</Button></div></div>
}
