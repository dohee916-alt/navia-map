import {useState,useRef} from 'react';
import {Delete} from 'lucide-react';
import './Cheonjiin.css';
const L=Array.from('ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ');
const V=Array.from('ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ');
const T=['',...Array.from('ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ')];
const vowels:Record<string,string>={'ㅣ':'ㅣ','ㅡ':'ㅡ','ㅣㆍ':'ㅏ','ㅣㆍㅣ':'ㅐ','ㅣㆍㆍ':'ㅑ','ㅣㆍㆍㅣ':'ㅒ','ㆍㅣ':'ㅓ','ㆍㅣㅣ':'ㅔ','ㆍㆍㅣ':'ㅕ','ㆍㆍㅣㅣ':'ㅖ','ㆍㅡ':'ㅗ','ㆍㆍㅡ':'ㅛ','ㅡㆍ':'ㅜ','ㅡㆍㆍ':'ㅠ','ㆍㅡㅣ':'ㅚ','ㆍㅡㅣㆍ':'ㅘ','ㆍㅡㅣㆍㅣ':'ㅙ','ㅡㆍㆍㅣ':'ㅝ','ㅡㆍㆍㅣㅣ':'ㅞ','ㅡㆍㅣ':'ㅟ','ㅡㅣ':'ㅢ'};
const groups=['ㄱㅋㄲ','ㄴㄹ','ㄷㅌㄸ','ㅂㅍㅃ','ㅅㅎㅆ','ㅈㅊㅉ','ㅇㅁ'];
type S={done:string;l:string;v:string;t:string};
const empty=(done=''):S=>({done,l:'',v:'',t:''});
function render(s:S){const v=vowels[s.v];return s.done+(s.l&&v&&L.includes(s.l)&&T.includes(s.t)?String.fromCharCode(44032+(L.indexOf(s.l)*21+V.indexOf(v))*28+T.indexOf(s.t)):s.l+(v||s.v)+s.t)}
export function Cheonjiin({value,onChange}:{value:string;onChange:(v:string)=>void}){
 const [s,setS]=useState<S>(()=>empty(value));const [numeric,setNumeric]=useState(false);const last=useRef({key:'',time:0});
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
 return <div className="cheonjiin" aria-label="천지인 키보드">{keys.slice(0,3).map(k=><button type="button" key={k} onClick={()=>key(k)}>{k}</button>)}<button type="button" className="cheonjiin-util" aria-label="지우기" onClick={()=>key('delete')}><Delete size={23}/></button>{keys.slice(3,9).map(k=><button type="button" key={k} onClick={()=>key(k)}>{Array.from(k).slice(0,2).join(' ')}</button>).reduce<React.ReactNode[]>((a,b,i)=>{a.push(b);if(i===2)a.push(<button type="button" key="num" className="cheonjiin-util" onClick={()=>setNumeric(v=>!v)}>{numeric?'한글':'123'}</button>);if(i===5)a.push(<button type="button" key="space" className="cheonjiin-util" onClick={()=>key('space')}>띄어쓰기</button>);return a},[])}<button type="button" onClick={()=>key(keys[9])}>{Array.from(keys[9]).slice(0,2).join(' ')}</button><button type="button" className="cheonjiin-space" onClick={()=>{update(empty(render(s)));last.current={key:'',time:0}}}>다음 글자</button></div>;
}
