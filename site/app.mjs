import {WORKS,TAGS,createBench,query,related} from "./model.mjs";
const $=id=>document.getElementById(id),bench=createBench();
const initial=location.hash.slice(1);
let selected=WORKS.some(w=>w.id===initial)?initial:WORKS[0].id;
function element(tag,text){
  const e=document.createElement(tag);
  e.textContent=text;
  return e;
}
function sync(){
  $("mode").value=bench.state.mode;
  for(const tag of TAGS) $("tag-"+tag).checked=bench.state.tags.includes(tag);
}
function renderSelection(focus){
  const w=WORKS.find(x=>x.id===selected),list=$("related");
  $("selected-title").textContent=w.title;
  $("selected-image").src="art/"+w.id+".svg";
  $("selected-image").alt="Original abstract plate: "+w.title;
  $("selected-tags").textContent=Object.values(w.tags).flat().join(" / ");
  $("selected-link").href="work.html#"+w.id;
  list.replaceChildren();
  for(const r of related(selected)){
    const li=element("li",""),b=element("button",r.title);
    b.type="button";
    b.dataset.id=r.id;
    b.className="select-work";
    li.append(b,element("span",r.score+" shared: "+r.shared.join(" / ")));
    li.dataset.score=String(r.score);
    list.append(li);
  }
  for(const b of $("results").querySelectorAll("button"))
    b.setAttribute("aria-pressed",b.dataset.id===selected?"true":"false");
  if(focus) $("selected-title").focus();
}
function render(msg){
  const q=query(bench.state),list=$("results");
  list.replaceChildren();
  for(const w of q.matches){
    const li=element("li",""),b=element("button","");
    b.type="button";
    b.dataset.id=w.id;
    b.className="result-button";
    const img=document.createElement("img");
    img.src="art/"+w.id+".svg";
    img.alt="";
    b.append(img,element("span",w.title));
    li.append(b);
    list.append(li);
  }
  for(const tag of TAGS) $("count-"+tag).textContent=String(q.counts[tag]);
  $("total").textContent=q.matches.length+" / "+WORKS.length;
  $("applied").textContent=q.state.mode+" / "+(q.state.tags.join(" · ")||"no tags");
  $("empty").hidden=!!q.matches.length;
  $("history").textContent=bench.depth;
  $("undo").disabled=!bench.depth;
  $("status").textContent=msg;
  renderSelection(false);
}
$("form").addEventListener("input",()=>{
  $("status").textContent="Draft changed. Apply to filter the archive.";
});
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const tags=TAGS.filter(tag=>$("tag-"+tag).checked);
  const changed=bench.apply({mode:$("mode").value,tags});
  sync();
  render(changed?"Archive filtered.":"No change.");
});
$("undo").addEventListener("click",()=>{
  bench.undo();
  sync();
  render("Previous filters restored.");
});
$("reset").addEventListener("click",()=>{
  bench.reset();
  selected=WORKS[0].id;
  sync();
  render("Opening archive restored.");
});
function select(e){
  const button=e.target.closest("button[data-id]");
  if(!button||!WORKS.some(w=>w.id===button.dataset.id)) return;
  selected=button.dataset.id;
  renderSelection(true);
}
$("results").addEventListener("click",select);
$("related").addEventListener("click",select);
sync();
render("Opening archive.");
