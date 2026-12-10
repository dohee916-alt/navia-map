import { useEffect, useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { afterSpeech, speak, stopSpeech } from '../app/speech';
import { COPY } from '../copy';
import { BUTTON_ROLES } from '../demo';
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
  const [readyForBottom, setReadyForBottom] = useState(state.setupBottomDone);

  useEffect(() => {
    if (!state.setupTopDone) {
      setReadyForBottom(false);
      return;
    }
    if (state.setupBottomDone) {
      setReadyForBottom(true);
      return;
    }
    // 위 버튼 역할 안내가 끝까지 나온 뒤 아래 버튼 차례로 넘어간다
    return afterSpeech(1000, () => setReadyForBottom(true));
  }, [state.setupTopDone, state.setupBottomDone]);

  useEffect(() => {
    if (!state.soundOn) return;
    if (state.setupBottomDone && state.setupTopDone) {
      speak(COPY.s2.titleDone);
    } else if (state.setupTopDone && !readyForBottom) {
      speak(COPY.s2.topRole(BUTTON_ROLES.top));
    } else if (state.setupTopDone && readyForBottom) {
      speak(COPY.s2.titleBottom);
    } else {
      speak(COPY.s2.titleTop);
    }
    return () => stopSpeech();
  }, [readyForBottom, state.setupBottomDone, state.setupTopDone, state.soundOn]);

  const bothDone = state.setupTopDone && state.setupBottomDone;

  const title = bothDone ? COPY.s2.titleDone : state.setupTopDone && !readyForBottom ? '나비 버튼이 연결됐어요' : state.setupTopDone ? COPY.s2.titleBottom : COPY.s2.titleTop;

  const highlight: 'top' | 'bottom' | 'none' = bothDone
    ? 'none'
    : state.setupTopDone && readyForBottom
      ? 'bottom'
      : !state.setupTopDone
        ? 'top'
        : 'none';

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
          onPressTop={() => dispatch({ type: 'PRESS_PHYSICAL_BUTTON', position: 'top' })}
          onPressBottom={state.setupTopDone ? () => dispatch({ type: 'PRESS_PHYSICAL_BUTTON', position: 'bottom' }) : undefined}
        />

        <div className="s2-role-explanation">{bothDone ? '길 안내와 장소 탐색을 시작할 수 있어요.' : state.setupTopDone && !readyForBottom ? COPY.s2.topRole(BUTTON_ROLES.top) : state.setupTopDone ? '주변의 가볼 만한 곳을 찾아주는 버튼이에요.' : '가고 싶은 곳까지 안내해 주는 버튼이에요.'}</div>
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
