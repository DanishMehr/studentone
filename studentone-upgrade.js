/* StudentOne command-centre enhancement. No credentials or private keys belong in this file. */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeText=v=>String(v||"").trim().slice(0,3000);
const key="studentone-upgrade-v1";
let data={chapters:[],notes:[]};
try{Object.assign(data,JSON.parse(localStorage.getItem(key)||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}};
const has=id=>!!$("#"+id);
const show=(el,on)=>{if(el)el.hidden=!on};

/* Theme preference */
const themeBtn=document.createElement("button");
themeBtn.className="account-top";themeBtn.type="button";themeBtn.id="themeToggle";themeBtn.textContent="◐ Theme";
$(".top")?.append(themeBtn);
const storedTheme=localStorage.getItem("studentone-theme");
if(storedTheme)document.documentElement.dataset.theme=storedTheme;
themeBtn.addEventListener("click",()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;localStorage.setItem("studentone-theme",next);});

/* Stage switcher: explicit tags are used so unrelated content is not silently hidden. */
let activeStage="all";
function tagStageCards(){ $(".card").forEach(el=>{const t=(el.textContent||"").toLowerCase();const tags=[];if(/jkbose|cbse|class 9|class 10|class 11|class 12|school|ncert/.test(t))tags.push("school");if(/cuet|university|college|undergraduate|degree|cluster university|kashmir university/.test(t))tags.push("college");if(/jkssb|jkpsc|upsc|ssc|recruitment|competitive|nta/.test(t))tags.push("exam");if(tags.length)el.dataset.stageTags=tags.join(" ");});}
tagStageCards();
$(".stage-pill").forEach(b=>b.addEventListener("click",()=>{activeStage=b.dataset.stage;$(".stage-pill").forEach(x=>x.classList.toggle("active",x===b));document.documentElement.dataset.stage=activeStage;$(".card[data-stage-tags]").forEach(x=>x.hidden=activeStage!=="all"&&!x.dataset.stageTags.split(" ").includes(activeStage));}));

/* Global search across existing and new sections. */
const search=$("#globalSearch"),results=$("#globalResults");
function searchIndex(q){
 const terms=q.toLowerCase().split(/\s+/).filter(Boolean),items=[];
 const sources=[
  ...$$(".update-card").map(el=>({title:el.querySelector("h3")?.textContent||"Official update",desc:el.querySelector(".update-summary")?.textContent||"",tab:el.closest("#v-news")?"news":"notify",el})),
  ...$$("#v-papers .card, #v-academics .card").map(el=>({title:el.querySelector("h3,h2")?.textContent||"Study resource",desc:el.textContent.slice(0,180),tab:el.closest("#v-academics")?"academics":"papers",el})),
  {title:"Scholarship finder",desc:"Find scholarship resources and eligibility links",tab:"more"},
  {title:"Photo and signature resizer",desc:"Resize exam application photo and signature",tab:"tools"},
  {title:"Local coaching directory",desc:"Compare coaching institutes in Jammu and Kashmir",tab:"coaching"}
 ];
 sources.forEach(x=>{const hay=(x.title+" "+x.desc).toLowerCase();if(terms.every(t=>hay.includes(t)))items.push(x)});
 return items.slice(0,8);
}
function drawSearch(){if(!search||!results)return;const q=search.value.trim();if(!q){results.hidden=true;return}const found=searchIndex(q);results.hidden=false;results.innerHTML=found.length?found.map((x,i)=>'<button class="search-result" type="button" data-result="'+i+'"><b>'+esc(x.title)+'</b><div class="note">'+esc(x.desc.slice(0,130))+'</div></button>').join(""):'<div class="empty-state">No matching resources. Try a shorter search.</div>';results._items=found}
search?.addEventListener("input",drawSearch);
results?.addEventListener("click",e=>{const b=e.target.closest("[data-result]");if(!b)return;const item=results._items?.[+b.dataset.result];if(item){if(typeof tab==="function")tab(item.tab);else document.querySelector('[data-tab="'+item.tab+'"]')?.click();if(item.el?.scrollIntoView)item.el.scrollIntoView({behavior:"smooth",block:"center"});results.hidden=true}});
$$("[data-search]").forEach(b=>b.addEventListener("click",()=>{if(search){search.value=b.dataset.search;drawSearch();search.focus()}}));
$$("[data-util-open]").forEach(b=>b.addEventListener("click",()=>{if(typeof tab==="function")tab("tools");document.querySelector('[data-util="photo"]')?.click()}));

/* Official textbook launcher: class selection is retained as context; sources remain on their issuing portals. */
const resourceDestinations={
 jkbose:{url:"https://jkbose.nic.in/",hint:"JKBOSE official website. Locate the e-books / academic resources section and select your class."},
 ncert:{url:"https://ncert.nic.in/textbook.php",hint:"NCERT official textbook portal. Select your class, subject and textbook from the portal."},
 diksha:{url:"https://diksha.gov.in/jk/",hint:"DIKSHA Jammu & Kashmir. Browse the available state-curated digital learning resources."},
 cbse:{url:"https://cbseacademic.nic.in/",hint:"CBSE Academic. Select the curriculum, subject and class-specific academic resources."}
};
function updateOfficialResourceLink(){
 const board=$("#resourceBoard"),level=$("#resourceClass"),link=$("#openOfficialResources"),hint=$("#resourcePortalHint");
 if(!board||!level||!link)return;
 const item=resourceDestinations[board.value]||resourceDestinations.jkbose;
 link.href=item.url;
 link.textContent="Open "+level+" official learning resources ↗";
 if(hint)hint.textContent=item.hint+" Selected level: "+level+".";
}
$("#resourceBoard")?.addEventListener("change",updateOfficialResourceLink);
$("#resourceClass")?.addEventListener("change",updateOfficialResourceLink);
updateOfficialResourceLink();

/* Syllabus tracker. Chapter titles are user-entered to avoid publishing invented syllabi. */
function renderChapters(){const host=$("#chapterList");if(!host)return;host.innerHTML=data.chapters.length?data.chapters.map((c,i)=>'<label class="chapter-row"><input type="checkbox" data-chapter="'+i+'" '+(c.done?"checked":"")+'><span>'+esc(c.board+" · "+c.level+" · "+c.subject+" — "+c.name)+'</span><button type="button" class="btn o" data-remove-chapter="'+i+'">Remove</button></label>').join(""):'<p class="note">No chapters added. Enter chapters from your current official syllabus.</p>'}
$("#addChapter")?.addEventListener("click",()=>{const name=$("#chapterName").value.trim();if(!name)return;data.chapters.push({board:$("#syllabusBoard").value,level:$("#syllabusClass").value,subject:$("#syllabusSubject").value.trim()||"General",name,done:false});save();$("#chapterName").value="";renderChapters()});
$("#chapterList")?.addEventListener("change",e=>{const i=e.target.dataset.chapter;if(i!==undefined){data.chapters[+i].done=e.target.checked;save()}});
$("#chapterList")?.addEventListener("click",e=>{const b=e.target.closest("[data-remove-chapter]");if(b){data.chapters.splice(+b.dataset.removeChapter,1);save();renderChapters()}});

renderChapters();

/* Chapter Learning Studio: validate the learning context and route it to the AI tutor. */
$("#learnChapterBtn")?.addEventListener("click",()=>{
 const board=$("#learnBoard")?.value||"JKBOSE";
 const level=$("#learnClass")?.value||"Class 9";
 const subject=$("#learnSubject")?.value.trim();
 const chapter=$("#learnChapter")?.value.trim();
 const status=$("#learnChapterStatus");
 if(!subject||!chapter){if(status)status.textContent="Enter both a subject and a chapter title to continue.";return;}
 const prompt="Teach me the chapter \""+chapter+"\" for "+board+" "+level+", subject "+subject+". Create a complete student lesson with: (1) learning objectives, (2) prerequisite concepts, (3) clear explanation section by section, (4) definitions and key terms, (5) worked examples, (6) important diagrams described in words where relevant, (7) common misconceptions, (8) a concise revision summary, and (9) 10 graded practice questions with answers and explanations. Match the level of "+level+". Do not claim exact syllabus alignment unless verified; clearly flag any uncertainty.";
 const aiPrompt=$("#aiPrompt");
 if(typeof tab==="function")tab("ai");
 if(aiPrompt)aiPrompt.value=prompt;
 if(status)status.textContent="Opening your "+level+" "+subject+" lesson in StudentOne AI…";
 if(typeof sendTutorQuestion==="function")sendTutorQuestion(prompt);
 else if(status)status.textContent="AI Tutor is not available on this page. Please reload and try again.";
});


/* Personal chapter notes workspace. Notes stay in the current browser until a cloud sync is explicitly configured. */
function drawSavedNotes(){const host=$("#savedStudyNotes");if(!host)return;host.innerHTML=data.notes.length?data.notes.slice().reverse().map((n,rev)=>{const i=data.notes.length-1-rev;return '<article class="chapter-row"><div style="flex:1"><b>'+esc(n.topic)+'</b><p class="note">'+esc(n.board)+' · '+esc(n.level)+' · '+esc(n.subject)+' · '+esc(new Date(n.created).toLocaleDateString())+'</p><p>'+esc(n.content.slice(0,280))+(n.content.length>280?"…":"")+'</p></div><button class="btn o" data-delete-note="'+i+'">Delete</button></article>'}).join(""):'<p class="note">No saved notes yet.</p>'}
$("#saveStudyNote")?.addEventListener("click",()=>{const topic=$("#noteTopic").value.trim(),content=$("#noteContent").value.trim();if(!topic||!content){toast?.("Enter a chapter and notes before saving.");return}data.notes.push({board:$("#noteBoard").value,level:$("#noteLevel").value,subject:$("#noteSubject").value.trim()||"General",topic,content,created:new Date().toISOString()});save();$("#noteTopic").value="";$("#noteContent").value="";drawSavedNotes()});
$("#savedStudyNotes")?.addEventListener("click",e=>{const b=e.target.closest("[data-delete-note]");if(b){data.notes.splice(+b.dataset.deleteNote,1);save();drawSavedNotes()}});
drawSavedNotes();

/* Official paper links: retain source attribution and do not mirror copyrighted papers. */
const paperSources=[
 ["JKSSB","All available recruitment papers","Official question-paper repository","https://www.jkssb.nic.in/QP.html"],
 ["JKPSC","Previous examination papers","Official archive","https://jkpsc.nic.in/static/forms/Old_questionPapers.html"],
 ["JKPSC","CCE Mains papers by year","Official archive","https://jkpsc.nic.in/static/forms/old_paper_KAS_MAINS.html"],
 ["JKBOSE","Board examination resources","Official JKBOSE portal; check current availability","https://jkbose.nic.in/"],
 ["CBSE","Sample question papers and marking schemes","Official CBSE academic resources","https://cbseacademic.nic.in/"],
 ["CUET","CUET examination resources","Official NTA portal","https://exams.nta.ac.in/"],
 ["UPSC","Previous-year question papers","Official UPSC repository","https://www.upsc.gov.in/exam-documents/question-papers/"],
 ["SSC","Candidate resources and notices","Official SSC portal","https://ssc.gov.in/"]
];
function drawPapers(){const host=$("#pyqEnhancedList");if(!host)return;const ex=$("#pyqExam")?.value||"JKSSB",q=($("#pyqSubject")?.value||"").toLowerCase(),yr=$("#pyqYear")?.value||"All years";const rows=paperSources.filter(x=>(ex==="JKSSB"?x[0]==="JKSSB":x[0]===ex||ex==="UPSC"&&x[0]==="UPSC")&&(!q||x.join(" ").toLowerCase().includes(q)));host.innerHTML=rows.map(x=>'<div class="chapter-row"><span><b>'+esc(x[1])+'</b><div class="note">'+esc(x[2])+' · '+esc(yr==="All years"?"Year varies by source":yr+" archive availability varies")+'</div></span><a href="'+x[3]+'" target="_blank" rel="noopener">Open official source ↗</a></div>').join("")||'<p class="note">No matching official repository found. Choose another board or exam.</p>'}
["pyqExam","pyqSubject","pyqYear"].forEach(id=>$("#"+id)?.addEventListener("input",drawPapers));drawPapers();

/* Career pathways are guidance, not admissions or recruitment eligibility guarantees. */
const roadmaps={
 "10":[["Class 10","Review interests, marks and subject strengths."],["Choose a stream","Science, Commerce, Arts/Humanities or vocational pathway."],["Build foundations","Communication, mathematics, digital literacy and study habits."],["Explore opportunities","ITI, polytechnic, skill programmes and senior-secondary options."]],
 "12":[["Science","Explore B.Sc., engineering, medicine and allied health; check entrance and subject prerequisites."],["Commerce","Explore B.Com., BBA, economics, finance, accounting and professional qualifications."],["Arts / Humanities","Explore BA, law, design, social sciences, languages and public-policy pathways."],["Parallel preparation","Compare CUET, university admissions, scholarships and relevant entrance examinations."]],
 "grad":[["Higher study","Consider postgraduate degrees, professional courses and research pathways."],["Skill development","Build domain skills, digital competence, communication and demonstrable projects."],["Recruitment routes","Review JKSSB, JKPSC, UPSC, SSC and sector-specific notifications."],["Eligibility planning","Track age limits, qualifications, domicile rules, application windows and official corrigenda."]]
};
function drawRoadmap(id){const host=$("#roadmapView");if(!host)return;host.innerHTML=(roadmaps[id]||roadmaps["10"]).map((x,i)=>'<div class="road-step"><b>Step '+(i+1)+' · '+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>').join("")}
$$("[data-roadmap]").forEach(b=>b.addEventListener("click",()=>{$$("[data-roadmap]").forEach(x=>x.classList.toggle("on",x===b));drawRoadmap(b.dataset.roadmap)}));drawRoadmap("10");

/* Jammu & Kashmir coaching directory. Public directory data; no unsupported fees/faculty claims. */
let instituteRows=[],compareIds=[];
const PUBLIC_CENTRES=[
{id:"j-jobs-adda",name:"Jobs Adda Coaching Institute",district:"Jammu",locality:"Canal Road, opposite GGM Science College",category:"JKSSB / JKPSC",mode:"Offline",courses:["JKSSB","SSC","Banking","Civil Services"],phone:"7006845597",rating:"4.9",reviews:1419},
{id:"j-career-success",name:"Career Success",district:"Jammu",locality:"Above Creations, Canal Road",category:"JKSSB / JKPSC",mode:"Offline",courses:["JKSSB","JK Police","Banking","SSC","UGC NET"],phone:"9419145317",rating:"4.7",reviews:1722},
{id:"j-study-norms",name:"Study Norms",district:"Jammu",locality:"M.C. Jain Complex, Canal Road / Krishna Nagar",category:"JKSSB / JKPSC",mode:"Hybrid",courses:["JKSSB","J&K GK","Current Affairs","SSC","Banking","UGC NET"],phone:"9149636808",rating:"4.8",reviews:372},
{id:"j-wings",name:"Wings Ek Udaan",district:"Jammu",locality:"48 C/C, Greenbelt Park, Gandhi Nagar",category:"JKSSB / JKPSC",mode:"Hybrid",courses:["JKSSB","JKAS","UPSC","Police","Banking"],phone:"9541942393",rating:"4.7",reviews:295},
{id:"j-sr-college",name:"SR College of Competitions",district:"Jammu",locality:"10 A/C, Gandhi Nagar",category:"UPSC / SSC",mode:"Offline",courses:["UPSC","JKAS","JKSSB"],phone:"1912456098",rating:"4.6",reviews:335},
{id:"j-ramji",name:"Ramji Classes India",district:"Jammu",locality:"A/C-23, Gandhi Nagar, opposite Women College",category:"UPSC / SSC",mode:"Hybrid",courses:["SSC","Banking","JKSSB","Competitive examinations"],phone:"9906087850",rating:"4.5",reviews:341},
{id:"j-lakshya",name:"Lakshya Defence Academy",district:"Jammu",locality:"Lane 4, opposite Ved Mandir Road, Karan Nagar",category:"School tuition",mode:"Offline",courses:["Defence entries","NDA","CDS","CAPF","Police"],phone:"9797519939",rating:"4.8",reviews:1788},
{id:"j-career-focus",name:"Career Focus",district:"Jammu",locality:"288A, Krishna Nagar",category:"JKSSB / JKPSC",mode:"Offline",courses:["Banking","SSC","Government examinations"],phone:"9596732131",rating:"4.9",reviews:919},
{id:"j-academy",name:"The Academy UPSC IAS JKAS",district:"Jammu",locality:"14 B/C, Green Belt Road, Gandhi Nagar",category:"UPSC / SSC",mode:"Offline",courses:["UPSC","JKAS","Civil Services"],phone:"7889551971",rating:"4.9",reviews:202},
{id:"j-chanakya",name:"Chanakya IAS Academy",district:"Jammu",locality:"47 C/C, Green Belt Road, Gandhi Nagar",category:"UPSC / SSC",mode:"Offline",courses:["UPSC","JKAS","Civil Services"],phone:"8715823063",rating:"4.6",reviews:840},
{id:"j-genesis",name:"Genesis by Rahul",district:"Jammu",locality:"8 B/C, Hospital Road, Gandhi Nagar",category:"UPSC / SSC",mode:"Hybrid",courses:["UPSC","JKAS","JKSSB"],phone:"9149619540",rating:"4.9",reviews:40},
{id:"s-pw-baghat",name:"Physics Wallah Vidyapeeth Srinagar",district:"Srinagar",locality:"VP Baghat, Airport Road, Barzulla",category:"NEET / JEE",mode:"Offline",courses:["NEET","IIT-JEE","Foundation Classes"],phone:"8047491022",rating:"4.8",reviews:3038},
{id:"s-quint",name:"Quintessence – Classes for IAS",district:"Srinagar",locality:"QCR Tripoint, Gole Market Road, Karan Nagar",category:"UPSC / SSC",mode:"Hybrid",courses:["UPSC","JKAS","JKSSB"],phone:"7006356779",rating:"4.6",reviews:156},
{id:"s-aakash",name:"Aakash Institute Raj Bagh",district:"Srinagar",locality:"Old Zero Bridge, near Hotel Remano, Raj Bagh",category:"NEET / JEE",mode:"Offline",courses:["NEET","IIT-JEE","Foundation"],phone:"8491047228",rating:"4.2",reviews:1597},
{id:"a-ink",name:"INK Institute Anantnag",district:"Anantnag",locality:"Railway Station Road",category:"NEET / JEE",mode:"Offline",courses:["NEET","JEE","Science foundation"],phone:"9797107686",rating:"4.6",reviews:156},
{id:"a-kcsa",name:"Kashmir Civil Services Academy",district:"Anantnag",locality:"KP Road, Nai Basti",category:"UPSC / SSC",mode:"Offline",courses:["JKAS","JKSSB","SSC","Banking"],phone:"7006139419",rating:"4.8",reviews:53},
{id:"a-iitian",name:"IITian's Academy",district:"Anantnag",locality:"KP Road, Qazi Bagh",category:"NEET / JEE",mode:"Offline",courses:["IIT-JEE","NEET","Science"],phone:"7006723450",rating:"4.7",reviews:113},
{id:"p-rrc",name:"Reading Room Classes (RRC)",district:"Pulwama",locality:"Ahad's Tower, near District Hospital",category:"School tuition",mode:"Offline",courses:["Classes 9–12","NEET","JEE","JKAS","JKSSB"],phone:"6006600148",rating:"4.7",reviews:15},
{id:"k-mindspark",name:"Mind Spark Coaching",district:"Kathua",locality:"Near Radio Station Road",category:"JKSSB / JKPSC",mode:"Offline",courses:["Government exams","Competitive examinations","Computer skills"],phone:"9622112300",rating:"4.8",reviews:72},
{id:"k-ibt",name:"IBT Kathua",district:"Kathua",locality:"2nd Floor, Dayal House Bakery, opposite Bhagat Singh Park",category:"UPSC / SSC",mode:"Offline",courses:["Banking","SSC","Government recruitment"],phone:"9419111024",rating:"4.8",reviews:126},
{id:"k-excel",name:"Excel Net Coaching Institute",district:"Kathua",locality:"Near Sigma Lab, Saheedi Chowk",category:"Skill / computer",mode:"Offline",courses:["Computer training","Banking","SSC","JKSSB"],phone:"7006209373",rating:"4.8",reviews:180},
{id:"u-panacea",name:"Panacea Classes",district:"Udhampur",locality:"Gole Mela, Kahsado Tran",category:"JKSSB / JKPSC",mode:"Offline",courses:["JKSSB","JK Police","Government examinations"],phone:"9796661126",rating:"4.9",reviews:154},
{id:"u-cognisive",name:"Cognisive Educational Institute",district:"Udhampur",locality:"Adarsh Colony",category:"School tuition",mode:"Hybrid",courses:["Classes 9–12","NEET","JEE","JKSSB","SSC","Banking"],phone:"9419216142",rating:"4.8",reviews:96},
{id:"b-aakash",name:"Aakash Institute Baramulla",district:"Baramulla",locality:"Ground Floor, Green Town, Sopore Bypass Road, near Zaroon Filling Station",category:"NEET / JEE",mode:"Offline",courses:["NEET","IIT-JEE","Foundation Classes"],phone:"8899003339",website:"https://centers.aakash.ac.in/aakash-institute-baramulla-coaching-center-sopore-bypass-road-baramulla-298365/Home"},
{id:"b-bansal",name:"Bansal Classes Baramulla",district:"Baramulla",locality:"Baramulla; call to confirm exact branch location",category:"NEET / JEE",mode:"Offline",courses:["IIT-JEE","NEET"],phone:"9773343246",website:"https://bansal.ac.in/centres/baramulla"},
{id:"bd-aakash",name:"Aakash Institute Budgam (Rawalpora)",district:"Budgam",locality:"Chanpora Bypass Road, NH 1, Rawalpora, adjacent to Indus Towers",category:"NEET / JEE",mode:"Offline",courses:["NEET","IIT-JEE","Foundation Classes"],phone:"6006750448",website:"https://centers.aakash.ac.in/aakash-institute-rawalpora-coaching-center-rawalpora-budgam-99667/Home"},
{id:"bd-meer",name:"Meer Sir Academy Kashmir",district:"Budgam",locality:"C3, 3rd Floor, Crescent City Centre, near Bus Stand, Budgam",category:"School tuition",mode:"Hybrid",courses:["Classes 8–12","JKBOSE","CBSE","NEET","JEE","CUET","JKSSB","JKPSC"],phone:"6006688498",website:"https://www.meersir.com/meer-sir-academy-kashmir/"},
{id:"skie-srinagar",name:"SKIE Classes – Parraypora Campus",district:"Srinagar",locality:"Bismillah Colony, Parraypora",category:"NEET / JEE",mode:"Offline",courses:["NEET","JEE","Foundation","School academics"],phone:"8082834363",website:"https://skie.live/uri"},
{id:"skie-rajbagh",name:"SKIE Classes – Rajbagh Campus",district:"Srinagar",locality:"Near Samci Riviera Restaurant, Rajbagh",category:"NEET / JEE",mode:"Offline",courses:["NEET","JEE","Foundation"],phone:"7889820153",website:"https://skie.live/uri"},
{id:"skie-soura",name:"SKIE Classes – Soura Campus",district:"Srinagar",locality:"Main Road, Soura, near SKIMS",category:"NEET / JEE",mode:"Offline",courses:["NEET","JEE","Foundation"],phone:"9070331617",website:"https://skie.live/uri"},
{id:"skie-anantnag",name:"SKIE Classes – Anantnag Campus",district:"Anantnag",locality:"KP Road, opposite General Bus Stand, near SMega Mart",category:"NEET / JEE",mode:"Offline",courses:["NEET","JEE","Foundation"],phone:"9541220383",website:"https://skie.live/uri"},
{id:"skie-sopore",name:"SKIE Classes – Sopore Campus",district:"Baramulla",locality:"Bypass Road, Noorbagh, Sopore",category:"NEET / JEE",mode:"Offline",courses:["NEET","JEE","Foundation"],phone:"8899992234",website:"https://skie.live/uri"},
{id:"skie-kangan",name:"SKIE Classes – Kangan Campus",district:"Ganderbal",locality:"Opposite SDM Office, Kangan",category:"NEET / JEE",mode:"Offline",courses:["NEET","JEE","Foundation"],phone:"9103467835",website:"https://skie.live/uri"},
{id:"skie-boniyar",name:"SKIE Classes – Boniyar Campus",district:"Baramulla",locality:"Main Market, near J&K Bank, Boniyar",category:"NEET / JEE",mode:"Offline",courses:["NEET","JEE","Foundation"],phone:"9682548833",website:"https://skie.live/uri"},
{id:"skie-kupwara",name:"SKIE Classes – Kupwara Campus",district:"Kupwara",locality:"Al-Habib Complex, Lolab Parallel Bypass Road, opposite Boys HSS",category:"NEET / JEE",mode:"Offline",courses:["Classes 6–10","NEET foundation","JEE foundation"],phone:"9541929846",website:"https://skie.live/@kupwara"},
{id:"skie-handwara",name:"SKIE Classes – Handwara Campus",district:"Kupwara",locality:"Bus Stand Road, near GMC Handwara",category:"NEET / JEE",mode:"Offline",courses:["School academics","NEET foundation","JEE foundation"],phone:"9541929848",website:"https://skie.live/uri"},
{id:"skie-chadoora",name:"SKIE Classes – Chadoora Campus",district:"Budgam",locality:"Near Srinagar Chungi, Chadoora",category:"NEET / JEE",mode:"Offline",courses:["School academics","NEET foundation","JEE foundation"],phone:"9186243105",website:"https://skie.live/uri"},
{id:"skie-uri",name:"SKIE Classes – Uri Campus",district:"Baramulla",locality:"Ward 6, Amloq Colony, Uri",category:"NEET / JEE",mode:"Offline",courses:["School academics","NEET foundation","JEE foundation"],phone:"9797773781",website:"https://skie.live/uri"},
{id:"j-career-making",name:"Career Making Institute",district:"Jammu",locality:"Treat Well Street, opposite Commerce College, Jewel",category:"School tuition",mode:"Offline",courses:["School academics","Humanities","Political Science"],phone:"9682554546",rating:"4.9",reviews:327},
{id:"j-mahendras",name:"Mahendra's",district:"Jammu",locality:"Lajpat Nagar, opposite Irrigation Office, Canal Road",category:"UPSC / SSC",mode:"Offline",courses:["SSC CGL","SSC CHSL","SSC MTS","Banking"],phone:"9005950829",rating:"4.4",reviews:843},
{id:"j-spark",name:"Spark Institute",district:"Jammu",locality:"H.No. 274, Canal Road, opposite Science College",category:"JKSSB / JKPSC",mode:"Offline",courses:["JKSSB","SSC","Banking","Railway"],phone:"6006010082",rating:"4.7",reviews:350},
{id:"j-apni-jobs",name:"Apni Jobs Academy",district:"Jammu",locality:"Rehari Chungi, near SHS Memorial Hospital",category:"JKSSB / JKPSC",mode:"Hybrid",courses:["JKSSB Junior Assistant","JKSSB MTS","SSC GD","Police"],phone:"9682107604",rating:"4.9",reviews:192},
{id:"s-star-educators",name:"Star Educators",district:"Srinagar",locality:"Baghat, Srinagar",category:"JKSSB / JKPSC",mode:"Hybrid",courses:["JKAS","JKSSB","SSC","Banking"],phone:"7006868663",rating:"4.9",reviews:168},
{id:"s-exceptional-ias",name:"Exceptional IAS JKAS Academy",district:"Srinagar",locality:"Parray Pora, near Hotel Ginger",category:"UPSC / SSC",mode:"Hybrid",courses:["UPSC","JKAS","JKPSC"],phone:"9906666707",rating:"4.8",reviews:218},
{id:"s-pathfinder",name:"Pathfinder A Civil Service Academy",district:"Srinagar",locality:"Near 14th Avenue, Parray Pora",category:"UPSC / SSC",mode:"Offline",courses:["UPSC","JKPSC","JKAS"],phone:"9797010699",rating:"4.9",reviews:155},
]; 
const directoryMap=x=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(x.name+" "+x.locality+" "+x.district+" Jammu and Kashmir");
function drawCoaching(){
 const host=$("#coachingList");if(!host)return;
 const district=$("#coachDistrict")?.value||"all",category=$("#coachCategory")?.value||"all",mode=$("#coachMode")?.value||"all",query=($("#coachSearch")?.value||"").trim().toLowerCase();
 const rows=instituteRows.filter(x=>{const hay=[x.name,x.district,x.locality,x.category,x.mode,...(x.courses||[])].join(" ").toLowerCase();return (district==="all"||x.district===district)&&(category==="all"||x.category===category)&&(mode==="all"||x.mode===mode)&&(!query||query.split(/\s+/).every(term=>hay.includes(term)))});
 $("#coachCount").textContent=rows.length+" centres · "+new Set(rows.map(x=>x.district)).size+" districts";
 host.innerHTML=rows.length?rows.map(x=>'<article class="directory-card"><div><div class="directory-meta"><span>'+esc(x.district)+'</span><span>'+esc(x.category)+'</span><span>'+esc(x.mode)+'</span></div><h3>'+esc(x.name)+'</h3><p>'+esc(x.locality)+' · '+esc(x.district)+', J&K</p><p><b>Courses:</b> '+esc((x.courses||[]).join(" · "))+'</p><p><b>Public listing rating:</b> '+(x.rating?esc(x.rating)+"/5 ("+esc(x.reviews||"")+" reviews)":"Not available")+'</p><p><b>Contact:</b> '+(x.phone?'<a href="tel:+91'+esc(x.phone)+'">+91 '+esc(x.phone)+'</a>':'Not publicly listed')+'</p>'+(x.website?'<p><a href="'+esc(x.website)+'" target="_blank" rel="noopener">Centre website / source ↗</a></p>':'')+'<p class="note">Call to confirm current batches, fees, timings and course availability. Listing details may change.</p><p><b>Email:</b> '+esc(x.email||"Not publicly listed")+'</p><p><b>Additional contact:</b> '+esc(x.additionalContact||"Not publicly listed")+'</p><p><b>Timings:</b> '+esc(x.hours||"Not published; confirm directly")+'</p><p><b>Fees:</b> '+esc(x.feeInfo||"Not publicly listed; contact the institute")+'</p><label style="display:flex;align-items:center;gap:7px"><input type="checkbox" style="width:18px" data-compare="'+esc(x.id)+'" '+(compareIds.includes(x.id)?"checked":"")+'> Compare</label></div><div class="directory-actions">'+(x.phone?'<a href="tel:+91'+esc(x.phone)+'">Call centre</a>':'')+'<a href="'+directoryMap(x)+'" target="_blank" rel="noopener">Map & directions ↗</a></div></article>').join(""):'<p class="empty-state">No centres match those terms and filters. Clear the search or select “All districts”.</p>';
 const selected=instituteRows.filter(x=>compareIds.includes(x.id)),comp=$("#coachCompare");
 if(comp)comp.innerHTML=selected.length?'<div style="overflow:auto"><table><thead><tr><th>Attribute</th>'+selected.map(x=>'<th>'+esc(x.name)+'</th>').join("")+'</tr></thead><tbody>'+[["District",x=>x.district],["Courses",x=>(x.courses||[]).join(", ")],["Mode",x=>x.mode],["Contact",x=>x.phone?"+91 "+x.phone:"Not listed"],["Fees",x=>x.feeInfo||"Not published"],["Timings",x=>x.hours||"Not published"],["Website",x=>x.website||"Not listed"],["Public rating",x=>x.rating||"Not listed"]].map(row=>'<tr><th>'+row[0]+'</th>'+selected.map(x=>'<td>'+esc(row[1](x))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':'Select up to three centres to compare.';
}
async function loadCoaching(){
 const host=$("#coachingList");if(!host)return;
 instituteRows=PUBLIC_CENTRES.slice();
 drawCoaching();
 try{const response=await fetch("./coaching-centres.json?v=20261231-1");if(response.ok){const extra=await response.json(),seen=new Set(instituteRows.map(x=>String(x.name||"").toLowerCase()));extra.forEach(x=>{const key=String(x.name||"").toLowerCase();if(key&&!seen.has(key)){instituteRows.push(x);seen.add(key)}});drawCoaching()}}catch(e){}
 if(typeof supabaseClient!=="undefined"&&supabaseClient){
  try{const result=await Promise.race([supabaseClient.from("coaching_institutes").select("*").eq("verified",true).order("name"),new Promise(resolve=>setTimeout(()=>resolve({timeout:true}),2200))]);if(!result.timeout&&!result.error&&Array.isArray(result.data)){const existing=new Set(instituteRows.map(x=>x.name.toLowerCase()));result.data.forEach(x=>{if(!existing.has(String(x.name||"").toLowerCase()))instituteRows.push({...x,id:x.id||x.name})});drawCoaching()}}catch(e){}
 }
}
["coachDistrict","coachCategory","coachMode","coachSearch"].forEach(id=>$("#"+id)?.addEventListener(id==="coachSearch"?"input":"change",drawCoaching));
$("#coachingList")?.addEventListener("change",e=>{const b=e.target.closest("[data-compare]");if(!b)return;const id=b.dataset.compare;if(b.checked){if(compareIds.length>=3){b.checked=false;$("#coachCompare").textContent="You can compare a maximum of three centres.";return}compareIds.push(id)}else compareIds=compareIds.filter(x=>x!==id);drawCoaching()});
$("#submitInstitute")?.addEventListener("click",async()=>{const status=$("#coachStatus");if(!$("#suggestName").value.trim()||!$("#suggestDistrict").value.trim()||!$("#suggestCourses").value.trim()){status.textContent="Enter the institute name, district and courses.";return}if(typeof supabaseClient==="undefined"||!supabaseClient){status.textContent="Connect Supabase and install coaching.sql before submitting.";return}const {data:{user}}=await supabaseClient.auth.getUser();if(!user){status.textContent="Sign in before suggesting an institute.";return}const {error}=await supabaseClient.from("institute_suggestions").insert({submitted_by:user.id,name:$("#suggestName").value.trim(),district_locality:$("#suggestDistrict").value.trim(),courses:$("#suggestCourses").value.trim(),fee_range:$("#suggestFees").value.trim(),public_source:$("#suggestSource").value.trim()});status.textContent=error?"Submission failed. Check coaching.sql and try again.":"Submitted for administrator verification.";});
loadCoaching();

/* Browser-only image resizing. Iteratively lowers JPEG quality; exact KB limits cannot be guaranteed for every image. */
$("#resizePhoto")?.addEventListener("click",async()=>{const file=$("#photoFile").files[0],status=$("#photoStatus"),link=$("#photoDownload");if(!file){status.textContent="Select an image first.";return}try{const img=new Image(),url=URL.createObjectURL(file);await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});const w=Math.max(100,Math.min(3000,+$("#photoWidth").value||300)),h=Math.round(img.height*w/img.width),canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;canvas.getContext("2d").drawImage(img,0,0,w,h);const type=$("#photoType").value,max=+$("#photoKB").value*1024;let blob=null;for(let q=.92;q>=.25;q-=.07){blob=await new Promise(r=>canvas.toBlob(r,type,q));if(blob&&blob.size<=max)break}if(!blob)throw new Error("Image conversion failed");const out=URL.createObjectURL(blob);link.href=out;link.download=type==="image/png"?"studentone-resized.png":"studentone-resized.jpg";link.hidden=false;status.textContent="Output: "+(blob.size/1024).toFixed(1)+" KB · "+w+" × "+h+" px"+(blob.size>max?" · Target size not reached; reduce dimensions and retry.":" · Within selected size limit.");URL.revokeObjectURL(url)}catch(e){status.textContent="Unable to process this image. Try a JPG or PNG file."}});

/* Home dashboard controls mirror the existing Pomodoro state; no duplicate timer is created. */
$("#homeFocusGo")?.addEventListener("click",()=>$("#pmGo")?.click());
$("#homeFocusReset")?.addEventListener("click",()=>$("#pmReset")?.click());
function syncHomeFocus(){
 if(typeof pm!=="undefined"&&$("#homeFocusTime")){
  const r=pm.run?Math.max(0,Math.round((pm.end-Date.now())/1000)):pm.rem;
  $("#homeFocusTime").textContent=String(Math.floor(r/60)).padStart(2,"0")+":"+String(r%60).padStart(2,"0");
  $("#homeFocusMode").textContent=pm.mode==="focus"?"FOCUS":"BREAK";
  $("#homeFocusGo").textContent=pm.run?"Pause":"Start focus";
 }
 if($("#homeGoalText")&&$("#goalTxt"))$("#homeGoalText").textContent=$("#goalTxt").textContent+" focus minutes today";
 if($("#homeGoalBar")&&$("#goalBar"))$("#homeGoalBar").style.width=$("#goalBar").style.width;
 if($("#homeStreak")&&$("#sStr"))$("#homeStreak").textContent=$("#sStr").textContent+"-day streak";
}
setInterval(syncHomeFocus,500);syncHomeFocus();

/* Exact calendar age at the selected cutoff date. */
$("#calculateAge")?.addEventListener("click",()=>{const a=$("#birthDate").value,b=$("#cutoffDate").value,out=$("#ageResult");if(!a||!b){out.textContent="Enter both dates.";return}let start=new Date(a+"T00:00:00"),end=new Date(b+"T00:00:00");if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||end<start){out.textContent="The cutoff date must be on or after the date of birth.";return}let y=end.getFullYear()-start.getFullYear(),m=end.getMonth()-start.getMonth(),d=end.getDate()-start.getDate();if(d<0){m--;d+=new Date(end.getFullYear(),end.getMonth(),0).getDate()}if(m<0){y--;m+=12}out.textContent=y+" years, "+m+" months, "+d+" days.";});

/* CBSE formula is an estimate only; institutions may prescribe a different formula. */
$("#convertCgpa")?.addEventListener("click",()=>{const c=$("#cgpaValue").value,p=$("#percentValue").value,out=$("#cgpaResult");if(c!==""&&p!==""){out.textContent="Enter either CGPA or percentage, not both.";return}if(c!==""){const n=+c;if(n<0||n>10){out.textContent="Enter CGPA from 0 to 10.";return}out.textContent="CBSE indicative percentage: "+(n*9.5).toFixed(2)+"%. Check your institution's conversion rule."}else if(p!==""){const n=+p;if(n<0||n>100){out.textContent="Enter percentage from 0 to 100.";return}out.textContent="CBSE indicative CGPA: "+(n/9.5).toFixed(2)+" (approximate). Check your institution's conversion rule."}else out.textContent="Enter a CGPA or percentage."});

/* Optional image-based PDF compression. It runs entirely in the browser and rasterises pages. */
$("#compressPdf")?.addEventListener("click",async()=>{
 const file=$("#pdfFiles")?.files?.[0],status=$("#pdfStatus");if(!file){status.textContent="Select one PDF file first.";return}
 if(!window.PDFLib||!window.pdfjsLib){status.textContent="PDF libraries could not load. Check your connection and retry.";return}
 const target=(+$("#pdfTarget")?.value||1024)*1024;status.textContent="Compressing locally. Large documents may take time…";
 try{
  pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
  let output=null,chosenScale=1,chosenQuality=.62;
  for(const scale of [1,.82,.65,.5]){
   for(const quality of [.68,.52,.38]){
    const doc=await PDFLib.PDFDocument.create();
    for(let n=1;n<=pdf.numPages;n++){
     const page=await pdf.getPage(n),viewport=page.getViewport({scale});
     const canvas=document.createElement("canvas");canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
     await page.render({canvasContext:canvas.getContext("2d"),viewport}).promise;
     const encoded=canvas.toDataURL("image/jpeg",quality).split(",")[1],jpg=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
     const image=await doc.embedJpg(jpg),p=doc.addPage([viewport.width,viewport.height]);p.drawImage(image,{x:0,y:0,width:viewport.width,height:viewport.height});
     canvas.width=canvas.height=1;
    }
    output=await doc.save({useObjectStreams:true});chosenScale=scale;chosenQuality=quality;
    if(output.byteLength<=target)break;
   }
   if(output&&output.byteLength<=target)break;
  }
  const blob=new Blob([output],{type:"application/pdf"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="studentone-compressed.pdf";a.click();status.textContent="Compressed output: "+(blob.size/1024).toFixed(0)+" KB at "+chosenScale+"× scale, JPEG quality "+chosenQuality+". "+(blob.size<=target?"Selected target reached.":"Target not reached; try a lower target only if legibility remains acceptable.")+" Pages are rasterised; text selection/search and accessibility may be reduced. Keep the original.";
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }catch(e){status.textContent="Compression failed. The PDF may be encrypted, damaged or too large for this device."}
});

/* Local PDF merge. It does not claim to compress the resulting PDF. */
$("#mergePdf")?.addEventListener("click",async()=>{const files=[...($("#pdfFiles")?.files||[])],status=$("#pdfStatus");if(files.length<2){status.textContent="Select at least two PDF files.";return}if(!window.PDFLib){status.textContent="PDF library could not load. Check your connection and retry.";return}try{const merged=await PDFLib.PDFDocument.create();for(const file of files){const src=await PDFLib.PDFDocument.load(await file.arrayBuffer());const pages=await merged.copyPages(src,src.getPageIndices());pages.forEach(p=>merged.addPage(p))}const bytes=await merged.save({useObjectStreams:true}),blob=new Blob([bytes],{type:"application/pdf"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="studentone-merged.pdf";a.click();status.textContent="Merged "+files.length+" PDFs · "+(blob.size/1024).toFixed(1)+" KB. Check your target portal's size limit.";setTimeout(()=>URL.revokeObjectURL(url),30000)}catch(e){status.textContent="Could not merge these PDFs. Check that each file is a valid, unencrypted PDF."}});

/* Utilities panels */
$$("[data-util]").forEach(b=>b.addEventListener("click",()=>{$$("[data-util]").forEach(x=>x.classList.toggle("on",x===b));$$(".util-panel").forEach(x=>x.hidden=x.id!=="util-"+b.dataset.util)}));

/* Supabase forum. Requires forum schema from supabase/forum.sql and configured Auth. */
async function loadForum(){
 const host=$("#forumList");if(!host)return;
 if(typeof supabaseClient==="undefined"||!supabaseClient){host.textContent="Forum database is not connected yet.";return}
 try{
  const {data:rows,error}=await supabaseClient.from("forum_posts").select("id,title,body,category,created_at,author_id,forum_votes(count)").eq("status","approved").order("created_at",{ascending:false}).limit(60);
  if(error)throw error;
  const ids=(rows||[]).map(x=>x.id);let replies=[];
  
  if(ids.length){const res=await supabaseClient.from("forum_replies").select("id,post_id,body,created_at,author_id,forum_reply_votes(count)").in("post_id",ids).eq("status","approved").order("created_at");if(res.error)throw res.error;replies=res.data||[]}
  host.innerHTML=rows?.length?rows.map(p=>'<article class="card forum-post"><span class="tag">'+esc(p.category)+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.body)+'</p><small class="note">'+new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"}).format(new Date(p.created_at))+'</small><div class="row"><button class="btn o" data-vote="'+p.id+'">▲ '+(p.forum_votes?.[0]?.count||0)+' question votes</button></div><div class="forum-replies">'+replies.filter(r=>r.post_id===p.id).map(r=>'<div class="road-step"><p>'+esc(r.body)+'</p><small class="note">'+new Date(r.created_at).toLocaleString()+'</small> <button class="btn o" data-reply-vote="'+r.id+'">▲ '+(r.forum_reply_votes?.[0]?.count||0)+' helpful</button></div>').join("")+'</div><label>Write an answer</label><textarea rows="2" maxlength="2000" data-reply-text="'+p.id+'" placeholder="Share a helpful answer…"></textarea><button class="btn o" data-reply-post="'+p.id+'">Submit answer</button></article>').join(""):'<p class="empty-state">No approved questions yet. Be the first to contribute.</p>';
 }catch(e){host.textContent="Forum setup is incomplete. Run supabase/forum.sql in Supabase, then refresh."}
}
$("#forumRefresh")?.addEventListener("click",loadForum);
$("#forumPost")?.addEventListener("click",async()=>{const status=$("#forumStatus");if(typeof supabaseClient==="undefined"||!supabaseClient){status.textContent="Connect Supabase and sign in before posting.";return}const {data:{user}}=await supabaseClient.auth.getUser();if(!user){status.textContent="Sign in to publish a question.";return}const title=safeText($("#forumTitle").value),body=safeText($("#forumBody").value);if(!title||!body){status.textContent="Enter a title and question details.";return}const {error}=await supabaseClient.from("forum_posts").insert({author_id:user.id,title,body,category:$("#forumTag").value});status.textContent=error?"Unable to submit. Check that forum.sql has been installed.":"Submitted for moderator approval.";if(!error){$("#forumTitle").value="";$("#forumBody").value="";loadForum()}});
$("#forumList")?.addEventListener("click",async e=>{
 const b=e.target.closest("[data-vote],[data-reply-post],[data-reply-vote]");if(!b||typeof supabaseClient==="undefined"||!supabaseClient)return;
 const {data:{user}}=await supabaseClient.auth.getUser();if(!user){$("#forumStatus").textContent="Sign in to contribute or vote.";return}
 let error=null;
 if(b.dataset.vote){({error}=await supabaseClient.from("forum_votes").insert({post_id:b.dataset.vote,user_id:user.id}));}
 if(b.dataset.replyPost){const field=$('[data-reply-text="'+b.dataset.replyPost+'"]');const body=safeText(field?.value);if(!body){$("#forumStatus").textContent="Write an answer first.";return}({error}=await supabaseClient.from("forum_replies").insert({post_id:b.dataset.replyPost,author_id:user.id,body}));if(!error)$("#forumStatus").textContent="Answer submitted for moderator approval."}
 if(b.dataset.replyVote){({error}=await supabaseClient.from("forum_reply_votes").insert({reply_id:b.dataset.replyVote,user_id:user.id}));}
 if(error)$("#forumStatus").textContent=error.code==="23505"?"You have already voted for this item.":"Action unavailable. Check forum.sql and its database policies.";else loadForum();
});

/* Class and subject explorer: route users to official portals or the guided lesson workflow. */
const explorerPortals={
 jkbose:{url:"https://jkbose.nic.in/",name:"JKBOSE"},
 ncert:{url:"https://ncert.nic.in/textbook.php",name:"NCERT"},
 cbse:{url:"https://cbseacademic.nic.in/",name:"CBSE Academic"},
 diksha:{url:"https://diksha.gov.in/jk/",name:"DIKSHA J&K"}
};
$("#explorerOpen")?.addEventListener("click",()=>{
 const board=$("#explorerBoard")?.value||"jkbose",level=$("#explorerClass")?.value||"Class 9",subject=$("#explorerSubject")?.value||"Mathematics",portal=explorerPortals[board]||explorerPortals.jkbose;
 const status=$("#explorerStatus");if(status)status.textContent=portal.name+" is opening. Select "+level+" and "+subject+" in the official portal; exact chapter availability is determined by the issuing authority.";
 window.open(portal.url,"_blank","noopener,noreferrer");
});
$("#explorerTeach")?.addEventListener("click",()=>{
 const board=$("#explorerBoard")?.value||"jkbose",level=$("#explorerClass")?.value||"Class 9",subject=$("#explorerSubject")?.value||"Mathematics",chapter=$("#explorerChapter")?.value.trim();
 $("#learnBoard").value=board==="ncert"?"NCERT":board==="cbse"?"CBSE":"JKBOSE";
 $("#learnClass").value=level;$("#learnSubject").value=subject;$("#learnChapter").value=chapter;
 $("#chapterLearning")?.scrollIntoView({behavior:"smooth",block:"center"});
 if(chapter){$("#learnChapterBtn")?.click();}else{$("#learnChapterStatus").textContent="Enter a chapter title above, then select Open chapter lesson. Your class and subject have been transferred to the Learning Studio.";}
});

/* Service worker is registered only on secure origins. */
if("serviceWorker" in navigator&&location.protocol==="https:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js?v=20261228-4",{updateViaCache:"none"}).then(reg=>reg.update()).catch(()=>{}))}
document.addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b&&b.dataset.tab==="forum")setTimeout(loadForum,100)});
})();