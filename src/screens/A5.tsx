import { ServiceTextLayout } from '../components/ServiceTextLayout';
import { Button } from '../components/Button';
import type { FlowAction, FlowState } from '../app/flow';
import { InfoPanel } from '../components/InfoPanel';
import { COPY } from '../copy';
import { CallLink } from '../components/CallLink';
import { ChoiceRow } from '../components/ChoiceRow';
import { TopBar } from '../components/TopBar';
import './A5.css';

export interface A5Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function A5({ state, dispatch, onLongPressLogo }: A5Props) {
  const confirm=state.asPayment==='naver'&&state.asPaymentStatus!=='paid';
  const handleNaverPay = () => {
    dispatch({type:'AS_PAYMENT',method:'naver',status:'paid'});
    if (state.asReason === 'lost') {
      dispatch({ type: 'ENTER_A8', step: 0 });
    } else {
      dispatch({ type: 'ENTER_A7' });
    }
  };

  return (
    <div className="screen as-screen as-5">
      <ServiceTextLayout/>
      <TopBar onBack={() => confirm?dispatch({type:'AS_PAYMENT',method:'none',status:'idle'}):dispatch({ type: 'BACK' })} onLongPressLogo={onLongPressLogo} />

      <h1 className="screen-title">{confirm?'네이버페이로 내기':COPY.a5.title}</h1>

      <div className="screen-body">
        {confirm?<InfoPanel label="교체 비용" value="9,900원" note="네이버페이 결제를 완료해 주세요."/>:<>
        <ChoiceRow
          title={COPY.a5.naverTitle}
          description={COPY.a5.naverDesc}
          onClick={()=>dispatch({type:'AS_PAYMENT',method:'naver',status:'pending'})}
        />
        <ChoiceRow
          title={COPY.a5.bankTitle}
          description={COPY.a5.bankDesc}
          onClick={() => {dispatch({type:'AS_PAYMENT',method:'bank',status:'idle'});dispatch({ type: 'NAVIGATE', to: 'A6' });}}
        />
        </>}
      </div>

      <div className="screen-actions">
        <CallLink onCall={() => dispatch({ type: 'SHOW_TOAST', message: COPY.common.callToast })} />

        {confirm&&<><Button variant="primary" onClick={handleNaverPay}>결제 완료 (시연)</Button><Button variant="secondary" onClick={()=>dispatch({type:"AS_PAYMENT",method:"none",status:"idle"})}>결제 방법 다시 선택하기</Button></>}
      </div>
    </div>
  );
}
