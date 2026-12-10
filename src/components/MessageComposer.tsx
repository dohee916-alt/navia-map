import {useLayoutEffect,useRef} from 'react';
import {Send} from 'lucide-react';
import './MessageComposer.css';
export function MessageComposer({value,onChange,onSend,onFocus,placeholder,autoFocus=true}:{value:string;onChange:(s:string)=>void;onSend:()=>void;onFocus:()=>void;placeholder:string;autoFocus?:boolean}){
 const ref=useRef<HTMLTextAreaElement>(null);
 useLayoutEffect(()=>{const el=ref.current;if(!el)return;el.style.height='26px';el.style.height=Math.min(78,Math.max(26,el.scrollHeight))+'px';},[value]);
 return <form className="navia-composer" onSubmit={e=>{e.preventDefault();onSend()}}><div className="navia-composer-field"><textarea ref={ref} rows={1} autoFocus={autoFocus} aria-label={placeholder} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)} onFocus={onFocus} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing&&e.keyCode!==229){e.preventDefault();onSend()}}}/></div><button className="navia-composer-send" type="submit" aria-label="보내기" disabled={!value.trim()}><Send size={22} strokeWidth={2}/></button></form>
}
