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
 return {ok:true,marking:s,category:category||"Not supplied",methods:methods.map(c=>c+" — "+map[c][0]).join("; "),group:groupNames[group],temp:max+" °C maximum surface temperature",epl,level:["","Very high","High","Enhanced"][degree[epl[1]]],zones:(dust?["20","21","22"]:["0","1","2"]).slice(degree[epl[1]]-1),allZones:dust?["20","21","22"]:["0","1","2"],warning:suffix==="X"?"Certificate suffix X: specific conditions of use must be reviewed. Certificate status has not been checked.":"Certificate status, exact model, conditions and installation suitability have not been verified."};
}
(function mountDecoder(){
 const form=document.getElementById("ex-form");if(!form)return;
 const input=document.getElementById("ex-input"),cert=document.getElementById("ex-cert"),result=document.getElementById("ex-result");
 function add(tag,value,parent,cls){const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=value;parent.append(e);return e;}
 function run(){const d=decodeMarking(input.value,cert.value);result.replaceChildren();result.hidden=false;result.classList.toggle("ex-unresolved",!d.ok);
  if(!d.ok){add("h3","Manual review required",result);add("p",d.reason,result);add("p","No zone compatibility result is provided.",result);return;}
  add("h3","Marking interpretation — not an approval",result);add("p",d.marking,result,"ex-result-mark");
  const dl=document.createElement("dl");dl.className="ex-result-grid";result.append(dl);
  for(const [key,val] of [["Protection method",d.methods],["Equipment subgroup",d.group],["Temperature",d.temp],["EPL",d.epl+" — "+d.level],["ATEX category prefix",d.category]]){const div=document.createElement("div");add("dt",key,div);add("dd",val,div);dl.append(div);}
  add("h3","Normal zone relationship by EPL only",result);
  const zoneBox=document.createElement("div");zoneBox.className="ex-zone-map";result.append(zoneBox);
  for(const zone of d.allZones){const div=document.createElement("div");div.className=d.zones.includes(zone)?"ex-zone-normal":"ex-zone-insufficient";add("strong","Zone "+zone,div);add("span",d.zones.includes(zone)?"EPL relationship only":"EPL insufficient",div);zoneBox.append(div);}
  add("p",d.warning,result,"ex-result-warning");add("p","Confirm the approved classification, complete certified assembly, gas/dust group, temperature and ambient limits, accessories and project rules before selection.",result,"small");
 }
 form.addEventListener("submit",e=>{e.preventDefault();run();});
 form.addEventListener("reset",()=>{result.hidden=true;result.replaceChildren();});
 for(const e of [input,cert])e.addEventListener("input",()=>{result.hidden=true;result.replaceChildren();});
 const allowed=[...document.querySelectorAll("[data-ex-example]")];for(const b of allowed)b.addEventListener("click",()=>{input.value=b.dataset.exExample;cert.value="";run();input.focus();});
 const example=new URLSearchParams(location.search).get("example");if(example&&allowed.some(b=>b.dataset.exExample===example)){input.value=example;run();}
})();
