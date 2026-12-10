import type { FlowAction, FlowState } from '../app/flow';
import { ChevronRight, Search, House } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import './H1.css';

export interface H1Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function H1({ state, dispatch, onLongPressLogo }: H1Props) {
  return (
    <div className="screen h1-screen">
      <TopBar showLogo onLongPressLogo={onLongPressLogo} onSettings={()=>dispatch({type:'NAVIGATE',to:'H2'})}/>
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
        <h2 id="h1-trips-title">다녀온 곳</h2>
        {state.visitedPlaces.length ? <ul className="h1-visited">{state.visitedPlaces.map((item)=><li key={item.date+'-'+item.name}><span>{item.date}</span><strong>{item.name}</strong></li>)}</ul> : <p className="small-note">아직 다녀온 곳이 없어요.<br/>첫 외출부터 기록해 드릴게요.</p>}
      </section>
    </div>
  );
}
