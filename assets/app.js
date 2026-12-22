const menuBtn=document.getElementById('menuBtn');const nav=document.getElementById('nav');menuBtn.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');}));

// Search the visible category and guide cards without sending data anywhere.
const siteSearch=document.getElementById('siteSearch');
const clearSearch=document.getElementById('clearSearch');
const searchStatus=document.getElementById('searchStatus');
if(siteSearch){
  const searchableCards=[...document.querySelectorAll('.category,.feature')];
  const runSearch=()=>{
    const query=siteSearch.value.trim().toLocaleLowerCase();
    let shown=0;
    searchableCards.forEach(card=>{
      const match=!query||card.textContent.toLocaleLowerCase().includes(query);
      card.classList.toggle('search-hidden',!match);
      if(match) shown++;
    });
    searchStatus.textContent=query?(shown?shown+' matching section'+(shown===1?'':'s')+' found.':'No matching section found. Try AI, mobile, Android or gadgets.'):'Search across our technology categories and guides.';
  };
  siteSearch.addEventListener('input',runSearch);
  clearSearch.addEventListener('click',()=>{siteSearch.value='';runSearch();siteSearch.focus();});
}

// SMART AI chat. The API key stays on the server, never in browser code.
const chatForm=document.getElementById('chatForm');
if(chatForm){
 const chatInput=document.getElementById('chatInput');
 const chatMessages=document.getElementById('chatMessages');
 const chatSend=document.getElementById('chatSend');
 const chatNote=document.getElementById('chatNote');
 const history=[];
 const addBubble=(message,who)=>{const el=document.createElement('div');el.className='chat-bubble '+(who==='user'?'user-bubble':'assistant-bubble');el.textContent=message;chatMessages.appendChild(el);chatMessages.scrollTop=chatMessages.scrollHeight;return el;};
 const addGrounding=(bubble,data)=>{
  if(Array.isArray(data.sources)&&data.sources.length){
   const wrap=document.createElement('div');wrap.className='chat-sources';
   const heading=document.createElement('strong');heading.textContent='Sources';wrap.appendChild(heading);
   const list=document.createElement('ol');
   data.sources.forEach(source=>{if(!source.url||!(source.url.startsWith("https://")||source.url.startsWith("http://")))return;const li=document.createElement('li');const link=document.createElement('a');link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=source.title||'Web source';li.appendChild(link);list.appendChild(li);});
   if(list.children.length){wrap.appendChild(list);bubble.appendChild(wrap);}
  }
  if(typeof data.searchSuggestionsHtml==='string'&&data.searchSuggestionsHtml.trim()){
   const frame=document.createElement('iframe');frame.className='google-search-suggestions';frame.title='Google Search suggestions';frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');frame.referrerPolicy='no-referrer';frame.srcdoc='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0">'+data.searchSuggestionsHtml+'</body></html>';bubble.appendChild(frame);
  }
 };
 chatForm.addEventListener('submit',async event=>{
  event.preventDefault();const message=chatInput.value.trim();if(!message)return;
  addBubble(message,'user');history.push({role:'user',content:message});chatInput.value='';chatSend.disabled=true;chatNote.textContent='SMART AI is thinking…';
  const pending=addBubble('Thinking…','assistant');
  try{const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history.slice(-10)})});const data=await response.json();if(!response.ok)throw new Error((data.error||'AI service is not ready yet.')+(data.providerStatus?' (HTTP '+data.providerStatus+')':'')+(data.detail?' — '+data.detail:''));pending.textContent=data.reply||'I could not prepare an answer. Please try again.';addGrounding(pending,data);history.push({role:'assistant',content:pending.textContent});}
  catch(error){pending.textContent=error.message.includes('Failed to fetch')?'I can’t connect to the AI service right now. Please try again later.':error.message;history.pop();}
  finally{chatSend.disabled=false;chatNote.textContent='Please don’t share passwords or private information.';chatInput.focus();chatMessages.scrollTop=chatMessages.scrollHeight;}
 });
}
