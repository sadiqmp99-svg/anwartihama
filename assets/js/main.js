'use strict';
(function(){
  const toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('.nav-links');
  if(toggle&&nav){const close=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')};toggle.addEventListener('click',()=>{const opened=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(opened))});nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus()}});document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))close()});window.matchMedia('(min-width: 961px)').addEventListener('change',e=>{if(e.matches)close()});}
  for(const wrapper of document.querySelectorAll('[data-filter-group]')){
    const query=wrapper.querySelector('[data-search]'), category=wrapper.querySelector('[data-category]'), items=[...wrapper.querySelectorAll('[data-filter-item]')], count=wrapper.querySelector('[data-filter-count]'), empty=wrapper.querySelector('[data-filter-empty]');
    function apply(){let n=0;const words=(query?.value||'').toLowerCase().trim().split(/\s+/).filter(Boolean),cat=category?.value||'';for(const item of items){const text=(item.textContent+' '+(item.dataset.keywords||'')).toLowerCase();const match=(!cat||item.dataset.category===cat)&&words.every(word=>text.includes(word));item.hidden=!match;if(match)n++}if(count)count.textContent=`${n} of ${items.length} results`;if(empty)empty.hidden=n!==0}
    query?.addEventListener('input',apply);category?.addEventListener('change',apply);apply();
  }
  const service=document.querySelector('#service');if(service){const selected=new URLSearchParams(location.search).get('service');if(selected&&[...service.options].some(o=>o.value===selected))service.value=selected;}
  const form=document.querySelector('#enquiry-form');if(form)form.addEventListener('submit',e=>{if(!form.checkValidity()){e.preventDefault();form.reportValidity()}});
})();
