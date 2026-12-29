import test from "node:test";
import assert from "node:assert/strict";
import {WORKS,FACETS,TAGS,DEFAULT,normalize,query,related,createBench} from "../site/model.mjs";
const masks=Object.fromEntries(TAGS.map(tag=>[tag,WORKS.reduce((bits,w,i)=>
  Object.values(w.tags).flat().includes(tag)?bits|(1<<i):bits,0)]));
const all=(1<<WORKS.length)-1;
function filterBits(tags,mode,skip){
  let bits=all;
  for(const [facet,labels] of Object.entries(FACETS)){
    if(facet===skip) continue;
    const chosen=labels.filter(t=>tags.includes(t));
    if(!chosen.length) continue;
    const group=chosen.reduce((acc,t)=>mode==="union"?acc|masks[t]:acc&masks[t],
      mode==="union"?0:all);
    bits&=group;
  }
  return bits;
}
const ids=bits=>WORKS.filter((w,i)=>bits&(1<<i)).map(w=>w.id);
test("exhaustive independent bitset filter and excluded-facet counts",()=>{
  let cases=0;
  for(let mask=0;mask<1<<TAGS.length;mask++){
    const tags=TAGS.filter((_,i)=>mask&(1<<i));
    for(const mode of ["union","intersection"]){
      const actual=query({tags,mode});
      assert.deepEqual(actual.matches.map(w=>w.id),ids(filterBits(tags,mode)));
      for(const [group,labels] of Object.entries(FACETS)){
        const eligible=filterBits(tags,mode,group);
        for(const tag of labels) assert.equal(actual.counts[tag],ids(eligible&masks[tag]).length);
      }
      cases++;
    }
  }
  assert.equal(cases,1024);
});
test("independent shared-label matrix and stable ties",()=>{
  for(const [i,w] of WORKS.entries()){
    const expected=[];
    for(const [j,x] of WORKS.entries()){
      if(i===j) continue;
      const common=TAGS.filter(t=>(masks[t]&(1<<i))&&(masks[t]&(1<<j)));
      if(common.length) expected.push({id:x.id,score:common.length,shared:common,j});
    }
    expected.sort((a,b)=>b.score-a.score||a.j-b.j);
    assert.deepEqual(related(w.id).map(x=>({id:x.id,score:x.score,shared:x.shared})),
      expected.map(({id,score,shared})=>({id,score,shared})));
  }
  assert.deepEqual(related("unknown"),[]);
});
test("normalized filter state and bounded transactions",()=>{
  assert.deepEqual(normalize({mode:"bad",tags:["ink","ink","unknown","warm"]}),
    {mode:"union",tags:["ink","warm"]});
  const b=createBench();
  assert.equal(b.apply(DEFAULT),false);
  assert.ok(b.apply({mode:"intersection",tags:["ink","cut"]}));
  const state=b.state;state.tags.push("warm");
  assert.deepEqual(b.state.tags,["ink","cut"]);
  assert.ok(b.undo());
  assert.deepEqual(b.state,DEFAULT);
  for(let i=0;i<40;i++) b.apply({mode:i%2?"union":"intersection",tags:["ink"]});
  assert.equal(b.depth,32);
  b.reset();
  assert.deepEqual(b.state,DEFAULT);
  assert.equal(b.depth,0);
});
