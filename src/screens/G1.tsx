import { useCallback, useEffect, useRef, useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { afterSpeech, speak, stopSpeech } from '../app/speech';
import { COPY } from '../copy';
import { DEFAULT_DESTINATION, DEMO_SUPPORT, DEMO_NEARBY_PLACES } from '../demo';
import { Cheonjiin } from '../components/Cheonjiin';
import { Keyboard, Mic, Send } from 'lucide-react';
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
  const [keyboard,setKeyboard]=useState(true);
  const [query,setQuery]=useState('');
  const [reply,setReply]=useState('');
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

  const sendRequest = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    const dest=[DEFAULT_DESTINATION,...DEMO_NEARBY_PLACES.map(p=>p.destination)].find(p=>query.includes(p.name)||(p.id==='aramnuri'&&query.includes('아람누리')));
    if (!dest) {setReply('어느 곳으로 가고 싶으신가요? 장소 이름을 함께 알려 주세요.');return;}
    dispatch({type:'SELECT_DESTINATION',destinationId:dest.id});
    dispatch({type:'NAVIGATE',to:'G2'});
  };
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
      <h1 className="screen-title">{COPY.g1.title}</h1>

      <div className="g1-center">
        {typing?<div className="g1-text-entry"><p className="g1-assistant-prompt">말로 하기 어려우시면<br/>글로 편하게 알려 주세요.</p><form onSubmit={sendRequest}><label className="g1-message-label" htmlFor="navia-message">나비아에게 이야기하기</label><div className="g1-message-field"><textarea id="navia-message" rows={3} autoFocus inputMode="text" onFocus={()=>setKeyboard(true)} value={query} onChange={e=>{setQuery(e.target.value);setReply('')}} placeholder="하고 싶은 말을 입력해 주세요"/><button type="submit" aria-label="보내기" disabled={!query.trim()}><Send size={23}/></button></div></form>{reply&&<p className="small-note" role="status">{reply}</p>}</div>:<ListeningRing
          listening={phase === 'listening'}
          label={label}
          transcript={transcript}
          onPress={handlePressRing}
        />}
      </div>

      <div className="screen-actions">
        {!typing&&<Button variant="primary" onClick={()=>{clearTimers();stopSpeech();dispatch({type:'NAVIGATE',to:'N1'})}}>가볼 만한 곳 추천받기</Button>}
        <Button
          variant="secondary"
          onClick={() => {clearTimers();stopSpeech();startedRef.current=false;setPhase('idle');setKeyboard(true);setTyping(v=>!v);}}
        >
          {typing?<Mic size={22}/>:<Keyboard size={22}/>} {typing?'음성으로 말하기':'글로 이야기하기'}
        </Button>
      </div>
      {typing&&keyboard&&<Cheonjiin value={query} onChange={v=>{setQuery(v);setReply('')}} onClose={()=>setKeyboard(false)} onSubmit={()=>sendRequest()}/>}
    </div>
  );
}
