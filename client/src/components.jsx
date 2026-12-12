import React, { useEffect, useRef } from 'react';

const paths = {
  ticket: 'M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V7ZM15 7v2m0 4v2m0 2v2',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm2-2v4m10-4v4M3 10h18',
  pin: 'M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Zm-8 0h.01',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.9M17 3a4 4 0 0 1 0 8',
  search: 'm21 21-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  edit: 'm15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15v5Z',
  trash: 'M4 7h16M9 7V3h6v4m3 0-1 14H7L6 7m4 4v6m4-6v6',
  check: 'm5 12 4 4L19 6',
  logout: 'M10 3H4v18h6m4-5 4-4-4-4m4 4H8',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  filter: 'M4 6h16M7 12h10M10 18h4',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  spark: 'M12 2 9 9 2 12l7 3 3 7 3-7 7-3-7-3z'
};
export function Icon({ name, size = 19, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={paths[name] || paths.spark}/></svg>;
}
export function Brand() {
  return <span className="brand"><span className="brand-icon"><Icon name="ticket" size={23}/></span><span>Event<span className="brand-accent">Ease</span><small>EXPERIENCES, MADE EASY.</small></span></span>;
}
export const money = value => new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:2 }).format(value);
export const dateLabel = date => new Intl.DateTimeFormat('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric', hour:'numeric', minute:'2-digit' }).format(new Date(date));
export const hasStarted = event => Date.parse(event.dateTime) <= Date.now();

const palettes = {
  concert:['#251c54','#aa8ff6','#ffc062','SOUND / LIVE'],
  conference:['#123b47','#59d0b7','#edffbb','IDEAS / NEXT'],
  sports:['#253b24','#b7e969','#eafdcd','PLAY / LIVE'],
  theatre:['#542a38','#ed847f','#ffd5a0','STAGE / LIVE'],
  workshop:['#70451f','#f8b94a','#ffe3a7','CREATE / MAKE']
};
export function EventArt({ event, mini = false }) {
  const type = event.category.toLowerCase();
  const [bg, fg, hi, label] = palettes[type] || ['#243c63','#83afd8','#d9f0fd','DISCOVER / LIVE'];
  return <div className={'event-art '+(mini?'art-mini':'')} style={{background:bg,color:hi}}>
    <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><pattern id={'dots-'+event.id} width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill={fg} opacity=".3"/></pattern></defs>
      <rect width="360" height="160" fill={'url(#dots-'+event.id+')'}/>
      {type==='concert' ? <>
        <circle cx="245" cy="86" r="76" fill={fg} opacity=".24"/>{[26,38,50,63,76].map(r=><circle key={r} cx="245" cy="86" r={r} fill="none" stroke={fg} strokeWidth="1.5"/>)}
        <circle cx="245" cy="86" r="20" fill={hi}/><circle cx="245" cy="86" r="5" fill={bg}/>
        {Array.from({length:13},(_,i)=><rect key={i} x={10+i*12} y={105-(Math.sin(i*2)*.5+.5)*45} width="5" height={25+(Math.sin(i*2)*.5+.5)*45} rx="2" fill={fg}/>)}
      </> : type==='sports' ? <>
        <path d="M130 10 350 140M110 50 300 160M190 0 360 100" stroke={fg} strokeWidth="14" opacity=".25"/>
        <circle cx="248" cy="80" r="67" fill={hi}/><path d="m248 49 29 21-11 34h-36l-11-34zM248 49 248 13M277 70l36-12M266 104l20 32M230 104l-20 32M219 70l-36-12" fill={fg} stroke={bg} strokeWidth="4"/>
      </> : type==='theatre' ? <>
        <path d="M0 0h115q10 70-70 160H0ZM360 0H245q-10 70 70 160h45Z" fill={fg} opacity=".5"/>
        <circle cx="180" cy="85" r="55" fill={hi} opacity=".2"/><path d="M140 75q38-23 80 0v35q-40 57-80 0z" fill={hi}/><path d="M154 88q9-9 19 0m14 0q9-9 19 0m-42 17q16 23 32 0" fill="none" stroke={bg} strokeWidth="4" strokeLinecap="round"/>
      </> : type==='workshop' ? <>
        <path d="M120 155 240 16 264 40 144 178z" fill={hi}/><path d="m240 16 30-10-6 34z" fill={fg}/>
        <circle cx="260" cy="83" r="67" fill={fg} opacity=".45"/>{[0,1,2,3,4,5].map(i=><circle key={i} cx={260+45*Math.cos(i*Math.PI/3)} cy={83+45*Math.sin(i*Math.PI/3)} r="12" fill={hi} opacity=".8"/>)}
      </> : <>
        <path d="M120 145 194 24l65 121z" fill={fg} opacity=".55"/><rect x="227" y="20" width="95" height="95" rx="20" transform="rotate(14 275 65)" fill={hi} opacity=".85"/>
        <circle cx="195" cy="89" r="52" stroke={hi} strokeWidth="2" fill="none"/><path d="M80 116h125M142 50v95" stroke={fg} strokeWidth="2"/>
      </>}
      <path d="M0 151H360" stroke={fg} strokeWidth="1" opacity=".5"/>
    </svg>
    {!mini && <span className="art-label">{label}</span>}
  </div>;
}
export function Empty({ title, message, action }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name="ticket" size={28}/></span><h3>{title}</h3><p>{message}</p>{action}</div>;
}
export function Modal({ title, subtitle, children, onClose, busy = false }) {
  const ref = useRef(null);
  useEffect(()=> {
    const previous = document.activeElement;
    ref.current?.focus();
    const handler = e => {
      if(e.key==='Escape'&&!busy) onClose();
      if(e.key==='Tab'&&ref.current) {
        const nodes=[...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex="0"]')];
        if(!nodes.length)return;
        if(e.shiftKey && (document.activeElement===nodes[0]||document.activeElement===ref.current)){e.preventDefault();nodes.at(-1).focus();}
        else if(!e.shiftKey && document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus();}
      }
    };
    document.addEventListener('keydown',handler);
    return()=>{document.removeEventListener('keydown',handler);previous?.focus();};
  },[onClose,busy]);
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)onClose();}}>
    <section className="modal" role="dialog" aria-modal="true" aria-label={title} tabIndex="-1" ref={ref}>
      <div className="flex items-start justify-between gap-3"><div><h2>{title}</h2>{subtitle&&<p className="muted">{subtitle}</p>}</div><button type="button" className="icon-btn" aria-label="Close dialog" disabled={busy} onClick={onClose}><Icon name="close"/></button></div>
      {children}
    </section>
  </div>;
}
export function ErrorNote({ message }) { return message && <div className="error-note" role="alert">{message}</div>; }
