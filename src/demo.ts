import routeData from './data/route.json';
import placesData from './data/places.json';

export type ButtonRole = 'guide' | 'nearby';

export const BUTTON_ROLES: { top: ButtonRole; bottom: ButtonRole } = {
  top: 'guide',
  bottom: 'nearby',
};

export interface GuideDestination {
  id: string;
  name: string;
  destinationWithParticle: string;
  durationLabel: string;
  distanceLabel: string;
  totalMinutes: number;
  steps: string[];
  visualSteps: { action: string; landmark: string }[];
  remainingMinutes: number[];
}

export interface NearbyPlace {
  id: string;
  name: string;
  walkLabel: string;
  reason: string;
  mode?: '도보' | '대중교통';
  destination: GuideDestination;
}

export interface AsStepItem {
  label: string;
  date: string;
}

export interface VisitedPlace {
  id?: string;
  destinationId?: string;
  arrivedAt?: number;
  date: string;
  name: string;
}

export const DEMO_USER = {
  name: '미숙 님', // [확인 필요] 덱 페르소나 확정 이름
  age: 63,
  address: '경기 고양시 일산동구 마두동',
  homeShort: '마두역', // §7 공개 출발 지점
};

export const DEMO_DEVICE = {
  serial: 'NB-26-01284',
  registeredAt: '2026년 12월 14일(월)',
  warrantyEndIn: '2027년 12월 13일',
  registeredOut: '2025년 11월 3일',
  warrantyEndOut: '2026년 11월 2일',
  today: '2027년 5월 20일(목)',
  lastPressed: '오늘 오전 10:12',
};

export const DEMO_VISITED_PLACES: VisitedPlace[] = [
  { date: '5월 12일', name: '일산호수공원' },
  { date: '5월 6일', name: '라페스타' },
];

function formatDistanceLabel(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)}km`;
  }
  return `${meters}m`;
}

const realDuration = routeData.durationMinutes;
const realDistanceLabel = formatDistanceLabel(routeData.distanceMeters);

export const DEFAULT_DESTINATION: GuideDestination = {
  id: 'aramnuri',
  name: '고양아람누리',
  destinationWithParticle: '고양아람누리로',
  durationLabel: `걸어서 ${realDuration}분`,
  distanceLabel: realDistanceLabel,
  totalMinutes: realDuration,
  steps: [
    '마두역에서 큰길(중앙로)을 따라 정발산역 쪽으로 곧장 걸어가세요',
    '정발산역 앞에서 오른쪽으로 건너 공원 산책길로 들어가세요',
    '산책길을 따라 걷다 갈림길에서 오른쪽으로 이어 가세요',
    '오른쪽으로 돌아 왼편에 고양아람누리가 보이면 다 왔어요',
  ],
  visualSteps: [
    { action: '정발산역 쪽으로 곧장 가세요', landmark: '마두역에서 중앙로를 따라가요' },
    { action: '오른쪽으로 건너세요', landmark: '정발산역 앞에서 공원 산책길로 들어가요' },
    { action: '갈림길에서 오른쪽 길로 가세요', landmark: '산책길을 따라가요' },
    { action: '오른쪽으로 돌아가세요', landmark: '왼편에 고양아람누리가 보여요' },
  ],
  remainingMinutes: [realDuration, Math.max(2, Math.round(realDuration * 0.45)), 4, 1],
};

export const DEMO_NEARBY_PLACES: NearbyPlace[] = [
  {
    id: 'jeongbalsan',
    name: '정발산 둘레길',
    walkLabel: '걸어서 8분',
    reason: '계단 없이 한 바퀴 돌 수 있어요',
    destination: {
      id: 'jeongbalsan',
      name: '정발산 둘레길',
      destinationWithParticle: '정발산 둘레길로',
      durationLabel: '걸어서 8분',
      distanceLabel: '520m',
      totalMinutes: 8,
      steps: [
        '마두역 4번 출구 쪽에서 정발산 방향으로 걸어가세요',
        '작은 사거리에서 나무가 많은 쪽으로 건너세요',
        '오른쪽 흙길 입구가 보이면 곧장 들어가세요',
        '쉼터 벤치가 보이면 다 왔어요',
      ],
      visualSteps: [
        { action: '정발산 쪽으로 가세요', landmark: '마두역 4번 출구 쪽에서 출발해요' },
        { action: '나무가 많은 쪽으로 건너세요', landmark: '작은 사거리에서 길을 건너요' },
        { action: '오른쪽 흙길로 들어가세요', landmark: '입구가 보이면 곧장 가요' },
        { action: '쉼터 벤치까지 가세요', landmark: '벤치가 보이면 다 왔어요' },
      ],
      remainingMinutes: [7, 5, 3, 1],
    },
  },
  {
    id: 'aram-museum',
    name: '아람미술관',
    walkLabel: `걸어서 ${realDuration}분`,
    reason: '평일 오전엔 조용해요',
    destination: {
      id: 'aram-museum',
      name: '아람미술관',
      destinationWithParticle: '아람미술관으로',
      durationLabel: `걸어서 ${realDuration}분`,
      distanceLabel: realDistanceLabel,
      totalMinutes: realDuration,
      steps: DEFAULT_DESTINATION.steps,
      visualSteps: DEFAULT_DESTINATION.visualSteps,
      remainingMinutes: DEFAULT_DESTINATION.remainingMinutes,
    },
  },
];

const mockPlaces: [string,string,'도보'|'대중교통',number,string][] = [
['local-cafe','동네 카페','도보',5,'차 한 잔 마시며 쉬어갈 수 있어요'],['local-park','동네 작은 공원','도보',7,'가볍게 산책하기 좋아요'],['local-library','동네 도서관','도보',10,'조용히 책을 읽을 수 있어요'],['lake','일산호수공원','도보',28,'호숫가를 따라 산책해 보세요'],['culture','문화 전시 공간','도보',22,'전시를 둘러볼 수 있어요'],['transit-market','동네 전통시장','대중교통',7,'시장 구경을 즐겨 보세요'],['transit-garden','작은 정원','대중교통',9,'꽃을 보며 쉬어갈 수 있어요'],['transit-museum','문화센터','대중교통',10,'문화 프로그램을 둘러보세요'],['transit-lake','호수공원','대중교통',16,'호숫가에서 여유를 즐겨 보세요'],['transit-mall','쇼핑 거리','대중교통',19,'구경하고 쉬어갈 곳이 있어요'],['transit-art','전시관','대중교통',20,'작품을 감상해 보세요'],['transit-park','수변 산책공원','대중교통',26,'넓은 산책길이 있어요'],['transit-book','복합문화공간','대중교통',29,'책과 전시를 함께 즐겨 보세요']];
for(const [id,name,mode,totalMinutes,reason] of mockPlaces){const durationLabel=mode+' '+totalMinutes+'분';DEMO_NEARBY_PLACES.push({id,name,mode,walkLabel:durationLabel,reason,destination:{id,name,destinationWithParticle:name+((name.charCodeAt(name.length-1)-44032)%28===0||(name.charCodeAt(name.length-1)-44032)%28===8?'로':'으로'),durationLabel,distanceLabel:mode==='도보'?formatDistanceLabel(totalMinutes*70):'환승 0회',totalMinutes,steps:mode==='도보'?['큰길을 따라 직진하세요','교차로에서 오른쪽으로 가세요','다음 골목에서 왼쪽으로 가세요',name+'에 도착했어요']:['가까운 정류장으로 걸어가세요','버스에 탑승하세요','목적지 근처 정류장에서 내리세요',name+'에 도착했어요'],visualSteps:mode==='도보'?[{action:'큰길을 따라 직진하세요',landmark:'약 '+Math.round(totalMinutes*30/10)*10+'m 이동'},{action:'교차로에서 오른쪽으로 가세요',landmark:'횡단보도를 건너세요'},{action:'다음 골목에서 왼쪽으로 가세요',landmark:'목적지까지 조금만 더 가세요'},{action:'목적지가 보여요',landmark:name}]:[{action:'정류장으로 걸어가세요',landmark:'가까운 버스 정류장'},{action:'버스에 탑승하세요',landmark:'목적지 방향 버스'},{action:'정류장에서 내리세요',landmark:'목적지 근처에 도착했어요'},{action:'목적지가 보여요',landmark:name}],remainingMinutes:[totalMinutes,Math.ceil(totalMinutes/2),3,1]}})}
// Use the stored OSM place catalogue for geographically grounded walking recommendations.
for(let i=DEMO_NEARBY_PLACES.length-1;i>=0;i--){const p=DEMO_NEARBY_PLACES[i];if(p.mode==='도보'&&p.id!=='aram-museum')DEMO_NEARBY_PLACES.splice(i,1)}
for(const [i,p] of placesData.places.entries()){const id='osm-'+i;const name=p.name;const totalMinutes=p.walkMinutes;const durationLabel='도보 약 '+totalMinutes+'분';const reason=p.category==='공원'?'가볍게 산책하기 좋은 공원이에요':p.category==='library'?'책을 둘러볼 수 있는 곳이에요':'문화생활을 즐길 수 있는 곳이에요';const last=(name.charCodeAt(name.length-1)-44032)%28;DEMO_NEARBY_PLACES.push({id,name,mode:'도보',walkLabel:durationLabel,reason,destination:{id,name,destinationWithParticle:name+(last===0||last===8?'로':'으로'),durationLabel,distanceLabel:'직선거리 '+formatDistanceLabel(p.distanceMeters),totalMinutes,steps:['출발 위치를 확인하세요','목적지 방향을 확인하세요','목적지 주변을 확인하세요','목적지에 도착했어요'],visualSteps:[{action:'출발 위치를 확인하세요',landmark:'실제 도보 경로 미확보'},{action:'목적지 방향을 확인하세요',landmark:'시연 단계'},{action:'목적지 주변을 확인하세요',landmark:'시연 단계'},{action:'목적지에 도착했어요',landmark:name}],remainingMinutes:[totalMinutes,Math.max(1,Math.ceil(totalMinutes/2)),2,1]}})}
export const DEMO_SUPPORT = {
  phone: '1600-0000',
  bankAccount: '예시은행 000-000000-00',
  bankHolder: '(주)나비아',
  paidPrice: '9,900원',
  speechSample: '아람누리 가는 길 알려줘',
};

export const DEMO_AS = {
  normalSteps: [
    { label: '교체 접수', date: '5월 20일(목)' },
    { label: '방문 수거', date: '방문 일정 안내 예정' },
    { label: '회사 도착 · 새 기기 발송', date: '수거 후 안내 예정' },
    { label: '새 기기 도착', date: '발송 후 안내 예정' },
  ] satisfies AsStepItem[],
  lostSteps: [
    { label: '접수 · 결제 완료', date: '5월 20일(목)' },
    { label: '새 기기 발송', date: '5월 21일(금)' },
    { label: '새 기기 도착', date: '5월 24일(월)' },
  ] satisfies AsStepItem[],
};

export function getDestinationById(id: string): GuideDestination {
  if(id==='home')return {id:'home',name:'집',destinationWithParticle:'집으로',durationLabel:'경로 확인',distanceLabel:'시연용',totalMinutes:0,steps:['현재 위치를 확인해 주세요','집 방향의 경로를 확인해 주세요','집 주변을 확인해 주세요','집에 도착했어요'],visualSteps:[{action:'현재 위치를 확인해 주세요',landmark:'귀가 경로 시연'},{action:'집 방향을 확인해 주세요',landmark:'귀가 경로 시연'},{action:'집 주변을 확인해 주세요',landmark:'귀가 경로 시연'},{action:'집에 도착했어요',landmark:'집'}],remainingMinutes:[0,0,0,0]};
  const nearby = DEMO_NEARBY_PLACES.find((place) => place.id === id);
  return nearby ? nearby.destination : DEFAULT_DESTINATION;
}

export function getWarrantyEndLabel(
  scenario: 'warranty_in' | 'warranty_out',
): string {
  return scenario === 'warranty_in' ? DEMO_DEVICE.warrantyEndIn : DEMO_DEVICE.warrantyEndOut;
}

/** Exhibition-only alternative transit scenario, not live timetable or routing data. */
export function getGuideRoute(id:string,choice:'bus'|'subway'='bus'):GuideDestination {
 const dest=getDestinationById(id);
 if(choice!=='subway'||!dest.durationLabel.includes('대중교통'))return dest;
 const total=dest.totalMinutes+5;
 return {...dest,totalMinutes:total,durationLabel:'지하철 약 '+total+'분',steps:['가까운 지하철역으로 걸어가세요','목적지 방향 지하철에 탑승하세요','목적지 근처 역에서 내리세요',dest.name+'에 도착했어요'],visualSteps:[{action:'지하철역으로 걸어가세요',landmark:'역 입구를 확인하세요'},{action:'지하철에 탑승하세요',landmark:'목적지 방향 승강장'},{action:'지하철에서 내리세요',landmark:'출구를 확인하세요'},{action:'목적지가 보여요',landmark:dest.name}],remainingMinutes:[total,Math.max(3,total-4),3,1]};
}
