"use strict";
const byId = id => document.getElementById(id);
const panel = byId("detail");
let selected = null, selectedMode = "ouvir", cleanup = () => {};
const rememberedVoice = {};
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function button(label, action, cls) {
  const b = el("button", label, cls); b.type = "button";
  b.addEventListener("click", action);
  return b;
}
function link(label, href, primary = false) {
  const a = el("a", label + (href.startsWith("https:") ? " ↗" : ""), primary ? "button primary" : "button");
  a.href = href;
  if (href.startsWith("https:")) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
  return a;
}
function select(song, mode) {
  const hash = "#" + song.id + "/" + mode;
  if (location.hash !== hash) history.pushState(null, "", hash);
  render(song, mode);
  panel.focus({preventScroll:true});
  if (innerWidth <= 690 && panel.scrollIntoView) panel.scrollIntoView({block:"start"});
}
for (const song of MUSICAS) {
  const card = el("article", "", "song"); card.id = "card-" + song.id;
  const label = el("div");
  label.append(el("h3", song.title), el("p", song.credit));
  const actions = el("div", "", "actions");
  const listen = button("Ouvir", () => select(song,"ouvir"), "primary");
  const lyrics = button("Só a letra", () => select(song,"letra"));
  listen.setAttribute("aria-label","Ouvir " + song.title);
  lyrics.setAttribute("aria-label","Só a letra: " + song.title);
  actions.append(listen,lyrics); card.append(label,actions);
  byId(song.group === "coral" ? "coral-list" : "groups-list").append(card);
}

function render(song, mode) {
  cleanup(); cleanup = () => {};
  selected = song; selectedMode = mode;
  for (const other of MUSICAS) byId("card-"+other.id).classList.toggle("active", song === other);
  if (!song) {
    panel.replaceChildren(el("p","GUIA DE ENSAIO","overline"),el("h2","Qual é a tua parte?"),el("p","Selecione uma música ao lado. Abra o áudio pra praticar ou vá direto pra letra.","bodycopy"));
    return;
  }
  const header = el("p",song.group === "coral" ? "ENSAIO DO CORAL" : "APRESENTAÇÃO EM GRUPO","overline");
  const title = el("h2",song.title);
  const rail = el("div","","detail-nav"); rail.setAttribute("aria-label","Modo de ensaio");
  for (const [key,label] of [["ouvir","Ouvir"],["letra","Só a letra"]]) {
    const tab = button(label,() => select(song,key));
    tab.setAttribute("aria-pressed",String(key===mode)); rail.append(tab);
  }
  const content = el("div");
  const back = el("a","↑ Voltar às músicas","back-list"); back.href="#"+song.group;
  panel.replaceChildren(header,title,el("p",song.credit,"subtle"),rail,content,back);
  if (mode === "letra") return showLyrics(song,content);
  showListen(song,content);
}
function showLyrics(song, area) {
  if (song.lyricsText) area.append(el("p",song.lyricsText,"lyric-text"));
  if (song.lyricsFile) area.append(link("Abrir a letra",song.lyricsFile,true));
  if (song.lyricsLink) {
    const source = new URL(song.lyricsLink);
    const isHymnal = source.protocol === "https:" && source.hostname === "www.churchofjesuschrist.org";
    if (isHymnal && !song.lyricsText && !song.lyricsFile) {
      if (source.pathname.includes("/hymns-for-home-and-church/")) source.hash = "lyrics-tab";
      const frame = el("iframe");
      frame.title = "Letra no hinário oficial: " + song.title;
      frame.referrerPolicy = "no-referrer";
      frame.style.cssText = "display:block;width:100%;height:clamp(380px,66vh,620px);border:1px solid var(--line);border-radius:10px;background:white;margin:12px 0";
      frame.src = source.href;
      if (song.id === "noite-feliz" && song.lyricsHint) area.append(el("p",song.lyricsHint,"subtle"));
      area.append(frame,link("Abrir no hinário se não carregar",song.lyricsLink));
    } else {
      if (song.lyricsHint) area.append(el("p",song.lyricsHint,"bodycopy"));
      area.append(link(song.lyricsLabel || "Abrir a letra",song.lyricsLink,true));
    }
  }
  if (!song.lyricsText && !song.lyricsFile && !song.lyricsLink)
    area.append(el("p","A letra do arranjo ainda não foi adicionada.","hint"));
}
function showListen(song,area) {
  const tracks = song.voices.length ? song.voices : (song.recording ? [["Gravação oficial",song.recording]] : []);
  if (song.note) area.append(el("p",song.note,"bodycopy"));
  if (tracks.length) makePlayer(song,area,tracks);
  if (song.listen) {
    const remote = el("div","","remote");
    remote.append(link(song.listenLabel || "Ouvir na fonte",song.listen,!tracks.some(x=>x[1])));
    area.append(remote);
    if (song.listenHint) area.append(el("p",song.listenHint,"status"));
  }
  if (!song.listen && !tracks.length) area.append(el("p","O áudio ainda não foi adicionado.","hint"));
}
function makePlayer(song,area,tracks) {
  const voices = el("div","","voice-list"); voices.setAttribute("aria-label","Faixas de áudio");
  const audio = el("audio"); audio.controls = true; audio.preload = "metadata";
  audio.setAttribute("aria-label","Áudio de ensaio");
  const controls = el("div","","transport");
  const status = el("p","","hint"); status.setAttribute("role","status");
  const speedLabel = el("label","Velocidade");
  const speed = el("select");
  for (const v of ["0.75","0.9","1","1.1"]) {
    const opt = el("option",v.replace(".",",")+"×");opt.value=v;opt.selected=v==="1";speed.append(opt);
  }
  speedLabel.append(speed);
  speed.addEventListener("change",() => { audio.playbackRate = Number(speed.value); });
  let start = null, end = null;
  const timeLabel = s => Math.floor(s/60) + ":" + String(Math.floor(s%60)).padStart(2,"0");
  const begin = button("Marcar início",() => {
    start = audio.currentTime; end = null;
    status.textContent = "Início marcado em " + timeLabel(start) + ". Marque o fim do trecho.";
  });
  const finish = button("Marcar fim",() => {
    if (start === null) { status.textContent = "Marque o início primeiro."; return; }
    if (audio.currentTime < start + 0.5) { status.textContent = "Escolha um fim depois do início."; return; }
    end = audio.currentTime;
    status.textContent = "Repetindo de " + timeLabel(start) + " a " + timeLabel(end) + ".";
    audio.currentTime = start;
  });
  const reset = button("Limpar repetição",() => { start = end = null; status.textContent = ""; });
  controls.append(speedLabel,begin,finish,reset);
  audio.addEventListener("timeupdate",() => {
    if (end !== null && audio.currentTime >= end) audio.currentTime = start;
  });
  audio.addEventListener("ended",() => {
    if (end !== null && start !== null) {
      audio.currentTime = start;
      audio.play().catch(() => {});
    }
  });
  const states = tracks.map(([label], index) => {
    const b = button(label,() => changeTrack(index));
    b.setAttribute("aria-pressed","false");voices.append(b);return b;
  });
  function changeTrack(index) {
    const [name,source] = tracks[index];
    rememberedVoice[song.id] = index;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio.playbackRate = Number(speed.value);
    start = end = null;
    states.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
    audio.hidden = controls.hidden = !source;
    audio.setAttribute("aria-label","Áudio de ensaio: "+name);
    status.textContent = source ? "" : "A guia de " + name.toLocaleLowerCase("pt-BR") + " ainda não está neste site.";
    if (source) { audio.src = source; audio.load(); }
  }
  audio.addEventListener("error",() => {
    if (audio.getAttribute("src")) status.textContent = "Não foi possível carregar esta faixa. Confira sua conexão ou tente a fonte alternativa, se disponível.";
  });
  cleanup = () => {audio.pause();audio.removeAttribute("src");audio.load();};
  area.append(voices,audio,controls,status);
  const available = song.group === "coral" ? 0 : tracks.findIndex(t=>t[1]);
  changeTrack(rememberedVoice[song.id] ?? (available < 0 ? 0 : available));
}

function readHash() {
  const [id, mode] = location.hash.slice(1).split("/");
  const song = MUSICAS.find(s=>s.id===id);
  if (song) render(song,mode==="letra"?"letra":"ouvir");
  else if (!selected || !["coral","grupos","ensaios"].includes(id)) render(null,"ouvir");
}
window.addEventListener("popstate",readHash);
window.addEventListener("hashchange",() => {
  const [id,mode] = location.hash.slice(1).split("/");
  if (selected?.id !== id || selectedMode !== mode) readHash();
});
readHash();
