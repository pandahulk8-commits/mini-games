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
function netClose(){NET.want=false;NET.try_='';NET.met=false;clearTimeout(NET.re);const l=[...NET.links.values()];NET.links.clear();for(const L of l){L.up=false;setTimeout(()=>netDrop(L),250)}const w=NET.ws;NET.ws=null;NET.id='';NET.token='';NET.host=false;setTimeout(()=>{try{w?.close()}catch{}},300)}
