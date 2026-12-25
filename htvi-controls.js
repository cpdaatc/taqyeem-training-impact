/* HT-01/02/04/05: local synthetic measurement and review aid. No data persistence. */
(function(root){
"use strict";
const valid=(v,min,max)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max;
function evaluate(x){
 const count=v=>valid(v,0,1000000)&&Number.isInteger(v), pct=v=>valid(v,0,100);
 const errors=[],warnings=[];
 if(![x.invited,x.deferred,x.respondents,x.satisfied,x.paired].every(count))errors.push("الأعداد يجب أن تكون أعدادًا صحيحة غير سالبة.");
 const eligible=count(x.invited)&&count(x.deferred)&&x.deferred<=x.invited?x.invited-x.deferred:null;
 if(eligible===null||x.respondents>eligible||x.satisfied>x.respondents||x.paired>eligible)errors.push("المؤجلون ≤ المستهدفون؛ المستجيبون والمقترنون ≤ المستحقون؛ الراضون ≤ المستجيبون.");
 const nullablePct=v=>v===null||pct(v);
 if(![x.pre,x.post,x.practical,x.overall,x.l3,x.l4].every(nullablePct))errors.push("الدرجات والنسب يجب أن تكون بين 0 و100 أو فارغة.");
 if(x.cost!==null&&!valid(x.cost,0,1e12)||x.benefit!==null&&!valid(x.benefit,0,1e12))errors.push("التكلفة والمنفعة يجب أن تكونا غير سالبتين.");
 const ready=errors.length===0, period=!!x.period?.trim(), source=!!x.evidence?.trim(), scope=!!x.competency?.trim()&&!!x.outcome?.trim()&&!!x.gap?.trim();
 const r=(n,d)=>ready&&d>0?n/d*100:null;
 const pairedValid=ready&&x.paired>0&&pct(x.pre)&&pct(x.post)&&period&&source&&scope;
 const sampleSmall=ready&&(x.respondents>0&&x.respondents<10||x.paired>0&&x.paired<10);
 if(sampleSmall)warnings.push("العينة أقل من 10 في أحد القياسات: حد تحذيري توضيحي، لا يُعمم الاستنتاج.");
 if(!period||!source||!scope)warnings.push("أكمل الفترة ومرجع الدليل وفجوة الأداء والكفاءة وناتج التعلم.");
 if(ready&&eligible===0)warnings.push("لا يوجد مستحقون في الفترة؛ النسب غير متاحة.");
 if(ready&&eligible>0&&(x.respondents<eligible||x.paired<eligible))warnings.push("التغطية غير مكتملة؛ الاستجابات والتقييمات المفقودة لا تُحتسب نجاحًا أو إخفاقًا.");
 let recommendation="يلزم استكمال القياس ومراجعة بشرية.";
 if(ready&&period&&source&&scope&&pct(x.overall)&&pct(x.practical)){
  if(x.overall>=85&&x.practical<80)recommendation="تقديم مشترك: مراجعة نظرية مختصرة مع تعزيز عملي؛ لا اعتماد آلي.";
  else if(x.overall>=85&&x.practical>=80)recommendation="مرشح لدراسة الاستمرار أو التوسع بعد مراجعة الدليل.";
  else if(x.practical>=80&&x.overall<85)recommendation="سد فجوة المعرفة أو القياس العام؛ مراجعة بشرية.";
  else recommendation="دراسة إعادة تصميم النشاط وتعزيز الممارسة؛ مراجعة بشرية.";
 }
 if(ready&&pct(x.overall)&&pct(x.practical)&&Math.abs(x.overall-x.practical)>=10)warnings.push("فارق 10 نقاط أو أكثر بين الدرجة الإجمالية والعملية؛ افحص سبب التفاوت قبل القرار.");
 if(sampleSmall)recommendation="عينة صغيرة: "+recommendation;
 const costValid=ready&&valid(x.cost,0,1e12)&&!!x.costSource?.trim();
 const benefitValid=ready&&valid(x.benefit,0,1e12)&&!!x.benefitSource?.trim();
 return {errors,warnings,eligible:ready?eligible:null,deferred:ready?x.deferred:null,responseRate:r(x.respondents,eligible),missingResponses:ready?eligible-x.respondents:null,l1:r(x.satisfied,x.respondents),pairedCoverage:r(x.paired,eligible),missingPairs:ready?eligible-x.paired:null,l2GainPP:pairedValid?x.post-x.pre:null,l3:ready&&period&&source&&pct(x.l3)?x.l3:null,l4:ready&&period&&source&&pct(x.l4)?x.l4:null,costPerEligible:costValid&&eligible>0?x.cost/eligible:null,scenarioNet:costValid&&benefitValid?x.benefit-x.cost:null,scenarioROI:costValid&&benefitValid&&x.cost>0?(x.benefit-x.cost)/x.cost*100:null,recommendation,decision:"يحتاج اعتمادًا بشريًا؛ ليست نتيجة سببية ولا عائدًا محققًا."};
}
if(typeof module!=="undefined")module.exports={evaluate};
if(!root.document)return;
const form=root.document.querySelector("#htv-form");if(!form)return;
const keys=["invited","deferred","respondents","satisfied","paired","pre","post","practical","overall","l3","l4","cost","benefit"],texts=["gap","competency","outcome","period","evidence","costSource","benefitSource"];
const get=()=>Object.fromEntries([...keys.map(k=>[k,form.elements[k].value===""?null:Number(form.elements[k].value)]),...texts.map(k=>[k,form.elements[k].value]),["rubric",form.elements.rubric.value]]);
const fmt=(v,s="")=>v===null||!Number.isFinite(v)?"غير متاح":new Intl.NumberFormat("ar-SA",{maximumFractionDigits:1}).format(v)+s;
function render(){const x=get(),m=evaluate(x);
 const lines=[["L1 رضا المستجيبين",fmt(m.l1,"%")],["معدل الاستجابة",fmt(m.responseRate,"%")],["الاستجابات المفقودة",fmt(m.missingResponses)],["L2 فرق المتوسط المقترن",fmt(m.l2GainPP," نقطة مئوية")],["تغطية القياس المقترن",fmt(m.pairedCoverage,"%")],["قياسات مقترنة مفقودة",fmt(m.missingPairs)],["L3 السلوك",fmt(m.l3,"%")],["L4 النتيجة المؤسسية",fmt(m.l4,"%")],["التكلفة لكل مستحق (ر.س.)",fmt(m.costPerEligible)],["صافي المنفعة الافتراضي (ر.س.)",fmt(m.scenarioNet)],["ROI افتراضي فقط",fmt(m.scenarioROI,"%")]];
 const target=root.document.querySelector("#htv-results");target.replaceChildren();for(const [l,v] of lines){const cell=root.document.createElement("div"),a=root.document.createElement("small"),b=root.document.createElement("strong");a.textContent=l;b.textContent=v;cell.append(a,b);target.append(cell);}
 root.document.querySelector("#htv-feedback").textContent=[...m.errors,...m.warnings,m.recommendation,m.decision].join("\n");root.document.querySelector("#htv-export").disabled=m.errors.length>0;return {x,m};
}
form.addEventListener("input",render);
root.document.querySelector("#htv-export").addEventListener("click",()=>{const {x,m}=render();if(m.errors.length)return;const data={type:"synthetic training impact review",version:"HT-01–05 / 1.0",inputs:x,results:m,definitions:{eligible:"invited minus deferred",L1:"satisfied/respondents",L2:"paired post minus paired pre (percentage points)",L3:"observed behaviour supplied with source",L4:"institutional result, not causal",ROI:"hypothetical (benefit-cost)/cost; source required; not realized",sampleWarning:"illustrative n<10",recommendation:"overall >=85 and practical <80: joint offering; >=85 and >=80: consider continuation; otherwise review gaps; human approval required"},recordedAt:new Date().toISOString()};const a=root.document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.href=u;a.download="synthetic-training-impact-review.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
render();
})(typeof window!=="undefined"?window:globalThis);
