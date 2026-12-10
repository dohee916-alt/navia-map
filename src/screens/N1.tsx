import { useEffect,useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { speak, stopSpeech } from '../app/speech';
import { DEMO_NEARBY_PLACES,DEFAULT_DESTINATION } from '../demo';
import { Cheonjiin } from '../components/Cheonjiin';
import { Button } from '../components/Button';
import { ChoiceRow } from '../components/ChoiceRow';
import { TopBar } from '../components/TopBar';
import './N1.css';
export interface N1Props {state:FlowState;dispatch:React.Dispatch<FlowAction>;onLongPressLogo:()=>void;}
export function N1({state,dispatch,onLongPressLogo}:N1Props){
 const [mode,setMode]=useState('도보');const [minutes,setMinutes]=useState(30);const [results,setResults]=useState(false);const [searching,setSearching]=useState(false);const [query,setQuery]=useState('');const [keyboard,setKeyboard]=useState(true);
 const allPlaces=[...DEMO_NEARBY_PLACES,{id:DEFAULT_DESTINATION.id,name:DEFAULT_DESTINATION.name,walkLabel:DEFAULT_DESTINATION.durationLabel,reason:'공연과 문화생활을 즐길 수 있어요',destination:DEFAULT_DESTINATION}];
 const places=allPlaces.filter(p=>p.destination.totalMinutes<=minutes);
 const searchMatches=query.trim()?allPlaces.filter(p=>p.name.includes(query.trim())):[];
 useEffect(()=>{if(state.soundOn&&!searching)speak(results?'가고 싶은 곳을 골라 주세요':'오늘은 어떻게 이동하고 싶으세요?');return()=>stopSpeech()},[results,state.soundOn,searching]);
 return <div className="screen n1-screen"><TopBar onBack={()=>searching?setSearching(false):results?setResults(false):dispatch({type:'BACK'})} onLongPressLogo={onLongPressLogo} soundOn={state.soundOn} onToggleSound={()=>dispatch({type:'TOGGLE_SOUND'})}/>
 <p className="guide-eyebrow">장소 탐색</p><h1 className="screen-title">{searching?'어디를 찾으세요?':results?'이런 곳은 어떠세요?':'어떻게 떠나볼까요?'}</h1>
 <div className="screen-body">{searching?<><label htmlFor="n1-search">장소 이름</label><input id="n1-search" autoFocus inputMode="text" onFocus={()=>setKeyboard(true)} value={query} onChange={e=>setQuery(e.target.value)} placeholder="장소 이름을 입력해 주세요"/>{searchMatches.map(p=><ChoiceRow key={p.id} title={p.name} meta={p.walkLabel} description={p.reason} onClick={()=>{dispatch({type:'SELECT_DESTINATION',destinationId:p.id});dispatch({type:'NAVIGATE',to:'G2'})}}/>)}{query.trim()&&!searchMatches.length&&<p className="small-note">일치하는 시연 장소가 없어요.</p>}</>:results?<><p className="n1-hint">{mode} · {minutes}분 이내</p>{mode==='도보'?places.map(p=><ChoiceRow key={p.id} title={p.name} meta={p.walkLabel} description={p.reason} onClick={()=>{dispatch({type:'SELECT_DESTINATION',destinationId:p.id});dispatch({type:'NAVIGATE',to:'G2'})}}/>):<p className="small-note">대중교통 추천은 아직 시연용 경로가 준비되지 않았어요. 도보로 조건을 바꿔 주세요.</p>}{mode==='도보'&&!places.length&&<p className="small-note">이 시간 안에 추천할 시연 장소가 없어요.</p>}</>:<><section className="n1-condition"><h2>이동 수단</h2><div className="n1-options">{['도보','대중교통'].map(v=><button key={v} aria-pressed={mode===v} onClick={()=>setMode(v)}>{v}</button>)}</div></section><section className="n1-condition"><h2>편도 이동 시간</h2><div className="n1-options">{[10,20,30].map(v=><button key={v} aria-pressed={minutes===v} onClick={()=>setMinutes(v)}>{v}분 이내</button>)}</div></section></>}</div>
 <div className="screen-actions">{searching?<Button variant="secondary" onClick={()=>setSearching(false)}>장소 추천받기</Button>:<><Button variant="primary" onClick={()=>setResults(v=>!v)}>{results?'조건 다시 선택하기':'장소 추천받기'}</Button><Button variant="secondary" onClick={()=>{setKeyboard(true);setSearching(true)}}>목적지 직접 검색하기</Button></>}</div>{searching&&keyboard&&<Cheonjiin value={query} onChange={setQuery} onClose={()=>setKeyboard(false)}/>}</div>
}
