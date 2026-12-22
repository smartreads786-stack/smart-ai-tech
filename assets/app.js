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
 chatForm.addEventListener('submit',async event=>{
  event.preventDefault();const message=chatInput.value.trim();if(!message)return;
  addBubble(message,'user');history.push({role:'user',content:message});chatInput.value='';chatSend.disabled=true;chatNote.textContent='SMART AI is thinking…';
  const pending=addBubble('Thinking…','assistant');
  try{const response=await fetch('api/chat.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history.slice(-10)})});const data=await response.json();if(!response.ok)throw new Error(data.error||'AI service is not ready yet.');pending.textContent=data.reply||'I could not prepare an answer. Please try again.';history.push({role:'assistant',content:pending.textContent});}
  catch(error){pending.textContent=error.message.includes('Failed to fetch')?'I can’t connect to the AI service right now. Please try again later.':error.message;history.pop();}
  finally{chatSend.disabled=false;chatNote.textContent='Please don’t share passwords or private information.';chatInput.focus();chatMessages.scrollTop=chatMessages.scrollHeight;}
 });
}
