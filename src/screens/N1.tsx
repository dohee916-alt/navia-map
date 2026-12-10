import {useEffect,useRef,useState} from 'react';
import {Keyboard,RefreshCw} from 'lucide-react';
import type {FlowAction,FlowState} from '../app/flow';
import {speak,stopSpeech} from '../app/speech';
import {DEMO_NEARBY_PLACES} from '../demo';
import {Cheonjiin} from '../components/Cheonjiin';
import {MessageComposer} from '../components/MessageComposer';
import {Button} from '../components/Button';
import {ChoiceRow} from '../components/ChoiceRow';
import {TopBar} from '../components/TopBar';
import './N1.css';
export interface N1Props{state:FlowState;dispatch:React.Dispatch<FlowAction>;onLongPressLogo:()=>void}
type Message={role:'user'|'assistant';text:string};
export function N1({state,dispatch,onLongPressLogo}:N1Props){
 const [mode,setMode]=useState('도보'),[minutes,setMinutes]=useState(30),[phase,setPhase]=useState<'conditions'|'loading'|'results'|'chat'>('conditions'),[query,setQuery]=useState(''),[keyboard,setKeyboard]=useState(true),[messages,setMessages]=useState<Message[]>([{role:'assistant',text:'오늘은 어떤 곳에 가보고 싶으세요? 산책이나 전시, 카페도 좋아요.'}]),[round,setRound]=useState(0),[interest,setInterest]=useState(''),[chatMode,setChatMode]=useState<string|null>(null),[chatTime,setChatTime]=useState<number|null>(null),[ready,setReady]=useState(false);
 const endRef=useRef<HTMLDivElement>(null);
 const pool=DEMO_NEARBY_PLACES.filter(p=>(p.mode||'도보')===mode&&p.destination.totalMinutes<=minutes).sort((a,b)=>Number((b.name+b.reason).includes(interest))-Number((a.name+a.reason).includes(interest))||a.destination.totalMinutes-b.destination.totalMinutes);
 const places=pool.length?Array.from({length:Math.min(3,pool.length)},(_,i)=>pool[(round*3+i)%pool.length]):[];
 const find=()=>{setKeyboard(false);setPhase('loading')};
 useEffect(()=>{if(phase!=='loading')return;const t=window.setTimeout(()=>setPhase('results'),1800);return()=>window.clearTimeout(t)},[phase,round]);
 useEffect(()=>{if(phase==='chat')endRef.current?.scrollIntoView({block:'nearest',behavior:'smooth'})},[messages,phase,keyboard]);
 useEffect(()=>{if(state.soundOn&&phase!=='chat')speak(phase==='results'?'가고 싶은 곳을 골라 주세요':phase==='loading'?'어울리는 장소를 찾고 있어요':'오늘은 어떻게 이동하고 싶으세요?');return()=>stopSpeech()},[phase,state.soundOn]);
 const send=()=>{const q=query.trim();if(!q)return;const transport=/버스|지하철|대중교통/.test(q)?'대중교통':/걷|도보|걸어/.test(q)?'도보':chatMode;const match=q.match(/(\d{1,2})\s*분/);const time=match?Math.max(5,Math.min(60,Number(match[1]))):/한\s*시간/.test(q)?60:chatTime;const topic=/카페|커피|차 한/.test(q)?'카페':/산책|공원|정원/.test(q)?'산책':/전시|미술|문화/.test(q)?'전시':/시장|쇼핑/.test(q)?'시장':interest;setInterest(topic);setChatMode(transport);setChatTime(time);if(transport)setMode(transport);if(time)setMinutes(time);const complete=!!transport&&!!time;const answer=complete?`${transport}로 ${time}분 이내에 갈 수 있는 ${topic?topic+'하기 좋은 곳':'장소'}을 찾아볼게요.`:!transport?'좋아요. 걸어서 가실까요, 대중교통을 이용하실까요?':'얼마나 이동하고 싶으세요? 10분, 20분, 30분 중 골라도 좋아요.';setReady(complete);setMessages(v=>[...v,{role:'user',text:q},{role:'assistant',text:answer}]);setQuery('');setKeyboard(!complete);if(state.soundOn)speak(answer)};
 const select=(id:string)=>{dispatch({type:'SELECT_DESTINATION',destinationId:id});dispatch({type:'NAVIGATE',to:'G2'})};
 return <div className={`screen n1-screen n1-${phase}`}><TopBar onBack={()=>phase!=='conditions'?setPhase('conditions'):dispatch({type:'BACK'})} onLongPressLogo={onLongPressLogo} soundOn={state.soundOn} onToggleSound={()=>dispatch({type:'TOGGLE_SOUND'})}/>
 {phase==='loading'?<div className="n1-loading-body" role="status"><div className="n1-orbit"><img src={`${import.meta.env.BASE_URL}logos/navia-symbol2.svg`} alt=""/></div><h1>오늘의 발걸음에 어울리는<br/>장소를 찾고 있어요</h1></div>:<>
 <p className="guide-eyebrow n1-spacer">{phase==='chat'?'나비아에게 이야기하기':''}</p><h1 className="screen-title">{phase==='chat'?'어떤 곳에 가볼까요?':phase==='results'?'이런 곳은 어떠세요?':'어떻게 떠나볼까요?'}</h1>
 {phase==='chat'?<><div className="n1-conversation" role="log" aria-live="polite">{messages.map((m,i)=><div key={i} className={'n1-message-row '+m.role}>{m.role==='assistant'&&<img className="n1-chat-avatar" src={`${import.meta.env.BASE_URL}logos/navia-symbol2.svg`} alt="나비아"/>}<p className={'n1-message '+m.role}>{m.text}</p></div>)}<div ref={endRef}/></div><MessageComposer value={query} onChange={setQuery} onSend={send} onFocus={()=>setKeyboard(true)} placeholder="하고 싶은 말을 입력해 주세요"/><div className="n1-chat-actions">{ready?<Button variant="primary" onClick={find}>장소 추천받기</Button>:<Button variant="text" onClick={()=>setPhase('conditions')}>조건 직접 선택하기</Button>}</div>{keyboard&&<Cheonjiin value={query} onChange={setQuery} onClose={()=>setKeyboard(false)} onSubmit={send}/>}</>:<>
 <div className="screen-body">{phase==='results'?<><p className="n1-hint">{mode} · {minutes}분 이내</p>{places.map(p=><ChoiceRow key={p.id} title={p.name} meta={p.walkLabel} description={p.reason} onClick={()=>select(p.id)}/>)}{!places.length&&<p className="small-note">조건에 맞는 장소가 없어요.</p>}<button className="n1-refresh" onClick={()=>{setRound(v=>v+1);find()}}><RefreshCw size={17}/> 다른 장소 찾아보기</button></>:<><section className="n1-condition"><h2>이동 수단</h2><div className="n1-options">{['도보','대중교통'].map(v=><button key={v} aria-pressed={mode===v} onClick={()=>setMode(v)}>{v}</button>)}</div></section><section className="n1-condition"><h2>편도 이동 시간</h2><div className="n1-options">{[10,20,30].map(v=><button key={v} aria-pressed={minutes===v} onClick={()=>setMinutes(v)}>{v}분 이내</button>)}</div></section></>}</div>
 <div className="screen-actions"><Button variant="primary" onClick={()=>{if(phase==='results')setPhase('conditions');else{setRound(0);find()}}}>{phase==='results'?'조건 다시 선택하기':'장소 추천받기'}</Button><Button variant="secondary" onClick={()=>{setKeyboard(true);setPhase('chat')}}><Keyboard size={22}/> 나비아에게 이야기하기</Button></div></>}</>}</div>
}
