const form=document.getElementById('form'), message=document.getElementById('message');
const statusEl=document.getElementById('status'), statusBox=document.getElementById('statusBox');
const loginPanel=document.getElementById('loginPanel'), dashboard=document.getElementById('dashboard');
const canvas=document.getElementById('graph'), ctx=canvas.getContext('2d');
let points=[], minimum=null, maximum=null, timer=null;
function setStatus(ok,text){statusEl.textContent=text;statusBox.classList.toggle('online',ok)}
function draw(){
 const w=canvas.clientWidth,h=180,dpr=window.devicePixelRatio||1;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 ctx.strokeStyle='#26384b';ctx.lineWidth=1;for(let i=0;i<4;i++){let y=12+i*48;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 if(points.length<2)return;let lo=Math.min(...points),hi=Math.max(...points);if(hi===lo){hi+=1;lo-=1}
 const pad=12;ctx.beginPath();points.forEach((v,i)=>{let x=pad+i*(w-2*pad)/(points.length-1),y=h-pad-(v-lo)/(hi-lo)*(h-2*pad);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});
 ctx.strokeStyle='#36d6c3';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.stroke();
}
function showValue(v){
 temp.textContent=Number(v).toFixed(1);points.push(Number(v));if(points.length>90)points.shift();
 minimum=minimum===null?v:Math.min(minimum,v);maximum=maximum===null?v:Math.max(maximum,v);
 document.getElementById('min').innerHTML=minimum.toFixed(1)+' <small>°C</small>';
 document.getElementById('max').innerHTML=maximum.toFixed(1)+' <small>°C</small>';draw();
 document.getElementById('updated').textContent='Laatst bijgewerkt: '+new Date().toLocaleTimeString('nl-NL');
}
async function refresh(){
 try{const r=await fetch('/api/temperature');const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||'Geen gegevens ontvangen');showValue(d.value);setStatus(true,'Online')}
 catch(e){setStatus(false,'Verbinding weg');}
}
form.addEventListener('submit',async e=>{
 e.preventDefault();const button=document.getElementById('submit');button.disabled=true;button.textContent='Bezig met verbinden...';message.textContent='Gegevens controleren bij Blynk...';
 const payload={template_id:document.getElementById('templateId').value,device_name:document.getElementById('deviceName').value,token:document.getElementById('token').value,pin:document.getElementById('pin').value,server:document.getElementById('server').value};
 try{
  const r=await fetch('/api/connect',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||'Inloggen mislukt');
  points=[];minimum=null;maximum=null;document.getElementById('pinLabel').textContent=d.pin;
  document.getElementById('deviceLabel').textContent=d.device_name||'Blynk apparaat';
  showValue(d.value);setStatus(true,'Online');loginPanel.hidden=true;dashboard.hidden=false;
  if(timer)clearInterval(timer);timer=setInterval(refresh,5000);
 }catch(err){message.textContent=err.message;setStatus(false,'Niet verbonden')}
 finally{button.disabled=false;button.textContent='Inloggen en verbinden →'}
});
document.getElementById('logout').addEventListener('click',async()=>{
 if(timer)clearInterval(timer);await fetch('/api/logout',{method:'POST'});points=[];minimum=null;maximum=null;
 dashboard.hidden=true;loginPanel.hidden=false;document.getElementById('token').value='';setStatus(false,'Uitgelogd');
});
window.addEventListener('resize',draw);draw();
