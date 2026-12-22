import {useEffect} from 'react';
import type {FlowAction,FlowState} from '../app/flow';
import {speak,stopSpeech} from '../app/speech';
import {Button} from '../components/Button';
import {TopBar} from '../components/TopBar';
import '../screens/N1.css';
export interface G4Props{state:FlowState;dispatch:React.Dispatch<FlowAction>;captureMode:boolean;onLongPressLogo:()=>void}
export function G4({state,dispatch,captureMode,onLongPressLogo}:G4Props){
 useEffect(()=>{if(state.soundOn)speak('지금 계신 곳에서 새로운 길을 찾고 있어요');const t=captureMode?undefined:window.setTimeout(()=>dispatch({type:'RETURN_FROM_G4'}),3500);return()=>{if(t!==undefined)window.clearTimeout(t);stopSpeech()}},[state.soundOn,dispatch,captureMode]);
 return <div className="screen g4-screen"><TopBar onBack={()=>dispatch({type:'BACK'})} onLongPressLogo={onLongPressLogo} soundOn={state.soundOn} soundBlocked={state.soundBlocked} onToggleSound={()=>dispatch({type:'TOGGLE_SOUND'})}/><div className="n1-loading-body" role="status"><div className="n1-orbit"><img className="n1-orbit-na" src={`${import.meta.env.BASE_URL}logos/navia-symbol-na.svg`} alt=""/><img className="n1-orbit-wing" src={`${import.meta.env.BASE_URL}logos/navia-symbol-wing.svg`} alt=""/></div><h1>지금 계신 곳에서<br/>새로운 길을 찾고 있어요</h1></div><div className="screen-actions"><Button variant="secondary" onClick={()=>dispatch({type:'END_GUIDE'})}>안내 종료</Button></div></div>
}