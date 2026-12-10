import { useEffect, useRef, useState } from 'react';
import {
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
  type GeoJSONSource,
  type StyleSpecification,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import routeData from '../data/route.json';
import placesData from '../data/places.json';
import { MiniMap } from './MiniMap';
import './OpenMap.css';

setWorkerUrl(maplibreWorkerUrl);

export interface OpenMapProps {
  stepIndex: number;
  destinationName: string;
  useRealRoute?: boolean;
  interactive?: boolean;
}

export function getCssToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function buildNabiaStyle(): StyleSpecification {
  const sunken = getCssToken('--sunken');
  const card = getCssToken('--card');
  const line = getCssToken('--line');
  const mint = getCssToken('--mint');

  const text2 = getCssToken('--text-2');

  return {
    version: 8,
    sources: {
      openmaptiles: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
      },
    },
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': sunken },
      },
      {
        id: 'park',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'park',
        paint: { 'fill-color': mint, 'fill-opacity': 0.6 },
      },
      {
        id: 'building',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 13,
        paint: { 'fill-color': line },
      },
      {
        id: 'road-path',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['path', 'footway', 'pedestrian']]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': card, 'line-width': 2.5 },
      },
      {
        id: 'road-minor',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['minor', 'service', 'tertiary']]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': card, 'line-width': 5 },
      },
      {
        id: 'road-major',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['primary', 'secondary', 'trunk']]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': card, 'line-width': 9 },
      },
      {
        id: 'road-label',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'transportation_name',
        filter: ['in', ['get', 'class'], ['literal', ['primary', 'secondary', 'trunk']]],
        layout: {
          'symbol-placement': 'line',
          'text-font': ['Noto Sans Regular'],
          'text-field': ['coalesce', ['get', 'name:ko'], ['get', 'name:nonlatin'], ['get', 'name']],
          'text-size': 12,
        },
        paint: {
          'text-color': text2,
          'text-halo-color': card,
          'text-halo-width': 1.5,
        },
      },
      {
        id: 'poi-station',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'poi',
        minzoom: 13,
        filter: ['in', ['get', 'class'], ['literal', ['railway', 'subway', 'bus']]],
        layout: {
          'text-font': ['Noto Sans Bold'],
          'text-field': ['coalesce', ['get', 'name:ko'], ['get', 'name:nonlatin'], ['get', 'name']],
          'text-size': 13,
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': text2,
          'text-halo-color': card,
          'text-halo-width': 1,
          'text-opacity': 0.72,
        },
      },
    ],
  };
}

function getStepCoord(stepIndex: number): [number, number] {
  const pts = routeData.stepPoints as [number, number][];
  const safe = Math.max(0, Math.min(stepIndex, pts.length - 1));
  return pts[safe] ?? (routeData.coordinates[0] as [number, number]);
}

export function OpenMap({ stepIndex, destinationName, useRealRoute = true, interactive = false }: OpenMapProps) {
  const knownPlace=placesData.places.find(p=>p.name===destinationName);
  const geographic=useRealRoute||!!knownPlace;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const loadedRef = useRef(false);
  const [fallback, setFallback] = useState(!geographic);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!geographic) {
      setFallback(true);
      return;
    }
    setFallback(false);
    setReady(false);
  }, [geographic,destinationName]);

  useEffect(() => {
    if (fallback || !geographic || !containerRef.current) return;

    let cancelled = false;
    let pulseFrame=0;
    let destinationMarker:Marker|undefined;
    loadedRef.current = false;

    const routeColor = '#1F504A';
    const orange = '#D97732';
    const peach = getCssToken('--peach');
    const text = getCssToken('--text');
    const card = getCssToken('--card');

    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container: containerRef.current,
        style: buildNabiaStyle(),
        interactive,
        attributionControl: false,
      });
    } catch {
      setFallback(true);
      return;
    }

    mapRef.current = map;

    const timeout = window.setTimeout(() => {
      if (!cancelled && !loadedRef.current) {
        setFallback(true);
      }
    }, 5000);

    map.on('error', () => {
      if (!cancelled && !loadedRef.current) {
        setFallback(true);
      }
    });

    map.on('load', () => {
      if (cancelled) return;
      loadedRef.current = true;
      window.clearTimeout(timeout);

      const coords = useRealRoute ? routeData.coordinates as [number, number][] : [[placesData.center.lon,placesData.center.lat],[knownPlace!.lon,knownPlace!.lat]] as [number,number][];
      const destCoord = coords[coords.length - 1];
      const currentCoord = useRealRoute?getStepCoord(stepIndex):coords[0];

      if(useRealRoute){
      map.addSource('nabia-route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: coords },
        },
      });
      map.addLayer({id:'nabia-route-outline',type:'line',source:'nabia-route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#FFFFFF','line-width':15}});
      map.addLayer({
        id: 'nabia-route-line',
        type: 'line',
        source: 'nabia-route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': routeColor, 'line-width': 10 },
      });

      }
      map.addSource('nabia-landmarks', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: { label: routeData.origin.name, kind:'origin' },
              geometry: { type: 'Point', coordinates: coords[0] },
            },
            ...(useRealRoute?[{type:'Feature' as const,properties:{label:'정발산역 앞',kind:'waypoint'},geometry:{type:'Point' as const,coordinates:routeData.stepPoints[1] as [number,number]}},
            {type:'Feature' as const,properties:{label:'산책길 갈림길',kind:'waypoint'},geometry:{type:'Point' as const,coordinates:routeData.stepPoints[2] as [number,number]}}]:[]),
            {
              type: 'Feature',
              properties: { label: destinationName, kind:'destination' },
              geometry: { type: 'Point', coordinates: destCoord },
            },
          ],
        },
      });
      map.addLayer({
        id: 'nabia-dest-dot',
        type: 'circle',
        source: 'nabia-landmarks',
        paint: {
          'circle-radius': ['match',['get','kind'],'destination',0,'waypoint',8,5],
          'circle-color': ['match',['get','kind'],'destination',routeColor,'waypoint','#E19154','#879C96'],
          'circle-stroke-color': card,
          'circle-stroke-width': 3,
        },
      });
      const pin=document.createElement('div');pin.className='navia-dest-pin';pin.innerHTML='<svg viewBox="0 0 32 42" width="32" height="42" aria-hidden="true"><path d="M16 40S2 25 2 16a14 14 0 1 1 28 0c0 9-14 24-14 24Z" fill="#1F504A" stroke="white" stroke-width="2"/><circle cx="16" cy="15" r="5" fill="white"/></svg>';destinationMarker=new Marker({element:pin,anchor:'bottom'}).setLngLat(destCoord).addTo(map);
      map.addLayer({
        id: 'nabia-landmark-labels',
        type: 'symbol',
        source: 'nabia-landmarks',
        layout: {
          'text-font': ['Noto Sans Bold'],
          'text-field': ['get', 'label'],
          'text-size': 14,
          'text-allow-overlap': false,
          'symbol-sort-key': ['match',['get','kind'],'destination',0,'origin',1,2],
          'text-variable-anchor': ['top','left','right','bottom'],
          'text-radial-offset': 1.5,
        },
        paint: {
          'text-color': text,
          'text-halo-color': card,
          'text-halo-width': 3,
        },
      });

      map.addSource('nabia-current', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: { type: 'Point', coordinates: currentCoord },
        },
      });
      map.addLayer({
        id: 'nabia-current-halo',
        type: 'circle',
        source: 'nabia-current',
        paint: { 'circle-radius': 17, 'circle-color': peach, 'circle-opacity': 0.6 },
      });
      map.addLayer({
        id: 'nabia-current-dot',
        type: 'circle',
        source: 'nabia-current',
        paint: {
          'circle-radius': 10,
          'circle-color': orange,
          'circle-stroke-color': card,
          'circle-stroke-width': 3.5,
        },
      });

      const [minLon, minLat, maxLon, maxLat] = useRealRoute?routeData.bounds as [number,number,number,number]:[Math.min(coords[0][0],destCoord[0]),Math.min(coords[0][1],destCoord[1]),Math.max(coords[0][0],destCoord[0]),Math.max(coords[0][1],destCoord[1])];
      map.fitBounds(
        [
          [minLon, minLat],
          [maxLon, maxLat],
        ],
        { padding: { top: 28, bottom: 24, left: 28, right: 28 }, animate: false },
      );
      setReady(true);
      const pulse=(now:number)=>{if(cancelled)return;const u=(Math.sin(now/400)+1)/2;map.setPaintProperty('nabia-current-halo','circle-radius',15+u*7);map.setPaintProperty('nabia-current-halo','circle-opacity',.65-u*.35);pulseFrame=requestAnimationFrame(pulse)};if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)pulseFrame=requestAnimationFrame(pulse);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      cancelAnimationFrame(pulseFrame);
      destinationMarker?.remove();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallback, useRealRoute, geographic,destinationName,interactive]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current || !useRealRoute) return;
    const source = map.getSource('nabia-current') as GeoJSONSource | undefined;
    if (!source) return;
    source.setData({
      type: 'Feature',
      properties: {},
      geometry: { type: 'Point', coordinates: getStepCoord(stepIndex) },
    });
  }, [stepIndex,useRealRoute]);

  if (fallback) {
    return <MiniMap stepIndex={stepIndex} destinationName={destinationName} interactive={interactive} />;
  }

  return (
    <div className="open-map">
      {!ready ? <MiniMap stepIndex={stepIndex} destinationName={destinationName} /> : null}
      <div
        ref={containerRef}
        className={`open-map__canvas${ready ? '' : ' open-map__canvas--loading'}`}
        role="img"
        aria-label={`현재 ${stepIndex + 1}단계 이동 중, 목적지 ${destinationName}`}
      />
      {!useRealRoute&&<div className="open-map__route-note">실제 경로 미확보 · 위치 표시</div>}<div className="open-map__attrib">© OpenStreetMap 기여자 · OpenMapTiles</div>
    </div>
  );
}
