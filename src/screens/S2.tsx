import { useEffect } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { speak, stopSpeech } from '../app/speech';
import { COPY } from '../copy';
import { Button } from '../components/Button';
import { DeviceBack } from '../components/DeviceBack';
import { TopBar } from '../components/TopBar';
import './S2.css';

export interface S2Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function S2({ state, dispatch, onLongPressLogo }: S2Props) {
  const bothDone = state.setupTopDone && state.setupBottomDone;
  const title = bothDone ? COPY.s2.titleDone : state.setupTopDone ? COPY.s2.titleBottom : COPY.s2.titleTop;
  const highlight: 'top' | 'bottom' | 'none' = bothDone ? 'none' : state.setupTopDone ? 'bottom' : 'top';
  const description = bothDone ? '길 안내와 장소 탐색을\n시작할 수 있어요.' : state.setupTopDone ? '주변의 가볼 만한 곳을\n찾아주는 버튼이에요.' : '가고 싶은 곳까지\n안내해 주는 버튼이에요.';
  useEffect(() => {
    if (!state.soundOn) return;
    speak(title + '. ' + description.replace(/\n/g, ' '));
    return () => stopSpeech();
  }, [title, description, state.soundOn]);

  return (
    <div className="screen s2-screen">
      <TopBar
        onBack={() => dispatch({ type: 'JUMP_TO_SCREEN', to: 'S1' })}
        onLongPressLogo={onLongPressLogo}
        soundOn={state.soundOn}
        soundBlocked={state.soundBlocked}
        onToggleSound={() => {
          stopSpeech();
          dispatch({ type: 'TOGGLE_SOUND' });
        }}
      />

      <p className="s2-progress">버튼 연결 · {Number(state.setupTopDone)+Number(state.setupBottomDone)}/2</p>
      <h1 className="screen-title">{title}</h1>

      <div className="screen-body">
        <DeviceBack
          highlight={highlight}
          checkedTop={state.setupTopDone}
          checkedBottom={state.setupBottomDone}
          onPressTop={()=>dispatch({type:'PRESS_PHYSICAL_BUTTON',position:'top'})}
          onPressBottom={()=>dispatch({type:'PRESS_PHYSICAL_BUTTON',position:'bottom'})}
        />

        <div className="s2-role-explanation">{description}</div>
      </div>

      <div className="screen-actions">
        <Button
          variant="primary"
          disabled={!bothDone}
          onClick={() => dispatch({ type: 'NAVIGATE', to: 'S3' })}
        >
          {COPY.s2.nextBtn}
        </Button>
      </div>
    </div>
  );
}
