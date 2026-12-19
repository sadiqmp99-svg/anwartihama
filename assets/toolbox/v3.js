'use strict';
// Educational, conservative single-marking parser. No network or certificate lookup.
function decodeMarking(raw,cert=""){
 const fail=(reason)=>({ok:false,reason});
 if(typeof raw!=="string"||raw.length>160)return fail("Enter one short marking line.");
 const s=raw.trim().replace(/\s+/g," ").replace(/T(\d{1,3})\s*°\s*C/g,"T$1°C");
 if(!s)return fail("Enter a marking, for example Ex db IIC T4 Gb.");
 const m=s.match(/^(?:II ([123][GD]) )?Ex (.+) (IIA|IIB|IIC|IIIA|IIIB|IIIC) (T[1-6]|T\d{1,3}°C) (Ga|Gb|Gc|Da|Db|Dc)$/);
 if(!m)return fail("Unsupported or incomplete notation. Use one IEC-style marking with protection method, equipment subgroup, temperature and final EPL. Review legacy, NEC, mining, associated apparatus and special markings manually.");
 const [,category,methodsRaw,group,temp,epl]=m;
 const dust=group.startsWith("III");
 const kind=dust?"D":"G";
 if(epl[0]!==kind|| (dust?!/^T\d{1,3}°C$/.test(temp):!/^T[1-6]$/.test(temp)))return fail("Atmosphere, group, temperature format and EPL conflict. Gas and dust markings must be evaluated separately.");
 const degree={a:1,b:2,c:3};
 if(category&&(category[1]!==kind||Number(category[0])!==degree[epl[1]]))return fail("ATEX category and EPL do not correspond in this simplified format. Check the full certificate manually.");
 const map={
 db:["Flameproof enclosure","G",2],dc:["Flameproof enclosure","G",3],
 eb:["Increased safety","G",2],ec:["Increased safety","G",3],
 ia:["Intrinsic safety","GD",1],ib:["Intrinsic safety","GD",2],ic:["Intrinsic safety","GD",3],
 ma:["Encapsulation","GD",1],mb:["Encapsulation","GD",2],mc:["Encapsulation","GD",3],
 ta:["Dust protection by enclosure","D",1],tb:["Dust protection by enclosure","D",2],tc:["Dust protection by enclosure","D",3],
 qb:["Powder filling","G",2],ob:["Liquid immersion","G",2],oc:["Liquid immersion","G",3],
 pxb:["Pressurization","GD",2],pyb:["Pressurization","GD",2],pzc:["Pressurization","GD",3],
 nC:["Type n protection (nC)","G",3],nR:["Type n protection (nR)","G",3]
 };
 const methods=methodsRaw.split(" ");
 if(methods.length>4||new Set(methods).size!==methods.length)return fail("Repeated or complex protection notation requires manual review.");
 for(const code of methods){const p=Object.hasOwn(map,code)?map[code]:null;if(!p)return fail("Unsupported protection symbol: "+code+". Check the applicable standard and certificate.");if(!p[1].includes(kind))return fail("Protection symbol "+code+" is not supported for this atmosphere.");if(p[2]>degree[epl[1]])return fail("Protection symbol "+code+" and the claimed overall EPL require manual review.");}
 const max=dust?Number(temp.slice(1,-2)):[450,300,200,135,100,85][Number(temp[1])-1];
 if(dust&&max===0)return fail("Unusual dust surface temperature; check the exact marking manually.");
 const suffix=cert.trim().match(/([XU])$/i)?.[1].toUpperCase()||"";
 if(suffix==="U")return fail("The entered certificate number ends in U, indicating an Ex component certificate if valid. It does not establish independent equipment suitability. Review the full assembly certificate.");
 const groupNames={IIA:"Gas subgroup IIA (e.g. propane)",IIB:"Gas subgroup IIB (e.g. ethylene)",IIC:"Gas subgroup IIC (e.g. hydrogen / acetylene)",IIIA:"Dust subgroup IIIA (combustible flyings)",IIIB:"Dust subgroup IIIB (non-conductive dust)",IIIC:"Dust subgroup IIIC (conductive dust)"};
 return {ok:true,marking:s,category:category||"Not supplied",methods:methods.map(c=>c+" — "+map[c][0]).join("; "),group:groupNames[group],temp:max+" °C maximum surface temperature",epl,level:["","Very high","High","Enhanced"][degree[epl[1]]],zones:(dust?["20","21","22"]:["0","1","2"]).slice(degree[epl[1]]-1),allZones:dust?["20","21","22"]:["0","1","2"],warning:suffix==="X"?"Certificate suffix X: specific conditions of use must be reviewed. Certificate status has not been checked.":"Certificate status, exact model, conditions and installation suitability have not been verified."};}

const assets={"0": "/assets/toolbox/0.webp", "1": "/assets/toolbox/1.webp", "2": "/assets/toolbox/2.webp", "3": "/assets/toolbox/3.webp", "4": "/assets/toolbox/4.webp", "5": "/assets/toolbox/5.webp", "6": "/assets/toolbox/6.webp", "7": "/assets/toolbox/7.webp", "8": "/assets/toolbox/8.webp", "9": "/assets/toolbox/9.webp", "hall": "/assets/toolbox/hall.webp"},slugs=["fixture-quantity", "uniformity", "power-density", "annual-energy", "retrofit-savings", "cost-savings", "payback", "solar-battery", "solar-panel", "ex-marking-decoder"],allowedExamples=["Ex db eb IIC T6 Gb","Ex db IIB T4 Gb","Ex tb IIIC T85°C Db","Ex ec IIC T4 Gc","II 2G Ex db IIC T4 Gb","Ex ia IIC T6 Ga","Ex ib IIIC T135°C Db"];
let ar=0,category=0,query='',id=-1;
const $=x=>document.querySelector(x),t=(a,b)=>ar?b:a,L=s=>s.split('|')[ar]||s.split('|')[0],fmt=n=>n!==0&&Math.abs(n)<.001?n.toExponential(2):n.toLocaleString('en-US',{maximumFractionDigits:3}),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cats=['All tools|جميع الأدوات','Lighting design|تصميم الإنارة','Energy & savings|الطاقة والتوفير','Solar|الطاقة الشمسية','Hazardous areas|المناطق الخطرة'];
const fields={
 E:['Maintained illuminance|الاستضاءة المصانة','lx',300],A:['Floor area|مساحة الأرضية','m²',600],F:['Lumens per luminaire|التدفق الضوئي للوحدة','lm',30000],U:['Utilisation factor|معامل الانتفاع','%',65],M:['Maintenance factor|معامل الصيانة','%',80],
 low:['Minimum illuminance|أدنى استضاءة','lx',180,0],avg:['Average illuminance|متوسط الاستضاءة','lx',300],
 N:['Luminaire count|عدد وحدات الإنارة','',40,1,1e6,1],P:['Input power per unit|قدرة الدخل للوحدة','W',120],H:['Annual operating hours|ساعات التشغيل السنوية','h',4000,0,8784],
 O:['Existing quantity|العدد الحالي','',40,1,1e6,1],W:['Existing power per unit|القدرة الحالية للوحدة','W',250],B:['Existing annual hours|ساعات التشغيل الحالية سنويًا','h',4000,0,8784],
 K:['Annual energy saved|الطاقة الموفرة سنويًا','kWh',20800,-1e10],R:['Energy rate|تعرفة الطاقة','SAR/kWh',0.20,0],
 I:['Net investment|صافي الاستثمار','SAR',18720,0],S:['Annual net savings|صافي التوفير السنوي','SAR',4160],
 D:['Daily load energy|طاقة الحمل اليومية','Wh',1200],T:['Days of autonomy|أيام الاستقلالية','d',2],V:['Battery voltage|جهد البطارية','V',24],X:['Usable depth of discharge|عمق التفريغ المتاح','%',80],Y:['Discharge path efficiency|كفاءة مسار التفريغ','%',90],Z:['Peak sun hours per day|ساعات الشمس المكافئة يوميًا','h',5,.01,24],J:['Net system efficiency|كفاءة النظام الكلية','%',75]};
const data=[
[1,'Fixture quantity|عدد وحدات الإنارة','Estimate how many luminaires a space needs.|قدّر عدد وحدات الإنارة اللازمة للمساحة.','EAFUM','Luminaires|وحدة إنارة','N = ⌈E × A ÷ (Φ × UF × MF)⌉','Divide the required lumens by the usable output of one fitting. Round up and verify spacing and glare in DIALux.|اقسم التدفق المطلوب على التدفق المفيد للوحدة وقرّب العدد للأعلى، ثم تحقّق من التباعد والوهج في ديالوكس.','EN 12464-1','⌈300 × 600 ÷ (30,000 × 0.65 × 0.80)⌉ = 12',[1,2]],
[1,'Lighting uniformity|تجانس الإنارة','Compare the darkest point with the grid average.|قارن أقل استضاءة بمتوسط شبكة الحساب.','low avg','U₀','U₀ = Eₘᵢₙ ÷ Eₐᵥg','Use readings from the same calculation plane and grid. A ratio closer to 1 indicates more even lighting. Check the task requirement separately.|استخدم قراءات من السطح والشبكة نفسيهما. اقتراب النسبة من 1 يعني تجانسًا أكبر. راجع متطلبات المهمة بشكل مستقل.','EN 12464-1','180 ÷ 300 = 0.60 = 60%',[0,2]],
[1,'Lighting power density|كثافة قدرة الإنارة','Measure lighting load per square metre.|احسب قدرة الإنارة لكل متر مربع.','NPA','W/m²','LPD = N × P ÷ A','Divide total input power, including drivers, by the corresponding floor area. Compare with the applicable building energy code.|اقسم إجمالي قدرة الدخل مع المشغلات على المساحة المقابلة وقارنها بكود الطاقة المطبق على المبنى.','ASHRAE 90.1','40 × 120 ÷ 600 = 8 W/m²',[0,3]],
[2,'Annual lighting energy|استهلاك الإنارة السنوي','Estimate yearly electricity use at a fixed load.|قدّر الاستهلاك السنوي عند حمل ثابت.','NPH','kWh/yr|ك.و.س سنويًا','E = N × P × h ÷ 1,000','Multiply connected kilowatts by operating hours. Model each dimming level as a separate load period.|اضرب القدرة بالكيلوواط في ساعات التشغيل. احسب كل مستوى تعتيم لفترة تشغيل مستقلة.','EN 15193-1','40 × 120 × 4,000 ÷ 1,000 = 19,200 kWh',[4,5]],
[2,'LED retrofit savings|توفير التحويل إلى LED','Compare the current installation with a proposed LED layout.|قارن النظام الحالي بتوزيع إنارة LED المقترح.','OWBNPH','kWh/yr|ك.و.س سنويًا','ΔE = (N₁P₁h₁ − N₂P₂h₂) ÷ 1,000','Subtract proposed energy from the baseline. A negative result means higher consumption. Verify equivalent lighting performance.|اطرح استهلاك النظام المقترح من الحالي. النتيجة السالبة تعني زيادة الاستهلاك. تحقّق من تكافؤ أداء الإنارة.','EN 15193-1','40,000 − 19,200 = 20,800 kWh',[5,6]],
[2,'Electricity cost savings|توفير تكلفة الكهرباء','Convert annual energy savings into Saudi riyals.|حوّل الطاقة الموفرة سنويًا إلى ريالات سعودية.','KR','SAR/yr|ر.س سنويًا','ΔC = ΔE × R','Multiply energy saved by your actual tariff. The sample rate is illustrative. Negative results mean extra cost. Fixed fees and taxes are excluded.|اضرب الطاقة الموفرة في تعرفة فاتورتك. التعرفة المعروضة مثال فقط. القيم السالبة تكلفة إضافية. لا تشمل الرسوم الثابتة والضرائب.','Electricity bill|فاتورة الكهرباء','20,800 × 0.20 = 4,160 SAR',[4,6]],
[2,'Simple payback|فترة الاسترداد البسيطة','Estimate when savings recover the investment.|قدّر المدة اللازمة لاسترداد الاستثمار.','IS','Years|سنة','T = I ÷ S','Divide the initial cost by positive annual net savings. This assumes constant savings without discounting or financing costs.|اقسم التكلفة الأولية على صافي التوفير السنوي الموجب، بافتراض ثباته دون خصم أو تكاليف تمويل.','Project cash flow|التدفقات النقدية للمشروع','18,720 ÷ 4,160 = 4.5',[4,5]],
[3,'Solar battery sizing|تحديد سعة البطارية','Size storage for nights without charging.|قدّر سعة التخزين لفترات انقطاع الشحن.','DTVXY','Ah','C = Wh × days ÷ (V × DoD × η)','Allow for discharge losses and usable capacity. Verify temperature, ageing and battery operating limits with the manufacturer.|راعِ فاقد التفريغ والسعة المتاحة وراجع تأثير الحرارة والتقادم وحدود التشغيل مع المصنّع.','IEC 61427-1','1,200 × 2 ÷ (24 × 0.8 × 0.9) ≈ 138.89 Ah',[8,3]],
[3,'Solar panel sizing|تحديد قدرة الألواح الشمسية','Estimate photovoltaic capacity for a daily load.|قدّر قدرة الألواح لتغطية الحمل اليومي.','DZJ','Wp','P = Wh ÷ (PSH × η)','Use site-specific peak sun hours for the design month. Check shading, battery recovery and controller limits separately.|استخدم ساعات الشمس المكافئة للموقع في شهر التصميم. راجع التظليل واستعادة شحن البطارية وحدود المنظّم بشكل مستقل.','IEC 62548-1','1,200 ÷ (5 × 0.75) = 320 Wp',[7,3]],
[4,'Ex marking decoder|تفسير رموز الحماية من الانفجار','Read gas and dust equipment markings, one line at a time.|فسّر رموز معدات الغاز والغبار، كل سطر على حدة.','','Group & EPL|المجموعة ومستوى الحماية','Ex  ·  db  ·  IIC  ·  T4  ·  Gb','Read the protection method, group, temperature and equipment protection level. Check the full certificate and approved area classification. This tool cannot approve equipment or verify certification.|اقرأ طريقة الحماية والمجموعة والحرارة ومستوى حماية المعدة. راجع الشهادة الكاملة وتصنيف المنطقة المعتمد. لا تعتمد الأداة صلاحية المعدة أو صحة شهادتها.','IEC 60079-0','Ex db IIC T4 Gb → IIC · 135 °C · Gb',[0,2]]];
const keys=i=>i===1?['low','avg']:[...data[i][3]],defaults=i=>i===9?['Ex db IIC T4 Gb','']:keys(i).map(k=>fields[k][2]),values=data.map((_,i)=>defaults(i));
const compute=[([e,a,f,u,m])=>Math.ceil(e*a*10000/(f*u*m)),([l,a])=>l/a,([n,p,a])=>n*p/a,([n,p,h])=>n*p*h/1000,([n,p,h,x,y,z])=>(n*p*h-x*y*z)/1000,([k,r])=>k*r,([i,s])=>i/s,([d,t,v,x,y])=>d*t*10000/(v*x*y),([d,h,j])=>d*100/(h*j)];
const arrow=()=>t('→','←'),title=i=>L(data[i][1]),unit=i=>L(data[i][4]),route=i=>(ar?'/ar/tools/':'/tools/')+(slugs[i]||'index')+'.html';
function header(){}
let project='',pin={},valid=false,mode=0;
function hero(){
return `<section class="cover"><img src="${assets.hall}" alt=""><div class="wrap"><div class="eyebrow">${t('Anwar Tihama   /   Engineering tools','أنوار تهامة   /   أدوات هندسية')}</div><h1>${t('Lighting engineering<br>toolbox','أدوات هندسة<br>الإضاءة')}<i>.</i></h1><p>${t('Size a lighting installation, compare design options and prepare a calculation sheet for your project.','حدّد احتياجات الإنارة وقارن بين بدائل التصميم وأعدّ ورقة حسابات لمشروعك.')}</p><a class="start" href="${route(0)}">${t('Estimate fixture quantity','احسب عدد وحدات الإنارة')} &nbsp; ${arrow()}</a></div></section>`
}
function filters(){$('#filters').innerHTML=cats.map((x,i)=>`<button class="filter ${category===i?'selected':''}" aria-pressed="${category===i}" onclick="category=${i};filters();cards()">${L(x)} <sup>${[10,3,4,2,1][i]}</sup></button>`).join('')}
function cards(){
const normalize=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/[َُِّ]/g,'');
$('#cards').innerHTML=data.map(([c,name,desc,k,u,f,m,ref],i)=>{
if((category&&category!==c)||!normalize([name,desc,u,ref,cats[c],keys(i).map(x=>fields[x][0]),['lux lumen high bay','lux u0','lpd','kwh','led','tariff','roi','ah','pv','atex iec gas dust'][i]].join(' ')).includes(normalize(query.trim())))return '';
let inputs=i===9?t('Marking & certificate','الرمز والشهادة'):keys(i).map(k=>fields[k][1]||'N').filter((x,k,a)=>a.indexOf(x)===k).join(' · ');
return `<a class="card" href="${route(i)}"><div class="visual"><img src="${assets[i]}" alt=""><span>${String(i+1).padStart(2,'0')} / 10</span></div><div class="copy"><small>${L(cats[c])}</small><h2>${title(i)}</h2><p>${L(desc)}</p><div class="unitrow"><bdi>${inputs}</bdi><span>${arrow()}</span><bdi>${unit(i)}</bdi></div><div class="open">${i===9?t('Open decoder','افتح أداة التفسير'):t('Open calculator','افتح الحاسبة')}<span>${ar?'↖':'↗'}</span></div></div></a>`
}).join('')||`<div class="empty">${t('No matching results','لا توجد نتائج')} <button class="btn" onclick="category=0;query='';render()">${t('Clear filters','مسح التصفية')}</button></div>`
}
function render(){
 header();if(id===0)return roomPage();
 if(id<0){$('#app').innerHTML=hero()+`<div class="wrap"><div class="bar"><div id="filters" class="filters"></div><label class="search"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/></svg><input maxlength="200" type="search" aria-label="${t('Search tools','بحث')}" placeholder="${t('Search tools…','ابحث عن أداة…')}" value="${esc(query)}" oninput="query=this.value;cards()"></label></div><div class="grid" id="cards"></div><p class="notice">${note()}</p></div>`;filters();cards();return}
 const d=data[id],ex=id===9;
 $('#app').innerHTML=`<div class="wrap"><div class="top"><a href="${route(-1)}">${t('← Toolbox','→ الأدوات')}</a><span>/</span>${L(cats[d[0]])}<label>${t('Project','المشروع')} <input id="job" maxlength="70" placeholder="${t('Optional project name','اسم المشروع اختياري')}" value="${esc(project)}" oninput="project=this.value;$('#printjob').textContent=project"></label></div><div class="strip"><div><div class="eyebrow">${t('Calculation sheet','ورقة حسابات')}  /  AT–${String(id+1).padStart(2,'0')}</div><h1>${title(id)}</h1><p>${L(d[2])}</p><b id="printjob">${esc(project)}</b></div><button id="print" class="btn primary" onclick="window.print()">${t('Print / Save PDF','طباعة / حفظ PDF')} &nbsp; ↗</button></div>
 <div class="workspace"><section class="params"><div class="row"><h2>${t('Design inputs','مدخلات التصميم')}</h2><button onclick="resetTool()">${t('Reset','إعادة ضبط')} ↺</button></div>
 <div class="inputs">${inputsHTML()}</div>
 ${ex?`<div class="controls"><button class="btn" onclick="example(false)">${t('Gas example','مثال غاز')}</button><button class="btn" onclick="example(true)">${t('Dust example','مثال غبار')}</button></div>`:
 `<div class="compareBtns"><button id="pin" class="btn" onclick="saveRef()">${pin[id]?t('Replace baseline','تحديث المرجع'):t('Save as baseline','حفظ كمرجع للمقارنة')}</button>${pin[id]?`<button onclick="restoreRef()">${t('Restore','استعادة')}</button><button onclick="clearToolRef()">${t('Clear','مسح')}</button>`:''}</div><p class="help">${pin[id]?t('Change inputs to compare the new result with the saved baseline.','غيّر المدخلات لمقارنة النتيجة بالمرجع المحفوظ.'):t('Save a baseline, then edit the values to compare two options in this session.','احفظ القيم المرجعية ثم عدّل المدخلات لمقارنة خيارين خلال الجلسة الحالية.')}</p>`}</section>
 <section id="live" aria-live="polite"></section></div>
 <div class="support"><div><h2>${ex?t('Reading the marking','قراءة الرمز'):t('Calculation method','طريقة الحساب')}</h2><div class="formula">${d[5]}</div><p>${L(d[6])}</p><div class="ref">${t('Reference to review','مرجع للمراجعة')} &nbsp; · &nbsp; ${L(d[7])}</div></div>
 <div class="example"><h2>${t('Worked example','مثال محلول')}</h2><div class="formula">${d[8]}</div><button onclick="resetTool();$('.inputs').scrollIntoView({block:'center'})">${t('Load example','استخدام المثال')} ${arrow()}</button></div></div>
 <p class="notice">${note()}</p><h2 class="sub">${t('Related tools','أدوات ذات صلة')}</h2><div class="related">${d[9].map(j=>`<a class="btn" href="${route(j)}">${title(j)} ${arrow()}</a>`).join('')}</div></div>`;update()
}
function saveRef(){if(valid){pin[id]=values[id].slice();render()}}
function restoreRef(){values[id]=pin[id].slice();render()}
function passTo(j){
 if(!valid)return;
 const x=compute[id](values[id].map(Number));
 if(id===4||id===5)values[j][id===4?0:1]=String(+x.toPrecision(12));
 if(id===7)values[j][0]=values[7][0]
}
function facts(rows){return '<div class="facts">'+rows.map(([k,v])=>`<div><small>${L(k)}</small><bdi>${v}</bdi></div>`).join('')+'</div>'}
function compare(n){
 if(!pin[id])return '';
 let ref=pin[id].map(Number),base=compute[id](ref),delta=n-base;
 return `<div class="diff"><b>${t('Baseline','المرجع')} &nbsp; <bdi>${fmt(base)} ${unit(id)}</bdi></b><span>${t('Change','التغيّر')} &nbsp; <bdi>${delta>0?'+':''}${fmt(delta)} ${unit(id)} ${base?'('+fmt(delta/Math.abs(base)*100)+'%)':''}</bdi></span></div><div class="changes">${keys(id).map((k,i)=>ref[i]===+values[id][i]?'':L(fields[k][0])+' <bdi>'+fmt(ref[i])+' → '+fmt(+values[id][i])+' '+fields[k][1]+'</bdi>').filter(Boolean).join(' &nbsp; · &nbsp; ')}</div>`
}
function trace(v){
 let [a,b,c,d,e,f]=v.map(fmt);
 return [`⌈(${a} × ${b}) / (${c} × ${fmt(v[3]/100)} × ${fmt(v[4]/100)})⌉`,`${a} / ${b}`,`${a} × ${b} / ${c}`,`${a} × ${b} × ${c} / 1,000`,`(${a} × ${b} × ${c} − ${d} × ${e} × ${f}) / 1,000`,`${a} × ${b}`,`${a} / ${b}`,`${a} × ${b} / (${c} × ${fmt(v[3]/100)} × ${fmt(v[4]/100)})`,`${a} / (${b} × ${fmt(v[2]/100)})`][id]
}
function note(){return t('For preliminary estimates. Verify project criteria and equipment data before final design.','للتقدير المبدئي. تحقّق من متطلبات المشروع وبيانات المعدات قبل اعتماد التصميم.')}
function inputsHTML(){return values[id].map((v,i)=>{
 let ex=id===9,k=keys(id)[i],f=fields[k],label=ex?(i?t('Certificate number (optional)','رقم الشهادة (اختياري)'):t('Ex marking','رمز الحماية Ex')):L(f[0]);
 if(id===4&&i>=3)label=t('Proposed · ','المقترح · ')+label;
 return `<label class="${ex?'full':''}">${label}<span class="field" dir="ltr"><input aria-label="${label}" type="${ex?'text':'number'}" ${ex?'maxlength="160"':'step="any"'} value="${esc(v)}" oninput="editTool(${i},this.value)"><span>${ex?'':f[1]}</span></span></label>`
}).join('')}
function resetTool(){values[id]=defaults(id);render()}
function example(dust){values[9]=[dust?'II 2D Ex tb IIIC T85°C Db':'Ex db IIC T4 Gb',''];render()}
const specs={
 len:['Room length|طول الغرفة','m',40,.1,1000],wid:['Room width|عرض الغرفة','m',25,.1,1000],ceil:['Ceiling height|ارتفاع السقف','m',12,.1,200],mount:['Mounting height|ارتفاع تركيب الوحدة','m',11,.1,200],plane:['Working plane|ارتفاع مستوى العمل','m',.8,0,200],area:['Floor area|مساحة الأرضية','m²',1000,.01,1e6],
 lux:['Target illuminance|الاستضاءة المطلوبة','lx',200,.1,100000],watts:['Input power per unit|قدرة الدخل للوحدة','W',150,.01,100000],flux:['Output per unit|التدفق الضوئي للوحدة','lm',22500,1,1e7],beam:['Full beam angle|زاوية الحزمة الكاملة','°',90,1,179],uf:['Utilisation factor|معامل الانتفاع','UF',.65,.001,1],mf:['Maintenance factor|معامل الصيانة','MF',.8,.001,1],shr:['Max spacing ratio|أقصى نسبة تباعد','S/H',1.5,.01,10],cap:['High lux alert|حد تنبيه زيادة الاستضاءة','%',20,0,1000],nx:['Along length|على الطول','X',6,1,1000],ny:['Along width|على العرض','Y',3,1,1000]};
const initRoom=()=>Object.fromEntries(Object.entries(specs).map(([k,v])=>[k,v[2]]));
let room=initRoom(),quick=false,custom=false,angle=42,view=0,beams=true,reference=null,lastRoom=null;
const groups=()=>quick?['area lux flux watts uf mf']:['len wid ceil mount plane','lux flux watts beam uf mf shr cap',...(custom?['nx ny']:[])];
function dimension(n){return fmt(+n.toPrecision(8))+' m'}
function calcRoom(){
 let z={},invalid=[];
 for(let k of groups().join(' ').split(' ')){
 let [name,u,,min,max]=specs[k],a=Number(room[k]);z[k]=a;
 if(room[k]===''||!Number.isFinite(a)||a<min||a>max||(['nx','ny'].includes(k)&&!Number.isInteger(a)))invalid.push(L(name)+' · '+t('Range ','النطاق ')+min+' – '+max+(['nx','ny'].includes(k)?t(' (whole numbers)',' (أعداد صحيحة)'):''))
 }
 if(invalid.length)return {invalid};
 const {len:l,wid:w,ceil:ce,mount:m,plane:p,lux:E,flux:F,watts:W,uf:u,mf:f,beam:b,shr:s,cap}=z;
 if(!quick){
 if(m>ce)invalid.push(t('Mounting height must be at or below the ceiling.','يجب ألا يتجاوز ارتفاع التركيب ارتفاع السقف.'));
 if(m<=p)invalid.push(t('The working plane must be below the luminaires.','يجب أن يكون مستوى العمل أسفل وحدات الإنارة.'));
 if(invalid.length)return {invalid}
 }
 const A=quick?z.area:l*w,raw=E*A/(F*u*f),up=x=>Math.ceil(+x.toPrecision(14)),min=up(raw);
 if(min>1e6)return {invalid:[t('Over one million units. Check the area, units and factors.','العدد يتجاوز مليون وحدة. راجع المساحة والوحدات والمعاملات.')]}
 let count=min,info={},warnings=[],limits=false;
 if(!quick){
 let H=m-p,ri=A/(H*(l+w)),diam=2*H*Math.tan(b*Math.PI/360),spacing=s*H,ax=Math.max(1,up(l/spacing)),ay=Math.max(1,up(w/spacing));
 if(ax*ay>1e6)return {invalid:[t('Required grid exceeds the preview limit of one million fixtures. Check mounting height and spacing ratio.','الشبكة تتجاوز حد المعاينة وهو مليون وحدة. راجع ارتفاع التركيب ونسبة التباعد.')]}
 let best=Infinity,score=Infinity,X,Y;
 for(let x=ax;x<=Math.max(ax,up(min/ay));x++){
 let y=Math.max(ay,Math.ceil(min/x)),n=x*y,r=Math.abs(Math.log(l*y/(w*x)));
 if(n<best||n===best&&r<score){X=x;Y=y;best=n;score=r}
 if(x*y===ax*ay)break;
 if(y>ay)x=Math.max(x,Math.ceil(min/(y-1))-1)
 }
 let x=custom?z.nx:X,y=custom?z.ny:Y,sx=l/x,sy=w/y;
 count=x*y;limits=best>min;
 if(Math.max(sx,sy)>spacing+1e-9)warnings.push(t('Spacing exceeds the specified S/H limit along ','التباعد يتجاوز حد النسبة على ')+[sx>spacing?'X':'',sy>spacing?'Y':''].filter(Boolean).join(' + ')+'. '+t('Use at least ','استخدم على الأقل ')+ax+' × '+ay+t(' for spacing alone.',' للتباعد فقط.'));
 if(Math.hypot(sx,sy)>diam+1e-9)warnings.push(t('Potential coverage gaps at cell corners. Beam diameter is smaller than the grid diagonal. Check the actual photometry.','قد تظهر فجوات عند زوايا الخلايا لأن قطر الحزمة أصغر من قطر الخلية. راجع التوزيع الضوئي الفعلي.'));
 info={l,w,ce,m,p,H,ri,diam,spacing,x,y,X,Y,sx,sy,ax,ay,b};
 }
 const lux=count*F*u*f/A,load=count*W/1000,lp=count*W/A,pct=100*(lux/E-1);
 if(pct< -1e-7)warnings.push(t('Below target. Increase the count to at least ','أقل من المطلوب. ارفع العدد إلى ')+min+t(' luminaires or revise the selection.',' وحدة على الأقل أو راجع الاختيار.'));
 if(pct>(quick?20:cap)+1e-7)warnings.push(t('Estimated illuminance exceeds the target by ','تتجاوز الاستضاءة المقدّرة الهدف بنسبة ')+fmt(pct)+'%. '+t('Review the lumen package or dimming.','راجع التدفق الضوئي أو التعتيم.'));
 return {...info,A,raw,min,count,lux,load,lp,pct,warnings,limits,E,F,u,f,W}
}
function switchMode(isQuick){
 if(quick===isQuick)return;
 if(isQuick&&+room.len>0&&+room.wid>0)room.area=+(room.len*room.wid).toPrecision(12);
 quick=isQuick;render()
}
function chooseGrid(manual){
 if(manual&&!custom&&lastRoom&&!lastRoom.invalid){room.nx=lastRoom.X;room.ny=lastRoom.Y}
 custom=manual;render()
}
function roomField(k){
 const [name,u,,min,max]=specs[k];
 return `<label>${L(name)}<span class="field" dir="ltr"><input value="${esc(room[k])}" type="number" step="${k==='nx'||k==='ny'?1:'any'}" min="${min}" max="${max}" aria-label="${L(name)}" oninput="room['${k}']=this.value;refreshRoom()"><span>${u}</span></span></label>`
}
function tabs(options,current,callback){
 return `<div class="toggle">${options.map((l,i)=>`<button aria-pressed="${i===current}" onclick="${callback.replace('INDEX',i)}">${L(l)}</button>`).join('')}</div>`
}
function roomPage(){
 $('#app').innerHTML=`<div class="wrap room"><div class="top"><a href="${route(-1)}">${t('← Toolbox','→ الأدوات')}</a> / ${t('Lighting design','تصميم الإنارة')}<label>${t('Project','المشروع')}<input id="job" maxlength="75" value="${esc(project)}" placeholder="${t('Optional name','اسم اختياري')}" oninput="project=this.value;$('#printjob').textContent=project"></label></div>
 <div class="strip"><div><div class="eyebrow">${t('Indoor lighting    /    Lumen method','الإنارة الداخلية    /    طريقة اللومن')}</div><h1>${t('Fixture quantity & layout','عدد وحدات الإنارة وتوزيعها')}</h1><b id="printjob">${esc(project)}</b></div><button class="btn primary" id="print" onclick="window.print()">${t('Print / Save PDF','طباعة / حفظ PDF')} ↗</button></div>
 <div class="switchrow">${tabs(['Quick Estimate|تقدير سريع','Advanced Engineering|تصميم هندسي متقدم'],quick?0:1,'switchMode(INDEX===0)')}<span>${quick?t('Area only · no spacing checks','المساحة فقط · دون فحص التباعد'):t('Rectangular room · heights measured from floor','غرفة مستطيلة · الارتفاعات من الأرضية')}</span></div>
 <button class="jump" id="jump" onclick="$('.read').scrollIntoView({behavior:'smooth'})"></button><div class="desk"><aside class="params"><div class="row"><h2>${t('Design inputs','بيانات التصميم')}</h2><button onclick="room=initRoom();custom=false;beams=true;angle=42;view=0;render()">${t('Reset','إعادة ضبط')} ↺</button></div>
 ${groups().slice(0,2).map((g,i)=>`<div class="group">${quick?'':`<h3>${i?t('02   Luminaire & criteria','٠٢   الوحدة والمعايير'):t('01   Room geometry','٠١   أبعاد الغرفة')}</h3>`}<div class="inputs">${g.split(' ').map(roomField).join('')}</div></div>`).join('')}
 <p class="help">${t('Enter UF and MF as decimals from 0 to 1, excluding zero.','أدخل معاملي الانتفاع والصيانة كقيم عشرية أكبر من صفر وحتى 1.')}</p>
 ${quick?'':`<div class="group"><h3>${t('03   Arrangement','٠٣   التوزيع')}</h3>${tabs(['Automatic|تلقائي','Manual grid|شبكة يدوية'],+custom,'chooseGrid(!!INDEX)')}${custom?`<div class="inputs">${roomField('nx')+roomField('ny')}</div>`:''}</div>`}
 <div class="compareBtns"><button id="saveR" class="btn" onclick="reference={...lastRoom,quick};render()">${reference?t('Replace baseline','تحديث المرجع'):t('Save baseline','حفظ مرجع للمقارنة')}</button>${reference?`<button onclick="reference=null;render()">${t('Clear comparison','مسح المقارنة')}</button>`:''}</div></aside>
 <div class="read"><div id="summary" aria-live="polite"></div><div id="drawing"></div><div id="checks" aria-live="polite"></div></div></div>
 <section class="method"><h2>${t('Calculation basis','أساس الحساب')}</h2><div id="equations"></div>
 <p>${t('Use the manufacturer’s photometric data for UF and spacing limits. Review UF whenever room geometry or reflectance changes. Height affects geometry, not rated lumens.','استخرج معامل الانتفاع وحدود التباعد من بيانات المصنّع. راجع معامل الانتفاع عند تغيير الأبعاد أو الانعكاسات. يؤثر الارتفاع على الهندسة ولا يغيّر التدفق الاسمي.')}</p>
 ${quick?'':`<p>${t('Automatic mode minimises total fixtures subject to the lumen count and spacing limit in both axes. Ties favour similar X and Y spacing. Wall offsets equal half the spacing. The coverage test compares beam diameter with the cell diagonal for circular downlights.','يقلّل الوضع التلقائي عدد الوحدات مع مراعاة التدفق وحد التباعد في الاتجاهين، ويفضّل تقارب التباعد عند التعادل. البعد عن الجدار نصف التباعد. يقارن فحص التغطية قطر الحزمة بقطر الخلية لوحدات دائرية موجهة لأسفل.')}</p>`}
 <p>${t('Illustrative geometry only. Verify maintained lux, uniformity, glare and obstructions in DIALux using IES or LDT files.','رسوم هندسية توضيحية فقط. تحقّق من الاستضاءة المصانة والتجانس والوهج والعوائق في ديالوكس باستخدام ملفات IES أو LDT.')}</p></section>
 <div class="related"><a class="btn" href="${route(1)}">${title(1)} ${arrow()}</a><a class="btn" href="${route(2)}">${title(2)} ${arrow()}</a></div></div>`;
 refreshRoom()
}
const aqua='#44e7ed',amber='#fbd287',line5=(x1,y1,x2,y2,c='#55758a',dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.3" stroke-dasharray="${dash||'none'}"/>`,
ring=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`,
block=(x,y,w,h,fill,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}"/>`,
shape=(points,fill,edge='none')=>`<polygon points="${points.join(' ')}" fill="${fill}" stroke="${edge}"/>`;
function plan(z){
 let {l,w,sx,sy,x,y,diam}=z,s=Math.min(525/l,243/w),W=l*s,H=w*s,X=320-W/2,Y=169-H/2,r=diam*s/2;
 let out=block(X,Y,W,H,'#112f46','#80adbf')+`<defs><clipPath id="bounds">${block(X,Y,W,H,'white')}</clipPath></defs><g clip-path="url(#bounds)">`;
 if(z.count<=500){
 if(beams)out+=rep(z.count,i=>ring(X+(i%x+.5)*sx*s,Y+(Math.floor(i/x)+.5)*sy*s,r,'#1adfea0c','#32c7d24a'))
 out+=rep(x-1,i=>line5(X+(i+1)*sx*s,Y,X+(i+1)*sx*s,Y+H,'#6ca9bc80','3 5'))+rep(y-1,i=>line5(X,Y+(i+1)*sy*s,X+W,Y+(i+1)*sy*s,'#6ca9bc80','3 5'));
 let radius=Math.min(6,sx*s*.21,sy*s*.21);
 out+=rep(z.count,i=>{let a=X+(i%x+.5)*sx*s,b=Y+(Math.floor(i/x)+.5)*sy*s;return ring(a,b,radius*1.7,'#38eef92a')+ring(a,b,radius,'#e2fdff',aqua)})
 }else out+=block(X,Y,W,H,'#267a8f');
 out+='</g>'+line5(X,34,X+W,34)+line5(X,29,X,39)+line5(X+W,29,X+W,39)+txt(320,24,'X   '+dimension(l),aqua)
 out+=`<g transform="translate(${X-18} 169) rotate(-90)">${txt(0,0,'Y   '+dimension(w),aqua)}</g>`+txt(320,322,fmt(x)+' × '+fmt(y)+'   |   Sx '+dimension(sx)+'   ·   Sy '+dimension(sy),amber)
 return out
}
function elevation(z){
 let {l,ce,m,p,x,sx,diam}=z,s=Math.min(438/l,235/ce),W=l*s,H=ce*s,X=273-W/2,Y=283-H,M=283-m*s,P=283-p*s,r=diam*s/2;
 let out=block(X,Y,W,H,'#102e44','#527389')+`<defs><clipPath id="bounds">${block(X,Y,W,H,'white')}</clipPath></defs><g clip-path="url(#bounds)">`;
 if(x<=160)out+=rep(x,i=>{let a=X+(i+.5)*sx*s;return (beams?shape([[a,M],[a+r,P],[a-r,P]],'url(#cone)','#4acdda55'):'')+line5(a,Y,a,M,'#95b2bd')+block(a-Math.min(sx*s*.25,9),M-2,Math.min(18,sx*s*.5),5,'#ffffff')})
 out+='</g>'+line5(X,P,X+W,P,amber,'7 4')+line5(X,283,X+W,283,'#e5f6ff')+line5(X-12,M,X-12,P,aqua)+line5(X-17,M,X-7,M,aqua)+line5(X-17,P,X-7,P,aqua)
 out+=txt(270,25,'Hₘ = '+dimension(z.H),aqua)+txt(270,317,'X   '+dimension(l));
 return out+[[ce,'C','#c9dfe7'],[m,'M',aqua],[p,'WP',amber],[0,'0','#ddefff']].map(([v,k,c],i)=>{let h=68+i*69;return line5(X+W,283-v*s,518,h-5,c,'2 4')+txt(526,h,k==='0'?'0 m':k+'  '+dimension(v),c,'start')}).join('')
}
function iso(z){
 let {l,w,ce,m,p,x,y,sx,sy,diam}=z,r=angle*Math.PI/180,a=Math.cos(r),b=Math.sin(r),s=Math.min(545/(l*a+w*b),268/((l*b+w*a)*.5+ce*.866)),P=(i,j,k)=>[320+((i-l/2)*a-(j-w/2)*b)*s,165+((i-l/2)*b*.5+(j-w/2)*a*.5-(k-ce/2)*.866)*s],plane=k=>[P(0,0,k),P(l,0,k),P(l,w,k),P(0,w,k)];
 let q=plane(ce),base=plane(0),work=plane(p),out=shape(base,'#19394d','#547a90')+shape([base[0],base[1],q[1],q[0]],'#20405588','#537789')+shape([base[0],base[3],q[3],q[0]],'#15364d88','#537789')+shape(work,'#30e4e51a','#e2b975');
 let seg=(u,v,c,d)=>line5(...u,...v,c,d);
 out+=rep(9,i=>seg(P((i+1)*l/10,0,p),P((i+1)*l/10,w,p),'#4384996a')+seg(P(0,(i+1)*w/10,p),P(l,(i+1)*w/10,p),'#4384996a'))
 if(z.count<=500){
 let lamps=Array.from({length:z.count},(_,i)=>[(i%x+.5)*sx,(Math.floor(i/x)+.5)*sy]).sort((u,v)=>P(...u,m)[1]-P(...v,m)[1]);
 if(beams&&z.count<=120)for(let [u,v] of lamps){
 let points=[];for(let k=0;k<48;k++){
 let c=Math.cos(k*Math.PI/24),d=Math.sin(k*Math.PI/24),t=Math.min(diam/2,c>0?(l-u)/c:c<0?-u/c:Infinity,d>0?(w-v)/d:d<0?-v/d:Infinity);points.push(P(u+t*c,v+t*d,p))}
 let left=points.reduce((l,v)=>v[0]<l[0]?v:l),right=points.reduce((l,v)=>v[0]>l[0]?v:l);
 out+=shape(points,'#27ddea09','#2ce4f139')+shape([P(u,v,m),left,right],'url(#cone3)')
 }
 for(let [u,v] of lamps){let point=P(u,v,m);out+=seg(P(u,v,ce),point,'#90acbc')+ring(...point,Math.min(4,s*sx/4,s*sy/4),'#fff',aqua)}
 }
 return out+seg(q[1],q[2],'#7aa5ba','4 6')+seg(q[3],q[2],'#7aa5ba','4 6')+seg(q[2],base[2],'#7aa5ba','4 6')+txt(320,328,dimension(l)+' × '+dimension(w)+' × '+dimension(ce))
}
function paint(){
 if(!lastRoom||lastRoom.invalid||quick)return;
 const z=lastRoom;
 $('#sheet').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 343" style="direction:ltr" font-family="sans-serif" font-size="17" role="img" aria-label="${L(viewNames[view])}"><defs>${['cone','cone3'].map((n,i)=>`<linearGradient id="${n}" x2="0%" y2="100%"><stop stop-color="#b9faff" stop-opacity="${i?.35:.54}"/><stop offset="100%" stop-color="#2ad7e5" stop-opacity=".06"/></linearGradient>`).join('')}</defs>${[plan,elevation,iso][view](z)}</svg>`
}
const viewNames=['Plan|المسقط','Elevation|واجهة جانبية','3D view|منظور ثلاثي'];
function drawRoom(){
 const z=lastRoom;
 if(quick||z.invalid){$('#drawing').innerHTML='';return}
 let dense=view===1?z.x>160:z.count>500;
 $('#drawing').innerHTML=`<div class="plotbox"><div class="row">${tabs(viewNames,view,'view=INDEX;drawRoom()')}<label><input type="checkbox" ${beams?'checked':''} onchange="beams=this.checked;drawRoom()">${t('Beam outlines','حدود الحزم')}</label></div><div id="sheet"></div>
 ${view===2?`<label class="orbit">${t('Rotate','تدوير')}<input type="range" min="5" max="85" value="${angle}" oninput="angle=+this.value;paint();$('#degrees').textContent=angle+'°'"><bdi id="degrees">${angle}°</bdi></label>`:''}
 <div class="caption">${dense?t('Dense grid. Individual fixtures omitted.','شبكة كثيفة. لا تُعرض الوحدات منفردة.'):view===2&&z.count>120?t('Cones hidden above 120 fixtures.','تُخفى الحزم عند تجاوز 120 وحدة.'):view===1?t('C ceiling · M mounting · WP working plane · Hₘ effective height','C السقف · M التركيب · WP سطح العمل · Hₘ الارتفاع الفعال'):view===0?t('Wall offsets','البعد عن الجدار')+' · X '+dimension(z.sx/2)+' / Y '+dimension(z.sy/2):t('Schematic only · no simulated lux values','رسم توضيحي فقط · لا يمثل محاكاة الاستضاءة')}</div></div>`;paint()
}
function refreshRoom(){
 const z=lastRoom=calcRoom(),bad=!!z.invalid;
 $('#jump').textContent=bad?t('Review errors ↓','راجع الأخطاء ↓'):fmt(z.count)+t(' luminaires',' وحدة')+'  ·  '+fmt(z.lux)+' lx  ·  '+(z.warnings.length?'⚠ ':'')+t('Results ↓','النتائج ↓');
 $('#saveR').disabled=bad;$('#print').disabled=bad;
 if(bad){
 $('#summary').innerHTML=`<div class="invalid"><h2>${t('Check the inputs','راجع المدخلات')}</h2>${z.invalid.map(w=>'<p>'+w+'</p>').join('')}</div>`;
 for(let k of ['#drawing','#checks','#equations'])$(k).innerHTML='';
 return
 }
 const {A,min,raw,count,lux,load,lp,E,F,u,f,W,x,y,X,Y,sx,sy,spacing,diam,H,ri,warnings,limits}=z;
 const pair=(a,b)=>'<bdi dir="ltr">'+fmt(a)+' × '+fmt(b)+'</bdi>';
 $('#summary').innerHTML=`<div class="totals">${[[t('Luminaires','عدد الوحدات'),fmt(count),quick?t('Lumen method','طريقة اللومن'):pair(x,y)],[t('Average lux','متوسط الاستضاءة'),fmt(lux),t('Target ','الهدف ')+fmt(E)+' lx'],[t('Load','الحمل'),fmt(load)+' kW',fmt(lp)+' W/m²']].map(([l,k,s])=>`<div><small>${l}</small><strong><bdi>${k}</bdi></strong><span>${s}</span></div>`).join('')}</div>
 ${reference?`<div class="baseline">${t('Baseline → current','المرجع ← الحالي')} · <bdi>${fmt(reference.count)} → ${fmt(count)}</bdi> ${t('units','وحدة')} &nbsp; <bdi>${fmt(reference.lux)} → ${fmt(lux)} lx</bdi> &nbsp; <bdi>${fmt(reference.load)} → ${fmt(load)} kW</bdi></div>`:''}
 ${warnings.length?`<div class="alerts">${warnings.map(w=>'<div>⚠ '+w+'</div>').join('')}</div>`:''}`
 drawRoom();
 let rows=[['Floor area|مساحة الأرضية',fmt(A)+' m²'],['Lumen minimum|الحد الأدنى باللومن',fmt(min)],['Unrounded|قبل التقريب',fmt(raw)],['Power density|كثافة القدرة',fmt(lp)+' W/m²']];
 if(!quick)rows.push(['Effective height|الارتفاع الفعّال',dimension(H)],['Room index K|معامل الغرفة',fmt(ri)],['Beam diameter|قطر الحزمة',dimension(diam)],['Spacing limit|حد التباعد',dimension(spacing)],['X spacing|تباعد X',dimension(sx)],['Y spacing|تباعد Y',dimension(sy)],['X wall offset|البعد عن الجدار X',dimension(sx/2)],['Y wall offset|البعد عن الجدار Y',dimension(sy/2)]);
 $('#checks').innerHTML=`<div class="inspection"><h2>${t('Engineering review','المراجعة الهندسية')}</h2>
 <p>${quick?t('Height and spacing are excluded. Switch to Advanced Engineering to check the layout.','لا يشمل التقدير الارتفاع والتباعد. انتقل إلى التصميم المتقدم لفحص التوزيع.'):t('Automatic grid ','الشبكة التلقائية ')+pair(X,Y)+' · '+(limits?t('The spacing constraint raises the fixture count.','شرط التباعد يزيد عدد الوحدات.'):t('The lumen count fits within the spacing limit.','العدد المحسوب باللومن يحقق حد التباعد.'))}</p>
 <div class="metrics">${rows.map(([k,v])=>`<div><small>${L(k)}</small><bdi dir="ltr">${v}</bdi></div>`).join('')}</div></div>`
 $('#equations').innerHTML=`<div dir="ltr">N = ⌈${fmt(E)} × ${fmt(A)} / (${fmt(F)} × ${u} × ${f})⌉ = ${fmt(min)}<br>Eavg = ${fmt(count)} × ${fmt(F)} × ${u} × ${f} / ${fmt(A)} ≈ ${fmt(lux)} lx<br>P = ${fmt(count)} × ${fmt(W)} / 1000 = ${fmt(load)} kW${quick?'':`<br>Hₘ = ${z.m} − ${z.p} = ${dimension(H)} &nbsp; · &nbsp; K = LW / [Hₘ(L + W)] ≈ ${fmt(ri)}<br>D = 2Hₘ tan(${z.b}° / 2) ≈ ${dimension(diam)} &nbsp; · &nbsp; Smax = Hₘ × ${Number(room.shr)} = ${dimension(spacing)}`}</div>`
}
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function plot(s){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 192" style="direction:ltr" font-family="sans-serif" font-size="14" fill="#a9c7d7">${s}</svg>`}
function txt(x,y,s,col='#cee2ee',anchor='middle'){return `<text x="${x}" y="${y}" fill="${col}" text-anchor="${anchor}">${s}</text>`}
function diagram(i,n,v){
let [a,b,c,d,e,f]=v,cyan='#41e1ef',gold='#ffce80',h='',m=[],caption='',next='';
const pair=(x,y,u,labels)=>plot([x,y].map((z,k)=>`<g transform="translate(20 ${k*86+25})">${txt(0,0,labels[k],'#dfeff5','start')}${txt(497,0,fmt(z)+' '+u,'white','end')}<rect y="18" width="498" height="23" rx="3" fill="#223e53"/><rect y="18" width="${498*z/Math.max(x,y,1e-12)}" height="23" rx="3" fill="${k?cyan:gold}"/></g>`).join(''))
if(i===0){
let exact=a*b*10000/(c*d*e),lux=n*c*d*e/(10000*b),k=Math.min(60,n),cols=Math.ceil(Math.sqrt(k*2.6)),rows=Math.ceil(k/cols);
h=plot(`<defs><radialGradient id="pool"><stop stop-color="#65efff" stop-opacity=".65"/><stop offset="1" stop-color="#17c3dd" stop-opacity=".04"/></radialGradient></defs><rect x="29" y="16" width="482" height="154" fill="#102e43" stroke="#85a7b6"/>${rep(cols-1,j=>`<path d="M${29+(j+1)*482/cols} 16v154" stroke="#295066" stroke-dasharray="4 4"/>`)}${rep(rows-1,j=>`<path d="M29 ${16+(j+1)*154/rows}h482" stroke="#295066" stroke-dasharray="4 4"/>`)}${rep(k,j=>`<g transform="translate(${29+(j%cols+.5)*482/cols} ${16+(Math.floor(j/cols)+.5)*154/rows})"><ellipse rx="${235/cols}" ry="${76/rows}" fill="#18556a"/><ellipse rx="${160/cols}" ry="${53/rows}" fill="#1c748a"/><ellipse rx="${90/cols}" ry="${31/rows}" fill="#2c9eb5"/><rect x="-7" y="-3" width="14" height="6" fill="white" rx="2"/></g>`)}${txt(270,189,fmt(b)+' m²  /  '+fmt(a)+' lx')}`);
m=[['Unrounded count|العدد قبل التقريب',fmt(exact)],['Estimated average|المتوسط التقديري',fmt(lux)+' lx'],['Above target|فوق الهدف',fmt(Math.max(0,lux-a))+' lx']];
caption=(n>60?t('First 60 shown. ','تظهر أول 60 وحدة. '):'')+t('Count illustration only. Verify spacing and uniformity in DIALux.','رسم للعدد فقط. تحقّق من التباعد والتجانس في ديالوكس.')
}
if(i===1){
h=plot(`<path d="M90 157A180 131 0 0 1 450 157" fill="none" stroke="#28495d" stroke-width="18"/><path d="M90 157A180 131 0 0 1 ${270-180*Math.cos(n*Math.PI)} ${157-131*Math.sin(n*Math.PI)}" fill="none" stroke="${cyan}" stroke-width="18"/><circle cx="${270-180*Math.cos(n*Math.PI)}" cy="${157-131*Math.sin(n*Math.PI)}" r="6" fill="white"/>${txt(90,187,'0')}${txt(450,187,'1.0')}<g font-size="36">${txt(270,130,fmt(n*100)+'%','white')}</g>${txt(270,158,'U₀')}`)
m=[['Minimum|الأدنى',fmt(a)+' lx'],['Mean|المتوسط',fmt(b)+' lx'],['Difference|الفرق',fmt(b-a)+' lx']]
caption=t('Check the required ratio for the task area.','راجع النسبة المطلوبة لمنطقة العمل.')
}
if(i===2||i===3){
m=[['Connected load|الحمل المتصل',fmt(a*b/1000)+' kW'],['Per luminaire|لكل وحدة',fmt(b)+' W'],i===2?['Area per fixture|المساحة لكل وحدة',fmt(c/a)+' m²']:['Monthly average|المتوسط الشهري',fmt(n/12)+' kWh']];
if(i===2)h=plot(rep(3,k=>`<rect x="${12+k*180}" y="40" width="152" height="112" rx="8" fill="#193d53" stroke="#41748c"/>${txt(88+k*180,85,['N × P','A','LPD'][k])}${txt(88+k*180,115,[fmt(a*b)+' W',fmt(c)+' m²',fmt(n)+' W/m²'][k],cyan)}`)+txt(178,100,'÷')+txt(358,100,'='));
else h=plot(rep(12,k=>`<rect x="${14+43*k}" y="${160-11*(k+1)}" width="34" height="${n?11*(k+1):0}" fill="${k===11?cyan:'#3385a2'}"/>${txt(31+43*k,183,k+1)}`)+txt(519,16,fmt(n)+' kWh','white','end'));
caption=i===2?t('Installed watts divided by floor area.','القدرة المركبة مقسومة على المساحة.'):t('Cumulative energy at equal monthly hours.','الاستهلاك التراكمي عند تساوي ساعات التشغيل الشهرية.')
}
if(i===4){
let old=a*b*c/1000,now=d*e*f/1000;
h=pair(old,now,'kWh',t(['Existing','Proposed'],['الحالي','المقترح']));
m=[['Load before|الحمل الحالي',fmt(a*b/1000)+' kW'],['Load after|الحمل المقترح',fmt(d*e/1000)+' kW'],['Reduction|الخفض',old?fmt(n/old*100)+'%':'—']];
caption=n<0?t('The proposed installation consumes more energy.','يستهلك النظام المقترح طاقة أكبر.'):t('Annual consumption at the entered hours.','الاستهلاك السنوي لساعات التشغيل المدخلة.');next=t('Calculate the cost difference','احسب فرق التكلفة')
}
if(i===5){
h=pair(Math.abs(n/12),Math.abs(n),'SAR',t(['Monthly average','Full year'],['المتوسط الشهري','السنة الكاملة']));
m=[['Energy change|تغيّر الطاقة',fmt(a)+' kWh'],['Tariff|التعرفة',fmt(b)+' SAR/kWh'],['Per month|شهريًا',fmt(n/12)+' SAR']];
caption=n<0?t('Bars show additional cost.','الأعمدة تمثل التكلفة الإضافية.'):t('Assumes even consumption.','يفترض استهلاكًا متساويًا.');if(n>0)next=t('Use as annual savings in payback','استخدم التوفير السنوي لحساب الاسترداد')
}
if(i===6){
let yrs=Math.max(1,Math.ceil(n*1.25)),x=32+468*n/yrs,y=158-125*n/yrs;
h=plot(rep(5,k=>`<path d="M32 ${158-31.25*k}h468" stroke="#264459"/>`)+`<path d="M32 158L500 33" stroke="${cyan}" stroke-width="3"/><path d="M32 ${y}H500" stroke="${gold}" stroke-dasharray="6 4"/><path d="M${x} ${y}V158" stroke="#fff" stroke-dasharray="3 4"/><circle cx="${x}" cy="${y}" r="6" fill="white"/>${txt(32,182,'0')}${txt(500,182,yrs+' yr')}${txt(x+8,y-11,fmt(n)+' yr','white','start')}${txt(500,18,fmt(yrs*b)+' SAR',cyan,'end')}`)
m=[['Payback months|أشهر الاسترداد',fmt(n*12)],['Year 1 net|صافي السنة الأولى',fmt(b-a)+' SAR'],['Year 5 net|صافي السنة الخامسة',fmt(5*b-a)+' SAR']];
caption=t('Cumulative savings in cyan, initial investment in gold.','التوفير التراكمي بالسماوي والاستثمار الأولي بالذهبي.')
}
if(i===7){
let wh=n*c,frac=d*e/10000;
h=plot(`<rect x="37" y="37" width="450" height="120" rx="11" stroke="#89acbb" stroke-width="3" fill="#203d50"/><rect x="489" y="78" width="12" height="39" fill="#89acbb"/><rect x="46" y="46" width="${432*frac}" height="102" fill="${cyan}" rx="4"/>${rep(9,k=>`<path stroke="#0d263b" stroke-width="3" d="M${46+43.2*(k+1)} 46v102"/>`)}${txt(264,182,fmt(frac*100)+'%')}`)
m=[['Nominal|الاسمية',fmt(wh/1000)+' kWh'],['Delivered|المتاحة للحمل',fmt(a*b/1000)+' kWh'],['Autonomy|الاستقلالية',fmt(b)+' d']];
caption=t('Usable energy after discharge limits and losses.','الطاقة المتاحة بعد حدود التفريغ والفواقد.');next=t('Size panels for this load','احسب الألواح لهذا الحمل')
}
if(i===8){
h=pair(a/b,n,'Wp',t(['Ideal array','With losses'],['القدرة المثالية','مع الفواقد']));
m=[['Daily energy|الطاقة اليومية',fmt(a)+' Wh'],['Effective sun|الشمس الفعالة',fmt(b*c/100)+' h'],['Loss allowance|بدل الفاقد',fmt(n-a/b)+' Wp']];
caption=t('Check the worst month and required recharge time.','راجع أسوأ شهر ووقت إعادة الشحن المطلوب.')
}
return h+'<p class="caption">'+caption+'</p>'+facts(m)+(next?`<a class="transfer" href="${route(i+1)}" onclick="passTo(${i+1})">${next} ${arrow()}</a>`:'')
}
function fail(msg){$('#live').innerHTML='<h2>'+t('Check your inputs','راجع المدخلات')+'</h2><p class="warning">'+esc(msg)+'</p>'}
function decode(){
 let [raw,cert]=values[9],d=decodeMarking(raw,cert);
 if(!d.ok)return fail(t(d.reason,/component/.test(d.reason)?'اللاحقة U تشير إلى مكوّن. راجع شهادة التجميعة الكاملة.':'تحقّق من الرمز والمجموعة والحرارة ومستوى الحماية. أدخل سطرًا واحدًا مطابقًا للمثال أو راجع الشهادة يدويًا.'));
 $('#print').disabled=false;let methods=d.methods;for(let [en,arab] of Object.entries({'Flameproof enclosure':'غلاف مقاوم للهب','Increased safety':'أمان معزّز','Intrinsic safety':'أمان جوهري','Encapsulation':'تغليف','Dust protection by enclosure':'حماية من الغبار بالغلاف','Powder filling':'حشو مسحوقي','Liquid immersion':'غمر في سائل','Pressurization':'ضغط إيجابي','Type n protection':'حماية من النوع n'}))if(ar)methods=methods.replaceAll(en,arab)
 $('#live').innerHTML=`<div class="small">${t('Marking interpretation','تفسير الرمز')}</div><div class="big" dir="ltr">${d.group.split(' ')[2]} · ${d.epl}</div><div>${esc(methods)}</div><div>${t('ATEX category','فئة ATEX')} · ${d.category==='Not supplied'?t('Not stated','غير مذكورة'):d.category}</div><div>${t('Maximum surface temperature','أقصى حرارة للسطح')} · ${d.temp.split(' ')[0]} °C</div><div>${t('Typical EPL zone relationship only','العلاقة المعتادة بين مستوى الحماية والمناطق فقط')}</div><div class="controls">${d.allZones.map(z=>`<span style="border:1px solid #6992a3;border-radius:8px;padding:8px;color:${d.zones.includes(z)?'#51edfc':'#b1c4ca'}">${t('Zone','منطقة')} ${z} ${d.zones.includes(z)?'◆':'—'}</span>`).join('')}</div><div class="warning">${/X$/i.test(cert.trim())?t('X — review specific conditions of use. ','X — راجع شروط الاستخدام الخاصة. '):''}${t('◆ indicates the normal EPL relationship only. No certificate or installation approval.','◆ يبيّن علاقة مستوى الحماية فقط. لا يُعدّ اعتمادًا للشهادة أو التركيب.')}</div>`
}
function update(){valid=false;$('#print').disabled=true;if(id!==9)$('#pin').disabled=true;
 if(id===9)return decode();
 let v=values[id].map(Number);
 for(let [i,k] of keys(id).entries()){
 let [name,u,def,min=0.000001,max=u==='%'?100:1e10,whole]=fields[k],x=v[i];
 if(values[id][i]===''||!Number.isFinite(x)||x<min||x>max||whole&&!Number.isInteger(x))return fail(L(name)+' · '+(whole?t('Enter a positive whole number up to 1,000,000.','أدخل عددًا صحيحًا موجبًا حتى مليون.'):u==='%'?t('Enter more than 0 and at most 100.','أدخل قيمة أكبر من صفر وحتى 100.'):min===.000001?t('Enter a positive value.','أدخل قيمة موجبة.'):t('Allowed range','النطاق المسموح')+' '+min+' – '+max))
 }
 if(id===1&&v[0]>v[1])return fail(t('Minimum illuminance cannot exceed the average.','لا يمكن أن تتجاوز أدنى استضاءة المتوسط.'))
 let n=compute[id](v);
 if(!Number.isFinite(n)||Math.abs(n)>1e15)return fail(t('Check the scale of the inputs.','تحقّق من حجم القيم المدخلة.'))
valid=true;$('#print').disabled=false;$('#pin').disabled=false;
$('#live').innerHTML=`<div class="kicker">${L(['Estimated quantity|العدد التقديري','Uniformity ratio|نسبة التجانس','Power density|كثافة القدرة','Annual energy use|الاستهلاك السنوي','Annual energy saved|التوفير السنوي للطاقة','Annual cost savings|التوفير السنوي للتكلفة','Simple payback|فترة الاسترداد','Nominal capacity|السعة الاسمية','Minimum array estimate|الحد الأدنى التقديري'][id])}</div><div class="big"><bdi dir="ltr">${fmt(n)}</bdi> <small>${unit(id)}</small></div>${compare(n)}${diagram(id,n,v)}<div class="trace" dir="ltr">${trace(v)} ≈ ${fmt(n)}</div>`
}

function editTool(index,value){values[id][index]=value;update()}
function clearToolRef(){delete pin[id];render()}

function navigate(){
 ar=Number(document.documentElement.lang==='ar')
 id=Number(document.body.dataset.tool)
 try{
 const key='atl-tool-transfer3',v=JSON.parse(sessionStorage.getItem(key))
 sessionStorage.removeItem(key)
 if(v&&v.path===location.pathname&&Date.now()-v.time<60000){
  const numbers=a=>Array.isArray(a)&&a.every(x=>typeof x==='number'||typeof x==='string'&&(x===''||Number.isFinite(+x)))
  if(typeof v.project==='string')project=v.project.slice(0,75)
  if(typeof v.query==='string')query=v.query.slice(0,200)
  if(Number.isInteger(v.category)&&cats[v.category])category=v.category
  for(let i=0;i<10;i++){
   const a=v.values[i]
   if(a.length===values[i].length&&(i===9?a.every(x=>typeof x==='string'):numbers(a))) values[i]=a
   if(i<9&&numbers(v.pin[i])&&v.pin[i].length===values[i].length)pin[i]=v.pin[i]
  }
  if(numbers(Object.keys(specs).map(k=>v.room[k])))for(const k of Object.keys(specs))room[k]=v.room[k]
  if(v.reference&&[v.reference.count,v.reference.lux,v.reference.load].every(Number.isFinite))reference=v.reference
  quick=!!v.quick;custom=!!v.custom;beams=!!v.beams
  if([0,1,2].includes(v.view))view=v.view
  if(Number.isFinite(v.angle)&&v.angle>=5&&v.angle<=85)angle=v.angle
 }
 }catch{}
 if(id===9){
 const example=new URLSearchParams(location.search).get('example')
 if(allowedExamples.includes(example))values[9]=[example,'']
 }
 render()
}
document.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.defaultPrevented)return
 const a=event.composedPath().find(x=>x.tagName==='A')
 if(!a||a.origin!==location.origin||!/^\/(ar\/)?tools\//.test(a.pathname))return
 try{sessionStorage.setItem('atl-tool-transfer3',JSON.stringify({time:Date.now(),path:a.pathname,values,project,room,reference,quick,custom,beams,view,angle,pin,category,query}))}catch{}
})
navigate()