const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const channelInfo = {
  allgemein:["ALLGEMEIN","Der Treffpunkt für alle aus der Community."],
  ideen:["VIDEO-IDEEN","Sammle Ideen und schlage Themen für kommende Videos vor."],
  wallpaper:["WALLPAPERS","Teile Hintergründe und Wallpaper-Ideen."],
  sounds:["SOUNDS & RINGTONES","Entdecke Sounds und reiche deine Vorschläge ein."],
  gaming:["GAMING","Alles rund um Games und Gaming."],
  ankuendigungen:["ANKÜNDIGUNGEN","Neuigkeiten vom Creator."]
};
let currentChannel = "allgemein";
let messages = JSON.parse(localStorage.getItem("creatorHubMessages") || "[]");
let submissions = JSON.parse(localStorage.getItem("creatorHubSubmissions") || "[]");
let selectedFile = null;
const safeSave = () => {
  localStorage.setItem("creatorHubMessages", JSON.stringify(messages));
  localStorage.setItem("creatorHubSubmissions", JSON.stringify(submissions));
};
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600)}
function initials(name){return name.slice(0,2).toUpperCase()}
function showView(view){
  $("#chatView").classList.toggle("hidden",view!=="chat");
  $("#submissionsView").classList.toggle("hidden",view!=="submissions");
  $("#creatorView").classList.toggle("hidden",view!=="creator");
  if(view==="submissions"){ $("#pageTitle").textContent="Meine Einsendungen";$("#pageDescription").textContent="Deine Vorschläge und ihr aktueller Status.";$("#channelEyebrow").textContent="UPLOAD CENTER";renderSubmissions();}
  if(view==="creator"){ $("#pageTitle").textContent="Creator Studio";$("#pageDescription").textContent="Übersicht für den Community-Betreiber.";$("#channelEyebrow").textContent="OWNER WORKSPACE";renderAdmin();}
}
function setChannel(channel){
  currentChannel=channel;const info=channelInfo[channel]||channelInfo.allgemein;
  $$(".channel").forEach(b=>b.classList.toggle("active",b.dataset.channel===channel));
  $("#pageTitle").textContent="# "+(channel==="sounds"?"sounds":channel);
  $("#pageDescription").textContent=info[1];$("#channelEyebrow").textContent=info[0];
  showView("chat");renderMessages();
}
function renderMessages(){
  const list=$("#messageList");list.innerHTML="";
  const channelMessages=messages.filter(m=>m.channel===currentChannel);
  if(!channelMessages.length){list.innerHTML='<div class="system-message">Noch ist es ruhig hier. Starte die Unterhaltung mit einer Nachricht.</div>';return}
  channelMessages.forEach(m=>{const el=document.createElement("article");el.className="message";const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent=initials(m.name);const body=document.createElement("div");const meta=document.createElement("div");meta.className="message-meta";const name=document.createElement("strong");name.textContent=m.name;const time=document.createElement("time");time.textContent=m.time;const p=document.createElement("p");p.textContent=m.text;meta.append(name,time);body.append(meta,p);el.append(avatar,body);list.append(el)});
  list.scrollTop=list.scrollHeight;
}
$("#messageForm").addEventListener("submit",e=>{
  e.preventDefault();const input=$("#messageInput");const value=input.value.trim();if(!value)return;
  messages.push({channel:currentChannel,name:"Du",text:value,time:new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})});
  safeSave();input.value="";renderMessages();
});
$("#channelList").addEventListener("click",e=>{const btn=e.target.closest("[data-channel]");if(btn)setChannel(btn.dataset.channel)});
$$("[data-view]").forEach(btn=>btn.addEventListener("click",()=>showView(btn.dataset.view)));
$("#quickSubmit").addEventListener("click",()=>showView("submissions"));
$("#submissionFile").addEventListener("change",e=>{selectedFile=e.target.files[0]||null;$("#fileName").textContent=selectedFile?selectedFile.name+" · "+(selectedFile.size/1024/1024).toFixed(1)+" MB":"Bild, Audio oder Video (max. 15 MB)"});
$("#submissionForm").addEventListener("submit",e=>{
  e.preventDefault();const title=$("#submissionTitle").value.trim();if(!title)return;
  if(selectedFile&&selectedFile.size>15*1024*1024){toast("Die Datei ist größer als 15 MB.");return}
  if(selectedFile&&!(/^(image\/|audio\/|video\/(mp4|webm))/.test(selectedFile.type))){toast("Dieser Dateityp wird nicht unterstützt.");return}
  submissions.unshift({id:Date.now(),title,type:$("#submissionType").value,note:$("#submissionNote").value.trim(),fileName:selectedFile?selectedFile.name:"",status:"Offen",date:new Date().toLocaleDateString("de-DE")});
  safeSave();e.target.reset();selectedFile=null;$("#fileName").textContent="Bild, Audio oder Video (max. 15 MB)";renderSubmissions();toast("Einsendung lokal gespeichert.");
});
function renderSubmissions(){
  const list=$("#submissionsList");list.innerHTML="";
  if(!submissions.length){list.innerHTML='<div class="system-message">Du hast noch nichts eingesendet.</div>';return}
  submissions.forEach(s=>{const item=document.createElement("div");item.className="submission-item";const info=document.createElement("div");const title=document.createElement("strong");title.textContent=s.title;const detail=document.createElement("p");detail.textContent=s.type+" · "+s.date+(s.fileName?" · "+s.fileName:"");info.append(title,detail);const status=document.createElement("span");status.className="status "+(s.status==="Angenommen"?"accepted":s.status==="Abgelehnt"?"rejected":"");status.textContent=s.status;item.append(info,status);list.append(item)});
}
function renderAdmin(){
  $("#statTotal").textContent=submissions.length;$("#statOpen").textContent=submissions.filter(s=>s.status==="Offen").length;$("#statAccepted").textContent=submissions.filter(s=>s.status==="Angenommen").length;
  const list=$("#adminSubmissionList");list.innerHTML="";
  if(!submissions.length){list.innerHTML='<div class="system-message">Noch keine Einsendungen vorhanden.</div>';return}
  submissions.forEach(s=>{const item=document.createElement("div");item.className="admin-item";const info=document.createElement("div");const title=document.createElement("strong");title.textContent=s.title;const detail=document.createElement("p");detail.textContent=s.type+" · "+s.date+" · "+(s.note||"Keine Beschreibung");info.append(title,detail);const actions=document.createElement("div");actions.className="admin-actions";[["Annehmen","Angenommen"],["Ablehnen","Abgelehnt"],["Offen","Offen"]].forEach(([label,status])=>{const b=document.createElement("button");b.textContent=label;b.addEventListener("click",()=>{s.status=status;safeSave();renderAdmin();toast("Status aktualisiert.")});actions.append(b)});item.append(info,actions);list.append(item)});
}
$("#inviteButton").addEventListener("click",()=>toast("Einladungslinks werden mit dem Community-Backend aktiviert."));
$("#copyLinkButton").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);toast("Seitenadresse kopiert.")}catch{toast("Kopieren ist in diesem Browser nicht verfügbar.")}});
$("#profileButton").addEventListener("click",()=>toast("Profil und echte Anmeldung kommen mit dem Backend."));
renderMessages();renderSubmissions();