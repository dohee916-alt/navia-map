import type { FlowAction, FlowState } from '../app/flow';
import { COPY } from '../copy';
import { CallLink } from '../components/CallLink';
import { Conversation } from '../components/Conversation';
import { TopBar } from '../components/TopBar';

export interface A1Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function A1({ state, dispatch, onLongPressLogo }: A1Props) {
  return (
    <div className="screen">
      <TopBar
        onBack={() => dispatch({ type: 'BACK' })}
        onLongPressLogo={onLongPressLogo}
        soundOn={state.soundOn}
        soundBlocked={state.soundBlocked}
        onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
      />
      <h1 className="screen-title">{COPY.a1.title}</h1>
      <Conversation
        kind="support"
        soundOn={state.soundOn}
        initialGreeting="어떤 점이 불편하세요? 말씀하시거나 글로 적어 주시면 함께 확인해 드릴게요."
        onSupportAction={(reason) => {
          dispatch({ type: 'SET_AS_REASON', reason });
          dispatch({ type: 'NAVIGATE', to: reason === 'no_response' ? 'A2' : 'A4' });
        }}
      />
      <div className="screen-actions">
        <CallLink onCall={() => dispatch({ type: 'SHOW_TOAST', message: COPY.common.callToast })} />
      </div>
    </div>
  );
}
