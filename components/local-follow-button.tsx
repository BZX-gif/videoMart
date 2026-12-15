'use client';
import { useSyncExternalStore } from 'react';
import { Check, Plus } from 'lucide-react';
function subscribe(callback:()=>void){window.addEventListener('storage',callback);window.addEventListener('vydeora-follow-change',callback);return()=>{window.removeEventListener('storage',callback);window.removeEventListener('vydeora-follow-change',callback)}}
function getSnapshot(handle:string){try{return window.localStorage.getItem(`vydeora-follow-${handle}`)==='1'}catch{return false}}
export function LocalFollowButton({handle}:{handle:string}){
  const following=useSyncExternalStore(subscribe,()=>getSnapshot(handle),()=>false);
  function toggle(){try{if(following)window.localStorage.removeItem(`vydeora-follow-${handle}`);else window.localStorage.setItem(`vydeora-follow-${handle}`,'1');window.dispatchEvent(new Event('vydeora-follow-change'))}catch{}}
  return <div className="vy-follow-wrap"><button className="vy-follow-button" type="button" onClick={toggle} aria-pressed={following}>{following?<Check size={15}/>:<Plus size={15}/>} {following?'Following':'Follow'}</button><small>Saved on this device only · account follows are not available yet</small></div>;
}
