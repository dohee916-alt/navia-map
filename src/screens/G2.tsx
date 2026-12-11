import { useEffect, useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { speak, stopSpeech } from '../app/speech';
import { hasRealRoute } from '../app/route';
import { COPY } from '../copy';
import { getDestinationById, getGuideRoute } from '../demo';
import { Button } from '../components/Button';
import { Maximize2, ArrowLeft } from 'lucide-react';
import { RoutePreview } from '../components/RoutePreview';
import { OpenMap } from '../components/OpenMap';
import { TopBar } from '../components/TopBar';
import './G2.css';

export interface G2Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function G2({ state, dispatch, onLongPressLogo }: G2Props) {
  const [expanded,setExpanded]=useState(false);
  const [editingOrigin,setEditingOrigin]=useState(false);
  const [originInput,setOriginInput]=useState('');
  const alternate=!!state.previewOrigin&&state.previewOrigin!==state.currentPlace;
  const storedRoute=state.currentPlace==='마두역'&&!alternate&&hasRealRoute(state.guideDestinationId);
  const dest = getDestinationById(state.guideDestinationId);
  const transit=dest.durationLabel.includes('대중교통');
  const [routeChoice,setRouteChoice]=useState(0);

  const selectedRoute=getGuideRoute(dest.id,routeChoice===1?'subway':'bus');
  const routeLabel=storedRoute?selectedRoute.durationLabel+' · '+selectedRoute.distanceLabel:transit?'이동 방법 미리보기':dest.id==='home'?'집으로 가는 길':'목적지 위치 확인';
  useEffect(() => {
    if (state.soundOn) {
      speak(alternate?'출발지를 바꿔 경로를 미리 확인하고 있어요':!storedRoute?'목적지까지 가는 과정을 시연해 볼 수 있어요. 실제 경로는 아직 확인되지 않았어요.':COPY.g2.speakPrompt(selectedRoute.destinationWithParticle, selectedRoute.durationLabel, selectedRoute.distanceLabel), {
        onBlocked: () => dispatch({ type: 'SET_SOUND_BLOCKED', blocked: true }),
      });
    }
    return () => stopSpeech();
  }, [alternate,dest.id,selectedRoute.destinationWithParticle, selectedRoute.distanceLabel, selectedRoute.durationLabel, dispatch, state.soundOn]);

  const handleOtherPlace = () => {
    const prev = state.history[state.history.length - 1];
    if (prev === 'N1') {
      sessionStorage.setItem('navia-return-results','1');
      dispatch({ type: 'BACK' });
    } else if(dest.id==='home'){dispatch({type:'END_GUIDE'});} else {
      dispatch({ type: 'NAVIGATE', to: 'G1', pushHistory: false });
    }
  };

  return (
    <div className={`screen g2-screen${editingOrigin?" is-editing-origin":""}`}>
      <TopBar
        onBack={handleOtherPlace}
        onLongPressLogo={onLongPressLogo}
        soundOn={state.soundOn}
        soundBlocked={state.soundBlocked}
        onToggleSound={() => {
          stopSpeech();
          dispatch({ type: 'TOGGLE_SOUND' });
        }}
      />

      
      <h1 className="screen-title">{COPY.g2.title(dest.destinationWithParticle)}</h1>

      <div className="screen-body">
        <div className="g2-trip"><strong>{alternate?'경로 미리보기':routeLabel}</strong><div className="g2-origin"><span>출발 · {state.previewOrigin||state.currentPlace}</span><button type="button" className="g2-origin-change" onClick={()=>{setOriginInput(state.previewOrigin||state.currentPlace);setEditingOrigin(v=>!v)}}>{editingOrigin?"닫기":"변경"}</button></div>{dest.id==='home'&&<span>{state.homeAddress}</span>}</div>
        {editingOrigin&&<form className="g2-origin-form" onSubmit={e=>{e.preventDefault();if(originInput.trim()){dispatch({type:'SET_PREVIEW_ORIGIN',origin:originInput.trim()});setEditingOrigin(false)}}}><label htmlFor="origin">어디에서 출발할까요?</label><input id="origin" value={originInput} onChange={e=>setOriginInput(e.target.value)} autoFocus/><div className="g2-origin-actions"><button type="submit" disabled={!originInput.trim()}>이 위치로 확인</button><button type="button" onClick={()=>{dispatch({type:'SET_PREVIEW_ORIGIN',origin:''});setEditingOrigin(false)}}>현재 위치 사용</button></div></form>}
        {alternate?<p className="small-note">다른 출발지의 실제 경로는 아직 제공하지 않아요. 현재 위치에서 다시 확인할 수 있어요.</p>:null}
        {!editingOrigin&&!alternate&&!storedRoute&&<p className="small-note">실제 경로가 없는 구간은<br/>길 안내 과정을 시연해요.</p>}
        {!editingOrigin&&transit&&<div className="g2-transit-options"><h2>이동 방법 선택</h2>{[{label:"버스 이용",detail:"도보 + 버스 · 환승 없음",time:dest.totalMinutes},{label:"지하철 이용",detail:"도보 + 지하철 · 환승 없음",time:dest.totalMinutes+5}].map((r,i)=><button type="button" key={r.label} aria-pressed={routeChoice===i} onClick={()=>setRouteChoice(i)}><strong>{r.label} · {r.time}분</strong><span>{r.detail}</span></button>)}<p className="small-note">시연용 이동 방법</p></div>}
        {!editingOrigin&&!alternate&&<div className="g2-overview">
          <div className="g2-map-heading"><span>이동 경로</span>{<button type="button" onClick={()=>setExpanded(true)} aria-label="지도 확대"><Maximize2 size={18}/> 크게 보기</button>}</div>
          {(
            <div className="g2-map-preview">{!expanded&&<RoutePreview key={dest.id} destinationName={dest.name} useRealRoute={storedRoute} interactive />}</div>
          )}
        </div>}
      </div>

      <div className="screen-actions">
        <Button variant="primary" disabled={editingOrigin} onClick={() => alternate?dispatch({type:'SET_PREVIEW_ORIGIN',origin:''}):dispatch({ type: 'START_GUIDE', transitChoice:transit&&routeChoice===1?'subway':'bus' })}>
          {alternate?"현재 위치에서 확인하기":!storedRoute?"길 안내 시연하기":"출발하기"}
        </Button>
        <Button variant="secondary" onClick={handleOtherPlace}>
          {dest.id==='home'?'홈으로 돌아가기':state.history[state.history.length-1]==='N1'?'다른 장소 살펴보기':'목적지 다시 찾기'}
        </Button>
      </div>
      {expanded&&<div className="navia-map-overlay" role="dialog" aria-modal="true" aria-label="이동 경로"><header><button type="button" aria-label="뒤로" onClick={()=>setExpanded(false)}><ArrowLeft size={24}/></button><strong>이동 경로</strong></header><OpenMap stepIndex={0} destinationName={dest.name} useRealRoute={storedRoute} interactive/></div>}
    </div>
  );
}
