import React,{useEffect,useState} from 'react';
import { Empty, Icon, money, dateLabel, ErrorNote, hasStarted } from './components.jsx';

export default function Admin({api,version,onAction}){
  const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
  useEffect(()=>{
    const ctrl=new AbortController();setLoading(true);setError('');
    api('/events/manage',{signal:ctrl.signal}).then(setItems).catch(e=>{if(e.name!=='AbortError')setError(e.message);}).finally(()=>{if(!ctrl.signal.aborted)setLoading(false);});
    return()=>ctrl.abort();
  },[api,version]);
  return <section className="page-section">
    <span className="eyebrow">EVENTEASE / OPERATIONS</span><div className="section-head"><div><h1>Manage events</h1><p className="muted">Create events, update details and keep ticket inventory accurate.</p></div><button className="btn primary" onClick={()=>onAction({type:'create'})}><Icon name="plus"/> New event</button></div>
    <div className="stat-grid"><div className="stat"><span className="stat-icon"><Icon name="grid"/></span><div><small>ACTIVE RECORDS</small><strong>{items.length}</strong></div></div><div className="stat"><span className="stat-icon green"><Icon name="calendar"/></span><div><small>UPCOMING EVENTS</small><strong>{items.filter(x=>!hasStarted(x)).length}</strong></div></div><div className="stat"><span className="stat-icon amber"><Icon name="users"/></span><div><small>AVAILABLE SEATS</small><strong>{items.filter(x=>!hasStarted(x)).reduce((n,x)=>n+x.seatsAvailable,0)}</strong></div></div></div>
    <ErrorNote message={error}/>
    {loading?<p className="muted">Loading events…</p>:!error&&items.length===0?<Empty title="No events yet" message="Add your first event to get started." action={<button className="btn primary" onClick={()=>onAction({type:'create'})}>New event</button>}/>:!error&&<div className="table-wrap"><table className="admin-table"><thead><tr><th>Event</th><th>Date & venue</th><th>Price</th><th>Seats</th><th>Actions</th></tr></thead><tbody>{items.map(e=><tr key={e.id}><td><span className="event-code">{e.eventCode}</span><strong>{e.name}</strong><small>{e.category}{hasStarted(e)?' · Started':''}</small></td><td>{dateLabel(e.dateTime)}<small>{e.venue}</small></td><td>{money(e.ticketPrice)}</td><td><span className={'seat-chip '+(e.seatsAvailable===0?'sold':'')}>{e.seatsAvailable}</span></td><td><div className="table-actions"><button className="icon-btn" title="Edit event" aria-label={'Edit '+e.name} onClick={()=>onAction({type:'edit',event:e})}><Icon name="edit" size={17}/></button><button className="icon-btn add-seats" title="Add seats" aria-label={'Add seats to '+e.name} onClick={()=>onAction({type:'seats',event:e})}><Icon name="plus" size={17}/> Seats</button><button className="icon-btn delete" title="Delete event" aria-label={'Delete '+e.name} onClick={()=>onAction({type:'delete',event:e})}><Icon name="trash" size={17}/></button></div></td></tr>)}</tbody></table></div>}
  </section>;
}
