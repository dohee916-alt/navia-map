import type {VisitFeedback} from './placeMemory';
import {
  BUTTON_ROLES,
  DEMO_AS,
  getDestinationById,
  type VisitedPlace,
} from '../demo';

export type ScreenId =
  | 'KIT'
  | 'S1'
  | 'S2'
  | 'S3'
  | 'S4'
  | 'H1'
  | 'H2'
  | 'G1'
  | 'G2'
  | 'G3'
  | 'G4'
  | 'G5'
  | 'N1'
  | 'A1'
  | 'A2'
  | 'A3'
  | 'A4'
  | 'A5'
  | 'A6'
  | 'A7'
  | 'A8'
  | 'A9';

export type WarrantyScenario = 'warranty_in' | 'warranty_out';
export type CheckMode = 'ok' | 'ng';
export type AsReason = 'no_response' | 'broken' | 'lost';

const VALID_SCREENS = new Set<ScreenId>([
  'KIT', 'S1', 'S2', 'S3', 'S4', 'H1', 'H2', 'G1', 'G2', 'G3', 'G4', 'G5', 'N1',
  'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9',
]);

export interface FlowState {
  screen: ScreenId;
  homeAddress: string;
  registered: boolean;
  homeSetupReturn: boolean;
  rerouteCount: number;
  history: ScreenId[];
  scenario: WarrantyScenario;
  checkMode: CheckMode;
  asReason: AsReason;
  asActive: boolean;
  asPayment:'none'|'naver'|'bank';
  asPaymentStatus:'idle'|'pending'|'paid';
  pickupAddress:string;
  pickupConfirmed:boolean;
  asCheckStarted:boolean;
  asStep: number;
  a9Registered: boolean;
  warrantyRenewed: boolean;
  guideDestinationId: string;
  guideStep: number;
  guideActive: boolean;
  currentPlace: string;
  previewOrigin: string;
  transitChoice: 'bus' | 'subway';
  /** 길 안내 시작 때 방향 맞추기를 마쳤는지 */
  oriented: boolean;
  /** 안내 중 위 버튼(길 안내)을 눌러 '잘 가고 있어요' 확인을 요청한 횟수 */
  confirmKey: number;
  visitedPlaces: VisitedPlace[];
  savedPlaceIds: string[];
  demoPlaceView: 'saved'|'visited'|'review'|'results'|null;
  demoPlaceKey: number;
  demoVisit: VisitedPlace|null;
  feedback: VisitFeedback[];
  soundOn: boolean;
  soundBlocked: boolean;
  toast: string | null;
  wingKey: number;
  wingPinned: boolean;
  speechTrigger: number;
  g1DemoTrigger: number;
  voiceHeld: boolean;
  setupTopDone: boolean;
  setupBottomDone: boolean;
  checkResult: 'idle' | 'ok' | 'ng';
}

export type FlowAction =
  | { type: 'NAVIGATE'; to: ScreenId; pushHistory?: boolean }
  | { type: 'JUMP_TO_SCREEN'; to: ScreenId }
  | { type: 'BACK' }
  | { type: 'DEMO_PLACE_VIEW'; view:'saved'|'visited'|'review'|'results' }
  | { type: 'CLOSE_DEMO_PLACE_VIEW' }
  | { type:'OPEN_VISIT_REVIEW';visit:VisitedPlace }
  | { type: 'TOGGLE_SAVED_PLACE'; id:string }
  | { type: 'SAVE_VISIT_FEEDBACK'; feedback:VisitFeedback }
  | {type:'VOICE_HOLD';held:boolean}
  | { type: 'PRESS_PHYSICAL_BUTTON'; position: 'top' | 'bottom' }
  | { type: 'OPEN_APP_ICON' }
  | { type: 'END_GUIDE' }
  | { type: 'GO_HOME' }
  | { type: 'SET_PREVIEW_ORIGIN'; origin: string }
  | { type: 'SET_HOME_ADDRESS'; address: string }
  | { type: 'START_SETUP' }
  | { type:'START_AS_CHECK' }
  | { type:'AS_PAYMENT';method:'none'|'naver'|'bank';status:'idle'|'pending'|'paid' }
  | { type:'CONFIRM_PICKUP';address:string }
  | { type: 'COMPLETE_A2_TIMEOUT' }
  | { type: 'CANCEL_AS' }
  | { type: 'ENTER_A7' }
  | { type: 'ENTER_A8'; step?: number }
  | { type: 'ENTER_A9' }
  | { type: 'FINISH_AS_RENEWAL' }
  | { type: 'SET_SCENARIO'; scenario: WarrantyScenario }
  | { type: 'SET_CHECK_MODE'; mode: CheckMode }
  | { type: 'START_GUIDE'; transitChoice?: 'bus' | 'subway' }
  | { type: 'SET_ORIENTED' }
  | { type: 'NEXT_STEP' }
  | { type: 'OFF_ROUTE' }
  | { type: 'RETURN_FROM_G4' }
  | { type: 'SELECT_DESTINATION'; destinationId: string }
  | { type: 'SET_AS_REASON'; reason: AsReason }
  | { type: 'SHOW_TOAST'; message: string }
  | { type: 'CLEAR_TOAST' }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'SET_SOUND_BLOCKED'; blocked: boolean }
  | { type: 'TRIGGER_WING' }
  | { type: 'RESET'; initialScreen?: ScreenId };

function getInitialScreenFromSearch(search: string): ScreenId {
  const params = new URLSearchParams(search);
  const explicitScreen = params.get('screen') as ScreenId | null;
  if (explicitScreen && VALID_SCREENS.has(explicitScreen)) return explicitScreen;

  const b = params.get('b');
  if (b === 'top') return BUTTON_ROLES.top === 'guide' ? 'G1' : 'N1';
  if (b === 'bottom') return BUTTON_ROLES.bottom === 'nearby' ? 'N1' : 'G1';
  if (params.get('open') === 'app') return 'H1';
  if (params.get('kit') === '1') return 'KIT';
  return 'S1';
}

export function createInitialState(search = ''): FlowState {
  const params = new URLSearchParams(search);
  const scenarioParam = params.get('scenario');
  const checkParam = params.get('check');
  const reasonParam = params.get('reason');
  const stepParam = Number(params.get('step'));
  const validStep = Number.isInteger(stepParam) && stepParam >= 0 && stepParam <= 3 ? stepParam : 0;
  const asStepParam = Number(params.get('asStep'));
  const validAsStep = Number.isInteger(asStepParam) && asStepParam >= 0 && asStepParam <= 3 ? asStepParam : 0;

  const asReason: AsReason =
    reasonParam === 'broken' ? 'broken' : reasonParam === 'lost' ? 'lost' : 'no_response';

  return {
    screen: getInitialScreenFromSearch(search),
    homeAddress: '',
    registered:false,
    homeSetupReturn:false,
    rerouteCount:0,
    history: [],
    scenario: scenarioParam === 'warranty_out' ? 'warranty_out' : 'warranty_in',
    checkMode: checkParam === 'ng' ? 'ng' : 'ok',
    asReason,
    asActive: false,
    asPayment:'none',asPaymentStatus:'idle',pickupAddress:'',pickupConfirmed:false,asCheckStarted:false,
    asStep: validAsStep,
    a9Registered: params.get('a9Done') === '1',
    warrantyRenewed: false,
    guideDestinationId: 'aramnuri',
    guideStep: validStep,
    guideActive: false,
    currentPlace: '마두역',
    previewOrigin: '',
    transitChoice: 'bus',
    oriented: params.get('orient') !== '1',
    confirmKey: 0,
    visitedPlaces: [],
    savedPlaceIds: [],
    demoPlaceView:null,
    demoPlaceKey:0,
    demoVisit:null,
    feedback: [],
    soundOn: true,
    soundBlocked: false,
    toast: null,
    wingKey: 0,
    wingPinned: params.get('wing') === '1',
    speechTrigger: 0,
    g1DemoTrigger: 0,
    voiceHeld:false,
    setupTopDone: false,
    setupBottomDone: false,
    checkResult: checkParam === 'ng' ? 'ng' : checkParam === 'ok' ? 'ok' : 'idle',
  };
}

function appendTodayVisit(visited: VisitedPlace[], destinationId: string): VisitedPlace[] {
  const dest = getDestinationById(destinationId);
  const now=Date.now();
  return [{id:destinationId+'-'+now,destinationId,arrivedAt:now,date:new Date(now).toLocaleDateString('ko-KR',{month:'long',day:'numeric'}),name:dest.name}, ...visited];
}

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case 'DEMO_PLACE_VIEW': {const d=getDestinationById('aramnuri');const sample={id:'preview-visit',destinationId:d.id,name:d.name,date:'시연 예시'};return {...state,screen:action.view==='results'?'N1':'H1',history:[],guideActive:false,demoPlaceView:action.view,demoPlaceKey:(state.demoPlaceKey||0)+1,demoVisit:action.view==='review'?(state.visitedPlaces.find(v=>v.id&&v.destinationId&&!state.feedback.some(f=>f.visitId===v.id))||sample):null};}
    case 'OPEN_VISIT_REVIEW':return {...state,demoPlaceView:'review',demoVisit:action.visit,demoPlaceKey:state.demoPlaceKey+1};
    case 'CLOSE_DEMO_PLACE_VIEW':return {...state,demoPlaceView:null,demoVisit:null};
    case 'TOGGLE_SAVED_PLACE': return {...state,savedPlaceIds:state.savedPlaceIds.includes(action.id)?state.savedPlaceIds.filter(id=>id!==action.id):[...state.savedPlaceIds,action.id]};
    case 'SAVE_VISIT_FEEDBACK': return action.feedback.visitId==='preview-visit'?state:{...state,feedback:[...state.feedback.filter(v=>v.visitId!==action.feedback.visitId),action.feedback]};
    case 'SET_PREVIEW_ORIGIN': return {...state,previewOrigin:action.origin};
    case 'END_GUIDE': return {...state,guideActive:false,screen:'H1',history:[],previewOrigin:''};
    case 'GO_HOME': return state.homeAddress ? {...state,guideActive:false,guideDestinationId:'home',guideStep:0,previewOrigin:'',homeSetupReturn:false,screen:'G2',history:['H1']} : {...state,screen:'S3',homeSetupReturn:true,history:['H1']};
    case 'SET_HOME_ADDRESS': return {...state,homeAddress:action.address};
    case 'JUMP_TO_SCREEN': {
      const previous: Partial<Record<ScreenId, ScreenId>> = {
        S2: 'S1', S3: 'S2', S4: 'S3', H2: 'H1', G1: 'H1', G2: 'G1',
        G3: 'G2', G4: 'G3', G5: 'G3', N1: 'H1',
        A1: 'H2', A2: 'A1', A3: 'A2', A4: 'A3', A5: 'A4',
        A6: 'A5', A7: 'A4', A8: 'A7', A9: 'A8',
      };
      const paid = action.to === 'A5' || action.to === 'A6';
      const parent = previous[action.to];
      return {
        ...state,
        screen: action.to,
        demoPlaceView:null,demoVisit:null,
        history: parent ? [parent] : [],
        scenario: paid ? 'warranty_out' : state.scenario,
        checkResult: ['A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9'].includes(action.to)
          ? 'ng' : state.checkResult,
        asReason: 'no_response',
        asPayment:action.to==='A6'?'bank':'none',asPaymentStatus:'idle',pickupAddress:'',pickupConfirmed:false,asCheckStarted:false,
        asActive: ['A7', 'A8', 'A9'].includes(action.to),
        asStep: action.to === 'A8' ? 1 : action.to === 'A9' ? 3 : 0,
        a9Registered: false,
        setupTopDone: action.to === 'A9' || action.to === 'S2' ? false : state.setupTopDone,
        setupBottomDone: action.to === 'A9' || action.to === 'S2' ? false : state.setupBottomDone,
        guideStep: 0,
        guideActive: action.to==='G3'||action.to==='G4',
        previewOrigin:'',
        oriented: action.to === 'G3' || action.to === 'G4' || action.to === 'G5',
        toast: null,
      };
    }
    case 'NAVIGATE': {
      const push = action.pushHistory !== false;
      const nextHistory =
        push && state.screen !== action.to ? [...state.history, state.screen] : state.history;
      return {
        ...state,
        screen: action.to,
        asCheckStarted:action.to==='A2'?false:state.asCheckStarted,
        registered:state.registered||(state.screen==='S4'&&action.to==='H1'),
        homeSetupReturn:action.to==='G2'?false:state.homeSetupReturn,
        demoPlaceView:null,demoVisit:null,
        history: nextHistory,
      };
    }

    case 'BACK': {
      if (state.history.length === 0) {
        return state;
      }
      const prev = state.history[state.history.length - 1];
      return {
        ...state,
        screen: prev,
        homeSetupReturn:false,
        history: state.history.slice(0, -1),
      };
    }

    case 'START_AS_CHECK':return {...state,asCheckStarted:true};
    case 'AS_PAYMENT':return {...state,asPayment:action.method,asPaymentStatus:action.status};
    case 'CONFIRM_PICKUP':return {...state,pickupAddress:action.address,pickupConfirmed:true,asActive:true};
    case 'VOICE_HOLD':return {...state,voiceHeld:action.held&&(state.screen==='G1'||state.screen==='N1'||state.screen==='A1')&&state.soundOn};
    case 'PRESS_PHYSICAL_BUTTON': {
      if(state.screen==='A1')return state;
      if (state.screen === 'S1' || state.screen === 'S3') return state;
      if (state.screen === 'S2') {
        if (action.position === 'bottom' && !state.setupTopDone) return state;
        if (action.position === 'top') {
          return { ...state, setupTopDone: true };
        }
        return { ...state, setupBottomDone: true };
      }
      if (state.screen === 'A2') {
        if(!state.asCheckStarted)return state;
        return {
          ...state,
          asCheckStarted:false,
          checkResult: state.checkMode,
          screen: 'A3',
          history: [...state.history, state.screen],
        };
      }
      if (state.screen === 'A9') {
        if(state.a9Registered)return state;
        if(action.position==='top')return {...state,setupTopDone:true,a9Registered:state.setupBottomDone};
        return {...state,setupBottomDone:true,a9Registered:state.setupTopDone};
      }
      if(state.guideActive && state.screen!=='G3' && state.screen!=='G4' && BUTTON_ROLES[action.position]==='guide') return {...state,screen:'G3',speechTrigger:state.speechTrigger+1};
      if (state.screen === 'G3' && BUTTON_ROLES[action.position] === 'guide') {
        // 안내 중 위 버튼: 잘 가고 있는지 확인하고 지금 할 일을 다시 들려준다
        return {
          ...state,
          confirmKey: state.confirmKey + 1,
        };
      }

      if(state.guideActive) return {...state,toast:'안내를 마친 뒤 새로운 장소를 찾아보세요'};
      const role = BUTTON_ROLES[action.position];
      const target: ScreenId = role === 'guide' ? 'G1' : 'N1';
      return {
        ...state,
        screen: target,
        demoPlaceView:null,demoVisit:null,
        history: state.screen === target ? state.history : [...state.history, state.screen],
        guideStep: target === 'G1' ? 0 : state.guideStep,
      };
    }

    case 'OPEN_APP_ICON': {
      if(state.guideActive)return {...state,screen:'G3',speechTrigger:state.speechTrigger+1};
      return {
        ...state,
        screen: 'H1',
        registered:state.registered||state.screen==='S4',
        demoPlaceView:null,demoVisit:null,
        history: [],
      };
    }

    case 'START_SETUP': {
      if (state.screen !== 'S1') return state;
      return {
        ...state,
        screen: 'S2',
        history: [...state.history, state.screen],
        setupTopDone: false,
        setupBottomDone: false,
      };
    }

    case 'COMPLETE_A2_TIMEOUT': {
      if(state.screen!=='A2'||!state.asCheckStarted)return state;
      return {
        ...state,
        asCheckStarted:false,
        checkResult: 'ng',
        screen: 'A3',
        history: [...state.history, state.screen],
      };
    }

    case 'CANCEL_AS': {
      return {
        ...state,
        asActive: false,
        screen: 'H1',
        history: [],
      };
    }

    case 'ENTER_A7': {
      if(state.asReason==='lost')return {...state,asActive:true,asStep:0,screen:'A8',history:[...state.history,state.screen]};
      return {
        ...state,
        asActive: true,
        screen: 'A7',
        asStep:0,
        history: [...state.history, state.screen],
      };
    }

    case 'ENTER_A8': {
      const defaultStep = state.asReason === 'lost' ? 0 : 1;
      return {
        ...state,
        asActive: true,
        asStep: action.step ?? defaultStep,
        screen: 'A8',
        history: [...state.history, state.screen],
      };
    }

    case 'ENTER_A9': {
      return {
        ...state,
        setupTopDone:false,
        setupBottomDone:false,
        a9Registered: false,
        screen: 'A9',
        history: [...state.history, state.screen],
      };
    }

    case 'FINISH_AS_RENEWAL': {
      return {
        ...state,
        warrantyRenewed: state.warrantyRenewed || (state.scenario === 'warranty_in' && state.asReason === 'no_response' && state.asPaymentStatus !== 'paid'),
        asActive: false,
        a9Registered: false,
        screen: 'H1',
        history: [],
      };
    }

    case 'SET_SCENARIO': {
      return {
        ...state,
        scenario: action.scenario,
      };
    }

    case 'SET_CHECK_MODE': {
      return {
        ...state,
        checkMode: action.mode,
      };
    }

    case 'START_GUIDE': {
      if(state.previewOrigin && state.previewOrigin!==state.currentPlace)return {...state,toast:'현재 위치에서 출발하는 경로를 먼저 확인해 주세요'};
      return {
        ...state,
        guideActive:true,
        transitChoice: action.transitChoice ?? 'bus',
        screen: 'G3',
        history: [...state.history, state.screen],
        guideStep: 0,
        rerouteCount:0,
        wingKey: 0,
        oriented: false,
      };
    }

    case 'SET_ORIENTED': {
      return {
        ...state,
        oriented: true,
        speechTrigger: state.speechTrigger + 1,
      };
    }

    case 'NEXT_STEP': {
      if (state.screen === 'G1') {
        return {
          ...state,
          g1DemoTrigger: state.g1DemoTrigger + 1,
        };
      }
      if (state.screen === 'G3' && !state.oriented) {
        return { ...state, oriented: true, speechTrigger: state.speechTrigger + 1 };
      }
      if (state.screen === 'KIT' || state.screen === 'G3') {
        if (state.guideStep < 3) {
          return {
            ...state,
            guideStep: state.guideStep + 1,
            wingKey: state.wingKey + 1,
            speechTrigger: state.speechTrigger + 1,
          };
        }
        if (state.screen === 'KIT') {
          return {
            ...state,
            guideStep: 0,
            wingKey: state.wingKey + 1,
          };
        }
        return {
          ...state,
          screen: 'G5',
          guideActive:false,
          currentPlace:state.guideDestinationId==='home'?'집':getDestinationById(state.guideDestinationId).name,
          history: [...state.history, 'G3'],
          visitedPlaces: state.guideDestinationId==='home'?state.visitedPlaces:appendTodayVisit(state.visitedPlaces, state.guideDestinationId),
        };
      }
      if (state.screen === 'A8') {
        const maxIdx =
          (state.asReason === 'lost' ? DEMO_AS.lostSteps.length : DEMO_AS.normalSteps.length) - 1;
        return {
          ...state,
          asStep: Math.min(state.asStep + 1, maxIdx),
        };
      }
      return state;
    }

    case 'OFF_ROUTE': {
      if (state.screen === 'G3') {
        return {
          ...state,
          screen: 'G4',
          rerouteCount:state.rerouteCount+1,
          history: [...state.history, 'G3'],
        };
      }
      return {
        ...state,
        toast: '길 안내 중일 때 길 벗어나기를 시연할 수 있어요',
      };
    }

    case 'RETURN_FROM_G4': {
      return {
        ...state,
        screen: 'G3',
        history: state.history.filter((id) => id !== 'G4'),
        oriented:false,
        speechTrigger: state.speechTrigger + 1,
      };
    }

    case 'SELECT_DESTINATION': {
      return {
        ...state,
        guideDestinationId: action.destinationId,
        previewOrigin:'',
        guideStep: 0,
      };
    }

    case 'SET_AS_REASON': {
      return {
        ...state,
        asReason: action.reason,
        asPayment:'none',asPaymentStatus:'idle',pickupAddress:'',pickupConfirmed:false,asCheckStarted:false,
        asStep: 0,
      };
    }

    case 'SHOW_TOAST': {
      return {
        ...state,
        toast: action.message,
      };
    }

    case 'CLEAR_TOAST': {
      return {
        ...state,
        toast: null,
      };
    }

    case 'TOGGLE_SOUND': {
      if (state.soundOn && state.soundBlocked) {
        return {
          ...state,
          soundBlocked: false,
        };
      }
      return {
        ...state,
        soundOn: !state.soundOn,
        soundBlocked: false,
      };
    }

    case 'SET_SOUND_BLOCKED': {
      return {
        ...state,
        soundBlocked: action.blocked,
      };
    }

    case 'TRIGGER_WING': {
      return {
        ...state,
        wingKey: state.wingKey + 1,
      };
    }

    case 'RESET': {
      const base = createInitialState('');
      return {
        ...base,
        screen: action.initialScreen ?? 'S1',
      };
    }

    default:
      return state;
  }
}
