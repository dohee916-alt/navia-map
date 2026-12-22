import {useState,useEffect,useRef} from 'react';
import type {FlowAction,FlowState} from '../app/flow';
import {speak,stopSpeech} from '../app/speech';
import {MessageComposer} from '../components/MessageComposer';
import {Cheonjiin} from '../components/Cheonjiin';
import {ListeningRing} from '../components/ListeningRing';
import {Button} from '../components/Button';
import {CallLink} from '../components/CallLink';
import {TopBar} from '../components/TopBar';
import {Keyboard,Mic} from 'lucide-react';
import {COPY} from '../copy';
import './G1.css';
export interface A1Props {state:FlowState;dispatch:React.Dispatch<FlowAction>;onLongPressLogo:()=>void}
export function A1({state,dispatch,onLongPressLogo}:A1Props){
 const [typing,setTyping]=useState(false),[keyboard,setKeyboard]=useState(false),[query,setQuery]=useState(''),[reply,setReply]=useState(''),[listening,setListening]=useState(false);
 const send=(raw=query)=>{if(!raw.trim())return;const reason=/잃어|분실/.test(raw)?'lost':/깨|파손|떨어뜨/.test(raw)?'broken':/버튼|반응|인식|고장/.test(raw)?'no_response':null;setQuery('');if(!reason){setReply('어떤 문제가 있는지 조금 더 말씀해 주세요.');return;}dispatch({type:'SET_AS_REASON',reason});dispatch({type:'NAVIGATE',to:reason==='no_response'?'A2':'A4'});};
 const wasHeld=useRef(false);
 useEffect(()=>{if(state.voiceHeld){wasHeld.current=true;stopSpeech();setTyping(false);setKeyboard(false);setListening(true);}else if(wasHeld.current){wasHeld.current=false;setListening(false);if(state.soundOn)speak('버튼 상태를 함께 확인해 볼게요.');send('버튼을 눌러도 반응이 없어요');}},[state.voiceHeld]);
 return <div className={`screen g1-screen${typing?' is-typing':''}`}><TopBar onBack={()=>dispatch({type:'BACK'})} onLongPressLogo={onLongPressLogo} soundOn={state.soundOn} onToggleSound={()=>{stopSpeech();dispatch({type:'TOGGLE_SOUND'})}}/><div className="navia-title-space" aria-hidden="true"/><h1 className="screen-title">{COPY.a1.title}</h1><div className="g1-center">{typing?<div className="g1-text-entry">{reply&&<p className="small-note">{reply}</p>}<MessageComposer value={query} onChange={setQuery} onSend={()=>send()} onFocus={()=>setKeyboard(true)} placeholder="불편한 점을 입력해 주세요"/></div>:<ListeningRing listening={listening} label={listening?'음성 활성화 · 말씀해 주세요':'버튼을 길게 눌러 말씀해 주세요'} onPress={()=>{if(listening)return;stopSpeech();setListening(true);window.setTimeout(()=>{setListening(false);if(state.soundOn)speak('버튼 상태를 함께 확인해 볼게요.');send('버튼을 눌러도 반응이 없어요')},2500)}}/>}</div><div className="screen-actions"><Button variant="secondary" onClick={()=>{stopSpeech();setTyping(v=>!v);setKeyboard(!typing)}}>{typing?<Mic size={22}/>:<Keyboard size={22}/>} {typing?'음성으로 말하기':'직접 입력하기'}</Button><CallLink onCall={()=>dispatch({type:'SHOW_TOAST',message:COPY.common.callToast})}/></div>{typing&&keyboard&&<Cheonjiin value={query} onChange={setQuery} onClose={()=>setKeyboard(false)} onSubmit={()=>send()}/>}</div>;
}