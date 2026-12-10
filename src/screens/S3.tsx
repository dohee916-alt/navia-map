import { Cheonjiin } from '../components/Cheonjiin';
import { useState } from 'react';
import { MapPin } from 'lucide-react';
import type { FlowAction, FlowState } from '../app/flow';
const DEMO_CURRENT_ADDRESS = '경기도 고양시 일산동구 강석로 123';
import { Button } from '../components/Button';
import { InfoPanel } from '../components/InfoPanel';
import { TopBar } from '../components/TopBar';
import './S3.css';

interface S3Props {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  onLongPressLogo: () => void;
}
type Phase = 'intro' | 'confirm' | 'edit';
export function S3({state, dispatch, onLongPressLogo}: S3Props) {
  const [keyboard,setKeyboard]=useState(true);
  const [phase,setPhase]=useState<Phase>(state.homeAddress?'confirm':'intro');
  const [permission,setPermission]=useState(false);
  const [address,setAddress]=useState(state.homeAddress||'');
  const [denied,setDenied]=useState(false);
  const finish=()=>{
    if(!address.trim())return;
    dispatch({type:'SET_HOME_ADDRESS',address:address.trim()});
    if(state.homeSetupReturn){dispatch({type:'GO_HOME'});return;}
    dispatch({type:'NAVIGATE',to:'S4'});
  };
  const back=()=>{
    if(phase==='edit'){setPhase(denied?'intro':'confirm');return;}
    if(phase==='confirm'){setPhase('intro');return;}
    dispatch({type:'BACK'});
  };
  return <div className={`screen s3-screen s3-${phase}`}>
    <TopBar onBack={back} onLongPressLogo={onLongPressLogo}/>
    <p className="s3-progress">집 주소 등록</p>
    <h1 className="screen-title">{phase==='intro'?'위치 정보를 사용해도 될까요?':phase==='confirm'?'지금 계신 곳이 집인가요?':'집 주소를 알려 주세요'}</h1>
    <div className="screen-body s3-body">
      {phase==='intro'?<>
        <div className="s3-location-symbol"><MapPin size={72} strokeWidth={1.5}/></div>
        <p className="s3-explanation">현재 위치를 알아야 길을 안내하고<br/>가까운 장소를 찾아드릴 수 있어요.</p>
      </>:phase==='confirm'?<>
        <p className="screen-desc">집 주소를 등록하면 언제든<br/>집으로 돌아오는 길을 안내해 드려요.</p>
        <InfoPanel label="현재 위치" value={address}/>
      </>:<>
        <p className="screen-desc">{denied?'위치 정보 없이 집 주소를 직접 등록할 수 있어요.':'돌아갈 집의 주소를 입력해 주세요.'}</p>
        <label className="s3-address-label" htmlFor="navia-home-address">집 주소</label>
        <textarea id="navia-home-address" className="s3-address-input" rows={3} onFocus={()=>setKeyboard(true)} value={address} onChange={e=>setAddress(e.target.value)} placeholder="도로명 또는 지번 주소"/>
      </>}
    </div>
    <div className="screen-actions">
      {phase==='intro'?<><Button variant="primary" onClick={()=>setPermission(true)}>계속하기</Button><Button variant="secondary" onClick={()=>{setDenied(true);setAddress('');setPhase('edit')}}>직접 입력할게요</Button></>:phase==='confirm'?<><Button variant="primary" onClick={finish}>네, 맞아요</Button><Button variant="secondary" onClick={()=>setPhase('edit')}>고칠게요</Button></>:<><Button variant="primary" disabled={!address.trim()} onClick={finish}>등록하기</Button><Button variant="secondary" onClick={back}>뒤로</Button></>}
    </div>
    {phase==='edit'&&keyboard&&<Cheonjiin value={address} onChange={setAddress} onClose={()=>setKeyboard(false)}/>}
    {permission&&<div className="s3-permission-overlay"><div className="s3-permission-dialog" role="dialog" aria-modal="true" aria-label="위치 접근 권한">
      <MapPin size={28} strokeWidth={1.6}/>
      <strong>나비아에서 기기의 위치에<br/>접근하도록 허용하시겠습니까?</strong>
      <p>길 안내 및 주변 장소 탐색에 사용됩니다.</p>
      <button onClick={()=>{setPermission(false);setDenied(false);setAddress(DEMO_CURRENT_ADDRESS);setPhase('confirm')}}>앱 사용 중에만 허용</button>
      <button onClick={()=>{setPermission(false);setDenied(false);setAddress(DEMO_CURRENT_ADDRESS);setPhase('confirm')}}>이번만 허용</button>
      <button onClick={()=>{setPermission(false);setDenied(true);setAddress('');setPhase('edit')}}>허용 안 함</button>
    </div></div>}
  </div>;
}
