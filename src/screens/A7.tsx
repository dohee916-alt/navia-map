import { ServiceTextLayout } from '../components/ServiceTextLayout';
import { useState } from 'react';
import type { FlowAction, FlowState } from '../app/flow';
import { COPY } from '../copy';
import { DEMO_USER } from '../demo';
import { Button } from '../components/Button';
import { CallLink } from '../components/CallLink';
import { TopBar } from '../components/TopBar';
import './A7.css';

export interface A7Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function A7({ state, dispatch, onLongPressLogo }: A7Props) {
  const confirmed=state.pickupConfirmed;
  const [address,setAddress]=useState(state.pickupAddress||state.homeAddress || DEMO_USER.address);
  return (
    <div className="screen as-screen as-7 a7-screen">
      <ServiceTextLayout/>
      <TopBar onBack={() => dispatch({ type: 'BACK' })} onLongPressLogo={onLongPressLogo} />

      <h1 className="screen-title">{confirmed?'방문 수거를 신청했어요':COPY.a7.title}</h1>

      <div className="screen-body">
        {confirmed?<><div className="a7-pickup"><p>수거 신청이 접수됐어요.</p><div className="a7-pickup__address"><span>수거할 주소</span><strong>{state.pickupAddress}</strong></div></div><p className="small-note">방문 일정을 안내받은 뒤<br/>기기를 포장해 문 앞에 놓아 주세요.</p></>:<><p className="a7-intro">{COPY.a7.pickupIntro}</p>
        <div className="a7-pickup">
          <p>{COPY.a7.pickupDetail}</p>
          <div className="a7-pickup__address">
            <span>{COPY.a7.addressLabel}</span>
            <input aria-label="수거 주소" value={address} onChange={e=>setAddress(e.target.value)}  />
          </div>
        </div>
        </>}
        {confirmed&&
        <ol className="a7-steps">
          {COPY.a7.pickupSteps.map((step) => <li key={step}>{step}</li>)}
        </ol>}
      </div>

      <div className="screen-actions">
        <CallLink onCall={() => dispatch({ type: 'SHOW_TOAST', message: COPY.common.callToast })} />

        <Button variant="primary" disabled={!address.trim()} onClick={()=>confirmed?dispatch({type:'ENTER_A8',step:1}):dispatch({type:'CONFIRM_PICKUP',address:address.trim()})}>{confirmed?'수거 진행 확인':COPY.a7.postedBtn}</Button>
      </div>
    </div>
  );
}
