import type {NearbyPlace,VisitedPlace} from '../demo';
export type Rating='good'|'neutral'|'bad';
export type VisitFeedback={visitId:string;destinationId:string;rating:Rating;tags:string[];question:string;answer:'yes'|'no'|'unknown'|'';note:string;recordedAt:number};
export type PlaceMemory={savedPlaceIds:string[];visitedPlaces:VisitedPlace[];feedback:VisitFeedback[]};
const key='navia.places.v1';
export const emptyMemory=():PlaceMemory=>({savedPlaceIds:[],visitedPlaces:[],feedback:[]});
export function readMemory():PlaceMemory{try{const v=JSON.parse(localStorage.getItem(key)||'null');return {savedPlaceIds:Array.isArray(v?.savedPlaceIds)?v.savedPlaceIds:[],visitedPlaces:Array.isArray(v?.visitedPlaces)?v.visitedPlaces:[],feedback:Array.isArray(v?.feedback)?v.feedback:[]}}catch{return emptyMemory()}}
export function writeMemory(v:PlaceMemory){try{localStorage.setItem(key,JSON.stringify(v))}catch{/* storage unavailable */}}
export function category(p:NearbyPlace){const s=p.name+' '+p.reason;return /카페|커피/.test(s)?'카페':/공원|산책|정원|호수|둘레길/.test(s)?'산책':/미술|전시|문화|공연/.test(s)?'문화':/도서|책/.test(s)?'독서':/시장|쇼핑/.test(s)?'쇼핑':'기타'}
export function preferenceScore(p:NearbyPlace,all:NearbyPlace[],saved:string[],feedback:VisitFeedback[]){let score=saved.includes(p.id)?1:0;for(const v of feedback){const other=all.find(x=>x.id===v.destinationId);if(other&&category(other)===category(p))score+=v.rating==='good'?2:v.rating==='bad'?-2:0;if(p.id===v.destinationId)score+=v.rating==='good'?1:v.rating==='bad'?-3:0}return score}
