import { ServiceTextLayout } from '../components/ServiceTextLayout';
import { Copy } from 'lucide-react';
import type { FlowAction, FlowState } from '../app/flow';
import { COPY } from '../copy';
import { DEMO_SUPPORT } from '../demo';
import { Button } from '../components/Button';
import { CallLink } from '../components/CallLink';
import { InfoPanel } from '../components/InfoPanel';
import { TopBar } from '../components/TopBar';
import './A6.css';

export interface A6Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function A6({ state, dispatch, onLongPressLogo }: A6Props) {
  const handleCopy = async () => {
    try {await navigator.clipboard.writeText(DEMO_SUPPORT.bankAccount);dispatch({type:'SHOW_TOAST',message:COPY.a6.copiedToast});}catch{dispatch({type:'SHOW_TOAST',message:'복사하지 못했어요. 계좌번호를 직접 확인해 주세요.'});}
  };
  const sent=state.asPaymentStatus==='pending';
  const handleSent = () => {
    dispatch({type:'AS_PAYMENT',method:'bank',status:'paid'});
    if (state.asReason === 'lost') {
      dispatch({ type: 'ENTER_A8', step: 0 });
    } else {
      dispatch({ type: 'ENTER_A7' });
    }
  };

  return (
    <div className="screen as-screen as-6 a6-screen">
      <ServiceTextLayout/>
      <TopBar onBack={() => sent?dispatch({type:'AS_PAYMENT',method:'bank',status:'idle'}):dispatch({ type: 'BACK' })} onLongPressLogo={onLongPressLogo} />

      <h1 className="screen-title">{sent?'입금 확인을 기다리고 있어요':COPY.a6.title}</h1>

      <div className="screen-body">
        {sent?<InfoPanel value="입금 확인 중" note="확인되면 문자로 알려 드려요."/>:<>
        <InfoPanel
          label={COPY.a6.label}
          value={
            <div className="a6-account">
              <div>{DEMO_SUPPORT.bankAccount}</div>
              <div className="a6-account__sub">
                {COPY.a6.holderAndPrice(DEMO_SUPPORT.bankHolder, DEMO_SUPPORT.paidPrice)}
              </div>
            </div>
          }
          note={COPY.a6.guideNote}
        />

        <Button variant="secondary" onClick={handleCopy}>
          <Copy size={20} strokeWidth={2} aria-hidden="true" />
          <span>{COPY.a6.copyBtn}</span>
        </Button></>}
      </div>

      <div className="screen-actions">
        <CallLink onCall={() => dispatch({ type: 'SHOW_TOAST', message: COPY.common.callToast })} />

        {sent?<Button variant="primary" onClick={handleSent}>입금 확인 완료 (시연)</Button>:<Button variant="primary" onClick={()=>dispatch({type:"AS_PAYMENT",method:"bank",status:"pending"})}>{COPY.a6.sentBtn}</Button>}
      </div>
    </div>
  );
}
