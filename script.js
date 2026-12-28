const $ = id => document.getElementById(id);
const state = { characters: [], scenes: [] };
const fields = ["filmTitle","logline","genre","mood","charName","charAge","charRole","charLook","charPersonality","sceneName","scenePlace","sceneAction","camera","light"];

function save() {
  const data = { fields: Object.fromEntries(fields.map(id => [id, $(id).value])), characters: state.characters, scenes: state.scenes };
  localStorage.setItem("infiniteCinemaAI", JSON.stringify(data));
  $("saveState").textContent = "Saved in this browser ✓";
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem("infiniteCinemaAI") || "null");
    if (!data) return;
    fields.forEach(id => { if (data.fields && data.fields[id] !== undefined) $(id).value = data.fields[id]; });
    state.characters = data.characters || [];
    state.scenes = data.scenes || [];
    renderLists();
  } catch (e) { console.warn("Could not load saved story", e); }
}
function addItem(container, title, detail) {
  const div = document.createElement("div"); div.className = "item";
  const strong = document.createElement("strong"); strong.textContent = title;
  const p = document.createElement("p"); p.textContent = detail;
  div.append(strong,p); container.append(div);
}
function renderLists() {
  $("characterList").replaceChildren();
  $("sceneList").replaceChildren();
  if (!state.characters.length) $("characterList").innerHTML = '<p class="empty">Your characters will appear here.</p>';
  state.characters.forEach(c => addItem($("characterList"), c.name, [c.age,c.role,c.look,c.personality].filter(Boolean).join(" · ")));
  if (!state.scenes.length) $("sceneList").innerHTML = '<p class="empty">Your scenes will appear here.</p>';
  state.scenes.forEach(s => addItem($("sceneList"), s.name, [s.place,s.action,s.camera,s.light].filter(Boolean).join(" · ")));
}
document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(t => { t.classList.toggle("active", t === tab); t.setAttribute("aria-selected", String(t === tab)); });
  document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === tab.dataset.tab));
}));
$("addCharacter").addEventListener("click", () => {
  const name = $("charName").value.trim();
  if (!name) return alert("Please add a character name first.");
  state.characters.push({name,age:$("charAge").value,role:$("charRole").value,look:$("charLook").value,personality:$("charPersonality").value});
  renderLists(); save();
});
$("addScene").addEventListener("click", () => {
  const name = $("sceneName").value.trim();
  if (!name) return alert("Please add a scene title first.");
  state.scenes.push({name,place:$("scenePlace").value,action:$("sceneAction").value,camera:$("camera").value,light:$("light").value});
  renderLists(); save();
});
$("saveBtn").addEventListener("click", save);
fields.forEach(id => $(id).addEventListener("input", () => { $("saveState").textContent = "Unsaved changes"; }));
function buildPrompt() {
  const title = $("filmTitle").value.trim() || "Untitled cinematic universe";
  const logline = $("logline").value.trim() || "An evolving story about a boy's life and a journey toward infinity.";
  const cast = state.characters.map(c => `${c.name} (${c.age || "age not specified"}, ${c.role || "role not specified"}). Appearance: ${c.look}. Personality: ${c.personality}.`).join("\n");
  const scenes = state.scenes.map((s,i) => `Scene ${i+1}: ${s.name}. Location/time: ${s.place}. Action: ${s.action}. Camera: ${s.camera}. Lighting: ${s.light}.`).join("\n");
  return `PROJECT: ${title}\nGENRE: ${$("genre").value}\nVISUAL MOOD: ${$("mood").value}\nSTORY IDEA: ${logline}\n\nCHARACTER CONTINUITY:\n${cast || "Add character details before production."}\n\nSCENE PLAN:\n${scenes || "Add scenes before production."}\n\nVISUAL DIRECTION: Create a coherent cinematic sequence with consistent character identity, believable emotion, intentional camera movement, detailed environments, and continuity between shots. Avoid changing established character features, costume, or important props.`;
}
$("makePrompt").addEventListener("click", () => { $("promptOutput").textContent = buildPrompt(); });
$("copyPrompt").addEventListener("click", async () => {
  const text = $("promptOutput").textContent;
  try { await navigator.clipboard.writeText(text); $("copyPrompt").textContent = "Copied ✓"; }
  catch { alert("Copy is not available in this browser. Select and copy the prompt text manually."); }
});
$("exampleBtn").addEventListener("click", () => {
  $("filmTitle").value = "The Boy Beyond Infinity";
  $("logline").value = "A curious boy begins with an ordinary childhood, but every choice opens a door to a wider universe. The story follows his growth, relationships, discoveries, and the mysteries beyond the limits of what he knows.";
  $("charName").value = "Aren"; $("charAge").value = "12 — curious and observant"; $("charRole").value = "Main protagonist";
  $("charLook").value = "A worn blue jacket, a small notebook, dark hair, and a star-shaped keepsake he never leaves behind.";
  $("charPersonality").value = "Imaginative, kind, sometimes afraid of change, but determined to understand the world.";
  $("sceneName").value = "The First Question"; $("scenePlace").value = "A quiet village street at blue-hour dusk";
  $("sceneAction").value = "Aren looks up at the first stars and writes a question in his notebook: what lies beyond the edge of everything?";
  save();
});
load();
