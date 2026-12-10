import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { Phone, MessageCircle, Camera, Images, Clock, Settings, Globe, Contact, Wifi, BatteryFull, Signal, CloudSun, Search } from 'lucide-react';
import { DemoPanel } from './DemoPanel';
import { Toast } from './Toast';
export interface PhoneFrameProps {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  captureMode: boolean;
  captureFull?: boolean;
  sheetOpen: boolean;
  onCloseSheet: () => void;
  children: ReactNode;
  initialAppRequested?: boolean;
}
export function PhoneFrame({state,dispatch,captureMode,captureFull=false,sheetOpen,onCloseSheet,children,initialAppRequested=false}:PhoneFrameProps){
  const stageRef=useRef<HTMLDivElement>(null);
  const [wide,setWide]=useState(()=>window.innerWidth>=768);
  const [attached,setAttached]=useState(()=>captureMode||initialAppRequested||window.innerWidth<768);
  const [opened,setOpened]=useState(()=>captureMode||initialAppRequested||window.innerWidth<768);
  const [sleeping,setSleeping]=useState(false);
  const [installing,setInstalling]=useState(false);
  const installTimer=useRef<number|null>(null);
  const pair=wide&&!captureMode;
  useEffect(()=>{
    const resize=()=>setWide(window.innerWidth>=768);
    window.addEventListener('resize',resize);
    return ()=>window.removeEventListener('resize',resize);
  },[]);
  useEffect(()=>{
    const stage=stageRef.current;if(!stage||captureMode)return;
    const fit=()=>{const scale=Math.min(pair?.88:1,Math.max(.1,(stage.clientWidth-24)/(pair?910:376)),Math.max(.1,(stage.clientHeight-100)/796));stage.style.setProperty('--preview-scale',String(scale))};
    fit();const observer=new ResizeObserver(fit);observer.observe(stage);return ()=>observer.disconnect();
  },[captureMode,pair]);
  useEffect(()=>{if(state.screen!=='S1'){setOpened(true);setAttached(true);setInstalling(false);if(installTimer.current!==null){window.clearTimeout(installTimer.current);installTimer.current=null}}},[state.screen]);
  useEffect(()=>()=>{if(installTimer.current!==null)window.clearTimeout(installTimer.current)},[]);
  const press=(position:'top'|'bottom')=>{
    if(!attached)return;
    if(sleeping){setSleeping(false);if(state.guideActive){dispatch({type:'OPEN_APP_ICON'});return;}}
    if(!opened){
      if(position!=='top'||installing)return;
      setInstalling(true);
      dispatch({type:'RESET',initialScreen:'S1'});
      installTimer.current=window.setTimeout(()=>{setInstalling(false);setOpened(true);installTimer.current=null},1050);
      return;
    }
    dispatch({type:'PRESS_PHYSICAL_BUTTON',position});
  };
  const panelDispatch:React.Dispatch<FlowAction>=action=>{
    if(action.type==='JUMP_TO_SCREEN'||action.type==='OPEN_APP_ICON'){setAttached(true);setOpened(true);setInstalling(false);if(installTimer.current!==null){window.clearTimeout(installTimer.current);installTimer.current=null}}
    if(action.type==='RESET'&&pair){setAttached(false);setOpened(false);setInstalling(false);if(installTimer.current!==null){window.clearTimeout(installTimer.current);installTimer.current=null}}
    dispatch(action);
  };
  const active=state.screen==='S2'||state.screen==='A9'?(state.setupTopDone?(state.setupBottomDone?'none':'bottom'):'top'):state.screen==='A2'?'both':!opened&&attached?'top':'none';
  const shellClass=['app-shell',captureMode?'capture-mode':'',captureMode&&captureFull?'capture-full':'',pair?'dual-preview':''].filter(Boolean).join(' ');
  return <div className={shellClass}>
    {!captureMode&&<DemoPanel state={state} dispatch={panelDispatch} variant="sidebar"/>}
    <div className="preview-stage" ref={stageRef}>
      <div className="phone-frame">
        <main className="phone-viewport" key={state.screen}>
          {sleeping?<button type="button" aria-label="화면 다시 켜기" onClick={()=>{setSleeping(false);dispatch({type:'OPEN_APP_ICON'})}} style={{position:'absolute',inset:0,background:'#101010',border:0,zIndex:60}}/>:pair&&!opened?<div className="prelaunch-phone">
            <div className="prelaunch-status"><span>10:00</span><span className="prelaunch-system-icons"><Wifi size={13}/><Signal size={13}/><BatteryFull size={17}/></span></div>
            <div className="prelaunch-weather"><CloudSun size={38} strokeWidth={1.5}/><span>오늘의 날씨</span></div><div className="prelaunch-search"><Search size={20}/><span>검색</span></div><div className="prelaunch-home-icons" aria-label="휴대폰 홈 화면">{['전화','메시지','카메라','사진','시계','설정','인터넷','연락처'].map((name,i)=><div className="prelaunch-app" key={name}><span className={'prelaunch-app-icon app-icon-'+i}>{(()=>{const Icon=[Phone,MessageCircle,Camera,Images,Clock,Settings,Globe,Contact][i];return <Icon size={26} strokeWidth={1.8}/>})()}</span><span>{name}</span></div>)}{installing&&<div className="prelaunch-app prelaunch-navia-app"><span className="prelaunch-app-icon prelaunch-navia-icon"><img src={`${import.meta.env.BASE_URL}logos/navia-symbol2-white.svg`} alt=""/></span><span>나비아</span></div>}</div><div className="prelaunch-dock"><span><Phone size={26}/></span><span><MessageCircle size={26}/></span><span><Globe size={26}/></span><span><Camera size={26}/></span></div>{installing&&<div className="prelaunch-opening" aria-hidden="true"/>}
          </div>:children}
          <Toast message={state.toast} onDismiss={()=>dispatch({type:'CLEAR_TOAST'})}/>
        </main>
      </div>
      {pair&&<div className="rear-stage">
        <div className="rear-case" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(e.dataTransfer.getData('text/plain')==='navia')setAttached(true)}}>
          <img className="rear-case-image" src={`${import.meta.env.BASE_URL}products/navia-case.png`} alt="민트색 다이어리 케이스 뒷면"/>
          {!attached?<button className="rear-attach-target" aria-label="나비아 부착 위치" onClick={()=>setAttached(true)}><img src={`${import.meta.env.BASE_URL}products/navia-device.png`} alt=""/></button>: <div className="rear-mounted-device"><img src={`${import.meta.env.BASE_URL}products/navia-device.png`} alt="부착된 나비아 기기"/>
            <button className={`rear-hotspot rear-hotspot--top${active==='top'||active==='both'?' is-highlighted':''}`} aria-label="나비 버튼 · 길 안내" onClick={()=>press('top')}/>
            <button className={`rear-hotspot rear-hotspot--bottom${active==='bottom'||active==='both'?' is-highlighted':''}`} aria-label="돋보기 버튼 · 장소 탐색" onClick={()=>press('bottom')}/>
          </div>}
        </div>
        {!attached?<button className="rear-loose-device" draggable onDragStart={e=>e.dataTransfer.setData('text/plain','navia')} onClick={()=>setAttached(true)} aria-label="나비아 기기 부착"><img src={`${import.meta.env.BASE_URL}products/navia-device.png`} alt="나비아 기기"/></button>:null}
        {opened&&<button type="button" onClick={()=>{setSleeping(v=>!v);if(sleeping)dispatch({type:"OPEN_APP_ICON"})}} style={{background:"transparent",border:"1px solid #b8c8c2",borderRadius:20,padding:"8px 16px",color:"#1f504a",cursor:"pointer"}}>{sleeping?"화면 켜기":"화면 끄기"}</button>}
        <p className="rear-caption">{!attached?'기기를 휴대폰 뒷면에 부착해 보세요':!opened?'나비 버튼을 눌러 앱을 열어 보세요':'나비 버튼 · 길 안내 / 돋보기 버튼 · 장소 탐색'}</p>
      </div>}
    </div>
    {!captureMode&&sheetOpen&&<DemoPanel state={state} dispatch={panelDispatch} variant="sheet" onClose={onCloseSheet}/>}
  </div>;
}
