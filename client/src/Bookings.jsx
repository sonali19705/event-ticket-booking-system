import React,{useEffect,useState} from 'react';
import { EventArt, Empty, Icon, dateLabel, money, hasStarted, ErrorNote } from './components.jsx';

export default function Bookings({api,version,onCancel,onDiscover}){
  const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
  const [,tick]=useState(0);
  useEffect(()=>{const t=setInterval(()=>tick(v=>v+1),10000);return()=>clearInterval(t);},[]);
  useEffect(()=>{
    const controller=new AbortController();setLoading(true);setError('');
    api('/bookings/me',{signal:controller.signal}).then(setItems).catch(e=>{if(e.name!=='AbortError')setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
  },[api,version]);
  const confirmed=items.filter(x=>x.status==='confirmed');
  return <section className="page-section">
    <span className="eyebrow">YOUR EVENT PASSES</span><div className="section-head"><div><h1>My bookings</h1><p className="muted">All the experiences you've booked, in one place.</p></div><button className="btn secondary" onClick={onDiscover}>Explore events <Icon name="arrow"/></button></div>
    <div className="stat-grid"><div className="stat"><span className="stat-icon"><Icon name="ticket"/></span><div><small>TOTAL BOOKINGS</small><strong>{items.length}</strong></div></div><div className="stat"><span className="stat-icon green"><Icon name="check"/></span><div><small>CONFIRMED</small><strong>{confirmed.length}</strong></div></div><div className="stat"><span className="stat-icon amber"><Icon name="users"/></span><div><small>CONFIRMED TICKETS</small><strong>{confirmed.reduce((n,x)=>n+x.tickets,0)}</strong></div></div></div>
    <ErrorNote message={error}/>
    {loading?<p className="muted">Loading your bookings…</p>:!error&&items.length===0?<Empty title="Your adventure starts here." message="You haven't booked any events yet." action={<button className="btn primary" onClick={onDiscover}>Discover events</button>}/>:!error&&<div className="booking-list">{items.map(booking=>{
      const canCancel=booking.status==='confirmed'&&!hasStarted(booking.event);
      return <article className="booking-card" key={booking.id}><EventArt event={booking.event} mini/><div className="booking-info"><div className="flex items-center gap-2 flex-wrap"><span className={'status '+booking.status}>{booking.status}</span><span className="event-code">BOOKING #{String(booking.id).padStart(4,'0')}</span>{booking.event.deleted&&<span className="status cancelled">Event removed</span>}</div><h3>{booking.event.name}</h3><span className="muted booking-meta"><Icon name="calendar" size={16}/>{dateLabel(booking.event.dateTime)}</span><span className="muted booking-meta"><Icon name="pin" size={16}/>{booking.event.venue}</span><small className="muted">Booked {dateLabel(booking.bookingDate)}</small></div><div className="booking-total"><small>{booking.tickets} ticket{booking.tickets===1?'':'s'} · Total price</small><strong>{money(booking.totalPrice)}</strong>{canCancel?<button className="btn danger-outline compact" onClick={()=>onCancel(booking)}>Cancel booking</button>:<span className="muted small">{booking.status==='cancelled'?'Booking cancelled':'Event started'}</span>}</div></article>;
    })}</div>}
  </section>;
}
