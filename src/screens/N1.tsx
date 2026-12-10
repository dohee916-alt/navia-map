import {useEffect,useState} from 'react';
import {Send,Keyboard} from 'lucide-react';
import type {FlowAction,FlowState} from '../app/flow';
import {speak,stopSpeech} from '../app/speech';
import {DEMO_NEARBY_PLACES} from '../demo';
import {Cheonjiin} from '../components/Cheonjiin';
import {Button} from '../components/Button';
import {ChoiceRow} from '../components/ChoiceRow';
import {TopBar} from '../components/TopBar';
import './N1.css';
export interface N1Props{state:FlowState;dispatch:React.Dispatch<FlowAction>;onLongPressLogo:()=>void}
export function N1({state,dispatch,onLongPressLogo}:N1Props){
 const [mode,setMode]=useState('도보'),[minutes,setMinutes]=useState(30),[phase,setPhase]=useState<'conditions'|'results'|'chat'>('conditions'),[query,setQuery]=useState(''),[keyboard,setKeyboard]=useState(true),[messages,setMessages]=useState<{role:'user'|'assistant';text:string}[]>([]);
 const places=DEMO_NEARBY_PLACES.filter(p=>(p.mode||'도보')===mode&&p.destination.totalMinutes<=minutes).sort((a,b)=>b.destination.totalMinutes-a.destination.totalMinutes).slice(0,3);
 const send=()=>{const q=query.trim();if(!q)return;const transit=/버스|지하철|대중교통/.test(q),walk=/걷|도보|산책/.test(q);if(transit)setMode('대중교통');else if(walk)setMode('도보');const m=q.match(/(10|20|30)\s*분/);if(m)setMinutes(Number(m[1]));const reply=/카페|커피/.test(q)?'편하게 쉬어갈 수 있는 곳을 찾아볼게요.':/산책|걷/.test(q)?'가볍게 산책할 수 있는 곳을 찾아볼게요.':'좋아요. 가까운 곳부터 찾아볼까요? 이동 수단과 시간을 골라 주세요.';setMessages(v=>[...v,{role:'user',text:q},{role:'assistant',text:reply}]);setQuery('');setKeyboard(false);if(state.soundOn)speak(reply)};
 useEffect(()=>{if(state.soundOn&&phase!=='chat')speak(phase==='results'?'가고 싶은 곳을 골라 주세요':'오늘은 어떻게 이동하고 싶으세요?');return()=>stopSpeech()},[phase,state.soundOn]);
 const select=(id:string)=>{dispatch({type:'SELECT_DESTINATION',destinationId:id});dispatch({type:'NAVIGATE',to:'G2'})};
 return <div className="screen n1-screen"><TopBar onBack={()=>phase!=='conditions'?setPhase('conditions'):dispatch({type:'BACK'})} onLongPressLogo={onLongPressLogo} soundOn={state.soundOn} onToggleSound={()=>dispatch({type:'TOGGLE_SOUND'})}/>
 <p className="guide-eyebrow n1-spacer">{phase==='chat'?'나비아에게 이야기하기':''}</p><h1 className="screen-title">{phase==='chat'?'어떤 곳에 가볼까요?':phase==='results'?'이런 곳은 어떠세요?':'어떻게 떠나볼까요?'}</h1>
 <div className="screen-body">{phase==='chat'?<><div className="n1-conversation" aria-live="polite">{messages.map((m,i)=><p key={i} className={'n1-message '+m.role}>{m.text}</p>)}</div><div className="n1-compose"><div className="g1-message-field"><textarea aria-label="나비아에게 이야기하기" rows={1} autoFocus onFocus={()=>setKeyboard(true)} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}}} placeholder="하고 싶은 말을 입력해 주세요"/></div><button type="button" className="navia-send" aria-label="보내기" disabled={!query.trim()} onClick={send}><Send size={23}/></button></div></>:phase==='results'?<><p className="n1-hint">{mode} · {minutes}분 이내</p>{places.map(p=><ChoiceRow key={p.id} title={p.name} meta={p.walkLabel} description={p.reason} onClick={()=>select(p.id)}/>)}{!places.length&&<p className="small-note">조건에 맞는 장소가 없어요.</p>}</>:<><section className="n1-condition"><h2>이동 수단</h2><div className="n1-options">{['도보','대중교통'].map(v=><button key={v} aria-pressed={mode===v} onClick={()=>setMode(v)}>{v}</button>)}</div></section><section className="n1-condition"><h2>편도 이동 시간</h2><div className="n1-options">{[10,20,30].map(v=><button key={v} aria-pressed={minutes===v} onClick={()=>setMinutes(v)}>{v}분 이내</button>)}</div></section></>}</div>
 <div className="screen-actions">{phase==='chat'?<Button variant="secondary" onClick={()=>setPhase('conditions')}>조건 선택하기</Button>:<><Button variant="primary" onClick={()=>setPhase(phase==='results'?'conditions':'results')}>{phase==='results'?'조건 다시 선택하기':'장소 추천받기'}</Button><Button variant="secondary" onClick={()=>{setKeyboard(true);setPhase('chat')}}><Keyboard size={22}/> 나비아에게 이야기하기</Button></>}</div>{phase==='chat'&&keyboard&&<Cheonjiin value={query} onChange={setQuery} onClose={()=>setKeyboard(false)} onSubmit={send}/>}</div>
}
