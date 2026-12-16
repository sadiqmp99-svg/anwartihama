'use strict';
(function(){
 const num=(x,d=2)=>new Intl.NumberFormat('en',{minimumFractionDigits:d,maximumFractionDigits:d}).format(x);
 const whole=x=>num(x,0);
 const calculations={
 'fixture-quantity':v=>{const exact=v.e*v.a/(v.phi*v.uf*v.mf);return [`${whole(Math.ceil(exact))} وحدة إضاءة`,`القيمة قبل التقريب: ${num(exact)}. تم التقريب إلى الأعلى، ويجب التحقق بدراسة ضوئية.`]},
 'uniformity':v=>{if(v.min>v.avg)throw Error('Minimum illuminance cannot exceed average illuminance.');return [num(v.min/v.avg,3),`${num(100*v.min/v.avg,1)}% minimum-to-average uniformity. Compare with the project-specific criterion.`]},
 'annual-energy':v=>[`${whole(v.n*v.p*v.h/1000)} kWh/year`,`${num(v.n*v.p/1000)} kW connected load; exact energy ${num(v.n*v.p*v.h/1000)} kWh/year.`],
 'retrofit-savings':v=>{const old=v.no*v.po*v.ho/1000, next=v.nn*v.pn*v.hn/1000, delta=old-next;return [`${whole(delta)} kWh/year`,`Baseline ${num(old)} kWh; proposed ${num(next)} kWh. ${old>0?num(100*delta/old,1)+'% energy change relative to baseline (positive = saving).':'No baseline percentage is defined.'}`]},
 'cost-savings':v=>[`${num(v.kwh*v.tariff)} /year`,`${num(v.kwh,2)} kWh × ${num(v.tariff,4)} currency units/kWh. ${v.kwh<0?'Negative savings indicate an increase.':'Result is in the currency used for the tariff.'}`],
 'payback':v=>[`${num(v.invest/v.savings)} years`,`${num(v.invest)} investment divided by ${num(v.savings)} annual net savings.`],
 'solar-battery':v=>{const wh=v.wh*v.days/(v.dod*v.eff);return [`${num(wh/v.v)} Ah`,`${num(wh)} Wh (${num(wh/1000)} kWh) nominal energy at ${num(v.v,1)} V. Select commercially available capacity after derating.`]},
 'solar-panel':v=>[`${num(v.wh/(v.psh*v.eff))} Wp`,`Preliminary daily balance for ${num(v.wh,1)} Wh load energy. Select a suitable module/array after checking seasonal recovery and compatibility.`],
 'power-density':v=>[`${num(v.n*v.p/v.a)} W/m²`,`${num(v.n*v.p/1000)} kW connected load over ${num(v.a)} m².`]
 };
 for(const form of document.querySelectorAll('form[data-calculator]')){
  const calc=calculations[form.dataset.calculator],result=form.querySelector('.result-big'),detail=form.querySelector('.result-detail'),err=form.querySelector('.calc-error');if(!calc||!result||!detail||!err)continue;
  function calculate(){err.textContent='';const values={};try{for(const input of form.querySelectorAll('input[type=number]')){if(input.value===''||!input.validity.valid||!Number.isFinite(input.valueAsNumber))throw Error('يرجى إدخال قيمة صحيحة لـ '+input.dataset.label+'.');values[input.name]=input.valueAsNumber}const [headline,note]=calc(values);result.textContent=headline;detail.textContent=note}catch(e){err.textContent=e.message;result.textContent='—';detail.textContent='صحح المدخلات لإجراء الحساب.'}}
  form.addEventListener('submit',e=>{e.preventDefault();calculate()});form.addEventListener('input',calculate);form.addEventListener('reset',()=>setTimeout(calculate,0));calculate();
 }
})();

'use strict';
// Application-specific reference values are kept with their source in the HTML.
(function () {
  for (const panel of document.querySelectorAll('[data-lighting-reference]')) {
    const select = panel.querySelector('[data-reference-task]');
    const fields = Object.fromEntries(['lux','uniformity','ugr','ra','context','citation','source'].map(key => [key, panel.querySelector('[data-reference-' + key + ']')]));
    if (!select || Object.values(fields).some(node => !node)) continue;
    function update() {
      const option = select.options[select.selectedIndex];
      if (!option) return;
      const data = option.dataset;
      fields.lux.textContent = data.lux + ' لوكس';
      fields.uniformity.textContent = '≥ ' + data.uniformity;
      fields.ugr.textContent = '≤ ' + data.ugr;
      fields.ra.textContent = '≥ ' + data.ra;
      fields.context.textContent = data.context;
      fields.citation.textContent = 'EN 12464-1:2021 · المرجع ' + data.ref;
      fields.source.href = data.url;
      fields.source.textContent = data.source + ' ↗';
    }
    select.addEventListener('change', update);
    select.disabled = false;
    update();
  }
})();
