import {readFileSync} from 'node:fs';
const pdfText=readFileSync('fixture.txt','utf8');
const observed=pdfText.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>x.replaceAll('−','-').replaceAll('≤','<='));
if(observed.length!==7 || observed[1]!=='r = -2x + 1 (1)' || observed[2]!=='If x > 0, the claim applies.' || observed[3]!=='If x <= 0, the claim does not apply.' || observed[4]!=='See [1].' || observed[5]!=='Reference [1]: Fictitious Example, 2026.' || observed[6]!=='7') throw Error('fixture PDF text differs');
// PoE synthetic independent intake oracle (no upstream code or network).
// Fixture is intentionally small; literal checking is not a general semantic verifier.
const reference = "Reference [1]: Fictitious Example, 2026.";
const page = "<!-- page 7 -->";
const formula = "$r=-2x+1$";
const condA = "If x > 0, the claim applies.";
const condB = "If x <= 0, the claim does not apply.";
const clean = [page, formula, condA, condB, "See [1].", reference].join("\n");
const checks = [
  ["page", s=>s.includes(page)],
  ["equation", s=>s.includes(formula)],
  ["positive condition", s=>s.includes(condA)],
  ["negative condition", s=>s.includes(condB)],
  ["citation", s=>s.includes("See [1].") && s.includes(reference)]
];
const tokens = s => s.toLowerCase().match(/\b\w+\b/g).sort().join(" ");
const variants = {
  intact: clean,
  flipped_sign: clean.replace("-2x","+2x"),
  missing_page: clean.replace(page,""),
  wrong_reference: clean.replace("See [1].","See [2]."),
  exchanged_conditions: clean.replace(condA,"If x > 0, the claim does not apply.").replace(condB,"If x <= 0, the claim applies."),
  omitted_condition: clean.replace(condB,"")
};
const inputs = Object.entries(variants).map(([name,s])=>{
  const failed = checks.filter(([_,f])=>!f(s)).map(([k])=>k);
  return {name, word_multiset_matches:tokens(s)===tokens(clean), failed, accepted:failed.length===0};
});
const observations = [
  {id:"send",clock:105,parents:[]},
  {id:"recv",clock:95,parents:["send"]},
  {id:"next",clock:110,parents:["recv"]}
];
const byId = new Map(observations.map(e=>[e.id,e]));
const ordered=[]; const visiting=new Set(); const done=new Set();
function visit(id){if(visiting.has(id))throw Error("cycle"); if(done.has(id))return;
  if(!byId.has(id))throw Error("missing parent"); visiting.add(id);
  for(const p of byId.get(id).parents)visit(p);
  visiting.delete(id);done.add(id);ordered.push(id);
}
for(const e of observations)visit(e.id);
const skew=observations.flatMap(e=>e.parents.filter(p=>byId.get(p).clock>e.clock).map(p=>[p,e.id]));
// U is hidden, A=B=U, no direct edge A--B; uniform binary U.
const joint=[{U:0,A:0,B:0,p:.5},{U:1,A:1,B:1,p:.5}];
const p11=joint.filter(e=>e.A&&e.B).reduce((s,e)=>s+e.p,0);
const pA=joint.filter(e=>e.A).reduce((s,e)=>s+e.p,0);
const pB=joint.filter(e=>e.B).reduce((s,e)=>s+e.p,0);
const result={inputs, accepted:inputs.filter(x=>x.accepted).length, mutation_detected:inputs.slice(1).filter(x=>!x.accepted).length, word_multiset_false_accepts:inputs.slice(1).filter(x=>x.word_multiset_matches).map(x=>x.name), dag:{ordered,clock_conflicts:skew,pAB:p11,product:pA*pB,dependent:p11!==pA*pB}};
if(result.accepted!==1 || result.mutation_detected!==5 || ordered.join()!=="send,recv,next" || skew.length!==1 || !result.dag.dependent)throw Error("unexpected result");
console.log(JSON.stringify(result,null,2));