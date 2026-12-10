import { Check } from 'lucide-react';
import './DeviceBack.css';
export interface DeviceBackProps {
  highlight?: 'top' | 'bottom' | 'both' | 'none';
  checkedTop?: boolean;
  checkedBottom?: boolean;
  onPressTop?: () => void;
  onPressBottom?: () => void;
}
export function DeviceBack({highlight='none',checkedTop=false,checkedBottom=false,onPressTop,onPressBottom}:DeviceBackProps){
  return <div className="device-back">
    <div className="device-back__product">
      <img src={`${import.meta.env.BASE_URL}products/navia-device.png`} alt="나비아 기기"/>
      {(['top','bottom'] as const).map(part=>{
        const checked=part==='top'?checkedTop:checkedBottom;
        const active=highlight===part||highlight==='both';
        const fn=part==='top'?onPressTop:onPressBottom;
        return <button key={part} type="button" disabled={!fn} className={`device-product-button device-product-button--${part}${active?' is-highlighted':''}${checked?' is-checked':''}`} aria-label={part==='top'?'나비 버튼 · 길 안내':'돋보기 버튼 · 장소 탐색'} onClick={fn}>{checked?<span className="device-product-check"><Check size={17} strokeWidth={3}/></span>:null}</button>;
      })}
    </div>
  </div>;
}