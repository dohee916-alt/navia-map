import {useState,useEffect,useRef} from 'react';
import {VisitFeedback} from '../components/VisitFeedback';
import {DEMO_NEARBY_PLACES,type VisitedPlace} from '../demo';
import type { FlowAction, FlowState } from '../app/flow';
import { ChevronRight, Search, House, Bookmark } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import './H1.css';

export interface H1Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function H1({ state, dispatch, onLongPressLogo }: H1Props) {
  const [tab,setTab]=useState<'visited'|'saved'>('visited');
  const [review,setReview]=useState<VisitedPlace|null>(null);
  const scrollRef=useRef<HTMLDivElement>(null);
  const [fade,setFade]=useState({top:false,bottom:false});
  useEffect(()=>{const el=scrollRef.current;if(!el)return;const update=()=>setFade({top:el.scrollTop>2,bottom:el.scrollTop+el.clientHeight<el.scrollHeight-2});update();el.addEventListener('scroll',update,{passive:true});const ro=new ResizeObserver(update);ro.observe(el);if(el.firstElementChild)ro.observe(el.firstElementChild);return()=>{el.removeEventListener('scroll',update);ro.disconnect()}},[tab,review,state.savedPlaceIds.length,state.visitedPlaces.length]);
  useEffect(()=>{if(state.demoPlaceView==='review')setReview(state.demoVisit);else if(state.demoPlaceView==='saved'||state.demoPlaceView==='visited'){setReview(null);setTab(state.demoPlaceView);requestAnimationFrame(()=>document.getElementById('h1-trips-title')?.scrollIntoView({block:'start',behavior:'smooth'}))}else setReview(null)},[state.demoPlaceKey,state.demoPlaceView,state.demoVisit]);
  const closeReview=()=>{setReview(null);dispatch({type:'CLOSE_DEMO_PLACE_VIEW'});setTab('visited')};
  const pending=state.visitedPlaces.find(v=>v.id&&v.destinationId&&!state.feedback.some(x=>x.visitId===v.id));
  if(review)return <div className="screen memory-screen"><TopBar onBack={closeReview} onLongPressLogo={onLongPressLogo}/><VisitFeedback visit={review} onClose={closeReview} onSave={feedback=>{dispatch({type:'SAVE_VISIT_FEEDBACK',feedback});closeReview();dispatch({type:'SHOW_TOAST',message:feedback.visitId==='preview-visit'?'시연 평가를 완료했어요':'소중한 경험을 기록했어요'})}}/></div>;
  return (
    <div className="screen h1-screen">
      <TopBar showLogo onLongPressLogo={onLongPressLogo} onSettings={()=>dispatch({type:'NAVIGATE',to:'H2'})}/>
      <div className={`h1-scroll-wrap${fade.top?" fade-top":""}${fade.bottom?" fade-bottom":""}`}><div className="h1-scroll" ref={scrollRef}><div className="h1-scroll-content">
      <h1 className="h1-greeting">오늘은 어디로<br/>떠나볼까요?</h1>
      <div className="h1-outings">
        <button type="button" className="h1-outing h1-outing--guide" onClick={()=>dispatch({type:'PRESS_PHYSICAL_BUTTON',position:'top'})}>
          <img src={`${import.meta.env.BASE_URL}logos/navia-symbol2-white.svg`} alt=""/>
          <span className="h1-outing-copy"><strong>가고 싶은 곳</strong><span>목적지를 말해 주세요</span></span>
          <ChevronRight size={22} aria-hidden="true"/>
        </button>
        <button type="button" className="h1-outing h1-outing--nearby" onClick={()=>dispatch({type:'PRESS_PHYSICAL_BUTTON',position:'bottom'})}>
          <Search size={34} strokeWidth={1.6} aria-hidden="true"/>
          <span className="h1-outing-copy"><strong>새로운 곳 발견하기</strong><span>가까운 장소를 찾아보세요</span></span>
          <ChevronRight size={22} aria-hidden="true"/>
        </button>
      </div>
      <button type="button" className="h1-home-link" onClick={()=>dispatch({type:"GO_HOME"})}><House size={25} strokeWidth={1.7}/><span>집으로 가는 길</span><ChevronRight size={20}/></button>
      <section className="h1-trips" aria-labelledby="h1-trips-title">
        <h2 id="h1-trips-title">나의 장소</h2>
        {pending&&<button type="button" className="memory-prompt" onClick={()=>dispatch({type:'OPEN_VISIT_REVIEW',visit:pending})}><span>{pending.name}은 어떠셨어요?</span><ChevronRight size={18}/></button>}
        <div className={`memory-tabs ${tab==="visited"?"is-visited":""}`}><span className="memory-tab-indicator" aria-hidden="true"/><button aria-pressed={tab==='saved'} onClick={()=>setTab('saved')}>저장한 곳</button><button aria-pressed={tab==='visited'} onClick={()=>setTab('visited')}>다녀온 곳</button></div>
        {tab==='saved'?state.savedPlaceIds.length?<ul className="h1-visited">{state.savedPlaceIds.map(id=>{const p=DEMO_NEARBY_PLACES.find(x=>x.id===id);if(!p)return null;return <li key={id}><button className="memory-place-link" onClick={()=>{sessionStorage.setItem('navia-open-saved',id);dispatch({type:'NAVIGATE',to:'N1'})}}><Bookmark size={20} fill="currentColor"/><strong>{p.name}</strong><ChevronRight size={18}/></button></li>})}</ul>:<p className="small-note">마음에 드는 장소를 저장해 보세요.</p>:state.visitedPlaces.length?<ul className="h1-visited">{state.visitedPlaces.map((item,i)=><li key={item.id||i}><span>{item.date}</span><button className="memory-place-link" onClick={()=>{if(item.id&&item.destinationId&&!state.feedback.some(v=>v.visitId===item.id))dispatch({type:'OPEN_VISIT_REVIEW',visit:item});else if(item.destinationId){dispatch({type:'SELECT_DESTINATION',destinationId:item.destinationId});dispatch({type:'NAVIGATE',to:'G2'})}}}><strong>{item.name}</strong><ChevronRight size={18}/></button></li>)}</ul>:<p className="small-note">첫 외출부터 기록해 드릴게요.</p>}
      </section>
      </div></div></div>
    </div>
  );
}
