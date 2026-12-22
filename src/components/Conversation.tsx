import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Mic, Send, Square } from 'lucide-react';
import { speak, stopSpeech } from '../app/speech';
import type { NearbyPlace } from '../demo';
import './Conversation.css';

type RecognitionResult = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: RecognitionResult) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => RecognitionLike;
  webkitSpeechRecognition?: new () => RecognitionLike;
};
type Entry = { from: 'user' | 'assistant'; message: string };
type SupportAction = 'no_response' | 'broken' | 'lost';
type ConversationProps = {
  kind: 'nearby' | 'support';
  soundOn: boolean;
  initialGreeting: string;
  places?: NearbyPlace[];
  onPickPlace?: (id: string) => void;
  onSupportAction?: (action: SupportAction) => void;
};

function getReply(text: string, props: ConversationProps): { message: string; places?: NearbyPlace[]; action?: SupportAction } {
  const query = text.replace(/\s/g, '').toLowerCase();
  if (props.kind === 'support') {
    if (/분실|잃어|없어졌|어디갔/.test(query)) {
      return { message: '기기를 잃어버리셨군요. 새 기기로 교체하는 절차를 안내해 드릴게요.', action: 'lost' };
    }
    if (/깨졌|파손|부러|떨어뜨|망가/.test(query)) {
      return { message: '기기가 파손되었군요. 새 기기로 교체하는 절차를 안내해 드릴게요.', action: 'broken' };
    }
    if (/안눌|인식|반응|고장|작동안|연결안|NFC|버튼/.test(query)) {
      return { message: '버튼이 반응하지 않는군요. 버튼 상태를 함께 확인해 볼게요.', action: 'no_response' };
    }
    return { message: '버튼이 반응하지 않는 문제인가요, 기기가 깨지거나 없어지신 건가요? 상황을 조금 더 알려 주세요.' };
  }

  const places = props.places ?? [];
  const match = places.filter((p) => {
    if (query.includes(p.name.replace(/\s/g, '').toLowerCase())) return true;
    if (/미술|전시|공연|문화/.test(query)) return /미술|아람/.test(p.name);
    if (/산책|공원|걷|자연|숲|조용/.test(query)) return /둘레길|산/.test(p.name);
    return false;
  });
  const result = match.length ? match : places;
  return {
    message: match.length
      ? '말씀하신 조건에 맞는 장소를 골라봤어요. 가고 싶은 곳을 누르면 길을 알려 드릴게요.'
      : '지금 준비된 주변 장소를 보여드릴게요. 더 찾고 싶은 조건이 있다면 말씀해 주세요.',
    places: result,
  };
}

export function Conversation(props: ConversationProps) {
  const [entries, setEntries] = useState<Entry[]>([{ from: 'assistant', message: props.initialGreeting }]);
  const [draft, setDraft] = useState('');
  const [listening, setListening] = useState(false);
  const [options, setOptions] = useState<NearbyPlace[]>([]);
  const [action, setAction] = useState<SupportAction | null>(null);
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const sendRef = useRef<(value: string) => void>(() => {});

  useEffect(() => {
    if (props.soundOn) speak(props.initialGreeting);
    return () => { recognitionRef.current?.stop(); stopSpeech(); };
  }, [props.initialGreeting]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [entries, options, action]);

  const submit = useCallback((raw: string) => {
    const value = raw.trim();
    if (!value) return;
    setEntries((prev) => [...prev, { from: 'user', message: value }]);
    setDraft('');
    const result = getReply(value, props);
    setEntries((prev) => [...prev, { from: 'assistant', message: result.message }]);
    setOptions(result.places ?? []);
    setAction(result.action ?? null);
    if (props.soundOn) speak(result.message);
  }, [props.kind, props.places, props.soundOn, props.onPickPlace, props.onSupportAction]);

  sendRef.current = submit;

  function toggleListening() {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const w = window as SpeechWindow;
    const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Recognition) {
      setEntries((prev) => [...prev, { from: 'assistant', message: '이 브라우저에서는 음성 입력을 지원하지 않아요. 아래 칸에 글로 적어 주세요.' }]);
      return;
    }
    stopSpeech();
    try {
      const recognition = new Recognition();
      recognitionRef.current = recognition;
      recognition.lang = 'ko-KR';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results).map((result) => result[0]?.transcript ?? '').join(' ').trim();
        if (transcript) sendRef.current(transcript);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setEntries((prev) => [...prev, { from: 'assistant', message: '마이크를 켤 수 없어요. 입력 칸에 글로 적어 주세요.' }]);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    submit(draft);
  }

  return (
    <div className="conversation">
      <div className="conversation__history" aria-live="polite">
        {entries.map((entry, i) => (
          <p key={i} className={`conversation__line conversation__line--${entry.from}`}>{entry.message}</p>
        ))}
        {options.length > 0 && (
          <div className="conversation__choices">
            {options.map((place) => (
              <button key={place.id} type="button" onClick={() => props.onPickPlace?.(place.id)}>
                <strong>{place.name}</strong>
                <span>{place.walkLabel} · {place.reason}</span>
              </button>
            ))}
          </div>
        )}
        {action && (
          <button className="conversation__next" type="button" onClick={() => props.onSupportAction?.(action)}>
            {action === 'no_response' ? '버튼 점검하기' : '교체 절차 보기'}
          </button>
        )}
        <div ref={bottomRef} />
      </div>
      <form className="conversation__entry" onSubmit={handleSubmit}>
        <button type="button" className={`conversation__mic ${listening ? 'conversation__mic--on' : ''}`} aria-label={listening ? '음성 입력 끝내기' : '음성으로 말하기'} onClick={toggleListening}>
          {listening ? <Square size={25} /> : <Mic size={28} />}
        </button>
        <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={listening ? '듣고 있어요…' : '말씀을 적어 주세요'} aria-label="대화 내용 입력" />
        <button type="submit" className="conversation__send" disabled={!draft.trim()} aria-label="보내기"><Send size={25} /></button>
      </form>
      <p className="conversation__notice">시연용 대화예요. 준비된 장소와 기기 문의에 답해요.</p>
    </div>
  );
}
