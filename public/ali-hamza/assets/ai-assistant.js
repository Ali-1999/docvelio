(()=>{
const $=id=>document.getElementById(id);
const launcher=$('aiRecruitLauncher'),panel=$('aiRecruitPanel'),closeBtn=$('aiRecruitClose'),form=$('aiRecruitForm'),input=$('aiRecruitInput'),messages=$('aiRecruitMessages'),send=$('aiRecruitSend'),quick=$('aiRecruitQuick');
if(!launcher||!panel||!form||!input||!messages)return;
const root=document.documentElement;
const mobile=window.matchMedia('(max-width:560px)');
const finePointer=window.matchMedia('(pointer:fine)');
let history=[],busy=false,greeted=false;

function addMessage(role,text){const node=document.createElement('div');node.className='ai-recruit-msg '+role;node.textContent=text;messages.append(node);scrollToEnd();return node;}
function scrollToEnd(){messages.scrollTop=messages.scrollHeight;}

/* Keep the sheet inside the visible area when the on-screen keyboard opens (iOS Safari and Android). */
function fitToViewport(){
 const vv=window.visualViewport;
 if(!vv||!mobile.matches||panel.hidden){root.style.removeProperty('--ai-vv-height');root.style.removeProperty('--ai-vv-top');return;}
 root.style.setProperty('--ai-vv-height',vv.height+'px');
 root.style.setProperty('--ai-vv-top',vv.offsetTop+'px');
 scrollToEnd();
}
if(window.visualViewport){visualViewport.addEventListener('resize',fitToViewport);visualViewport.addEventListener('scroll',fitToViewport);}
mobile.addEventListener?.('change',fitToViewport);

function setPanel(open){
 panel.hidden=!open;
 launcher.setAttribute('aria-expanded',String(open));
 root.classList.toggle('ai-chat-open',open&&mobile.matches);
 fitToViewport();
 if(open){
  if(!greeted){greeted=true;addMessage('assistant',"Hi! Ask me anything about Ali’s experience, skills or projects, including his SEO and Google Ads work. If you’d rather talk to him directly, WhatsApp is the quickest way.");}
  if(finePointer.matches)input.focus();else closeBtn.focus();
 }else{input.blur();launcher.focus();}
}
launcher.addEventListener('click',()=>setPanel(panel.hidden));
closeBtn.addEventListener('click',()=>setPanel(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)setPanel(false);});

function autosize(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,120)+'px';}
input.addEventListener('input',autosize);
input.addEventListener('focus',()=>setTimeout(fitToViewport,250));
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit();}});

async function sendMessage(text){
 text=text.trim();if(busy||!text)return;
 busy=true;send.disabled=true;
 if(quick)quick.hidden=true;
 history.push({role:'user',content:text});addMessage('user',text);
 const pending=addMessage('assistant pending','Thinking…');
 let answer='';
 try{
  const r=await fetch('/api/recruitment/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history.slice(-4)})});
  if(!r.ok){const d=await r.json().catch(()=>({}));throw new Error(d.error||'The assistant isn’t available right now.');}
  if(!r.body)throw new Error('This browser can’t show streamed answers.');
  const reader=r.body.getReader(),decoder=new TextDecoder();let buffer='';
  const take=line=>{if(!line.startsWith('data:'))return;const raw=line.slice(5).trim();if(!raw||raw==='[DONE]')return;try{const part=JSON.parse(raw);const token=part.response||part.output||'';if(typeof token==='string'&&token){answer+=token;pending.classList.remove('pending');pending.textContent=answer;scrollToEnd();}}catch{}};
  while(true){const {value,done}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const lines=buffer.split('\n');buffer=lines.pop()||'';lines.forEach(take);}
  take(buffer);
  if(!answer.trim())throw new Error('The assistant sent an empty answer. Try asking again.');
  history.push({role:'assistant',content:answer});
 }catch(e){
  pending.classList.remove('pending');
  pending.textContent=e.message+' You can also reach Ali on WhatsApp (+966 57 082 6521) or at alihamzasbr@gmail.com.';
 }finally{busy=false;send.disabled=false;if(finePointer.matches)input.focus();}
}
form.addEventListener('submit',e=>{e.preventDefault();const value=input.value;input.value='';autosize();sendMessage(value);});
quick?.addEventListener('click',e=>{const b=e.target.closest('button[data-question]');if(b)sendMessage(b.dataset.question);});
})();
