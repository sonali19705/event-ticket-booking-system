import React, { useState } from 'react';
import { Brand, ErrorNote, Icon } from './components.jsx';
import { createApi } from './api.js';

export default function Auth({ onAuth }) {
  const [mode,setMode]=useState('login');
  const [data,setData]=useState({name:'',email:'',password:''});
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  function change(e){setData({...data,[e.target.name]:e.target.value});}
  async function submit(e){
    e.preventDefault();setBusy(true);setError('');
    try{onAuth(await createApi()('/auth/'+mode,{method:'POST',data:mode==='login'?{email:data.email,password:data.password}:data}));}
    catch(err){setError(err.message);}finally{setBusy(false);}
  }
  const toggle=()=>{setMode(mode==='login'?'register':'login');setError('');};
  return <main className="auth-layout">
    <section className="auth-visual">
      <Brand/>
      <div className="auth-story">
        <span className="eyebrow light"><span className="small-dot"/> GO OUT. MAKE MEMORIES.</span>
        <h1>Your next<br/>great <em>experience.</em></h1>
        <p>Find live music, ideas, culture and sport all in one place. Your seat is waiting.</p>
        <div className="ticket-visual"><div className="ticket-left"><span>EVENTEASE / ACCESS PASS</span><strong>THE GOOD<br/>TIMES CLUB.</strong><div className="flex gap-3 items-center"><Icon name="calendar"/> <small>ANYTIME · ANYWHERE</small></div></div><div className="ticket-right"><Icon name="ticket" size={40}/><span>ADMIT<br/>ONE</span><div className="barcode"/></div></div>
      </div>
      <span className="auth-bottom">DISCOVER · BOOK · EXPERIENCE</span>
    </section>
    <section className="auth-main">
      <div className="auth-card">
        <div className="mobile-brand"><Brand/></div>
        <span className="eyebrow"><span className="small-dot"/> YOUR EVENT PASS</span>
        <h2>{mode==='login'?'Welcome back.':'Make it a moment.'}</h2>
        <p className="muted">{mode==='login'?'Sign in to discover events and manage your bookings.':'Create an account to explore and book your next event.'}</p>
        <form className="form-stack" onSubmit={submit}>
          {mode==='register'&&<label>Full name<input name="name" value={data.name} onChange={change} required maxLength={100} autoComplete="name" placeholder="Your name"/></label>}
          <label>Email address<input name="email" type="email" value={data.email} onChange={change} required autoComplete="email" placeholder="you@example.com"/></label>
          <label>Password<input name="password" type="password" value={data.password} onChange={change} required minLength={mode==='register'?8:undefined} autoComplete={mode==='register'?'new-password':'current-password'} placeholder={mode==='register'?'At least 8 characters':'Enter your password'}/></label>
          <ErrorNote message={error}/>
          <button className="btn primary w-full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}<Icon name="arrow"/></button>
        </form>
        <p className="auth-toggle">{mode==='login'?'New to EventEase?':'Already have an account?'} <button className="link-btn" onClick={toggle}>{mode==='login'?'Create an account':'Sign in'}</button></p>
      </div>
      <p className="auth-footer">EventEase · A local event booking experience</p>
    </section>
  </main>;
}
