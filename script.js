const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const STORAGE = "infiniteCinemaAI.v2";
const defaults = {
  story:{title:"",logline:"",genre:"Cinematic drama",mood:"Dreamlike and emotional",format:"Short film (1–5 min)",audience:"",themes:""},
  characters:[],scenes:[],checks:{}
};
let data = load();
let editing = null;

function load(){try{return {...structuredClone(defaults),...JSON.parse(localStorage.getItem(STORAGE)||"{}")}}catch{return structuredClone(defaults)}}
function persist(){localStorage.setItem(STORAGE,JSON.stringify(data));$("#saveState").textContent="● Saved locally";renderStats()}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function id(){return crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random())}
function field(label,name,value="",type="text",placeholder=""){return `<label class="field">${label}${type==="textarea"?`<textarea name="${name}" rows="3" placeholder="${esc(placeholder)}">${esc(value)}</textarea>`:`<input name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}">`}</label>`}
function openEditor(kind,item=null){
  editing={kind,id:item?.id||null}; const isChar=kind==="character";
  $("#editorTitle").textContent=item?(isChar?"Edit character":"Edit scene"):(isChar?"New character":"New scene");
  $("#editorEyebrow").textContent=isChar?"CHARACTER BIBLE":"SCENE PLANNER";
  const f=isChar?[
    field("Character name","name",item?.name,"text","Name"),
    field("Role in story","role",item?.role,"text","Protagonist, mentor..."),
    field("Age / life stage","age",item?.age,"text","e.g. 17"),
    field("Appearance & wardrobe","appearance",item?.appearance,"textarea","Stable visual details, clothing, distinguishing features..."),
    field("Personality & motivation","personality",item?.personality,"textarea","What do they want? What holds them back?"),
    field("Voice / mannerisms","voice",item?.voice,"textarea","Speech style, gestures, habits...")
  ].join(""):[
    field("Scene title","title",item?.title,"text","The first discovery"),
    field("Location & time","location",item?.location,"text","Snow-covered village, dusk"),
    field("Scene purpose","purpose",item?.purpose,"textarea","What changes in this scene?"),
    field("Action / blocking","action",item?.action,"textarea","Describe the visible action..."),
    field("Camera & composition","camera",item?.camera,"textarea","Wide shot, slow push-in..."),
    field("Lighting & atmosphere","light",item?.light,"textarea","Warm window light against cold blue snow...")
  ].join("");
  $("#editorFields").innerHTML=f; $("#editor").showModal();
}
$("#editorForm").addEventListener("submit",e=>{
  if(e.submitter?.value!=="save")return;
  e.preventDefault();const obj=Object.fromEntries(new FormData(e.currentTarget).entries());
  const arr=editing.kind==="character"?data.characters:data.scenes;
  if(editing.id){const i=arr.findIndex(x=>x.id===editing.id);if(i>=0)arr[i]={...arr[i],...obj}}
  else arr.push({id:id(),...obj});
  persist();render();$("#editor").close();
});
$("#addCharacter").onclick=()=>openEditor("character");
$("#addScene").onclick=()=>openEditor("scene");
function renderCharacters(){
 const el=$("#characterList"); if(!data.characters.length){el.className="card-grid empty-state";el.textContent="No characters yet. Add your first character to start the cast bible.";return}
 el.className="card-grid";el.innerHTML=data.characters.map(c=>`<article class="item-card"><div class="item-top"><div><span class="eyebrow item-role">${esc(c.role||"CHARACTER")}</span><h3>${esc(c.name||"Unnamed character")}</h3></div><button class="icon-btn delete" data-del-char="${c.id}" aria-label="Delete">×</button></div><p class="item-desc"><b>Age:</b> ${esc(c.age||"Not set")}<br>${esc(c.appearance||"No appearance notes yet.")}</p><div class="tag-row">${c.personality?`<span class="tag">Personality defined</span>`:""}${c.voice?`<span class="tag">Voice notes</span>`:""}</div><button class="text-btn" data-edit-char="${c.id}">Edit details →</button></article>`).join("");
}
function renderScenes(){
 const el=$("#sceneList"); if(!data.scenes.length){el.className="scene-list empty-state";el.textContent="No scenes yet. Add a scene to build your storyboard.";return}
 el.className="scene-list";el.innerHTML=data.scenes.map((s,i)=>`<article class="scene-card"><div class="item-top"><div><span class="eyebrow">SCENE ${String(i+1).padStart(2,"0")}</span><h3>${esc(s.title||"Untitled scene")}</h3></div><div class="scene-actions"><button class="icon-btn" data-edit-scene="${s.id}" aria-label="Edit">✎</button><button class="icon-btn" data-del-scene="${s.id}" aria-label="Delete">×</button></div></div><div class="scene-meta"><span class="tag">${esc(s.location||"Location TBD")}</span><span class="tag">${esc(s.camera||"Camera TBD")}</span></div><p>${esc(s.purpose||s.action||"Add scene details.")}</p><p><b>Action:</b> ${esc(s.action||"—")}<br><b>Lighting:</b> ${esc(s.light||"—")}</p></article>`).join("");
}
document.addEventListener("click",e=>{
 const t=e.target;
 if(t.dataset.delChar){data.characters=data.characters.filter(x=>x.id!==t.dataset.delChar);persist();render()}
 if(t.dataset.editChar)openEditor("character",data.characters.find(x=>x.id===t.dataset.editChar));
 if(t.dataset.delScene){data.scenes=data.scenes.filter(x=>x.id!==t.dataset.delScene);persist();render()}
 if(t.dataset.editScene)openEditor("scene",data.scenes.find(x=>x.id===t.dataset.editScene));
});
function renderStats(){
 const done=Object.values(data.checks).filter(Boolean).length;
 const total=checkItems.length;
 const score=Math.round((done/total)*100);
 $("#completion").textContent=score+"%";$("#progressBar").style.width=score+"%";
 $("#characterCount").textContent=data.characters.length;$("#sceneCount").textContent=data.scenes.length;
 $("#shotCount").textContent=data.scenes.filter(s=>s.camera||s.action).length;
}
const checkItems=[
 ["story","Write a clear logline and central conflict"],["cast","Create a character bible for the main cast"],["visuals","Define visual references and continuity rules"],["outline","Plan the beginning, middle, and ending"],["scenes","Break the story into numbered scenes"],["shots","Add camera language and shot ideas"],["prompts","Build and review production prompts"],["tests","Test the site on mobile and desktop"],["docs","Update README and usage instructions"],["release","Review changes before publishing a release"]
];
function renderChecks(){$("#checklist").innerHTML=checkItems.map(([k,label])=>`<label class="check-row"><input type="checkbox" data-check="${k}" ${data.checks[k]?"checked":""}><span>${label}</span></label>`).join("");renderStats()}
$("#checklist").addEventListener("change",e=>{if(e.target.dataset.check){data.checks[e.target.dataset.check]=e.target.checked;persist();renderChecks()}});
$("#resetChecks").onclick=()=>{data.checks={};persist();renderChecks()};
function bindStory(){for(const k of Object.keys(data.story)){const el=$("#"+k);if(el)el.value=data.story[k]??""}}
$("#saveStory").onclick=()=>{for(const k of Object.keys(data.story)){const el=$("#"+k);if(el)data.story[k]=el.value}persist();$("#saveState").textContent="● Story saved"};
function buildPrompt(){
 const s=data.story;const characterText=data.characters.map(c=>`${c.name} (${c.role}, age ${c.age}). Appearance: ${c.appearance}. Personality: ${c.personality}. Voice: ${c.voice}.`).join("\n");
 const sceneText=data.scenes.map((x,i)=>`Scene ${i+1}: ${x.title}. Location/time: ${x.location}. Purpose: ${x.purpose}. Action: ${x.action}. Camera: ${x.camera}. Lighting: ${x.light}.`).join("\n");
 return `PROJECT: ${s.title||"Untitled project"}\nLOGLINE: ${s.logline||"Not provided"}\nGENRE: ${s.genre}; MOOD: ${s.mood}; FORMAT: ${s.format}; AUDIENCE: ${s.audience||"Not specified"}\nTHEMES: ${s.themes||"Not specified"}\n\nCHARACTER CONTINUITY:\n${characterText||"No character entries yet."}\n\nSCENE PLAN:\n${sceneText||"No scenes yet."}\n\nSHOT DESIGN:\nShot type: ${$("#shotType").value}\nCamera movement: ${$("#cameraMove").value}\nLighting: ${$("#lighting").value}\nAspect ratio: ${$("#ratio").value}\nMoment: ${$("#moment").value||"Describe the moment"}\nExtra constraints: ${$("#constraints").value||"Preserve visual continuity; avoid unintended text, logos, or character changes."}\n\nDIRECTIVE: Create a coherent cinematic shot. Preserve established character identity, wardrobe, environment, geography, and emotional tone. Use deliberate composition, motivated camera movement, physically plausible lighting, and clear visual storytelling. Do not invent conflicting character details.`;
}
$("#buildPrompt").onclick=()=>{$("#promptOutput").textContent=buildPrompt()};
$("#copyPrompt").onclick=async()=>{const text=$("#promptOutput").textContent;if(!text||text.startsWith("Your generated"))return;try{await navigator.clipboard.writeText(text);$("#copyPrompt").textContent="Copied ✓";setTimeout(()=>$("#copyPrompt").textContent="Copy prompt",1300)}catch{alert("Clipboard unavailable. Select and copy the prompt manually.")}};
function exportProject(){const blob=new Blob([JSON.stringify({app:"InfiniteCinemaAI",version:"0.2.0",exportedAt:new Date().toISOString(),...data},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="infinitecinemaai-project.json";a.click();URL.revokeObjectURL(a.href)}
$("#exportBtn").onclick=exportProject;
$("#importBtn").onclick=()=>$("#importFile").click();
$("#importFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const imported=JSON.parse(await file.text());if(!imported.story||!Array.isArray(imported.characters)||!Array.isArray(imported.scenes))throw Error("Invalid project file");data={...structuredClone(defaults),...imported};persist();bindStory();render();alert("Project imported successfully.")}catch(err){alert("Could not import this file: "+err.message)}e.target.value=""};
$$(".tab").forEach(btn=>btn.onclick=()=>{$$(".tab").forEach(x=>x.classList.toggle("active",x===btn));$$(".panel").forEach(x=>x.classList.toggle("active",x.id==="panel-"+btn.dataset.tab))});
function render(){renderCharacters();renderScenes();renderChecks();renderStats()}
bindStory();render();

/* Demo project and Markdown export */
function hasWork(){return data.characters.length>0||data.scenes.length>0||Boolean(data.story.title||data.story.logline)}
function loadDemo(){
  if(hasWork()&&!confirm("Replace your current project with the demo? Export it first if you want to keep it."))return;
  data={...structuredClone(defaults),
    story:{...defaults.story,title:"The Last Lantern",logline:"A lighthouse keeper's apprentice must relight the sea before a fog erases her town from memory.",genre:"Fantasy",mood:"Dreamlike and emotional",audience:"Family",themes:"Memory, courage"},
    characters:[{id:id(),name:"Mira",role:"Protagonist",age:"Young adult",appearance:"Short black hair, yellow raincoat, brass lantern.",personality:"Curious and stubborn; afraid of being forgotten.",voice:"Speaks quickly, hums when nervous."},{id:id(),name:"Orren",role:"Mentor",age:"Elder",appearance:"Grey beard, patched navy coat.",personality:"Patient, hides his own forgetting.",voice:"Slow, low voice."}],
    scenes:[{id:id(),title:"The fog arrives",location:"Harbour, dusk",purpose:"The threat becomes visible.",action:"Mira watches a street sign fade into blank wood.",camera:"Wide shot, slow push-in",light:"Cold blue fog against one warm lantern"},{id:id(),title:"The dark lighthouse",location:"Lighthouse, night",purpose:"Mira learns the flame needs a memory.",action:"Orren hands her the empty lamp.",camera:"Close-up on their hands",light:"Faint moonlight"},{id:id(),title:"Relighting the sea",location:"Lighthouse top, dawn",purpose:"The town is remembered again.",action:"Mira gives the flame her memory and the beam sweeps the harbour.",camera:"Slow rising aerial shot",light:"Golden beam breaking through fog"}],
    checks:{story:true,cast:true,scenes:true,shots:true}};
  persist();bindStory();render();
}
function toMarkdown(){
  const s=data.story;
  const people=data.characters.map(c=>`### ${c.name||"Unnamed"} (${c.role||"role not set"})\n- Age: ${c.age||"-"}\n- Appearance: ${c.appearance||"-"}\n- Personality: ${c.personality||"-"}\n- Voice: ${c.voice||"-"}`).join("\n\n");
  const scenes=data.scenes.map((x,i)=>`### Scene ${i+1}: ${x.title||"Untitled"}\n- Location: ${x.location||"-"}\n- Purpose: ${x.purpose||"-"}\n- Action: ${x.action||"-"}\n- Camera: ${x.camera||"-"}\n- Lighting: ${x.light||"-"}`).join("\n\n");
  return `# ${s.title||"Untitled project"}\n\n${s.logline||""}\n\nGenre: ${s.genre}\nMood: ${s.mood}\nFormat: ${s.format}\nAudience: ${s.audience||"-"}\nThemes: ${s.themes||"-"}\n\n## Characters\n\n${people||"None yet."}\n\n## Scenes\n\n${scenes||"None yet."}\n\n## Production checklist\n\n${checkItems.map(([k,l])=>`- [${data.checks[k]?"x":" "}] ${l}`).join("\n")}\n\n## Production prompt\n\n${buildPrompt()}\n`;
}
function downloadMarkdown(){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([toMarkdown()],{type:"text/markdown"}));
  a.download="storyboard.md";a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
for(const [label,action] of [["Try demo",loadDemo],["Download .md",downloadMarkdown]]){
  const b=document.createElement("button");
  b.className="btn ghost";b.type="button";b.textContent=label;b.onclick=action;
  $(".top-actions").appendChild(b);
}

/* first visit: show the demo */
if(!localStorage.getItem(STORAGE))loadDemo();
