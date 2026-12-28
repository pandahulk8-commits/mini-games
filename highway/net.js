'use strict';
// Friends over the internet. A small public matchmaking server only introduces the phones to each other;
// after that they talk directly, so the game needs no server of its own and nobody has to make an account.
// The messages follow the format of the open PeerJS library, which is what that server is for.
const NETCFG={url:'wss://0.peerjs.com/peerjs',ice:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478','turn:eu-0.turn.peerjs.com:3478?transport=tcp'],username:'peerjs',credential:'peerjsp'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]};
const NET={ws:null,id:'',token:'',want:false,host:false,links:new Map(),up:null,down:null,msg:null,bin:null,note:null};
const netRand=(n,a='ABCDEFGHJKMNPQRSTUVWXYZ23456789')=>{const u=new Uint32Array(n);crypto.getRandomValues(u);return[...u].map(v=>a[v%a.length]).join('')};
function netOpen(id){NET.id=id;NET.want=true;if(!NET.token)NET.token=netRand(12);return new Promise((ok,no)=>{
  let ws,done=false;const fin=(f,v)=>{if(!done){done=true;clearTimeout(tm);f(v)}},tm=setTimeout(()=>{fin(no,'net');try{ws.close()}catch{}},9000);
  try{ws=new WebSocket(`${NETCFG.url}?key=peerjs&id=${id}&token=${NET.token}&version=1.5.5`)}catch{fin(no,'net');return}
  NET.ws=ws;ws.onopen=()=>setTimeout(()=>fin(ok),1600);ws.onerror=()=>fin(no,'net');
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(m.type==='OPEN')fin(ok);else if(m.type==='ID-TAKEN'){fin(no,'taken')}else if(m.type==='ERROR')fin(no,'net');else netSignal(m).catch(()=>{})};
  // a phone that goes to another app drops the line; pick it up again under the same name
  ws.onclose=()=>{fin(no,'net');if(NET.ws===ws&&NET.want){clearTimeout(NET.re);NET.re=setTimeout(netAgain,1500)}}})}
const netAgain=()=>{if(NET.want&&NET.id&&(!NET.ws||NET.ws.readyState>1))netOpen(NET.id).catch(()=>{})};
const netSig=(type,dst,payload)=>{if(NET.ws?.readyState===1)NET.ws.send(JSON.stringify({type,dst,payload}))};
setInterval(()=>{if(NET.ws?.readyState===1)NET.ws.send('{"type":"HEARTBEAT"}')},5000);
addEventListener('visibilitychange',()=>{if(!document.hidden)netAgain()});
function netLink(id,k){const pc=new RTCPeerConnection({iceServers:NETCFG.ice,...(NETCFG.relay?{iceTransportPolicy:'relay'}:{})}),L={id,k,pc,a:null,b:null,up:false,cand:[],seen:performance.now(),born:performance.now()};
  pc.onicecandidate=e=>{if(e.candidate?.candidate)netSig('CANDIDATE',id,{candidate:e.candidate.toJSON(),type:'data',connectionId:'dc_'+k})};pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')netDrop(L)};return L}
function netChan(L,c){c.binaryType='arraybuffer';if(c.label==='b'){L.b=c;c.onmessage=e=>{L.seen=performance.now();if(e.data instanceof ArrayBuffer&&e.data.byteLength<400&&e.data.byteLength%4===0)NET.bin?.(L,new Float32Array(e.data))};return}
  L.a=c;const open=()=>{if(L.up)return;L.up=true;L.seen=performance.now();NET.up?.(L)};c.onopen=open;if(c.readyState==='open')open();c.onclose=()=>netDrop(L);
  c.onmessage=e=>{L.seen=performance.now();if(typeof e.data!=='string'||e.data.length>6000)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m&&typeof m==='object')NET.msg?.(L,m)}}
function netDrop(L){if(L.gone)return;L.gone=true;if(NET.links.get(L.id)===L)NET.links.delete(L.id);try{L.pc.close()}catch{}if(L.up)NET.down?.(L)}
const netSend=(L,m)=>{if(L?.a?.readyState==='open')try{L.a.send(JSON.stringify(m))}catch{}},netFast=(L,f)=>{if(L?.b?.readyState==='open'&&L.b.bufferedAmount<8000)try{L.b.send(f)}catch{}};
const netCands=async L=>{for(const c of L.cand.splice(0))try{await L.pc.addIceCandidate(c)}catch{}};
async function netSignal(m){const p=m.payload||{},L=NET.links.get(m.src),k=String(p.connectionId||'').slice(3,40);
  // the host's page was closed by the phone and is open again: do not wait for the old line to run dry, knock at once
  if(p.back){if(L&&!NET.host)netDrop(L);return}
  if(m.type==='OFFER'){if(!NET.host||!p.sdp||typeof m.src!=='string')return;if(L){if(L.k===k)return;netDrop(L)}if(NET.links.size>8)return;const N=netLink(m.src,k);NET.links.set(m.src,N);N.pc.ondatachannel=e=>netChan(N,e.channel);await N.pc.setRemoteDescription(p.sdp);await netCands(N);await N.pc.setLocalDescription(await N.pc.createAnswer());netSig('ANSWER',m.src,{sdp:N.pc.localDescription.toJSON(),type:'data',connectionId:'dc_'+k});return}
  if(m.type==='EXPIRE'){NET.gone=performance.now();NET.note?.('wait');return}
  if(!L||k!==L.k)return;if(m.type==='ANSWER'){if(L.pc.signalingState!=='have-local-offer')return;await L.pc.setRemoteDescription(p.sdp);await netCands(L);NET.note?.('near')}else if(m.type==='CANDIDATE'&&p.candidate){if(L.pc.remoteDescription)try{await L.pc.addIceCandidate(p.candidate)}catch{}else L.cand.push(p.candidate)}}
// knock on the host's door until they answer: they may be in another app sending the link just now
async function netJoin(host){const t0=performance.now(),mine=NET.try_=netRand(6);let L=null;const wait=ms=>new Promise(r=>setTimeout(r,ms)),live=()=>NET.try_===mine&&NET.want;
  while(live()){if(performance.now()-t0>75000){if(L)netDrop(L);throw NET.met?'link':'nobody'}
    if(!L||L.gone||L.pc.signalingState==='stable'&&performance.now()-L.said>16000){if(L&&!L.gone)netDrop(L);L=netLink(host,netRand(6));NET.links.set(host,L);netChan(L,L.pc.createDataChannel('a'));netChan(L,L.pc.createDataChannel('b',{ordered:false,maxRetransmits:0}));await L.pc.setLocalDescription(await L.pc.createOffer())}
    if(L.pc.signalingState!=='have-local-offer')NET.met=true;else if(!L.said||NET.gone>L.said||performance.now()-L.said>11000){L.said=performance.now();netSig('OFFER',host,{sdp:L.pc.localDescription.toJSON(),type:'data',connectionId:'dc_'+L.k,label:'dc_'+L.k,reliable:true,serialization:'json'})}
    for(let i=0;i<8&&live();i++){if(L.up)return L;await wait(500)}}
  throw 'stop'}
function netClose(){NET.want=false;setTimeout(rlClose,600);NET.try_='';NET.met=false;clearTimeout(NET.re);const l=[...NET.links.values()];NET.links.clear();for(const L of l){L.up=false;setTimeout(()=>netDrop(L),250)}const w=NET.ws;NET.ws=null;NET.id='';NET.token='';NET.host=false;setTimeout(()=>{try{w?.close()}catch{}},300)}

// ---------- the second way: through a Firebase database ----------
// Some networks, mobile data above all, do not let two phones talk directly. Then everything goes through a small free
// database in the middle. Reliable messages are numbered notes; positions are one line that is overwritten ten times a second.
NETCFG.fb='';
const RL={room:'',es:[],host:false,links:new Map(),me:null,out:{},at:0,timer:0,fly:0};
const rlUrl=(p,q='')=>`${NETCFG.fb.replace(/\/+$/,'')}/rooms/${RL.room}${p}.json${q}`,rlWait=ms=>new Promise(r=>setTimeout(r,ms));
const rlPost=(p,v,how='PUT',o={})=>fetch(rlUrl(p,`?print=silent&x-http-method-override=${how}`),{method:'POST',body:JSON.stringify(v),...o});
async function rlSure(p,v){for(let i=0;i<6;i++){try{const r=await rlPost(p,v);if(r.ok)return true;if(r.status===401||r.status===403)return false}catch{}await rlWait(350*(i+1))}return false}
const rlPack=f=>[...f].slice(0,14).map(v=>+v.toFixed(3)).join(',');
function rlBeat(){if(!RL.timer)RL.timer=setTimeout(()=>{RL.timer=0;if(!RL.room||RL.fly>4)return;RL.at=performance.now();const v=RL.host?Object.values(RL.out).join('|'):RL.me?.last;if(!v)return;RL.out={};RL.fly++;rlPost(RL.host?'/b':`/i/${RL.me.gid}/b`,v).catch(()=>{}).finally(()=>RL.fly--)},max(0,100-(performance.now()-RL.at)))}
function rlLink(gid,side){const L={id:'r'+gid,gid,relay:1,up:false,seen:performance.now(),n:0,next:0,hold:{},last:'',pc:{close(){}}};L.a={readyState:'open',send(s){rlSure(`/${side}/${gid}/m/m${String(L.n++).padStart(6,'0')}`,s)}};L.b={readyState:'open',bufferedAmount:0,send(f){if(side==='o')RL.out[f[0]]=rlPack(f);else L.last=rlPack(f);rlBeat()}};return L}
// notes can arrive in any order: read them by their number
function rlNote(L,key,s){const n=parseInt(String(key).slice(1),10);if(!(n>=L.next)||typeof s!=='string'||s.length>6000)return;L.hold[n]=s;while(L.hold[L.next]!==undefined&&!L.gone){const t=L.hold[L.next];delete L.hold[L.next++];L.seen=performance.now();let m;try{m=JSON.parse(t)}catch{continue}if(m&&typeof m==='object'){if(m.t==='yo')L.yo?.();else NET.msg?.(L,m)}}}
function rlState(L,s){if(typeof s!=='string'||s.length>1200)return;L.seen=performance.now();for(const x of s.split('|')){const f=new Float32Array(16),v=x.split(',').map(Number);if(v.length<13||v.some(n=>!Number.isFinite(n)))continue;f.set(v.slice(0,16));NET.bin?.(L,f)}}
function rlOpen(p,fn){const e=new EventSource(rlUrl(p)),on=ev=>{let d;try{d=JSON.parse(ev.data)}catch{return}if(d&&typeof d.path==='string')fn(d.path.split('/').filter(Boolean),d.data,ev.type)};e.addEventListener('put',on);e.addEventListener('patch',on);RL.es.push(e);return e}
const rlLeaf=(q,d,deep,fn)=>{if(d===null||d===undefined)return;if(typeof d==='object'&&q.length<deep)for(const k of Object.keys(d).sort())rlLeaf([...q,k],d[k],deep,fn);else fn(q,d)};
async function rlHost(code){if(!NETCFG.fb)return;rlClose();RL.room=code;RL.host=true;try{await rlPost('',null,'DELETE')}catch{}if(RL.room!==code)return;
  rlOpen('/i',(q,d)=>rlLeaf(q,d,3,([g,k,n],v)=>{let L=RL.links.get(g);if(!L){if(RL.links.size>24||k!=='m')return;L=rlLink(g,'o');RL.links.set(g,L);NET.links.set(L.id,L);L.up=true;L.yo=()=>L.a.send('{"t":"yo"}');NET.up?.(L)}if(L.gone)return;if(k==='b')rlState(L,v);else if(k==='m')rlNote(L,n,v)}))}
async function rlJoin(code){rlClose();RL.room=code;RL.host=false;const L=RL.me=rlLink(netRand(10),'i');return new Promise((ok,no)=>{const t=setTimeout(()=>{if(RL.me===L)rlClose();no('nobody')},22000);L.yo=()=>{clearTimeout(t);if(RL.me!==L)return no('stop');L.up=true;NET.links.set(L.id,L);ok(L)};
  rlOpen('/o/'+L.gid,(q,d)=>rlLeaf(q,d,2,([k,n],v)=>k==='m'&&rlNote(L,n,v)));rlOpen('/b',(q,d)=>L.up&&rlState(L,d));L.a.send('{"t":"yo"}')})}
function rlClose(){const r=RL.room;if(r&&NETCFG.fb){if(RL.host)rlPost('',null,'DELETE',{keepalive:true}).catch(()=>{});else if(RL.me)rlPost('/i/'+RL.me.gid,null,'DELETE',{keepalive:true}).catch(()=>{})}for(const e of RL.es)e.close();clearTimeout(RL.timer);Object.assign(RL,{room:'',es:[],host:false,links:new Map(),me:null,out:{},timer:0,fly:0})}
addEventListener('pagehide',()=>{if(RL.room&&RL.host)rlClose()});
// try the direct way first; when it takes too long, go through the database as well and keep whichever answers
async function netReach(peer,code,direct){const live=()=>NET.want,way=[];if(direct)way.push(netJoin(peer));if(NETCFG.fb)way.push((async()=>{if(direct)await rlWait(6000);if(!live())throw'stop';NET.note?.('side');return rlJoin(code)})());
  let L;try{L=await Promise.any(way)}catch{throw!live()?'stop':NET.met?'link':'nobody'}if(L.relay){NET.try_='';for(const q of[...NET.links.values()])if(!q.relay){q.up=false;netDrop(q)}}else if(NETCFG.fb)rlClose();return L}
