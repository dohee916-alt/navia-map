import { useReducer, useState, useEffect } from 'react';
import {readMemory,writeMemory} from './app/placeMemory';
import { createInitialState, flowReducer } from './app/flow';
import { PhoneFrame } from './components/PhoneFrame';
import { StageShell } from './stage/StageShell';
import { A1 } from './screens/A1';
import { A2 } from './screens/A2';
import { A3 } from './screens/A3';
import { A4 } from './screens/A4';
import { A5 } from './screens/A5';
import { A6 } from './screens/A6';
import { A7 } from './screens/A7';
import { A8 } from './screens/A8';
import { A9 } from './screens/A9';
import { G1 } from './screens/G1';
import { G2 } from './screens/G2';
import { G3 } from './screens/G3';
import { G4 } from './screens/G4';
import { G5 } from './screens/G5';
import { H1 } from './screens/H1';
import { H2 } from './screens/H2';
import { KIT } from './screens/KIT';
import { N1 } from './screens/N1';
import { S1 } from './screens/S1';
import { S2 } from './screens/S2';
import { S3 } from './screens/S3';
import { S4 } from './screens/S4';

export function App() {
  const search = typeof window !== 'undefined' ? window.location.search : '';
  const params = new URLSearchParams(search);
  const captureMode = params.get('capture') === '1';
  const captureFull = params.get('full') === '1';
  const forcePanel = params.get('mode') === 'panel';
  const forceStage = params.get('stage') === '1';
  const initialAppRequested = Boolean(
    params.get('screen') || params.get('b') || params.get('open') || params.get('kit'),
  );

  const stageMode = !captureMode && !forcePanel && forceStage;
  // The exhibition URL always starts at first attachment; persistence is opt-in.
  const resumeMode = params.get('resume') === '1' || params.has('b') || params.get('open') === 'app';

  const [state, dispatch] = useReducer(flowReducer, search, (q)=>{
    const base=createInitialState(q);
    if(captureMode||stageMode||!resumeMode)return base;
    const memory=readMemory();
    Object.assign(base,memory);
    try{
      const profile=JSON.parse(localStorage.getItem('navia.profile.v1')||'null');
      if(profile){
        base.registered=profile.registered===true;
        base.homeAddress=typeof profile.homeAddress==='string'?profile.homeAddress:'';
        base.soundOn=profile.soundOn!==false;
        base.currentPlace=typeof profile.currentPlace==='string'?profile.currentPlace:'마두역';
        if(!params.has('scenario'))base.warrantyRenewed=profile.freeReplacementUsed===true;
        if(base.registered){base.setupTopDone=true;base.setupBottomDone=true;}
      }
      const explicit=Boolean(params.get('screen')||params.get('kit'));
      if(explicit)return base;
      const saved=JSON.parse(localStorage.getItem('navia.activeJourney.v1')||'null');
      if(saved?.guideActive&&Number.isInteger(saved.guideStep)&&saved.guideStep>=0&&saved.guideStep<=3){
        return {...base,...saved,...memory,registered:base.registered,homeAddress:base.homeAddress,soundOn:base.soundOn,screen:'G3',toast:null,wingPinned:false,demoPlaceView:null,demoVisit:null};
      }
      if(base.registered&&!initialAppRequested)base.screen='H1';
      if(!base.registered&&params.has('b'))base.screen='S1';
    }catch{/* storage unavailable */}
    return base;
  });
  useEffect(()=>{
    if(captureMode||stageMode||!resumeMode)return;
    writeMemory({savedPlaceIds:state.savedPlaceIds,visitedPlaces:state.visitedPlaces,feedback:state.feedback});
    try{
      localStorage.setItem('navia.profile.v1',JSON.stringify({registered:state.registered,homeAddress:state.homeAddress,soundOn:state.soundOn,currentPlace:state.currentPlace,freeReplacementUsed:state.warrantyRenewed}));
      if(state.guideActive)localStorage.setItem('navia.activeJourney.v1',JSON.stringify(state));
      else localStorage.removeItem('navia.activeJourney.v1');
    }catch{/* storage unavailable */}
  },[state,captureMode,stageMode,resumeMode]);
  const [sheetOpen, setSheetOpen] = useState(false);

  const openSheet = () => setSheetOpen(true);
  const toggleSheet = () => setSheetOpen((prev) => !prev);

  const renderScreen = () => {
    switch (state.screen) {
      case 'S1':
        return <S1 dispatch={dispatch} onLongPressLogo={openSheet} captureMode={captureMode} stageMode={stageMode} />;
      case 'S2':
        return <S2 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'S3':
        return <S3 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'S4':
        return <S4 dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'H1':
        return <H1 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'H2':
        return <H2 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'G1':
        return (
          <G1
            state={state}
            dispatch={dispatch}
            captureMode={captureMode}
            onLongPressLogo={openSheet}
          />
        );
      case 'G2':
        return <G2 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'G3':
        return <G3 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'G4':
        return (
          <G4
            state={state}
            dispatch={dispatch}
            captureMode={captureMode}
            onLongPressLogo={openSheet}
          />
        );
      case 'G5':
        return <G5 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'N1':
        return <N1 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'A1':
        return <A1 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'A2':
        return <A2 state={state} dispatch={dispatch} captureMode={captureMode} onLongPressLogo={openSheet} />;
      case 'A3':
        return <A3 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'A4':
        return <A4 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'A5':
        return <A5 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'A6':
        return <A6 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'A7':
        return <A7 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'A8':
        return <A8 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'A9':
        return <A9 state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
      case 'KIT':
        return <KIT state={state} dispatch={dispatch} onLongPressLogo={openSheet} />;
    }
  };

  if (stageMode) {
    return (
      <StageShell
        state={state}
        dispatch={dispatch}
        initialAppRequested={initialAppRequested}
        sheetOpen={sheetOpen}
        onToggleSheet={toggleSheet}
        onCloseSheet={() => setSheetOpen(false)}
      >
        {renderScreen()}
      </StageShell>
    );
  }

  return (
    <PhoneFrame
      state={state}
      dispatch={dispatch}
      captureMode={captureMode}
      captureFull={captureFull}
      initialAppRequested={initialAppRequested}
      sheetOpen={sheetOpen}
      onCloseSheet={() => setSheetOpen(false)}
    >
      {renderScreen()}
    </PhoneFrame>
  );
}

export default App;
