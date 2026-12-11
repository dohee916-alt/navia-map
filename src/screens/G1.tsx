import { useCallback, useEffect, useRef, useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { afterSpeech, speak, stopSpeech } from '../app/speech';
import { COPY } from '../copy';
import { DEFAULT_DESTINATION, DEMO_SUPPORT, DEMO_NEARBY_PLACES } from '../demo';
import { MessageComposer } from '../components/MessageComposer';
import { Cheonjiin } from '../components/Cheonjiin';
import { Keyboard, Mic } from 'lucide-react';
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
    if(typing||state.voiceHeld)return;
    if (state.soundOn) {
      speak(COPY.g1.speakPrompt, {
        onBlocked: () => dispatch({ type: 'SET_SOUND_BLOCKED', blocked: true }),
      });
    }
    if (!captureMode) {
      // Listening starts only after the mic is pressed in the interactive demo.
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
    if(/집으로|집에|귀가|우리집|우리 집/.test(query)){dispatch({type:'GO_HOME'});return;}
    const dest=[DEFAULT_DESTINATION,...DEMO_NEARBY_PLACES.map(p=>p.destination)].find(p=>query.includes(p.name)||(p.id==='aramnuri'&&query.includes('아람누리')));
    if (!dest) {setReply('일치하는 장소를 찾지 못했어요. 아람누리, 정발산 둘레길, 아람미술관을 입력해 보세요.');return;}
    dispatch({type:'SELECT_DESTINATION',destinationId:dest.id});
    dispatch({type:'NAVIGATE',to:'G2'});
  };
  const wasHeld=useRef(false);
  useEffect(()=>{
    if(state.voiceHeld){wasHeld.current=true;clearTimers();stopSpeech();startedRef.current=true;setTyping(false);setPhase('listening');}
    else if(wasHeld.current){wasHeld.current=false;clearTimers();setPhase('heard');dispatch({type:'SELECT_DESTINATION',destinationId:DEFAULT_DESTINATION.id});if(state.soundOn)speak(COPY.g1.heardSpeak(DEFAULT_DESTINATION.name));navTimerRef.current=afterSpeech(1000,finishVoiceFlow);}
  },[state.voiceHeld]);
  const label = phase === 'heard' ? '이렇게 들었어요' : phase === 'listening' ? '음성 활성화 · 말씀해 주세요' : COPY.g1.idleLabel;
  const transcript = phase === 'heard' ? DEMO_SUPPORT.speechSample : undefined;

  return (
    <div className={`screen g1-screen${typing?" is-typing":""}`}>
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

      <div className="navia-title-space" aria-hidden="true"/>
      <h1 className="screen-title">{COPY.g1.title}</h1>

      <div className="g1-center">
        {typing?<div className="g1-text-entry">{reply&&<p className="small-note" role="status">{reply}</p>}<MessageComposer value={query} onChange={v=>{setQuery(v);setReply('')}} onSend={()=>sendRequest()} onFocus={()=>setKeyboard(true)} placeholder="장소 이름을 입력해 주세요"/></div>:<ListeningRing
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
          {typing?<Mic size={22}/>:<Keyboard size={22}/>} {typing?'음성으로 말하기':'목적지 직접 입력하기'}
        </Button>
      </div>
      {typing&&keyboard&&<Cheonjiin value={query} onChange={v=>{setQuery(v);setReply('')}} onClose={()=>setKeyboard(false)} onSubmit={()=>sendRequest()}/>}
    </div>
  );
}
