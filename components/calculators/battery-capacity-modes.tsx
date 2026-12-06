'use client';
import {useState,type ReactNode} from 'react';
import {dataCenterButton} from './data-center-input';
import {EnergyStorageCalculator} from './energy-storage-calculator';
/** The existing component and defaults stay intact; the ESS mode has independent state. */
export function BatteryCapacityModes({region,heading,children}:{region:'KR'|'US';heading:string;children:ReactNode}){
  const [mode,setMode]=useState<'legacy'|'ess'>('legacy'),en=region==='US';
  return <div data-battery-modes className="min-w-0 space-y-6"><div role="group" aria-label={en?'Battery capacity mode':'배터리 용량 계산 모드'} className="mx-auto flex max-w-4xl flex-wrap gap-3"><button type="button" data-battery-mode="legacy" aria-pressed={mode==='legacy'} className={dataCenterButton} onClick={()=>setMode('legacy')}>{en?'Existing battery capacity':'기존 배터리 용량 계산'}</button><button type="button" data-battery-mode="ess" aria-pressed={mode==='ess'} className={dataCenterButton} onClick={()=>setMode('ess')}>{en?'ESS energy storage sizing':'ESS 저장용량 산정'}</button></div>{mode==='legacy'?children:<div className="mx-auto max-w-4xl space-y-5"><h1 className="text-2xl font-semibold">{heading}</h1><p>{en?'ESS mode uses a separate nominal-energy model. Switching modes clears the previous calculation.':'ESS 모드는 별도의 공칭 에너지 모델입니다. 모드를 전환하면 이전 계산 결과를 지웁니다.'}</p><EnergyStorageCalculator kind="capacity" region={region}/></div>}</div>;
}
