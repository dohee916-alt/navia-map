import type { FlowAction, FlowState } from '../app/flow';
import { DEMO_NEARBY_PLACES } from '../demo';
import { Conversation } from '../components/Conversation';
import { TopBar } from '../components/TopBar';

export interface N1Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function N1({ state, dispatch, onLongPressLogo }: N1Props) {
  return (
    <div className="screen">
      <TopBar
        onBack={state.history.length > 0 ? () => dispatch({ type: 'BACK' }) : undefined}
        onLongPressLogo={onLongPressLogo}
        soundOn={state.soundOn}
        soundBlocked={state.soundBlocked}
        onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
      />
      <h1 className="screen-title">어떤 곳에 가 보고 싶으세요?</h1>
      <Conversation
        kind="nearby"
        soundOn={state.soundOn}
        initialGreeting="어떤 곳에 가 보고 싶으세요? 편하게 말씀하거나 글로 적어 주세요."
        onPickPlace={(id) => {
          dispatch({ type: 'SELECT_DESTINATION', destinationId: id });
          dispatch({ type: 'NAVIGATE', to: 'G2' });
        }}
        places={DEMO_NEARBY_PLACES}
      />
    </div>
  );
}
