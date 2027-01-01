import { useEffect, useState } from 'react'
const KEY='tripmate-v1'
export const empty={trips:[],favorites:[],recent:[]}
const list=['activities','expenses','packing']
export const isValid=s=>!!s&&Array.isArray(s.favorites)&&Array.isArray(s.recent)&&Array.isArray(s.trips)&&
 s.trips.every(t=>t&&t.id&&t.name&&t.start&&t.end&&list.every(k=>Array.isArray(t[k])&&t[k].every(Boolean)))
export function useStore(){
 const [state,set]=useState(()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return isValid(s)?s:empty}catch{return empty}})
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{/* storage full or blocked */}},[state])
 return [state,set]
}
export const uid=()=>crypto.randomUUID()
export const days=t=>Math.round((Date.parse(t.end)-Date.parse(t.start))/864e5)+1
export const dayDate=(t,i)=>new Date(Date.parse(t.start)+i*864e5).toISOString().slice(0,10)
export const money=(n,c)=>new Intl.NumberFormat('en-US',{style:'currency',currency:c}).format(n)
