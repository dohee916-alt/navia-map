import type { FlowAction, FlowState, ScreenId } from '../app/flow';
import './DemoPanel.css';

export interface DemoPanelProps {
  state: FlowState;
  dispatch: React.Dispatch<FlowAction>;
  variant: 'sidebar' | 'sheet';
  onPhoneHome?: () => void;
  phoneHome?: boolean;
  onClose?: () => void;
}

type PanelId='PHONE_HOME'|ScreenId|'M1'|'M2'|'M3'|'M4';
const FLOW: { title: string; screens: { id: PanelId; name: string; detail: string }[] }[] = [
  { title: '처음 사용', screens: [
    { id: 'S1', name: '시작', detail: '앱 실행과 브랜드 인트로' },
    { id: 'S2', name: '버튼 연결', detail: '나비·돋보기 버튼 등록' },
    { id: 'S3', name: '집 주소 등록', detail: '위치 권한과 귀가 주소 설정' },
    { id: 'S4', name: '등록 완료', detail: '기기 등록 및 무상 교체 안내' },
  ] },
  { title: '설치 후 사용', screens: [{id:'PHONE_HOME',name:'휴대폰 홈',detail:'설치된 앱 · 후면 버튼으로 바로 실행'}] },
  { title: '길 안내', screens: [
    { id: 'H1', name: '홈', detail: '길 안내 · 장소 탐색 · 귀가' },
    { id: 'G1', name: '목적지 입력', detail: '음성 또는 텍스트로 목적지 지정' },
    { id: 'G2', name: '출발 전 확인', detail: '출발지와 이동 경로 선택' },
    { id: 'G3', name: '이동 중 안내', detail: '방향 · 이정표 · 남은 경로' },
    { id: 'G4', name: '경로 다시 찾기', detail: '현재 위치 기준 경로 재탐색' },
    { id: 'G5', name: '도착', detail: '도착 및 방문 기록 저장' },
  ] },
  { title: '장소 탐색', screens: [
    { id: 'N1', name: '장소 추천', detail: '이동 조건 · AI 대화 · 장소 정보' },
  ] },
  { title: '장소 기록과 반복 이용', screens: [
    {id:'M1',name:'저장한 곳',detail:'관심 장소 목록과 다시 방문'},
    {id:'M2',name:'다녀온 곳',detail:'방문 기록과 경험 평가'},
    {id:'M3',name:'방문 경험 평가',detail:'만족도 · 방문 편의 · 의견'},
    {id:'M4',name:'맞춤 장소 추천',detail:'저장 및 평가를 반영한 추천'},
  ] },
  { title: '설정과 기기 교체', screens: [
    { id: 'H2', name: '설정', detail: '기기 정보 · 음성 안내 · 집 주소' },
    { id: 'A1', name: '교체 및 점검', detail: '고장·파손·분실 유형 선택' },
    { id: 'A2', name: '기기 점검', detail: '버튼 작동 여부 확인' },
    { id: 'A3', name: '점검 결과', detail: '점검 결과 및 후속 조치' },
    { id: 'A4', name: '교체 안내', detail: '무상·유상 교체 조건' },
    { id: 'A5', name: '결제 수단', detail: '네이버페이 또는 계좌이체' },
    { id: 'A6', name: '계좌이체', detail: '입금 및 결제 확인' },
    { id: 'A7', name: '방문 수거', detail: '수거 주소와 포장 방법' },
    { id: 'A8', name: '교체 진행', detail: '접수 · 수거 · 배송 일정' },
    { id: 'A9', name: '새 기기 등록', detail: '새 기기 연결 및 보증 갱신' },
  ] },
];

export function DemoPanel({ state, dispatch, variant, onClose, onPhoneHome, phoneHome }: DemoPanelProps) {
  const jump = (id: PanelId) => {
    if(id==='PHONE_HOME')onPhoneHome?.();
    else if(id==='M1'||id==='M2'||id==='M3'||id==='M4')dispatch({type:'DEMO_PLACE_VIEW',view:id==='M1'?'saved':id==='M2'?'visited':id==='M3'?'review':'results'});
    else dispatch({ type: 'JUMP_TO_SCREEN', to: id });
    if (variant === 'sheet') onClose?.();
  };

  const active=phoneHome?'PHONE_HOME':state.demoPlaceView==='saved'?'M1':state.demoPlaceView==='visited'?'M2':state.demoPlaceView==='review'?'M3':state.demoPlaceView==='results'?'M4':state.screen;
  return (
    <aside className={`demo-panel demo-panel--${variant}`} aria-label="나비아 화면 흐름">
      <div className="demo-panel__header">
        <div>
          <img className="demo-panel__brand" src={`${import.meta.env.BASE_URL}logos/nabia-logo-line-white.svg`} alt="나비아"/>
          <h2 className="demo-panel__title">사용 흐름</h2>
          <p className="demo-panel__intro">단계별 화면을 선택하거나 오른쪽 기기를 직접 조작해 보세요.</p>
        </div>
        {variant === 'sheet' && onClose ? (
          <button type="button" className="demo-panel__close" onClick={onClose} aria-label="화면 목록 닫기">닫기</button>
        ) : null}
      </div>

      <nav className="demo-panel__flow" aria-label="화면 순서">
        {FLOW.map((group) => (
          <section className="demo-panel__section" key={group.title} aria-label={group.title}>
            <h3>{group.title}</h3>
            <ol>
              {group.screens.map(({ id, name, detail }) => (
                <li key={id}>
                  <button
                    type="button"
                    className={`demo-panel__step${active === id ? ' is-active' : ''}`}
                    aria-current={active === id ? 'step' : undefined}
                    onClick={() => jump(id)}
                  >
                    <span className="demo-panel__dot" aria-hidden="true" />
                    <span className="demo-panel__step-copy">
                      <span className="demo-panel__step-name">{name}<span className="demo-panel__code">{id}</span></span>
                      <span className="demo-panel__step-detail">{detail}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </nav>

      <details className="demo-panel__tools">
        <summary>시연 조작</summary>
        <div className="demo-panel__tool-row">
          <button type="button" onClick={()=>dispatch({type:'RESET',initialScreen:'S1'})}>처음부터</button>
          <button type="button" onClick={() => dispatch({ type: 'PRESS_PHYSICAL_BUTTON', position: 'top' })}>위 버튼</button>
          <button type="button" onClick={() => dispatch({ type: 'PRESS_PHYSICAL_BUTTON', position: 'bottom' })}>아래 버튼</button>
          <button type="button" onClick={() => dispatch({ type: 'OPEN_APP_ICON' })}>홈</button>
          <button type="button" onClick={() => dispatch({ type: 'NEXT_STEP' })}>다음 안내</button>
          <button type="button" onClick={() => dispatch({ type: 'OFF_ROUTE' })}>경로 재탐색</button>
          <button type="button" onClick={() => dispatch({ type: 'SET_CHECK_MODE', mode: 'ok' })}>버튼 인식</button>
          <button type="button" onClick={() => dispatch({ type: 'SET_CHECK_MODE', mode: 'ng' })}>인식 안 됨</button>
          <button type="button" onClick={() => dispatch({ type: 'SET_SCENARIO', scenario: 'warranty_in' })}>무상 교체</button>
          <button type="button" onClick={() => dispatch({ type: 'SET_SCENARIO', scenario: 'warranty_out' })}>유상 교체</button>
          <button type="button" onClick={() => jump('KIT')}>UI 견본</button>
        </div>
      </details>
    </aside>
  );
}
