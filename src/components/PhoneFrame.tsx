import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { Phone, MessageCircle, Camera, Images, Clock, Settings, Globe, Contact, Wifi, BatteryFull, Signal, CloudSun, Search, ChevronLeft, Circle, Menu } from 'lucide-react';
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
  const [wide,setWide]=useState(()=>window.innerWidth>=1050);
  const [attached,setAttached]=useState(()=>captureMode||initialAppRequested||window.innerWidth<1050);
  const [opened,setOpened]=useState(()=>captureMode||initialAppRequested||window.innerWidth<1050);
  const [installing,setInstalling]=useState(false);
  const [installedHome,setInstalledHome]=useState(false);
  const showInstalledHome=()=>{if(installTimer.current!==null){window.clearTimeout(installTimer.current);installTimer.current=null;}dispatch({type:'JUMP_TO_SCREEN',to:'H1'});setAttached(true);setOpened(false);setInstalling(false);setInstalledHome(true);};
  const installTimer=useRef<number|null>(null);
  const pair=wide&&!captureMode;
  const [compactTools,setCompactTools]=useState(false);
  useEffect(()=>{
    const resize=()=>setWide(window.innerWidth>=1050);
    window.addEventListener('resize',resize);
    return ()=>window.removeEventListener('resize',resize);
  },[]);
  useEffect(()=>{
    const stage=stageRef.current;if(!stage||captureMode)return;
    const fit=()=>{const scale=pair?Math.min(.88,Math.max(.1,(stage.clientWidth-24)/910),Math.max(.1,(stage.clientHeight-100)/796)):Math.min(stage.clientWidth/360,stage.clientHeight/738);stage.style.setProperty('--preview-scale',String(scale));};
    fit();const observer=new ResizeObserver(fit);observer.observe(stage);return ()=>observer.disconnect();
  },[captureMode,pair]);
  useEffect(()=>{if(state.screen!=='S1'){setOpened(true);setAttached(true);setInstalling(false);if(installTimer.current!==null){window.clearTimeout(installTimer.current);installTimer.current=null}}},[state.screen]);
  useEffect(()=>()=>{if(installTimer.current!==null)window.clearTimeout(installTimer.current)},[]);
  const press=(position:'top'|'bottom')=>{
    if(installedHome){setInstalledHome(false);setOpened(true);dispatch({type:'OPEN_APP_ICON'});dispatch({type:'PRESS_PHYSICAL_BUTTON',position});return;}
    if(!attached&&pair)return;
    if(!opened&&pair){
      if(position!=='top'||installing)return;
      setInstalling(true);
      dispatch({type:'RESET',initialScreen:'S1'});
      installTimer.current=window.setTimeout(()=>{setInstalling(false);setOpened(true);installTimer.current=null},1050);
      return;
    }
    dispatch({type:'PRESS_PHYSICAL_BUTTON',position});
  };
  const holdTimer=useRef<number|null>(null);
  const held=useRef(false);
  const suppressClick=useRef(false);
  const clearHold=(cancel=false)=>{if(holdTimer.current!==null){window.clearTimeout(holdTimer.current);holdTimer.current=null;}if(held.current){held.current=false;suppressClick.current=true;dispatch({type:'VOICE_HOLD',held:false});}else if(cancel)suppressClick.current=true;};
  useEffect(()=>{const release=()=>clearHold(true);window.addEventListener('blur',release);return()=>{window.removeEventListener('blur',release);if(holdTimer.current!==null)window.clearTimeout(holdTimer.current);};},[]);
  const topHold={onPointerDown:(e:React.PointerEvent<HTMLButtonElement>)=>{suppressClick.current=false;if(installedHome||(state.screen!=='G1'&&state.screen!=='A1')||!state.soundOn)return;e.currentTarget.setPointerCapture(e.pointerId);holdTimer.current=window.setTimeout(()=>{held.current=true;dispatch({type:'VOICE_HOLD',held:true});},300);},onPointerUp:()=>clearHold(),onPointerCancel:()=>clearHold(true),onLostPointerCapture:()=>clearHold(),onContextMenu:(e:React.MouseEvent)=>e.preventDefault(),onClick:()=>{if(suppressClick.current){suppressClick.current=false;return;}press('top');}};
  const bottomHold={onPointerDown:(e:React.PointerEvent<HTMLButtonElement>)=>{suppressClick.current=false;if(installedHome||(state.screen!=='N1'&&state.screen!=='A1')||!state.soundOn)return;e.currentTarget.setPointerCapture(e.pointerId);holdTimer.current=window.setTimeout(()=>{held.current=true;dispatch({type:'VOICE_HOLD',held:true});},300);},onPointerUp:()=>clearHold(),onPointerCancel:()=>clearHold(true),onLostPointerCapture:()=>clearHold(),onContextMenu:(e:React.MouseEvent)=>e.preventDefault(),onClick:()=>{if(suppressClick.current){suppressClick.current=false;return;}press('bottom');}};
  const panelDispatch:React.Dispatch<FlowAction>=action=>{
    if(action.type==='JUMP_TO_SCREEN'||action.type==='OPEN_APP_ICON'){setInstalledHome(false);setAttached(true);setOpened(true);setInstalling(false);if(installTimer.current!==null){window.clearTimeout(installTimer.current);installTimer.current=null}}
    if(action.type==='RESET'&&pair){setInstalledHome(false);setAttached(false);setOpened(false);setInstalling(false);if(installTimer.current!==null){window.clearTimeout(installTimer.current);installTimer.current=null}}
    dispatch(action);
  };
  const active=state.screen==='S2'||state.screen==='A9'?(state.setupTopDone?(state.setupBottomDone?'none':'bottom'):'top'):state.screen==='A2'?'both':!opened&&attached?'top':'none';
  const shellClass=['app-shell',captureMode?'capture-mode':'',captureMode&&captureFull?'capture-full':'',pair?'dual-preview':!captureMode?'compact-preview':''].filter(Boolean).join(' ');
  return <div className={shellClass}>
    {pair&&<DemoPanel state={state} dispatch={panelDispatch} onPhoneHome={showInstalledHome} phoneHome={installedHome} variant="sidebar"/>}
    <div className="preview-stage" ref={stageRef}>
      <div className="phone-frame">
        <main className="phone-viewport" key={state.screen}>
          {(installedHome||pair&&!opened)?<div className="prelaunch-phone">
            <div className="prelaunch-status"><span>10:00</span><span className="prelaunch-system-icons"><Wifi size={13}/><Signal size={13}/><BatteryFull size={17}/></span></div>
            <div className="prelaunch-weather"><CloudSun size={38} strokeWidth={1.5}/><span>오늘의 날씨</span></div><div className="prelaunch-search"><Search size={20}/><span>검색</span></div><div className="prelaunch-home-icons" aria-label="휴대폰 홈 화면">{['전화','메시지','카메라','사진','시계','설정','인터넷','연락처'].map((name,i)=><div className="prelaunch-app" key={name}><span className={'prelaunch-app-icon app-icon-'+i}>{(()=>{const Icon=[Phone,MessageCircle,Camera,Images,Clock,Settings,Globe,Contact][i];return <Icon size={26} strokeWidth={1.8}/>})()}</span><span>{name}</span></div>)}{(installing||installedHome)&&<div className="prelaunch-app prelaunch-navia-app" role="button" tabIndex={0} onClick={()=>{if(installedHome){setInstalledHome(false);setOpened(true);dispatch({type:'OPEN_APP_ICON'})}}} onKeyDown={e=>{if(installedHome&&(e.key==='Enter'||e.key===' ')){setInstalledHome(false);setOpened(true);dispatch({type:'OPEN_APP_ICON'})}}}><span className="prelaunch-app-icon prelaunch-navia-icon"><img src={`${import.meta.env.BASE_URL}logos/navia-symbol2-white.svg`} alt=""/></span><span>나비아</span></div>}</div><div className="prelaunch-dock"><span><Phone size={26}/></span><span><MessageCircle size={26}/></span><span><Globe size={26}/></span><span><Camera size={26}/></span></div>{installing&&<div className="prelaunch-opening" aria-hidden="true"/>}
          </div>:children}
          <Toast message={state.toast} onDismiss={()=>dispatch({type:'CLEAR_TOAST'})}/>
        </main>{!captureMode&&<nav className="oneui-nav" aria-label="휴대폰 탐색"><button aria-label="최근 앱" onClick={()=>{if(installedHome){setInstalledHome(false);setOpened(true)}}}><Menu size={19}/></button><button aria-label="휴대폰 홈으로 나가기" onClick={showInstalledHome}><Circle size={19}/></button><button aria-label="뒤로" onClick={()=>{if(!installedHome){if(state.screen==='H1'||(state.registered&&state.history.length===0))showInstalledHome();else dispatch({type:'BACK'})}}}><ChevronLeft size={23}/></button></nav>}
      </div>
      {pair&&<div className="rear-stage">
        <div className="rear-case" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(e.dataTransfer.getData('text/plain')==='navia')setAttached(true)}}>
          <img className="rear-case-image" src={`${import.meta.env.BASE_URL}products/navia-case.png`} alt="민트색 다이어리 케이스 뒷면"/>
          {!attached?<button className="rear-attach-target" aria-label="나비아 부착 위치" onClick={()=>setAttached(true)}><img src={`${import.meta.env.BASE_URL}products/navia-device.png`} alt=""/></button>: <div className="rear-mounted-device"><img src={`${import.meta.env.BASE_URL}products/navia-device.png`} alt="부착된 나비아 기기"/>
            <button className={`rear-hotspot rear-hotspot--top${active==='top'||active==='both'||(state.voiceHeld&&state.screen==='G1')?' is-highlighted':''}`} aria-label="나비 버튼 · 길 안내" {...topHold}/>
            <button className={`rear-hotspot rear-hotspot--bottom${active==='bottom'||active==='both'||(state.voiceHeld&&state.screen==='N1')?' is-highlighted':''}`} aria-label="돋보기 버튼 · 장소 탐색" {...bottomHold}/>
          </div>}
        </div>
        {!attached?<button className="rear-loose-device" draggable onDragStart={e=>e.dataTransfer.setData('text/plain','navia')} onClick={()=>setAttached(true)} aria-label="나비아 기기 부착"><img src={`${import.meta.env.BASE_URL}products/navia-device.png`} alt="나비아 기기"/></button>:null}
        
        <div className="rear-caption" aria-live="polite">{!attached?<><strong>나비아 기기를 부착해 주세요</strong><span>기기를 휴대폰 뒷면의 표시된 위치로 옮기거나 눌러 주세요.</span></>:installedHome?<><strong>원하는 기능의 버튼을 눌러 주세요</strong><span>위 나비 버튼: 길 안내 시작<br/>아래 돋보기 버튼: 장소 탐색 시작</span></>:!opened?<><strong>위 나비 버튼을 눌러 주세요</strong><span>나비아 앱 설치를 시작해요.</span></>:state.screen==='S2'||state.screen==='A9'&&!state.a9Registered?<><strong>{!state.setupTopDone?'위 나비 버튼을 눌러 주세요':!state.setupBottomDone?'아래 돋보기 버튼을 눌러 주세요':'화면의 다음 안내를 따라 주세요'}</strong><span>기기 등록을 위한 버튼 확인 단계예요.</span></>:state.screen==='A1'?<><strong>{state.voiceHeld?'말씀하신 뒤 버튼에서 손을 떼세요':'기기 버튼을 길게 눌러 주세요'}</strong><span>불편한 점을 말씀하고 손을 떼세요.</span></>:state.screen==='G1'||state.screen==='N1'?<><strong>{state.voiceHeld?'말씀하신 뒤 버튼에서 손을 떼세요':state.screen==='G1'?'위 나비 버튼을 길게 눌러 주세요':'아래 돋보기 버튼을 길게 눌러 주세요'}</strong><span>{state.voiceHeld?'손을 떼면 음성 입력이 끝나요.':'누른 채로 말씀하고, 말이 끝나면 손을 떼세요.'}</span></>:state.screen==='G3'?<><strong>길이 맞는지 확인하고 싶으세요?</strong><span>위 나비 버튼을 누르면 현재 안내를 다시 들을 수 있어요.</span></>:state.screen==='A2'?<><strong>화면의 버튼 점검 안내를 따라 주세요</strong><span>점검을 시작한 뒤 기기의 버튼을 눌러 주세요.</span></>:<><strong>원하는 기능의 버튼을 눌러 주세요</strong><span>위 나비 버튼: 길 안내<br/>아래 돋보기 버튼: 장소 탐색</span></>}</div>
      </div>}
    </div>
    {!captureMode&&!pair&&<div className="compact-demo-tools"><button type="button" {...topHold} aria-label="나비 버튼 · 길 안내">나비 버튼</button><button type="button" {...bottomHold} aria-label="돋보기 버튼 · 장소 탐색">돋보기 버튼</button><button type="button" onClick={showInstalledHome}>휴대폰 홈</button><button type="button" onClick={()=>setCompactTools(v=>!v)} aria-expanded={compactTools}>화면 목록</button></div>}
    {!captureMode&&(sheetOpen||compactTools)&&<DemoPanel state={state} dispatch={panelDispatch} onPhoneHome={showInstalledHome} phoneHome={installedHome} variant="sheet" onClose={()=>{setCompactTools(false);onCloseSheet()}}/>}
  </div>;
}
