'use strict';
(function(){
  for(const panel of document.querySelectorAll('[data-en-finder]')){
    const env=panel.querySelector('#en-environment'), app=panel.querySelector('#en-application'), target=panel.querySelector('#en-target'), mf=panel.querySelector('#en-mf');
    if(!env||!app||!target||!mf)continue;
    const all=Array.from(app.options).map(o=>o.cloneNode(true));
    const q=k=>panel.querySelector('[data-en-'+k+']');
    const put=(k,v)=>{const node=q(k);if(node)node.textContent=v;};
    const number=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
    function render(){
      const opt=app.selectedOptions[0];if(!opt)return;
      const d=opt.dataset, hasModified=d.mod!=='';
      const modified=target.querySelector('option[value="modified"]');modified.disabled=!hasModified;
      if(!hasModified&&target.value==='modified')target.value='required';
      put('ref','EN 12464-'+(d.part==='1'?'1:2021':'2:2024')+' · Ref. '+d.ref);
      put('lux',number(d.lux)+' lx');put('mod',hasModified?number(d.mod)+' lx':'Not listed');
      put('u',d.u);put('g-label',d.part==='1'?'UGR limit':'Outdoor glare limit (RGL)');put('g',d.g);put('ra',d.ra);put('plane',d.plane);put('note',d.note);
      q('guide').setAttribute('href',d.link);
      const factor=mf.valueAsNumber, basis=Number(target.value==='modified'&&hasModified?d.mod:d.lux);
      if(!Number.isFinite(factor)||factor<0.01||factor>1||!mf.validity.valid){
        put('initial','—');put('formula','Enter a valid factor');put('error','Enter a maintenance factor between 0.01 and 1.00, in increments of 0.01.');return;
      }
      put('error','');put('initial',number(basis/factor)+' lx');put('formula',number(basis)+' ÷ '+factor.toFixed(2));
    }
    function filter(){const previous=app.value;app.replaceChildren(...all.filter(o=>o.dataset.part===env.value).map(o=>o.cloneNode(true)));if(Array.from(app.options).some(o=>o.value===previous))app.value=previous;render();}
    env.addEventListener('change',filter);app.addEventListener('change',render);target.addEventListener('change',render);mf.addEventListener('input',render);
    for(const el of [env,app,target,mf])el.disabled=false;filter();
  }
})();
