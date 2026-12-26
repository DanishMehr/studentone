/* Defensive navigation and mobile interaction fixes. */
(function(){
"use strict";
function activate(id){
 const target=document.getElementById("v-"+id);
 if(!target)return;
 document.querySelectorAll(".view").forEach(v=>{v.hidden=v!==target;});
 document.querySelectorAll(".bot [data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab===id));
 window.scrollTo({top:0,behavior:"instant"});
}
document.addEventListener("click",e=>{
 const control=e.target.closest("[data-tab]");
 if(control){const id=control.dataset.tab;setTimeout(()=>activate(id),0);}
});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){
  const panel=document.getElementById("globalResults");
  if(panel)panel.hidden=true;
 }
});
})();
