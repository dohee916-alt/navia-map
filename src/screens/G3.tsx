import { useEffect, useRef, useState } from 'react';
import { ArrowUp, CornerUpLeft, CornerUpRight, Volume2, ArrowLeft, Maximize2 } from 'lucide-react';
import type { FlowAction, FlowState } from '../app/flow';
import {
  ORIENT_MS,
  ORIENT_START_OFFSET,
  hasRealRoute,
  segmentMeters,
  turnAtStep,
} from '../app/route';
import { speak, stopSpeech } from '../app/speech';
import { COPY } from '../copy';
import { getGuideRoute } from '../demo';
import { Button } from '../components/Button';
import { OpenMap } from '../components/OpenMap';
import { TopBar } from '../components/TopBar';
import './G3.css';

export interface G3Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function G3({ state, dispatch, onLongPressLogo }: G3Props) {
  const dest = getGuideRoute(state.guideDestinationId,state.transitChoice);
  const realRoute = state.currentPlace==='마두역'&&hasRealRoute(dest.id);
  const stepText = realRoute||dest.id==='home' ? (dest.steps[state.guideStep] ?? dest.steps[0]) : (dest.durationLabel.includes('대중교통')||state.transitChoice==='subway') ? '시연 안내예요. '+(dest.steps[state.guideStep]??dest.steps[0]) : ['출발 위치를 확인해 주세요','목적지 방향을 확인해 주세요','목적지 주변을 확인해 주세요','목적지에 도착했어요'][state.guideStep];
  const visualStep = dest.visualSteps[state.guideStep] ?? dest.visualSteps[0];
  const remainingMin = dest.remainingMinutes[state.guideStep] ?? 1;
  const orienting = !state.oriented;
  const [mapExpanded,setMapExpanded]=useState(false);
  const [wingVisible, setWingVisible] = useState(state.wingPinned);

  useEffect(() => {
    if (state.wingPinned) {
      setWingVisible(true);
      return;
    }
    if (state.wingKey === 0) {
      setWingVisible(false);
      return;
    }
    setWingVisible(true);
    const timer = window.setTimeout(() => setWingVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, [state.wingKey, state.wingPinned]);

  /* ---------- 방향 맞추기 ----------
     실제 앱에서는 폰 나침반으로 '지금 보는 방향'과 첫 길 방향의 차이를 화살표로 보여 준다.
     프로토타입은 사람이 천천히 몸을 돌리는 모습을 흉내 낸다(ORIENT_MS 동안). */
  const [orientLeft, setOrientLeft] = useState(ORIENT_START_OFFSET);
  useEffect(() => {
    if (!orienting) return undefined;
    setOrientLeft(ORIENT_START_OFFSET);
    if (state.soundOn) {
      speak(COPY.g3.orientSpeak, {
        onBlocked: () => dispatch({ type: 'SET_SOUND_BLOCKED', blocked: true }),
      });
    }
    let raf = 0;
    let finishTimer = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const u = Math.min(1, (now - t0) / ORIENT_MS);
      const eased = 1 - (1 - u) ** 3;
      setOrientLeft(ORIENT_START_OFFSET * (1 - eased));
      if (ORIENT_START_OFFSET * (1 - eased) >= 4 && u < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        // Alignment confirmation starts immediately and never waits for the speech engine.
        setOrientLeft(0);
        if (state.soundOn) speak(COPY.g3.orientDoneSpeak);
        finishTimer = window.setTimeout(() => dispatch({ type: 'SET_ORIENTED' }), 1000);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(finishTimer);
      stopSpeech();
    };
    // 방향 맞추기는 안내를 시작할 때 한 번
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orienting]);

  /* ---------- 단계 안내 음성 ---------- */
  useEffect(() => {
    if (orienting) return undefined;
    if (state.soundOn) {
      speak(stepText, {
        onBlocked: () => dispatch({ type: 'SET_SOUND_BLOCKED', blocked: true }),
      });
    }
    return () => stopSpeech();
  }, [dispatch, orienting, state.guideStep, state.soundOn, state.speechTrigger, stepText]);

  /* ---------- 위 버튼: 잘 가고 있는지 확인 ---------- */
  const lastConfirm = useRef(state.confirmKey);
  useEffect(() => {
    if (state.confirmKey === lastConfirm.current) return;
    lastConfirm.current = state.confirmKey;
    if (orienting) {
      if (state.soundOn) speak(COPY.g3.orientSpeak);
      return;
    }
    dispatch({ type: 'TRIGGER_WING' });
    if (state.soundOn) speak(COPY.g3.confirmSpeak(stepText));
  }, [dispatch, orienting, state.confirmKey, state.soundOn, stepText]);

  const handleReplay = () => {
    dispatch({ type: 'SET_SOUND_BLOCKED', blocked: false });
    if (!state.soundOn) {
      dispatch({ type: 'TOGGLE_SOUND' });
    }
    speak(orienting ? COPY.g3.orientSpeak : stepText);
  };

  const turn = realRoute ? turnAtStep(state.guideStep) : /오른쪽/.test(visualStep.action) ? 'right' : /왼쪽/.test(visualStep.action) ? 'left' : 'straight';
  const TurnIcon = turn === 'right' ? CornerUpRight : turn === 'left' ? CornerUpLeft : ArrowUp;
  const aligned = orientLeft < 4;
  const walkMinutes=Math.max(1,Math.round(realRoute?segmentMeters(state.guideStep)/70:remainingMin-(dest.remainingMinutes[state.guideStep+1]??0)));

  return (
    <div className={`screen g3-screen ${orienting?'is-orienting':'is-guiding'}`}>
      <TopBar
        onLongPressLogo={onLongPressLogo}
        soundOn={state.soundOn}
        soundBlocked={state.soundBlocked}
        onToggleSound={() => {
          stopSpeech();
          dispatch({ type: 'TOGGLE_SOUND' });
        }}
      />

      {orienting ? (
        <>
          <p className="g3-progress">{COPY.g3.orientLabel}</p>
          <div className="g3-compass" aria-hidden="true">
            <div className={['g3-compass__dial', aligned ? 'is-aligned' : ''].join(' ')}>
              <ArrowUp
                size={96}
                strokeWidth={2.4}
                className="g3-compass__arrow"
                style={{ transform: `rotate(${-orientLeft}deg)` }}
              />
            </div>
          </div>
          <p className="g3-step">{aligned ? COPY.g3.orientAligned : COPY.g3.orientTitle}</p>
          <p className="g3-sub">{aligned ? COPY.g3.orientAlignedSub : COPY.g3.orientHint}</p>
        </>
      ) : (
        <>
          <p className="g3-progress">
            {state.rerouteCount>0?'경로 복귀 시연':!realRoute?'길 안내 시연':`남은 시간 ${remainingMin}분`}
          </p>

          <div className="g3-direction" aria-hidden="true"><TurnIcon size={112} strokeWidth={2.5}/></div>
          <p className="g3-step">{realRoute?(turn==='straight'?`약 ${walkMinutes}분 걸어가세요`:turn==='right'?'오른쪽으로 돌아가세요':'왼쪽으로 돌아가세요'):!realRoute&&dest.id!=='home'&&!dest.durationLabel.includes('대중교통')&&state.transitChoice!=='subway'?stepText:visualStep.action}</p><p className="g3-landmark">{realRoute&&state.guideStep===0?'정발산역 앞까지 큰길을 따라가세요':!realRoute?'실제 경로 미확보':visualStep.landmark}</p>{realRoute&&turn!=='straight'&&<p className="g3-turn">돌아선 뒤 걸어서 약 {walkMinutes}분</p>}
        </>
      )}

      <div className="g3-controls">
        <Button variant="secondary" onClick={handleReplay}>
          {wingVisible&&!orienting?<span key={state.wingKey} className="g3-confirm-label" role="status"><span className="g3-confirm-flight"><img src={`${import.meta.env.BASE_URL}logos/nabia-wing.svg`} alt=""/></span><span>잘 가고 있어요</span></span>:<><Volume2 size={22} strokeWidth={2} aria-hidden="true" /><span>{COPY.g3.replayBtn}</span></>}
        </Button>

        {orienting ? null : (
          <div className="g3-map-section">
            <div className="g3-map-heading"><span>{COPY.g3.mapLabel}</span><button type="button" onClick={()=>setMapExpanded(true)} aria-label="지도 확대"><Maximize2 size={16}/> 크게 보기</button></div>
            <div className="g3-map-open"><OpenMap stepIndex={state.guideStep} destinationName={dest.name} useRealRoute={realRoute} interactive /></div>
          </div>
        )}

        {!orienting&&<button type="button" className="g3-next-demo" onClick={()=>dispatch({type:'NEXT_STEP'})}>{state.guideStep===dest.steps.length-1?'도착하기':'다음 안내'}</button>}
        <Button
          variant="text"
          onClick={() => {
            stopSpeech();
            dispatch({ type: 'END_GUIDE' });
          }}
        >
          {COPY.g3.stopBtn}
        </Button>
      </div>
      {mapExpanded&&<div className="navia-map-overlay" role="dialog" aria-modal="true" aria-label="현재 위치와 남은 길"><header><button type="button" aria-label="뒤로" onClick={()=>setMapExpanded(false)}><ArrowLeft size={24}/></button><strong>현재 위치와 남은 길</strong></header><OpenMap stepIndex={state.guideStep} destinationName={dest.name} useRealRoute={realRoute} interactive/></div>}
    </div>
  );
}
