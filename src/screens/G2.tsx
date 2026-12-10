import { useEffect, useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { speak, stopSpeech } from '../app/speech';
import { hasRealRoute } from '../app/route';
import { COPY } from '../copy';
import { DEMO_USER, getDestinationById } from '../demo';
import { Button } from '../components/Button';
import { Maximize2, ArrowLeft } from 'lucide-react';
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
  const dest = getDestinationById(state.guideDestinationId);
  const transit=dest.durationLabel.includes('대중교통');
  const [routeChoice,setRouteChoice]=useState(0);

  useEffect(() => {
    if (state.soundOn) {
      speak(COPY.g2.speakPrompt(dest.destinationWithParticle, dest.durationLabel, dest.distanceLabel), {
        onBlocked: () => dispatch({ type: 'SET_SOUND_BLOCKED', blocked: true }),
      });
    }
    return () => stopSpeech();
  }, [dest.destinationWithParticle, dest.distanceLabel, dest.durationLabel, dispatch, state.soundOn]);

  const handleOtherPlace = () => {
    const prev = state.history[state.history.length - 1];
    if (prev === 'N1') {
      dispatch({ type: 'BACK' });
    } else {
      dispatch({ type: 'NAVIGATE', to: 'G1', pushHistory: false });
    }
  };

  return (
    <div className="screen g2-screen">
      <TopBar
        onBack={() => dispatch({ type: 'BACK' })}
        onLongPressLogo={onLongPressLogo}
        soundOn={state.soundOn}
        soundBlocked={state.soundBlocked}
        onToggleSound={() => {
          stopSpeech();
          dispatch({ type: 'TOGGLE_SOUND' });
        }}
      />

      <p className="guide-eyebrow">길 안내 · 출발 전 확인</p>
      <h1 className="screen-title">{COPY.g2.title(dest.destinationWithParticle)}</h1>

      <div className="screen-body">
        <div className="g2-trip"><strong>{dest.durationLabel} · {dest.distanceLabel}</strong><span>{COPY.g2.startNote(DEMO_USER.homeShort)}</span></div>
        {transit&&<div className="g2-transit-options"><h2>이동 방법 선택</h2>{[{label:"버스 이용",detail:"도보 + 버스 · 환승 없음",time:dest.totalMinutes},{label:"지하철 이용",detail:"도보 + 지하철 · 환승 없음",time:dest.totalMinutes+5}].map((r,i)=><button type="button" key={r.label} aria-pressed={routeChoice===i} onClick={()=>setRouteChoice(i)}><strong>{r.label} · {r.time}분</strong><span>{r.detail}</span></button>)}<p className="small-note">시연용 이동 방법 · 지하철 안내는 준비 중</p></div>}
        <div className="g2-overview">
          <div className="g2-map-heading"><span>이동 경로</span>{<button type="button" onClick={()=>setExpanded(true)} aria-label="지도 확대"><Maximize2 size={18}/> 크게 보기</button>}</div>
          {(
            <div className="g2-map-preview" onClick={()=>setExpanded(true)}><OpenMap stepIndex={0} destinationName={dest.name} useRealRoute={hasRealRoute(dest.id)} /></div>
          )}
        </div>
      </div>

      <div className="screen-actions">
        <Button variant="primary" disabled={transit&&routeChoice===1} onClick={() => dispatch({ type: 'START_GUIDE' })}>
          {transit?"이 경로로 출발하기":"출발하기"}
        </Button>
        <Button variant="secondary" onClick={handleOtherPlace}>
          {state.history[state.history.length-1]==='N1'?'다른 장소 살펴보기':'목적지 다시 찾기'}
        </Button>
      </div>
      {expanded&&<div className="navia-map-overlay" role="dialog" aria-modal="true" aria-label="이동 경로"><header><button type="button" aria-label="뒤로" onClick={()=>setExpanded(false)}><ArrowLeft size={24}/></button><strong>이동 경로</strong></header><OpenMap stepIndex={0} destinationName={dest.name} useRealRoute={hasRealRoute(dest.id)} interactive/></div>}
    </div>
  );
}
