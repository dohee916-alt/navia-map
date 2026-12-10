import { useEffect, useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { speak, stopSpeech } from '../app/speech';
import { COPY } from '../copy';
import { getGuideRoute } from '../demo';
import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import './G5.css';

export interface G5Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function G5({ state, dispatch, onLongPressLogo }: G5Props) {
  const [saved,setSaved]=useState(true);
  useEffect(()=>{const t=window.setTimeout(()=>setSaved(false),4500);return()=>window.clearTimeout(t)},[]);
  const dest = getGuideRoute(state.guideDestinationId,state.transitChoice);

  useEffect(() => {
    if (state.soundOn) {
      speak(COPY.g5.speakPrompt(dest.name), {
        onBlocked: () => dispatch({ type: 'SET_SOUND_BLOCKED', blocked: true }),
      });
    }
    return () => stopSpeech();
  }, [dest.name, dispatch, state.soundOn]);

  return (
    <div className="screen g5-screen">
      <TopBar
        onLongPressLogo={onLongPressLogo}
        soundOn={state.soundOn}
        soundBlocked={state.soundBlocked}
        onToggleSound={() => {
          stopSpeech();
          dispatch({ type: 'TOGGLE_SOUND' });
        }}
      />

      <div className="g5-center">
        <div className="s4-symbol-motion g5-symbol-motion" aria-hidden="true"><img className="s4-na" src={`${import.meta.env.BASE_URL}logos/navia-symbol-na.svg`} alt=""/><span className="s4-wing-flight"><img className="s4-wing" src={`${import.meta.env.BASE_URL}logos/navia-symbol-wing.svg`} alt=""/></span></div>
        <h1 className="screen-title">{COPY.g5.title}</h1>
        <p className="g5-place">{dest.name}에 도착했어요</p><p className="g5-duration">이동 시간 {dest.totalMinutes}분</p><div className="g5-save-slot"><p className={`g5-save-note ${saved?"is-visible":""}`} role="status">오늘의 발걸음을 기록했어요</p></div>
      </div>

      <div className="screen-actions">
        <Button variant="primary" onClick={() => dispatch({ type: 'OPEN_APP_ICON' })}>
          {COPY.g5.doneBtn}
        </Button>
        <Button
          variant="secondary"
          onClick={() => dispatch({ type: 'SHOW_TOAST', message: COPY.g5.homeToast })}
        >
          {COPY.g5.homeBtn}
        </Button>
      </div>
    </div>
  );
}
