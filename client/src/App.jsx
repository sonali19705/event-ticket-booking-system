import React,{useState,useCallback,useEffect,useMemo} from 'react';
import {Brand,Icon} from './components.jsx';
import {createApi} from './api.js';
import Auth from './Auth.jsx';
import Events from './Events.jsx';
import Bookings from './Bookings.jsx';
import Admin from './Admin.jsx';
import Actions from './Actions.jsx';

function storedSession(){
  try { return JSON.parse(sessionStorage.getItem('eventease-session')) || null; } catch { return null; }
}
export default function App(){
  const [session,setSession]=useState(storedSession),[view,setView]=useState('events'),[action,setAction]=useState(null),[version,setVersion]=useState(0),[toast,setToast]=useState('');
  const closeAction=useCallback(()=>setAction(null),[]);
  const logout=useCallback(()=>{sessionStorage.removeItem('eventease-session');setSession(null);setAction(null);setToast('');setView('events');},[]);
  const api=useMemo(()=>createApi(session?.token,logout),[session?.token,logout]);
  const onAuth=data=>{sessionStorage.setItem('eventease-session',JSON.stringify(data));setSession(data);setView('events');};
  const navigate=v=>{setView(v);window.scrollTo({top:0,behavior:'smooth'});};
  const onSuccess=message=>{setAction(null);setVersion(v=>v+1);setToast(message);};
  useEffect(()=>{if(toast){const timer=setTimeout(()=>setToast(''),4500);return()=>clearTimeout(timer);}},[toast]);
  if(!session)return <Auth onAuth={onAuth}/>;
  const user=session.user;
  return <div className="app">
    <header className="topbar"><div className="topbar-inner">
      <button className="brand-button" onClick={()=>navigate('events')} aria-label="EventEase home"><Brand/></button>
      <nav aria-label="Main navigation"><button className={view==='events'?'active':''} onClick={()=>navigate('events')}><Icon name="grid" size={17}/> Discover</button><button className={view==='bookings'?'active':''} onClick={()=>navigate('bookings')}><Icon name="ticket" size={17}/> My Bookings</button>{user.role==='admin'&&<button className={view==='admin'?'active':''} onClick={()=>navigate('admin')}><Icon name="edit" size={17}/> Manage Events</button>}</nav>
      <div className="profile"><span className="avatar">{user.name.charAt(0).toUpperCase()}</span><div className="profile-text"><strong>{user.name}</strong><small>{user.role==='admin'?'Administrator':'Member'}</small></div><button aria-label="Sign out" title="Sign out" className="icon-btn" onClick={logout}><Icon name="logout"/></button></div>
    </div></header>
    <main className="container">
      {view==='events'&&<Events api={api} version={version} onBook={event=>setAction({type:'book',event})}/>}
      {view==='bookings'&&<Bookings api={api} version={version} onCancel={booking=>setAction({type:'cancel',booking})} onDiscover={()=>navigate('events')}/>}
      {view==='admin'&&user.role==='admin'&&<Admin api={api} version={version} onAction={setAction}/>}
    </main>
    <footer className="site-footer"><span>© EventEase · Make time for good things.</span><span>EVENT TICKETING / INCUBYTE KATA</span></footer>
    {action&&<Actions key={action.type+String(action.event?.id||action.booking?.id||'new')} action={action} api={api} onClose={closeAction} onSuccess={onSuccess}/>}
    {toast&&<div className="toast" role="status"><span className="toast-icon"><Icon name="check"/></span><span>{toast}</span><button className="icon-btn" aria-label="Dismiss notification" onClick={()=>setToast('')}><Icon name="close" size={16}/></button></div>}
  </div>;
}
