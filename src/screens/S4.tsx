import type { FlowAction } from '../app/flow';
import { COPY } from '../copy';
import { DEMO_DEVICE } from '../demo';
import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import './S4.css';

export interface S4Props {
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}

export function S4({ dispatch, onLongPressLogo }: S4Props) {
  return (
    <div className="screen s4-screen">
      <TopBar onBack={()=>dispatch({type:'BACK'})} onLongPressLogo={onLongPressLogo} />

      <div className="s4-center">
        <div className="s4-symbol-motion" aria-hidden="true"><img className="s4-na" src={`${import.meta.env.BASE_URL}logos/navia-symbol-na.svg`} alt=""/><span className="s4-wing-flight"><img className="s4-wing" src={`${import.meta.env.BASE_URL}logos/navia-symbol-wing.svg`} alt=""/></span></div>
        <h1 className="screen-title">{COPY.s4.title}</h1>
        <p className="small-note">이제 폰 뒤 버튼을 눌러 길 안내와<br/>장소 탐색을 시작할 수 있어요.</p>
        
        <p className="small-note"><strong>{DEMO_DEVICE.warrantyEndIn}</strong>까지<br/>무상 교체 서비스를 제공해 드려요.</p>
        <p className="s4-serial">기기 번호 <span aria-hidden="true">|</span> {DEMO_DEVICE.serial}</p>
      </div>

      <div className="screen-actions">
        <Button variant="primary" onClick={() => dispatch({ type: 'OPEN_APP_ICON' })}>
          {COPY.s4.doneBtn}
        </Button>
      </div>
    </div>
  );
}
