import type { FlowAction, FlowState } from '../app/flow';
import { DEMO_DEVICE, getWarrantyEndLabel } from '../demo';
import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import './H2.css';

export function H2({state,dispatch,onLongPressLogo}:{state:FlowState;dispatch:React.Dispatch<FlowAction>;onLongPressLogo:()=>void}){
 const valid=state.scenario==='warranty_in'&&!state.warrantyRenewed;
 const warranty=getWarrantyEndLabel(state.scenario);
 return <div className="screen h2-screen">
  <TopBar title="설정" onBack={()=>dispatch({type:'BACK'})} onLongPressLogo={onLongPressLogo}/>
  <section className="h2-device">
    <img src={`${import.meta.env.BASE_URL}products/navia-device.png`} alt="나비아 기기"/>
    <div><h2>내 나비아</h2><p className="small-note">기기 번호 | {DEMO_DEVICE.serial}</p></div>
  </section>
  <section className="h2-section">
    <h2>무상 교체 기한</h2>
    <p className="h2-value">{state.warrantyRenewed?'무료 교체 1회 이용 완료':valid?warranty+'까지 · 1회':warranty+' 종료'}</p>
    {!valid&&<p className="small-note">유상 교체 비용 9,900원</p>}
    <Button variant="secondary" onClick={()=>dispatch({type:'NAVIGATE',to:state.asActive?'A8':'A1'})}>{state.asActive?'교체 진행 확인':'기기 점검 및 교체'}</Button>
  </section>
  <section className="h2-section h2-preferences">
    <button type="button" onClick={()=>dispatch({type:'TOGGLE_SOUND'})} role="switch" aria-checked={state.soundOn}><span>음성 안내</span><span className="h2-switch-control"><span className="h2-switch-state">{state.soundOn?'켜짐':'꺼짐'}</span><span className={`h2-switch ${state.soundOn?'is-on':''}`} aria-hidden="true"><span/></span></span></button>
    <div className="h2-address"><span>등록한 집 주소</span><p className="small-note">{state.homeAddress||'등록된 주소가 없어요.'}</p></div>
  </section>
 </div>
}
