'use client';
import {useId} from 'react';
export const dataCenterControl='mt-1 min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-base text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
export const dataCenterButton='inline-flex min-h-11 max-w-full items-center justify-center rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50';
export function DataCenterField({field,label,value,onChange,options,date=false,text=false,errorId,invalid=false}:{field:string;label:string;value:string;onChange:(value:string)=>void;options?:{value:string;label:string}[];date?:boolean;text?:boolean;errorId?:string;invalid?:boolean}){
  const id=useId();
  return <div className="min-w-0"><label className="text-sm font-medium" htmlFor={id}>{label}</label>{options?<select id={id} data-field={field} className={dataCenterControl} value={value} onChange={e=>onChange(e.target.value)} aria-invalid={invalid} aria-describedby={invalid?errorId:undefined}>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:<input id={id} data-field={field} className={dataCenterControl} type={date?'date':'text'} inputMode={date||text?undefined:'decimal'} value={value} onChange={e=>onChange(e.target.value)} maxLength={text?500:undefined} aria-invalid={invalid} aria-describedby={invalid?errorId:undefined}/>}</div>;
}
