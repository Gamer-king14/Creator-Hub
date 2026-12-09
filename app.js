(() => {
"use strict";
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const channelInfo = {
  allgemein:["ALLGEMEIN","Der Treffpunkt für deine Gruppe."],
  ideen:["VIDEO-IDEEN","Sammelt Themen für kommende Videos."],
  wallpaper:["WALLPAPERS","Teilt Hintergründe und Wallpaper."],
  sounds:["SOUNDS & RINGTONES","Sounds und Klingeltöne."],
  gaming:["GAMING","Alles rund um Games."],
  ankuendigungen:["ANKÜNDIGUNGEN","Neuigkeiten vom Owner."]
};
function readStore(key, fallback) {
  try { const value=localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
}
let group=readStore("creatorHubGroup",null);
let messages=readStore("creatorHubMessages",[]);
if(!Array.isArray(messages)) messages=[];
let currentChannel="allgemein";
let toastTimer;
function save(){
  try { localStorage.setItem("creatorHubGroup",JSON.stringify(group)); localStorage.setItem("creatorHubMessages",JSON.stringify(messages)); }
  catch { toast("Der Browser kann Daten gerade nicht speichern."); }
}
function toast(message){
  const el=$("#toast"); if(!el)return;
  el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove("show"),2800);
}
function makeCode(){return String(Math.floor(Math.random()*90)+10);}
function showGate(){
  // Keep the main interface clickable even before the first group exists.
  // Group creation and joining are opened from the sidebar plus button.
  $("#groupGate").classList.add("hidden");
  $(".shell").classList.remove("app-locked");
  $("#sidebarGroupName").textContent="Noch keine Gruppe";
  $("#sidebarRole").textContent="Gruppe hinzufügen";
  $("#ownerTag").classList.add("hidden");
  $("#groupCodeButton").classList.add("hidden");
  $("#settingsNav").classList.add("hidden");
}
function enterGroup(){
  if(!group)return showGate();
  $("#groupGate").classList.add("hidden");$(".shell").classList.remove("app-locked");
  $("#sidebarGroupName").textContent=group.name;
  $("#sidebarRole").textContent=group.role==="owner"?"Owner":"Mitglied";
  $("#ownerTag").classList.toggle("hidden",group.role!=="owner");
  $("#settingsRole").textContent=group.role==="owner"?"OWNER":"MITGLIED";
  $("#groupCodeButton").classList.toggle("hidden",group.role!=="owner");
  $("#settingsNav").classList.toggle("hidden",group.role!=="owner");
  $("#groupNameInput").value=group.name;
  $("#currentCode").textContent=group.code||"— —";
  renderMessages();
}
function renderMessages(){
  const list=$("#messageList");list.replaceChildren();
  const rows=messages.filter(m=>m.groupId===group.id&&m.channel===currentChannel);
  if(!rows.length){list.innerHTML='<div class="system-message">Noch ist es ruhig hier. Starte die Unterhaltung.</div>';return;}
  rows.forEach(m=>{
    const el=document.createElement("article");el.className="message";
    const av=document.createElement("div");av.className="message-avatar";av.textContent=String(m.name||"Du").slice(0,2).toUpperCase();
    const body=document.createElement("div"),meta=document.createElement("div");meta.className="message-meta";
    const name=document.createElement("strong"),time=document.createElement("time"),p=document.createElement("p");
    name.textContent=m.name||"Mitglied";time.textContent=m.time||"";p.textContent=m.text||"";
    meta.append(name,time);body.append(meta,p);el.append(av,body);list.append(el);
  });
}
function setChannel(channel){
  if(!group){toast("Füge zuerst über ＋ eine Gruppe hinzu.");return;}
  if(!channelInfo[channel])return;
  currentChannel=channel;
  $$(".channel").forEach(button=>button.classList.toggle("active",button.dataset.channel===channel));
  $("#pageTitle").textContent="# "+channel;
  $("#channelEyebrow").textContent=channelInfo[channel][0];
  $("#pageDescription").textContent=channelInfo[channel][1];
  $("#chatView").classList.remove("hidden");$("#settingsView").classList.add("hidden");
  renderMessages();
}
function openSettings(){
  if(!group||group.role!=="owner"){toast("Nur der Owner kann die Gruppeneinstellungen öffnen.");return;}
  $("#chatView").classList.add("hidden");$("#settingsView").classList.remove("hidden");
  $("#pageTitle").textContent="Gruppeneinstellungen";
  $("#pageDescription").textContent="Verwalte deine Gruppe.";
  $("#channelEyebrow").textContent="GROUP CONTROL";
  $("#groupNameInput").value=group.name;
  $("#currentCode").textContent=group.code;
}
function showCode(){
  if(!group||group.role!=="owner"){toast("Nur der Owner kann den Code anzeigen.");return;}
  $("#modalCode").textContent=group.code;$("#codeModal").classList.remove("hidden");
}

$("#addMenuButton").addEventListener("click",()=>{
  const menu=$("#addMenu"),open=menu.classList.toggle("hidden")===false;
  $("#addMenuButton").setAttribute("aria-expanded",String(open));
});
document.addEventListener("click",event=>{
  if(!event.target.closest(".add-menu-wrap")){
    $("#addMenu").classList.add("hidden");
    $("#addMenuButton").setAttribute("aria-expanded","false");
  }
});
$("#addContactAction").addEventListener("click",()=>{
  $("#addMenu").classList.add("hidden");$("#addMenuButton").setAttribute("aria-expanded","false");
  $("#addContactModal").classList.remove("hidden");$("#contactCodeInput").focus();
});
$("#newGroupAction").addEventListener("click",()=>{
  $("#addMenu").classList.add("hidden");$("#addMenuButton").setAttribute("aria-expanded","false");
  $("#newGroupModal").classList.remove("hidden");$("#newGroupNameInput").focus();
});
$("#closeContactModal").addEventListener("click",()=>$("#addContactModal").classList.add("hidden"));
$("#closeNewGroupModal").addEventListener("click",()=>$("#newGroupModal").classList.add("hidden"));
$("#addContactModal").addEventListener("click",event=>{if(event.target.id==="addContactModal")event.currentTarget.classList.add("hidden");});
$("#newGroupModal").addEventListener("click",event=>{if(event.target.id==="newGroupModal")event.currentTarget.classList.add("hidden");});
$("#addContactForm").addEventListener("submit",event=>{
  event.preventDefault();
  const code=$("#contactCodeInput").value.trim();
  const stored=readStore("creatorHubGroup",null);
  if(!/^\d{2}$/.test(code)){toast("Bitte gib genau zwei Ziffern ein.");return;}
  if(!stored||stored.code!==code){toast("Gruppe nicht gefunden. In dieser Vorschau sind Codes nur auf diesem Gerät verfügbar.");return;}
  group={...stored,role:"member"};enterGroup();$("#addContactModal").classList.add("hidden");$("#contactCodeInput").value="";
  toast("Du bist der Gruppe beigetreten!");
});
$("#newGroupForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("#newGroupNameInput").value.trim(),code=$("#newGroupCodeInput").value.trim();
  if(!name){toast("Bitte gib einen Gruppennamen ein.");return;}
  if(!/^\d{2}$/.test(code)){toast("Der Code muss aus genau zwei Ziffern bestehen.");return;}
  const existing=readStore("creatorHubGroup",null);
  if(existing&&existing.code===code&&existing.id!==group?.id){toast("Dieser Code wird bereits verwendet. Bitte wähle einen anderen.");return;}
  group={id:"g"+Date.now(),name,role:"owner",code};
  save();$("#newGroupForm").reset();$("#newGroupModal").classList.add("hidden");enterGroup();openSettings();
  toast("Deine neue Gruppe wurde erstellt!");
});

$("#createGroup").addEventListener("click",()=>{
  $("#createGroup").classList.add("hidden");
  $("#ownerSetupForm").classList.remove("hidden");
  $("#ownerGroupName").focus();
});
$("#cancelOwnerSetup").addEventListener("click",()=>{
  $("#ownerSetupForm").classList.add("hidden");$("#createGroup").classList.remove("hidden");
});
$("#ownerSetupForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("#ownerGroupName").value.trim();
  if(!name){toast("Bitte gib deiner Gruppe einen Namen.");return;}
  group={id:"g"+Date.now(),name,role:"owner",code:makeCode()};
  save();$("#ownerSetupForm").reset();enterGroup();openSettings();
  $("#modalCode").textContent=group.code;$("#codeModal").classList.remove("hidden");
  toast("Deine Gruppe wurde erstellt!");
});
$("#joinForm").addEventListener("submit",event=>{
  event.preventDefault();
  const code=$("#joinCode").value.trim();
  const stored=readStore("creatorHubGroup",null);
  if(!/^\d{2}$/.test(code)){toast("Bitte gib genau zwei Ziffern ein.");return;}
  if(!stored||stored.code!==code){toast("Code nicht gefunden. In dieser Vorschau muss die Gruppe auf diesem Gerät erstellt worden sein.");return;}
  group={...stored,role:"member"};enterGroup();toast("Gruppe beigetreten!");
});
$("#channelList").addEventListener("click",event=>{
  const button=event.target.closest("[data-channel]");
  if(button)setChannel(button.dataset.channel);
});
$("#messageForm").addEventListener("submit",event=>{
  event.preventDefault();if(!group){toast("Füge zuerst eine Gruppe hinzu.");return;}
  const input=$("#messageInput"),value=input.value.trim();if(!value)return;
  messages.push({groupId:group.id,channel:currentChannel,name:"Du",text:value,time:new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})});
  save();input.value="";renderMessages();
});
$("#settingsNav").addEventListener("click",openSettings);
$("#openSettings").addEventListener("click",openSettings);
$("#saveGroupName").addEventListener("click",()=>{
  if(!group||group.role!=="owner")return toast("Nur der Owner darf das ändern.");
  const name=$("#groupNameInput").value.trim();if(!name)return toast("Bitte einen Gruppennamen eingeben.");
  group.name=name;save();$("#sidebarGroupName").textContent=name;toast("Gruppenname gespeichert.");
});
$("#generateCode").addEventListener("click",()=>{
  if(!group||group.role!=="owner")return toast("Nur der Owner kann einen Code erstellen.");
  group.code=makeCode();save();$("#currentCode").textContent=group.code;showCode();toast("Neuer Beitrittscode erstellt.");
});
$("#groupCodeButton").addEventListener("click",showCode);
$("#closeCodeModal").addEventListener("click",()=>$("#codeModal").classList.add("hidden"));
$("#codeModal").addEventListener("click",event=>{if(event.target.id==="codeModal")event.currentTarget.classList.add("hidden");});
$("#copyCode").addEventListener("click",async()=>{
  if(!group)return;
  try{await navigator.clipboard.writeText(group.code);toast("Gruppencode kopiert.");}
  catch{toast("Dein Gruppencode lautet: "+group.code);}
});
$("#leaveGroup").addEventListener("click",()=>{
  if(!group)return;
  if(group.role==="owner"){
    const confirmed=window.confirm("Möchtest du die Gruppe auf diesem Gerät wirklich verlassen? Die lokale Gruppe bleibt gespeichert.");
    if(!confirmed)return;
  }
  group=null;showGate();$("#joinCode").value="";toast("Du hast die Gruppe verlassen.");
});
$("#profileButton").addEventListener("click",()=>{
  toast(group?(group.role==="owner"?"Du bist Owner dieser Gruppe.":"Du bist Mitglied dieser Gruppe."):"Bitte tritt einer Gruppe bei.");
});
if(group)enterGroup();else showGate();
})();