import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
export function Form({fields,initial,label,onSave,check}){
 const blank=Object.fromEntries(fields.map(f=>[f.name,f.options?.[0]??'']))
 const [v,setV]=useState({...blank,...initial}),[err,setErr]=useState('')
 const submit=e=>{e.preventDefault()
  const bad=fields.find(f=>!f.optional&&!String(v[f.name]).trim())
  const msg=bad?`${bad.label} is required.`:check?.(v)
  setErr(msg||''); if(!msg){onSave(v);setV(initial?v:blank)}}
 return <form className="panel form" onSubmit={submit} noValidate>
  {fields.map(({name,label,options,optional,...p})=><label key={name}>{label}
   {options?<select value={v[name]} onChange={e=>setV({...v,[name]:e.target.value})}>{options.map(o=><option key={o}>{o}</option>)}</select>
   :<input {...p} value={v[name]} onChange={e=>setV({...v,[name]:e.target.value})}/>}</label>)}
  {err&&<p role="alert" className="error">{err}</p>}
  <button>{label}</button></form>
}
// Shared add / edit / delete list for activities, expenses and packing items
export function Editor({items,fields,onChange,render,noun,newId,check}){
 const [edit,setEdit]=useState(null)
 const save=v=>{onChange(edit?items.map(i=>i.id===edit.id?v:i):[...items,{...v,id:newId()}]);setEdit(null)}
 return <>
  <Form key={edit?.id||'new'} fields={fields} initial={edit} check={check} label={edit?`Save ${noun}`:`Add ${noun}`} onSave={save}/>
  {edit&&<button className="ghost" onClick={()=>setEdit(null)}>Cancel editing</button>}
  {!items.length&&<p className="empty">No {noun} yet. Use the form above to add one.</p>}
  <ul>{items.map(i=><li key={i.id} className="row"><div>{render(i)}</div>
   <button className="ghost" aria-label="Edit" onClick={()=>setEdit(i)}><Pencil size={16}/></button>
   <button className="ghost" aria-label="Delete" onClick={()=>{if(confirm(`Delete this ${noun}?`)){onChange(items.filter(x=>x.id!==i.id));setEdit(null)}}}><Trash2 size={16}/></button></li>)}</ul></>
}
