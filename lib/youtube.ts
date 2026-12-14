/** Returns an ID only for supported, exact YouTube hosts and video URL shapes. */
export function youtubeVideoId(value:string):string|null {
 try {
  const url=new URL(value);
  if(url.protocol!=='https:'||url.username||url.password||url.port)return null;
  let id:string|null=null;
  if(url.hostname==='youtu.be') id=url.pathname.slice(1);
  else if(url.hostname==='youtube.com'||url.hostname==='www.youtube.com'||url.hostname==='m.youtube.com'){
   if(url.pathname==='/watch') id=url.searchParams.get('v');
   else {const match=url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)\/?$/);id=match?.[1]||null;}
  }
  return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?id:null;
 } catch { return null; }
}
