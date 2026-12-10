import {useState,useRef,useEffect} from 'react';
import {Delete, ChevronDown, ArrowRight, Space, Mic, Settings, Smile} from 'lucide-react';
import './Cheonjiin.css';
const L=Array.from('ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ');
const V=Array.from('ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ');
const T=['',...Array.from('ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ')];
const vowels:Record<string,string>={'ㅣ':'ㅣ','ㅡ':'ㅡ','ㅣㆍ':'ㅏ','ㅣㆍㅣ':'ㅐ','ㅣㆍㆍ':'ㅑ','ㅣㆍㆍㅣ':'ㅒ','ㆍㅣ':'ㅓ','ㆍㅣㅣ':'ㅔ','ㆍㆍㅣ':'ㅕ','ㆍㆍㅣㅣ':'ㅖ','ㆍㅡ':'ㅗ','ㆍㆍㅡ':'ㅛ','ㅡㆍ':'ㅜ','ㅡㆍㆍ':'ㅠ','ㆍㅡㅣ':'ㅚ','ㆍㅡㅣㆍ':'ㅘ','ㆍㅡㅣㆍㅣ':'ㅙ','ㅡㆍㆍㅣ':'ㅝ','ㅡㆍㆍㅣㅣ':'ㅞ','ㅡㆍㅣ':'ㅟ','ㅡㅣ':'ㅢ'};
const groups=['ㄱㅋㄲ','ㄴㄹ','ㄷㅌㄸ','ㅂㅍㅃ','ㅅㅎㅆ','ㅈㅊㅉ','ㅇㅁ'];
type S={done:string;l:string;v:string;t:string};
const empty=(done=''):S=>({done,l:'',v:'',t:''});
function render(s:S){const v=vowels[s.v];return s.done+(s.l&&v&&L.includes(s.l)&&T.includes(s.t)?String.fromCharCode(44032+(L.indexOf(s.l)*21+V.indexOf(v))*28+T.indexOf(s.t)):s.l+(v||s.v)+s.t)}
export function Cheonjiin({value,onChange,onClose,onSubmit}:{value:string;onChange:(v:string)=>void;onClose:()=>void;onSubmit?:()=>void}){
 const [s,setS]=useState<S>(()=>empty(value));const [numeric,setNumeric]=useState(false);const last=useRef({key:'',time:0});
 useEffect(()=>{if(render(s)!==value){setS(empty(value));last.current={key:'',time:0}}},[value,s]);
 const update=(n:S)=>{setS(n);onChange(render(n))};
 const key=(k:string)=>{
 let n={...s};if(render(n)!==value)n=empty(value);
 const now=Date.now(),repeat=last.current.key===k&&now-last.current.time<750;last.current={key:k,time:now};
 if(k==='delete'){if(n.t)n.t='';else if(n.v)n.v=n.v.slice(0,-1);else if(n.l)n.l='';else n.done=Array.from(n.done).slice(0,-1).join('');}
 else if(k==='space'||/^\d$/.test(k)){n=empty(render(n)+(k==='space'?' ':k));}
 else if('ㅣㆍㅡ'.includes(k)){
 if(n.t){const c=n.t;n.t='';n=empty(render(n));n.l=c;n.v=k;}
 else if(Object.keys(vowels).some(v=>v.startsWith(n.v+k))||n.v+k==='ㆍ'||n.v+k==='ㆍㆍ')n.v+=k;
 else{n=empty(render(n));n.v=k;}
 }else if(groups.includes(k)){
 const cycle=(c:string)=>k[(k.indexOf(c)+1)%k.length];
 if(!n.v){if(repeat&&k.includes(n.l))n.l=cycle(n.l);else{n=empty(render(n));n.l=k[0]}}
 else if(vowels[n.v]){if(!n.t)n.t=k[0];else if(repeat&&k.includes(n.t)&&T.includes(cycle(n.t)))n.t=cycle(n.t);else{n=empty(render(n));n.l=k[0]}}
 else{n=empty(render(n));n.l=k[0]}
 }
 update(n);
 };
 const keys=numeric?['1','2','3','4','5','6','7','8','9','0']:['ㅣ','ㆍ','ㅡ',...groups];
 const charKey=(k:string)=><button type="button" key={k} onClick={()=>key(k)}>{k==='ㆍ'?'·':Array.from(k).slice(0,2).join(' ')}</button>;
 const commit=()=>{update(empty(value));last.current={key:'',time:0}};
 return <div className="cheonjiin" onMouseDown={e=>{if(e.target instanceof Element && e.target.closest("button"))e.preventDefault()}} aria-label="시연용 삼성 천지인 키보드">
 <div className="cheonjiin-toolbar" aria-hidden="true"><Smile size={19}/><span>GIF</span><Settings size={19}/><Mic size={19}/></div>
 <div className="cheonjiin-keys">
 {keys.slice(0,3).map(charKey)}<button type="button" className="cheonjiin-util" aria-label="지우기" onClick={()=>key('delete')}><Delete size={23}/></button>
 {keys.slice(3,6).map(charKey)}<button type="button" className="cheonjiin-util" onClick={()=>{commit();setNumeric(v=>!v)}}>{numeric?'한글':'!#1'}</button>
 {keys.slice(6,9).map(charKey)}<button type="button" className="cheonjiin-util" aria-label="다음 글자" onClick={commit}><ArrowRight size={23}/></button>
 {charKey(keys[9])}<button type="button" className="cheonjiin-space" aria-label="띄어쓰기" onClick={()=>key('space')}><Space size={25}/><small>한국어</small></button><button type="button" className="cheonjiin-enter" onClick={()=>{commit();onSubmit?.();if(!onSubmit)onClose()}}>완료</button>
 </div><div className="cheonjiin-nav"><button type="button" aria-label="키보드 내리기" onClick={onClose}><ChevronDown size={22}/></button><span/></div></div>;
}
