const assert=require("node:assert/strict"),{evaluate}=require("./htvi-controls.js");
const base={invited:60,deferred:5,respondents:50,satisfied:45,paired:40,pre:60,post:85,overall:85,practical:75,l3:null,l4:null,cost:null,benefit:null,period:"demo",evidence:"demo",gap:"demo",competency:"demo",outcome:"demo",costSource:"",benefitSource:""};
let n=0;function pass(name,fn){fn();n++;console.log("PASS "+name)}
pass("denominator excludes deferred",()=>{let m=evaluate(base);assert.equal(m.eligible,55);assert.equal(m.missingResponses,5);assert.equal(m.missingPairs,15)});
pass("L1 distinct from L2",()=>{let m=evaluate(base);assert.equal(m.l1,90);assert.equal(m.l2GainPP,25);assert.equal(m.l3,null);assert.equal(m.l4,null)});
pass("85 overall and 75 practical joint recommendation",()=>assert.match(evaluate(base).recommendation,/تقديم مشترك/));
pass("zero denominator",()=>{let m=evaluate({...base,invited:5,deferred:5,respondents:0,satisfied:0,paired:0});assert.equal(m.l1,null);assert.equal(m.responseRate,null);assert.equal(m.l2GainPP,null)});
pass("missing evidence",()=>assert.equal(evaluate({...base,evidence:""}).l2GainPP,null));
pass("missing outcome",()=>assert.equal(evaluate({...base,outcome:""}).l2GainPP,null));
pass("small sample",()=>assert.match(evaluate({...base,respondents:3,satisfied:2,paired:3}).warnings.join(" "),/أقل من 10/));
pass("contradictory count",()=>assert.ok(evaluate({...base,satisfied:51}).errors.length));
pass("out of range",()=>assert.ok(evaluate({...base,practical:101}).errors.length));
pass("no ROI without source",()=>assert.equal(evaluate({...base,cost:50,benefit:80}).scenarioROI,null));
pass("zero cost no ROI",()=>assert.equal(evaluate({...base,cost:0,benefit:80,costSource:"demo",benefitSource:"demo"}).scenarioROI,null));
pass("hypothetical sourced ROI",()=>assert.equal(evaluate({...base,cost:50,benefit:80,costSource:"demo",benefitSource:"demo"}).scenarioROI,60));
pass("clinical institutional effect not inferred",()=>assert.equal(evaluate(base).l4,null));
console.log(n+" tests passed");
