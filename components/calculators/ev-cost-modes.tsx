'use client';
import {useState,type ReactNode} from 'react';
import {dataCenterButton} from './data-center-input';
import {EvChargingCalculator} from './ev-charging-calculator';
export function EvCostModes({children}:{children:ReactNode}){
  const [mode,setMode]=useState<'legacy'|'session'>('legacy');
  return <div data-ev-cost-modes className="min-w-0 space-y-6"><div role="group" aria-label="Charging cost mode" className="mx-auto flex max-w-4xl flex-wrap gap-3"><button data-ev-cost-mode="legacy" type="button" aria-pressed={mode==='legacy'} className={dataCenterButton} onClick={()=>setMode('legacy')}>Existing monthly EV cost</button><button data-ev-cost-mode="session" type="button" aria-pressed={mode==='session'} className={dataCenterButton} onClick={()=>setMode('session')}>Charging session cost</button></div>{mode==='legacy'?children:<div className="mx-auto max-w-4xl space-y-5"><h1 className="text-2xl font-semibold">EV Charging Cost Calculator</h1><p>Session cost uses its own state. Switching modes clears the previous calculation.</p><EvChargingCalculator kind="ev-charging-cost" region="US"/></div>}</div>;
}
