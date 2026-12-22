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