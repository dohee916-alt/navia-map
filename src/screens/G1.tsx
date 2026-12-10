import { useCallback, useEffect, useRef, useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { afterSpeech, speak, stopSpeech } from '../app/speech';
import { COPY } from '../copy';
import { DEFAULT_DESTINATION, DEMO_SUPPORT, DEMO_NEARBY_PLACES } from '../demo';
import { Cheonjiin } from '../components/Cheonjiin';
import { Keyboard } from 'lucide-react';
import { Button } from '../components/Button';
import { ListeningRing } from '../components/ListeningRing';
import { TopBar } from '../components/TopBar';
import './G1.css';

export interface G1Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  captureMode: boolean;
  onLongPressLogo: () => void;
}

export function G1({ state, dispatch, captureMode, onLongPressLogo }: G1Props) {
  const [typing,setTyping]=useState(false);
  const [query,setQuery]=useState('');
  const [searched,setSearched]=useState(false);
  const matches=[DEFAULT_DESTINATION,...DEMO_NEARBY_PLACES.map(p=>p.destination)].filter(p=>p.name.includes(query.trim()) || (p.id==='aramnuri'&&query.includes('아람누리')));
  const [phase, setPhase] = useState<'idle' | 'listening' | 'heard'>('idle');
  // 시작·이동은 안내 음성이 끝난 뒤에 한다(말을 끊지 않게)
  const startTimerRef = useRef<(() => void) | null>(null);
  const fillTimerRef = useRef<number | null>(null);
  const navTimerRef = useRef<(() => void) | null>(null);
  const startedRef = useRef(false);

  const clearTimers = () => {
    if (startTimerRef.current !== null) {
      startTimerRef.current();
      startTimerRef.current = null;
    }
    if (fillTimerRef.current !== null) {
      window.clearTimeout(fillTimerRef.current);
      fillTimerRef.current = null;
    }
    if (navTimerRef.current !== null) {
      navTimerRef.current();
      navTimerRef.current = null;
    }
  };

  const finishVoiceFlow = useCallback(() => {
    clearTimers();
    dispatch({ type: 'SELECT_DESTINATION', destinationId: DEFAULT_DESTINATION.id });
    dispatch({ type: 'NAVIGATE', to: 'G2' });
  }, [dispatch]);

  const beginListening = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    clearTimers();
    setPhase('listening');

    fillTimerRef.current = window.setTimeout(() => {
      setPhase('heard');
      dispatch({ type: 'SELECT_DESTINATION', destinationId: DEFAULT_DESTINATION.id });
      if (state.soundOn) {
        speak(COPY.g1.heardSpeak(DEFAULT_DESTINATION.name), {
          onBlocked: () => dispatch({ type: 'SET_SOUND_BLOCKED', blocked: true }),
        });
      }
      navTimerRef.current = afterSpeech(1000, finishVoiceFlow);
    }, 2500);
  }, [dispatch, finishVoiceFlow, state.soundOn]);

  useEffect(() => {
    if(typing)return;
    if (state.soundOn) {
      speak(COPY.g1.speakPrompt, {
        onBlocked: () => dispatch({ type: 'SET_SOUND_BLOCKED', blocked: true }),
      });
    }
    if (!captureMode) {
      startTimerRef.current = afterSpeech(1500, beginListening);
    }
    return () => {
      clearTimers();
      stopSpeech();
    };
  }, [beginListening, captureMode, dispatch, state.soundOn,typing]);

  const handlePressRing = useCallback(() => {
    dispatch({ type: 'SET_SOUND_BLOCKED', blocked: false });
    if (phase === 'idle') {
      beginListening();
      return;
    }
    finishVoiceFlow();
  }, [beginListening, dispatch, finishVoiceFlow, phase]);

  useEffect(() => {
    if (!typing && state.g1DemoTrigger > 0) {
      handlePressRing();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.g1DemoTrigger]);

  const label = phase === 'heard' ? '이렇게 들었어요' : phase === 'listening' ? '말씀해 주세요' : COPY.g1.idleLabel;
  const transcript = phase === 'heard' ? DEMO_SUPPORT.speechSample : undefined;

  return (
    <div className="screen g1-screen">
      <TopBar
        onBack={state.history.length > 0 ? () => dispatch({ type: 'BACK' }) : undefined}
        onLongPressLogo={onLongPressLogo}
        soundOn={state.soundOn}
        soundBlocked={state.soundBlocked}
        onToggleSound={() => {
          stopSpeech();
          dispatch({ type: 'TOGGLE_SOUND' });
        }}
      />

      <p className="guide-eyebrow">길 안내</p>
      <h1 className="screen-title">{typing?'어디로 가고 싶으세요?':COPY.g1.title}</h1>

      <div className="g1-center">
        {typing?<div className="g1-text-entry"><form onSubmit={e=>{e.preventDefault();setSearched(true)}}><label htmlFor="destination-query">목적지</label><input id="destination-query" inputMode="none" value={query} onChange={e=>{setQuery(e.target.value);setSearched(false)}} placeholder="장소 이름을 입력해 주세요"/><Cheonjiin value={query} onChange={v=>{setQuery(v);setSearched(false)}}/><button type="submit" className="g1-submit" disabled={!query.trim()}>찾기</button></form>{searched&&(matches.length?matches.map(p=><button className="g1-search-result" key={p.id} onClick={()=>{dispatch({type:'SELECT_DESTINATION',destinationId:p.id});dispatch({type:'NAVIGATE',to:'G2'})}}>{p.name}</button>):<p className="small-note">시연용 장소 목록에서 찾지 못했어요. 아람누리, 정발산, 아람미술관을 검색해 보세요.</p>)}</div>:<ListeningRing
          listening={phase === 'listening'}
          label={label}
          transcript={transcript}
          onPress={handlePressRing}
        />}
      </div>

      <div className="screen-actions">
        <Button
          variant="secondary"
          onClick={() => {clearTimers();stopSpeech();startedRef.current=false;setPhase('idle');setTyping(v=>!v);}}
        >
          <Keyboard size={22}/>{typing?'음성으로 말하기':'직접 입력하기'}
        </Button>
      </div>
    </div>
  );
}
