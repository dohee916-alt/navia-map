import { useState } from 'react';
import { Phone } from 'lucide-react';
import { COPY } from '../copy';
import { DEMO_SUPPORT } from '../demo';
import { Button } from './Button';
import './CallLink.css';
export interface CallLinkProps {onCall:()=>void}
export function CallLink({onCall}:CallLinkProps){
 const [open,setOpen]=useState(false);
 return <><button type="button" className="call-link" onClick={()=>setOpen(true)}><Phone size={20} strokeWidth={2} aria-hidden="true"/><span>{COPY.common.callLink}</span></button>{open&&<div className="call-dialog-backdrop" onClick={()=>setOpen(false)}><section className="call-dialog" role="dialog" aria-modal="true" aria-label="전화 문의" onClick={e=>e.stopPropagation()}><h2>나비아에 문의하기</h2><p>상담 전화</p><strong>{DEMO_SUPPORT.phone}</strong><Button variant="primary" onClick={()=>{setOpen(false);onCall()}}>전화로 할게요</Button><Button variant="secondary" onClick={()=>setOpen(false)}>닫기</Button></section></div>}</>
}
