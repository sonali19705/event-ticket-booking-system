import React,{useState} from 'react';
import { Modal, ErrorNote, Icon, money, dateLabel } from './components.jsx';

const localDate = iso => { const date = new Date(iso); date.setMinutes(date.getMinutes()-date.getTimezoneOffset()); return date.toISOString().slice(0,16); };
export default function Actions({action,api,onClose,onSuccess}){
  const {type,event,booking}=action;
  const [quantity,setQuantity]=useState(1);
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  const [form,setForm]=useState(event&&type==='edit'?{eventCode:event.eventCode,name:event.name,venue:event.venue,category:event.category,dateTime:localDate(event.dateTime),ticketPrice:String(event.ticketPrice),seatsAvailable:String(event.seatsAvailable)}:{eventCode:'',name:'',venue:'',category:'Concert',dateTime:'',ticketPrice:'',seatsAvailable:''});
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  async function submit(e){
    e.preventDefault();setBusy(true);setError('');
    try {
      let message;
      if(type==='book'){await api('/events/'+event.id+'/book',{method:'POST',data:{tickets:Number(quantity)}});message='Booking confirmed! Your tickets are ready.';}
      else if(type==='cancel'){await api('/bookings/'+booking.id+'/cancel',{method:'POST'});message='Booking cancelled. Seats have been restored.';}
      else if(type==='seats'){await api('/events/'+event.id+'/add-seats',{method:'POST',data:{seats:Number(quantity)}});message='Seats added successfully.';}
      else if(type==='delete'){await api('/events/'+event.id,{method:'DELETE'});message='Event removed from the listings.';}
      else{
        const data={...form,dateTime:new Date(form.dateTime).toISOString(),ticketPrice:Number(form.ticketPrice)};
        if(type==='create')data.seatsAvailable=Number(form.seatsAvailable);else delete data.seatsAvailable;
        await api(type==='create'?'/events':'/events/'+event.id,{method:type==='create'?'POST':'PUT',data});message=type==='create'?'Event created successfully.':'Event updated successfully.';
      }
      onSuccess(message);
    }catch(err){setError(err.message);}finally{setBusy(false);}
  }
  const title={book:'Book your tickets',cancel:'Cancel booking?',seats:'Add available seats',delete:'Remove this event?',edit:'Edit event',create:'Create a new event'}[type];
  const isForm=type==='create'||type==='edit';
  return <Modal title={title} subtitle={event?.name||booking?.event.name} onClose={onClose} busy={busy}>
    <form className="form-stack action-form" onSubmit={submit}>
      {isForm&&<div className="event-form"><label>Event code<input required name="eventCode" maxLength={40} value={form.eventCode} onChange={change} placeholder="EE-107"/></label><label>Category<input required name="category" list="category-list" maxLength={60} value={form.category} onChange={change}/><datalist id="category-list">{['Concert','Conference','Sports','Theatre','Workshop','Other'].map(c=><option key={c} value={c}/>)}</datalist></label><label className="span-2">Event name<input required maxLength={120} name="name" value={form.name} onChange={change}/></label><label className="span-2">Venue<input required name="venue" maxLength={180} value={form.venue} onChange={change}/></label><label className="span-2">Date & time<input required type="datetime-local" name="dateTime" value={form.dateTime} onChange={change}/></label><label>Ticket price (₹)<input required type="number" min="0" max="100000000" step=".01" name="ticketPrice" value={form.ticketPrice} onChange={change}/></label>{type==='create'?<label>Available seats<input required type="number" min="0" max="1000000" step="1" name="seatsAvailable" value={form.seatsAvailable} onChange={change}/></label>:<div className="form-hint">Use <strong>Add seats</strong> to increase inventory ({event.seatsAvailable} now).</div>}</div>}
      {type==='book'&&<><div className="modal-event-info"><span><Icon name="calendar"/>{dateLabel(event.dateTime)}</span><span><Icon name="pin"/>{event.venue}</span><span><Icon name="users"/>{event.seatsAvailable} seats available</span></div><label>Number of tickets<div className="quantity-control"><button type="button" className="icon-btn" aria-label="Decrease ticket count" disabled={Number(quantity)<=1} onClick={()=>setQuantity(n=>Math.max(1,Number(n)-1))}><Icon name="minus"/></button><input aria-label="Ticket quantity" type="number" min="1" max={event.seatsAvailable} step="1" required value={quantity} onChange={e=>setQuantity(e.target.value)}/><button type="button" className="icon-btn" aria-label="Increase ticket count" disabled={Number(quantity)>=event.seatsAvailable} onClick={()=>setQuantity(n=>Math.min(event.seatsAvailable,Number(n)+1))}><Icon name="plus"/></button></div></label><div className="price-summary"><div><span>Ticket price</span><strong>{money(event.ticketPrice)}</strong></div><div><span>Total</span><strong>{money(event.ticketPrice*Number(quantity||0))}</strong></div></div></>}
      {type==='seats'&&<><p className="muted">Current inventory: <strong>{event.seatsAvailable}</strong> seats.</p><label>Seats to add<input required type="number" min="1" max={Math.max(1,1000000-event.seatsAvailable)} step="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label></>}
      {type==='cancel'&&<p className="muted">This will cancel all {booking.tickets} ticket{booking.tickets===1?'':'s'} in this booking and return the seats to the event. This cannot be undone.</p>}
      {type==='delete'&&<p className="muted">Remove this event from upcoming events and admin listings. Existing booking history will be retained.</p>}
      <ErrorNote message={error}/>
      <div className="modal-actions"><button type="button" className="btn secondary" disabled={busy} onClick={onClose}>{type==='cancel'?'Keep booking':'Back'}</button><button className={'btn '+(['delete','cancel'].includes(type)?'danger':'primary')} disabled={busy}>{busy?'Working…':{book:'Confirm booking',cancel:'Yes, cancel booking',seats:'Add seats',delete:'Remove event',edit:'Save changes',create:'Create event'}[type]}</button></div>
    </form>
  </Modal>;
}
