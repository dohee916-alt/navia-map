import {useLayoutEffect} from 'react';
export function ServiceTextLayout(){
 useLayoutEffect(()=>{const root=document.querySelector('.as-screen');if(!root)return;const nodes=Array.from(root.querySelectorAll<HTMLElement>('.info-panel__value,.info-panel__note,.screen-body > .small-note,.a7-intro,.a7-pickup p'));const adjust=()=>{for(const el of nodes){const lh=parseFloat(getComputedStyle(el).lineHeight);if(!Number.isFinite(lh))continue;el.style.textAlign=el.closest('.as-6')?'center':el.offsetHeight>lh*1.5?'justify':'center';el.style.setProperty('text-justify','inter-character');}};adjust();const observer=new ResizeObserver(adjust);nodes.forEach(el=>observer.observe(el));return()=>observer.disconnect();});return null;
}
