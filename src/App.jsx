import { useState, useEffect } from 'react'
import { NavLink, Link, Routes, Route, useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { Heart, Home, Compass, Map, Settings as Cog } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { DESTINATIONS as DS, EXPENSE, STARTER } from './data'
import { useStore, uid, days, dayDate, money, isValid, empty } from './store'
import { Form, Editor } from './ui'

const f=(name,label,extra={})=>({name,label,...extra})
const tripFields=[f('name','Trip name'),f('destination','Destination'),f('start','Start date',{type:'date'}),f('end','End date',{type:'date'}),
 f('travelers','Travelers',{type:'number',min:1}),f('budget','Estimated budget',{type:'number',min:0}),
 f('currency','Currency',{options:['USD','EUR','UZS','GBP','JPY']}),f('notes','Notes',{optional:true})]
const checkTrip=v=>v.end<v.start?'End date must be on or after the start date.':days(v)>90?'Trips can be up to 90 days.':
 !Number.isInteger(+v.travelers)||+v.travelers<1?'Travelers must be a whole number, 1 or more.':+v.budget<0?'Budget cannot be negative.':''

function Card({d,state,set}){
 const on=state.favorites.includes(d.id)
 return <article className="card">
  <Link to={`/explore/${d.id}`} className="photo" style={{backgroundImage:`url(/images/${d.id}.jpg),linear-gradient(135deg,#12355b,#2a9d8f)`}} aria-label={d.name}/>
  <h3>{d.name}, {d.country}</h3><p>{d.text}</p><p className="muted">{d.style}, about ${d.daily} a day (sample)</p>
  <button className="ghost" aria-pressed={on} onClick={()=>set(s=>({...s,favorites:on?s.favorites.filter(x=>x!==d.id):[...s.favorites,d.id]}))}>
   <Heart size={16} fill={on?'currentColor':'none'}/> {on?'Saved':'Save'}</button></article>
}
const Grid=({list,...p})=><div className="grid">{list.map(d=><Card key={d.id} d={d} {...p}/>)}</div>

function Explore(p){
 const [q,setQ]=useState(''),[country,setC]=useState(''),[style,setS]=useState(''),[max,setM]=useState('')
 const list=DS.filter(d=>d.name.toLowerCase().includes(q.toLowerCase())&&(!country||d.country===country)&&(!style||d.style===style)&&(!max||d.daily<=max))
 const pick=(label,val,on,opts)=><label>{label}<select value={val} onChange={e=>on(e.target.value)}><option value="">Any</option>{opts.map(o=><option key={o}>{o}</option>)}</select></label>
 return <><h1>Explore destinations</h1><p className="muted">Curated sample data.</p>
  <div className="panel form"><label>Search<input value={q} onChange={e=>setQ(e.target.value)}/></label>
   {pick('Country',country,setC,[...new Set(DS.map(d=>d.country))])}{pick('Style',style,setS,[...new Set(DS.map(d=>d.style))])}{pick('Max USD per day',max,setM,[60,100,150,250])}</div>
  {list.length?<Grid list={list} {...p}/>:<p className="empty">No matches. Clear a filter to see more.</p>}</>
}
function Destination(p){
 const {id}=useParams(),d=DS.find(x=>x.id===id)
 useEffect(()=>{if(d)p.set(s=>({...s,recent:[id,...s.recent.filter(x=>x!==id)].slice(0,3)}))},[id])
 if(!d)return <NotFound/>
 return <><h1>{d.name}</h1><Grid list={[d]} {...p}/><Link className="btn" to={`/trips?to=${d.name}`}>Plan a trip here</Link></>
}
function Dashboard(p){
 const {trips,favorites,recent}=p.state,today=new Date().toLocaleDateString('en-CA')
 const next=trips.filter(t=>t.end>=today).sort((a,b)=>a.start.localeCompare(b.start))
 const totals=trips.reduce((o,t)=>({...o,[t.currency]:(o[t.currency]||0)+ +t.budget}),{})
 return <><header className="hero"><h1>Where to next?</h1><Link className="btn" to="/trips">Create a trip</Link></header>
  <div className="stats"><div className="panel">Planned trips<strong>{trips.length}</strong></div>
   <div className="panel">Total budget<strong>{Object.entries(totals).map(([c,n])=>money(n,c)).join(' + ')||'None yet'}</strong></div></div>
  <h2>Upcoming trips</h2>{next.length?next.map(t=><Link key={t.id} className="row" to={`/trips/${t.id}`}>{t.name}, {t.start}</Link>):<p className="empty">No upcoming trips. Create one to start planning.</p>}
  <h2>Saved and recently viewed</h2><Grid list={DS.filter(d=>favorites.includes(d.id)||recent.includes(d.id))} {...p}/></>
}
function Trips({state,set}){
 const go=useNavigate(),[query]=useSearchParams()
 const copy=t=>({...structuredClone(t),id:uid(),name:`${t.name} (copy)`})
 return <><h1>My trips</h1>
  <Form fields={tripFields} initial={{travelers:1,currency:'USD',destination:query.get('to')||'',name:'',start:'',end:'',budget:'',notes:''}} check={checkTrip} label="Create trip"
   onSave={v=>{const id=uid();set(s=>({...s,trips:[...s.trips,{...v,id,activities:[],expenses:[],packing:[]}]}));go(`/trips/${id}`)}}/>
  {!state.trips.length&&<p className="empty">No trips yet.</p>}
  {state.trips.map(t=><div className="row" key={t.id}><Link to={`/trips/${t.id}`}>{t.name}: {t.destination}, {days(t)} days</Link>
   <button className="ghost" onClick={()=>set(s=>({...s,trips:[...s.trips,copy(t)]}))}>Duplicate</button>
   <button className="ghost" onClick={()=>confirm('Delete this trip?')&&set(s=>({...s,trips:s.trips.filter(x=>x.id!==t.id)}))}>Delete</button></div>)}</>
}
function Trip({state,set}){
 const {id,tab='overview'}=useParams(),t=state.trips.find(x=>x.id===id)
 if(!t)return <NotFound/>
 const patch=p=>set(s=>({...s,trips:s.trips.map(x=>x.id===id?{...x,...p}:x)}))
 const spent=t.expenses.reduce((n,e)=>n+ +e.amount,0),left=t.budget-spent
 const packed=t.packing.filter(i=>i.done).length
 const chart=EXPENSE.map(name=>({name,value:t.expenses.filter(e=>e.category===name).reduce((n,e)=>n+ +e.amount,0)})).filter(x=>x.value)
 const acts=[...t.activities].sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time))
 const dates=Array.from({length:days(t)},(_,i)=>dayDate(t,i))
 return <><h1>{t.name}</h1><p>{t.destination}, {t.start} to {t.end}, {days(t)} days, {t.travelers} travelers</p>
  <nav className="tabs">{['overview','itinerary','budget','packing'].map(x=><NavLink key={x} end to={`/trips/${id}${x==='overview'?'':'/'+x}`}>{x}</NavLink>)}</nav>
  {tab==='overview'&&<Form key={id} fields={tripFields} initial={t} label="Save trip" onSave={patch}
    check={v=>checkTrip(v)||(t.activities.some(a=>a.day<v.start||a.day>v.end)?'Move or delete activities outside these dates first.':'')}/>}
  {tab==='itinerary'&&<><p>{acts.length} planned activities</p><Editor key={id} noun="activity" newId={uid} items={acts} onChange={activities=>patch({activities})}
    fields={[f('day','Day',{options:dates}),f('time','Time',{type:'time'}),f('title','Title'),f('location','Location'),f('category','Category',{options:['Sightseeing','Food','Transport','Other']}),f('notes','Notes',{optional:true})]}
    render={a=><><strong>{a.day} {a.time} {a.title}</strong><br/>{a.location}, {a.category}. {a.notes}</>}/></>}
  {tab==='budget'&&<><div className="stats">{[['Budget',+t.budget],['Spent',spent],['Remaining',left]].map(([k,n])=><div className="panel" key={k}>{k}<strong>{money(n,t.currency)}</strong></div>)}</div>
    {left<0&&<p role="alert" className="error">Expenses are {money(-left,t.currency)} over budget.</p>}
    {!!chart.length&&<ResponsiveContainer width="100%" height={260}><PieChart><Pie data={chart} dataKey="value" innerRadius={55}>{chart.map(c=><Cell key={c.name} fill={['#12355b','#3a86c8','#2a9d8f','#8ecae6','#e9a23b','#7b8794'][EXPENSE.indexOf(c.name)]}/>)}</Pie><Tooltip formatter={n=>money(n,t.currency)}/><Legend/></PieChart></ResponsiveContainer>}
    <Editor key={id} noun="expense" newId={uid} items={t.expenses} onChange={expenses=>patch({expenses})} check={v=>+v.amount>0?'':'Amount must be above 0.'}
    fields={[f('title','Description'),f('amount',`Amount (${t.currency})`,{type:'number',min:0}),f('category','Category',{options:EXPENSE})]}
    render={e=><>{e.title}, {e.category}: <strong>{money(e.amount,t.currency)}</strong></>}/></>}
  {tab==='packing'&&<><p>{t.packing.length?Math.round(packed/t.packing.length*100):0}% packed</p><progress value={packed} max={t.packing.length||1}/>
    {!t.packing.length&&<button onClick={()=>patch({packing:STARTER.map(([title,category])=>({id:uid(),title,category}))})}>Use starter list</button>}
    <Editor key={id} noun="item" newId={uid} items={[...t.packing].sort((a,b)=>a.category.localeCompare(b.category))} onChange={packing=>patch({packing})}
    fields={[f('title','Item'),f('category','Category',{options:['Documents','Clothing','Toiletries','Electronics','Other']})]}
    render={i=><label className="check"><input type="checkbox" checked={!!i.done} onChange={()=>patch({packing:t.packing.map(x=>x.id===i.id?{...x,done:!x.done}:x)})}/>{i.title} ({i.category})</label>}/></>}</>
}
function Settings({state,set}){
 const [msg,setMsg]=useState('')
 const save=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.download='tripmate.json';a.click();URL.revokeObjectURL(a.href)}
 const load=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return
  try{const data=JSON.parse(await file.text());if(!isValid(data))throw 0;if(confirm('Replace current data?')){set(data);setMsg('Data imported.')}}catch{setMsg('This is not a valid TripMate export.')}}
 return <><h1>Settings</h1><p>Data stays in this browser only. There is no account or cloud sync.</p>
  <button onClick={save}>Export JSON</button><label>Import JSON<input type="file" accept=".json" onChange={load}/></label>
  <button className="ghost" onClick={()=>confirm('Delete all local data?')&&set(empty)}>Reset data</button><p role="status">{msg}</p></>
}
const NotFound=()=><><h1>Page not found</h1><Link to="/">Back to dashboard</Link></>

export default function App(){
 const [state,set]=useStore(),p={state,set}
 return <><nav className="side"><b>TripMate</b>{[['/',Home,'Dashboard'],['/explore',Compass,'Explore'],['/trips',Map,'My trips'],['/favorites',Heart,'Favorites'],['/settings',Cog,'Settings']].map(([to,I,l])=><NavLink key={to} to={to} end={to==='/'}><I size={18}/><span>{l}</span></NavLink>)}</nav>
  <main><Routes><Route path="/" element={<Dashboard {...p}/>}/><Route path="/explore" element={<Explore {...p}/>}/><Route path="/explore/:id" element={<Destination {...p}/>}/>
   <Route path="/trips" element={<Trips {...p}/>}/><Route path="/trips/:id/:tab?" element={<Trip {...p}/>}/>
   <Route path="/favorites" element={<><h1>Favorites</h1>{state.favorites.length?<Grid list={DS.filter(d=>state.favorites.includes(d.id))} {...p}/>:<p className="empty">Nothing saved yet. Explore destinations and tap Save.</p>}</>}/>
   <Route path="/settings" element={<Settings {...p}/>}/><Route path="*" element={<NotFound/>}/></Routes></main></>
}
