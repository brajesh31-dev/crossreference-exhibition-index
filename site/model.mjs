export const FACETS=Object.freeze({
  medium:Object.freeze(["ink","cut","pencil"]),
  form:Object.freeze(["arc","grid","stripe"]),
  tone:Object.freeze(["warm","cool","mono"])
});
const specimen=(id,title,medium,form,tone)=>Object.freeze({
  id,title,tags:Object.freeze({
    medium:Object.freeze(medium),form:Object.freeze(form),tone:Object.freeze(tone)
  })
});
export const WORKS=Object.freeze([
  specimen("ember","Ember arc",["ink","cut"],["arc","stripe"],["warm"]),
  specimen("lattice","Lattice tide",["ink"],["grid","stripe"],["cool"]),
  specimen("notch","Notch paper",["cut"],["grid"],["warm","mono"]),
  specimen("orbit","Silent orbit",["pencil"],["arc"],["cool","mono"]),
  specimen("veil","Veil line",["ink","pencil"],["stripe"],["mono"]),
  specimen("mosaic","Mosaic inlet",["cut","pencil"],["grid","arc"],["warm","cool"]),
  specimen("line","Near line",["pencil"],["stripe"],["warm","mono"]),
  specimen("gate","Open gate",["ink","cut"],["arc","grid"],["cool"])
]);
export const DEFAULT=Object.freeze({mode:"union",tags:Object.freeze([])});
export const TAGS=Object.freeze(Object.values(FACETS).flat());
export function normalize(raw={}){
  const input=Array.isArray(raw.tags)?raw.tags:[];
  return {mode:raw.mode==="intersection"?"intersection":"union",
    tags:TAGS.filter(t=>input.includes(t))};
}
function match(work,s,skip){
  for(const [group,labels] of Object.entries(FACETS)){
    if(group===skip) continue;
    const active=labels.filter(t=>s.tags.includes(t));
    if(!active.length) continue;
    const includes=t=>work.tags[group].includes(t);
    if(s.mode==="intersection"?!active.every(includes):!active.some(includes)) return false;
  }
  return true;
}
export function query(raw){
  const state=normalize(raw),matches=WORKS.filter(w=>match(w,state)),counts={};
  for(const [group,labels] of Object.entries(FACETS)){
    const eligible=WORKS.filter(w=>match(w,state,group));
    for(const label of labels) counts[label]=eligible.filter(w=>w.tags[group].includes(label)).length;
  }
  return {state,matches,counts};
}
export function related(id){
  const source=WORKS.find(w=>w.id===id);
  if(!source) return [];
  const labels=TAGS.filter(t=>Object.values(source.tags).flat().includes(t));
  return WORKS.filter(w=>w.id!==id).map(w=>{
    const all=Object.values(w.tags).flat();
    const shared=labels.filter(t=>all.includes(t));
    return {id:w.id,title:w.title,score:shared.length,shared};
  }).filter(w=>w.score>0).sort((a,b)=>b.score-a.score);
}
export function createBench(input=DEFAULT){
  let current=normalize(input),history=[];
  return Object.freeze({
    get state(){return {...current,tags:[...current.tags]};},
    get depth(){return history.length;},
    apply(raw){
      const next=normalize(raw);
      if(JSON.stringify(next)===JSON.stringify(current)) return false;
      history.push(current);
      if(history.length>32) history.shift();
      current=next;
      return true;
    },
    undo(){
      if(!history.length) return false;
      current=history.pop();
      return true;
    },
    reset(){current=normalize(input);history=[];}
  });
}
