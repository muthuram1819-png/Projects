import { useEffect, useMemo, useState } from 'react'
import { api, clearSession, getSession, saveSession } from './api'
import { ShieldCheck, GraduationCap, LogOut, PlusCircle, ClipboardList, Search, RefreshCw, CheckCircle2, Clock3, AlertCircle, Menu, X } from 'lucide-react'

const statuses = ['SUBMITTED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED']
const categories = ['HOSTEL', 'ACADEMICS', 'TRANSPORT', 'CANTEEN', 'LIBRARY', 'INFRASTRUCTURE', 'OTHER']
const pretty = (s='') => s.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase())

function Auth({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name:'', email:'', password:'', department:'CSE' })
  const [busy, setBusy] = useState(false); const [error, setError] = useState('')
  const change = e => setForm({...form, [e.target.name]:e.target.value})
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true)
    try {
      const data = await api(`/api/auth/${mode}`, { method:'POST', body:JSON.stringify(form) })
      saveSession(data); onAuth(data)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <div className="auth-shell">
    <div className="auth-aside"><div className="brand large"><span className="brand-icon"><ShieldCheck/></span><span>CampusCare</span></div>
      <div className="aside-copy"><p className="eyebrow">YOUR VOICE MATTERS</p><h1>A better campus starts with being heard.</h1><p>One place to report concerns, follow progress and build a better student experience.</p></div>
      <div className="aside-foot">A transparent and accountable campus community.</div>
    </div>
    <div className="auth-main"><form className="auth-card" onSubmit={submit}>
      <div className="mobile-brand brand"><span className="brand-icon"><ShieldCheck/></span> CampusCare</div>
      <p className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</p><h2>{mode === 'login' ? 'Sign in to your account' : 'Create your student account'}</h2><p className="muted">{mode === 'login' ? 'Enter your details to continue to your portal.' : 'Use your college details to register.'}</p>
      {mode === 'register' && <><label>Full name<input name="name" value={form.name} onChange={change} placeholder="Your full name" required minLength="2"/></label><label>Department<select name="department" value={form.department} onChange={change}>{['CSE','IT','ECE','EEE','MECH','CIVIL','AIDS','OTHER'].map(x=><option key={x}>{x}</option>)}</select></label></>}
      <label>College email<input type="email" name="email" value={form.email} onChange={change} placeholder="you@college.edu" required/></label>
      <label>Password<input type="password" name="password" value={form.password} onChange={change} placeholder="At least 8 characters" required minLength="8"/></label>
      {error && <div className="alert error">{error}</div>}
      <button className="btn primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
      <p className="switch-auth">{mode === 'login' ? "Don't have an account?" : 'Already registered?'} <button type="button" className="link" onClick={()=>{setMode(mode==='login'?'register':'login');setError('')}}>{mode==='login'?'Create account':'Sign in'}</button></p>
      <p className="auth-note">Admin accounts are created by the system administrator.</p>
    </form></div>
  </div>
}

function App() {
 const [user,setUser]=useState(()=>getSession()); const [page,setPage]=useState('home')
 const [items,setItems]=useState([]); const [loading,setLoading]=useState(false); const [notice,setNotice]=useState('')
 const [form,setForm]=useState({title:'',description:'',category:'HOSTEL'})
 const [filter,setFilter]=useState('ALL'); const [search,setSearch]=useState('')
 const [edit,setEdit]=useState({}); const [mobileOpen,setMobileOpen]=useState(false)
 const isAdmin=user?.role==='ADMIN'
 useEffect(()=>{if(user) loadItems()},[user])
 async function loadItems(){
  setLoading(true);setNotice('')
  try {const data=await api(isAdmin?'/api/admin/grievances':'/api/grievances/my');setItems(data)}
  catch(e){setNotice(e.message)} finally{setLoading(false)}
 }
 function logout(){clearSession();setUser(null);setItems([]);setPage('home')}
 async function submitGrievance(e){
  e.preventDefault();setNotice('')
  try{await api('/api/grievances',{method:'POST',body:JSON.stringify(form)});setForm({title:'',description:'',category:'HOSTEL'});setNotice('Your grievance has been submitted successfully.');setPage('my');loadItems()}
  catch(e){setNotice(e.message)}
 }
 async function updateStatus(id){
  const value=edit[id]||{};if(!value.status){setNotice('Choose a status before saving.');return}
  try{await api(`/api/admin/grievances/${id}/status`,{method:'PUT',body:JSON.stringify({status:value.status,adminRemarks:value.adminRemarks||''})});setNotice(`Grievance #${id} updated.`);loadItems()}
  catch(e){setNotice(e.message)}
 }
 const filtered=useMemo(()=>items.filter(x=>(filter==='ALL'||x.status===filter)&&(`${x.title} ${x.studentName||''} ${x.category} ${x.id}`).toLowerCase().includes(search.toLowerCase())),[items,filter,search])
 const counts=useMemo(()=>({total:items.length,submitted:items.filter(x=>x.status==='SUBMITTED').length,progress:items.filter(x=>x.status==='IN_PROGRESS').length,resolved:items.filter(x=>x.status==='RESOLVED').length}),[items])
 if(!user)return <Auth onAuth={setUser}/>
 const nav=[{id:'home',label:'Overview',icon:ClipboardList},{id:isAdmin?'manage':'submit',label:isAdmin?'Manage grievances':'Submit grievance',icon:PlusCircle},{id:isAdmin?'manage':'my',label:isAdmin?'All submissions':'My grievances',icon:ClipboardList}]
 return <div className="app-shell">
  <aside className={`sidebar ${mobileOpen?'open':''}`}><div className="brand"><span className="brand-icon"><ShieldCheck/></span> CampusCare</div><div className="side-label">WORKSPACE</div>
   {nav.map(n=><button key={n.id+n.label} className={`nav-item ${page===n.id?'active':''}`} onClick={()=>{setPage(n.id);setMobileOpen(false);setNotice('')}}><n.icon size={18}/>{n.label}</button>)}
   <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div><strong>{user.name}</strong><small>{pretty(user.role)} · {user.department}</small></div></div><button className="nav-item logout" onClick={logout}><LogOut size={18}/> Sign out</button></div>
  </aside>
  <main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)}>{mobileOpen?<X/>:<Menu/>}</button><div><span className="top-kicker">COLLEGE GRIEVANCE PORTAL</span><strong>{isAdmin?'Administration':'Student workspace'}</strong></div><div className="top-actions"><span className="role-pill">{pretty(user.role)}</span><button className="icon-btn" onClick={loadItems} title="Refresh"><RefreshCw size={17}/></button></div></header>
   <section className="content">
    <div className="page-heading"><div><p className="eyebrow">{isAdmin?'ADMINISTRATION':'YOUR CAMPUS, YOUR VOICE'}</p><h1>{page==='submit'?'Submit a grievance':page==='my'?'My grievances':page==='manage'?'Grievance management': 'Good to see you, '+user.name.split(' ')[0]}</h1><p className="muted">{page==='submit'?'Tell us what needs attention. We will make sure it reaches the right team.':page==='my'?'Follow the progress of the concerns you have submitted.':page==='manage'?'Review student concerns and keep everyone informed.':'Here is an overview of your grievance activity.'}</p></div></div>
    {notice && <div className={`alert ${notice.toLowerCase().includes('success')||notice.toLowerCase().includes('updated')?'success':'info'}`}>{notice}<button onClick={()=>setNotice('')}>×</button></div>}
    {page==='home' && <><div className="stats-grid"><Stat icon={<ClipboardList/>} label="Total grievances" value={counts.total} tone="blue"/><Stat icon={<Clock3/>} label="Awaiting review" value={counts.submitted} tone="amber"/><Stat icon={<AlertCircle/>} label="In progress" value={counts.progress} tone="violet"/><Stat icon={<CheckCircle2/>} label="Resolved" value={counts.resolved} tone="green"/></div>
      <div className="panel welcome-panel"><div><p className="eyebrow">CAMPUSCARE PORTAL</p><h2>{isAdmin?'Manage concerns. Improve campus.':'Every concern deserves attention.'}</h2><p>{isAdmin?'Review incoming grievances, update their status and leave clear remarks for students.':'Submit a concern and stay updated as the college team works on it.'}</p><button className="btn primary" onClick={()=>setPage(isAdmin?'manage':'submit')}>{isAdmin?'Review grievances':'Submit a grievance'}</button></div><div className="welcome-art"><ShieldCheck size={100}/></div></div>
      <GrievanceTable items={filtered.slice(0,5)} isAdmin={isAdmin} edit={edit} setEdit={setEdit} updateStatus={updateStatus} compact/>
    </>}
    {page==='submit' && <div className="panel form-panel"><div className="panel-title"><div><h2>Grievance details</h2><p className="muted">Please provide enough detail so the issue can be understood.</p></div></div><form onSubmit={submitGrievance}><label>Subject<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Hostel drinking water issue" required minLength="4" maxLength="120"/></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c} value={c}>{pretty(c)}</option>)}</select></label><label>Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe the issue, where it happens and when you noticed it…" required minLength="10" rows="6"/></label><div className="form-footer"><span className="muted small">Your submission will be marked as Submitted.</span><button className="btn primary">Submit grievance</button></div></form></div>}
    {(page==='my'||page==='manage') && <><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by title, category or ID…"/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="ALL">All statuses</option>{statuses.map(s=><option key={s} value={s}>{pretty(s)}</option>)}</select><button className="btn secondary" onClick={loadItems}><RefreshCw size={16}/> Refresh</button></div><GrievanceTable items={filtered} isAdmin={isAdmin} edit={edit} setEdit={setEdit} updateStatus={updateStatus} loading={loading}/></>}
   </section>
  </main>
 </div>
}
function Stat({icon,label,value,tone}){return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><p>{label}</p><strong>{value}</strong></div></div>}
function GrievanceTable({items,isAdmin,edit,setEdit,updateStatus,loading,compact=false}){
 return <div className="panel table-panel"><div className="panel-title"><div><h2>{isAdmin?'Student submissions':'Recent submissions'}</h2><p className="muted">{compact?'Latest activity':'All matching grievances'}</p></div></div>
 {loading?<div className="empty"><RefreshCw className="spin"/> Loading grievances…</div>:items.length===0?<div className="empty"><ClipboardList size={30}/><strong>No grievances found</strong><span>New submissions will appear here.</span></div>:
 <div className="grievance-list">{items.map(g=><article className="grievance-row" key={g.id}><div className="grievance-main"><div className="grievance-top"><span className="case-id">CASE #{g.id}</span><span className={`status status-${g.status.toLowerCase()}`}>{pretty(g.status)}</span></div><h3>{g.title}</h3><p>{g.description}</p><div className="meta"><span>{pretty(g.category)}</span><span>·</span><span>{g.studentName||'You'}{g.department?` · ${g.department}`:''}</span><span>·</span><span>{g.createdAt?new Date(g.createdAt).toLocaleDateString():''}</span></div>{g.adminRemarks&&<div className="remarks"><strong>Admin remarks:</strong> {g.adminRemarks}</div>}</div>
 {isAdmin&&<div className="admin-edit"><select value={edit[g.id]?.status||g.status} onChange={e=>setEdit({...edit,[g.id]:{...edit[g.id],status:e.target.value}})}>{statuses.map(s=><option key={s} value={s}>{pretty(s)}</option>)}</select><input placeholder="Add admin remarks…" value={edit[g.id]?.adminRemarks??g.adminRemarks??''} onChange={e=>setEdit({...edit,[g.id]:{...edit[g.id],adminRemarks:e.target.value}})}/><button className="btn small-btn primary" onClick={()=>updateStatus(g.id)}>Save update</button></div>}
 </article>)}</div>}
 </div>
}
export default App
