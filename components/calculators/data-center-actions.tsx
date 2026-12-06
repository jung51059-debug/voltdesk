'use client';
import {useState} from 'react';
import {FavoriteButton} from '@/components/ui/favorite-button';
import {dataCenterButton} from './data-center-input';
/** Share the canonical URL only. Equipment names/inputs never enter a URL or a network request. */
export function DataCenterActions({region,title,path,toolId,resultText}:{region:'KR'|'US';title:string;path:string;toolId:string;resultText:string|null}){
  const en=region==='US';const [message,setMessage]=useState('');
  async function copy(text:string){try{await navigator.clipboard.writeText(text);setMessage(en?'Copied to clipboard.':'클립보드에 복사했습니다.');}catch{setMessage(en?'Clipboard unavailable.':'클립보드를 사용할 수 없습니다.');}}
  return <div className="space-y-2"><div className="flex flex-wrap items-center gap-2"><FavoriteButton toolId={toolId} toolName={title}/><button type="button" className={dataCenterButton} disabled={!resultText} onClick={()=>{if(resultText)void copy(resultText);}}>{en?'Copy results':'결과 복사'}</button><button type="button" className={dataCenterButton} onClick={()=>void copy(new URL(path,window.location.origin).href)}>{en?'Copy page link':'공유 링크 복사'}</button></div><p className="text-sm text-muted" role="status">{message}</p></div>;
}
