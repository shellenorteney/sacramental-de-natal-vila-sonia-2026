"use strict";
const byId = id => document.getElementById(id);
const panel = byId("detail");
let selected = null, selectedMode = "ouvir", cleanup = () => {};
const rememberedVoice = {};
const SCORE_TIMES = {
  "noite-feliz": {
    times: [2.8,5.58,8.36,11.18,14,16.8,19.62,22.48,25.28,28.06,30.94,33.66,36.52,39.34,42.18,44.98,47.8,50.62,53.5,56.22,59.02,61.88,64.68,67.48,70.26,73.14,75.92,78.72,81.58,84.36,87.18,90.02,92.82,95.6,98.42,101.2,104.08,106.88,109.58,112.42,115.26,118.12,120.88,123.68,126.54,129.34,132.12,135,137.82,140.56,143.4,146.24,149.06,151.86,154.68,157.46,160.3,163.1,165.96,168.66,171.5,174.25,177.05,179.94,182.82,185.66,188.42,191.24,194.06,196.94,199.62,202.44,205.28,208.1,210.9,213.72,216.56,219.4,222.1,225,227.74,230.64,236.24,239,241.86,244.6,247.46,250.24,253.08,255.88,258.74,261.5,264.32,267.14,270,272.74,275.58,278.42,281.28,283.98,286.9,289.72,292.5,295.2,298.1,300.9,303.84],
    starts: [1,21,41,60,72,93]
  },
  "estrela": {
    times: [4.54,8.64,12.72,16.8,20.86,25,29.08,33.18,37.26,41.34,45.46,49.54,51.58,55.62,59.74,63.84,67.94,72,76.12,80.14,84.32,88.38,92.5,96.58,100.68,104.78,108.86,112.92,117.02,121.1,125.18,127.24,131.34,135.42,139.52,143.62,147.7,151.78,155.88,160.02,164.1,168.16,172.54,176.98,179.08,183.18,187.3,191.48,195.8],
    starts: [1,11,17,27,36,42]
  }
};
const SCORE_ROWS = {
  'noite-feliz': [[1,.192],[6,.405],[11,.619],[16,.821],[21,.087],[26,.334],[31,.594],[36,.843],[41,.092],[46,.198],[51,.472],[56,.778],[60,.087],[64,.363],[68,.708],[72,.152],[77,.336],[83,.519],[88,.771],[93,.087],[98,.391],[103,.704]],
  estrela: [[1,.199],[5,.455],[8,.72],[11,.073],[14,.603],[17,.073],[20,.373],[24,.729],[27,.073],[30,.331],[33,.658],[36,.073],[39,.617],[42,.073],[46,.455]]
};
const scoreDocs = new Map();
let pdfEngine;
function addLocalScore(song, area) {
  const holder = el('section');
  const file = el('input'); file.type='file'; file.accept='.pdf,application/pdf'; file.hidden=true;
  const open = button('Abrir PDF da cantata',()=>file.click(),'primary');
  const hint = el('p','Selecione o PDF desta música e dê play. O arquivo não é enviado para o site.','subtle');
  const status = el('p','','hint'); status.setAttribute('role','status'); status.hidden = true;
  const view = el('div'); view.tabIndex=0; view.hidden=true;
  view.setAttribute('aria-label','Partitura sincronizada: '+song.title);
  view.style.cssText='overflow:auto;max-height:60vh;background:white;border:1px solid var(--line);border-radius:10px;margin-top:10px';
  const surface = el('div'); surface.style.position='relative';
  const band = el('div'); band.hidden=true; band.setAttribute('aria-hidden','true');
  band.style.cssText='position:absolute;left:0;right:0;height:5px;border-left:5px solid #276149;background:#27614944;pointer-events:none';
  surface.append(band);view.append(surface);holder.append(open,file,hint,status,view);area.append(holder);
  let doc=scoreDocs.get(song.id), wanted={page:1,row:0}, shown=0, last=-1, request=0;
  function follow(force=false) {
    if (!holder.isConnected || shown!==wanted.page || (last===wanted.row&&!force)) return;
    last=wanted.row;band.hidden=!wanted.row;band.style.top=(wanted.row*100)+'%';
    view.scrollTop=Math.max(0,surface.clientHeight*wanted.row-14);
  }
  async function paint() {
    if(!doc||!holder.isConnected) return;
    if (shown===wanted.page) { follow(); return; }
    if (request===wanted.page) return;
    const pageNum=wanted.page; request=pageNum;
    try {
      const page=await doc.pdf.getPage(doc.offset+pageNum);
      const base=page.getViewport({scale:1});
      const viewport=page.getViewport({scale:Math.max(1.65,900/base.width)});
      const canvas=el('canvas');canvas.style.cssText='display:block;width:100%;height:auto';
      canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
      await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
      if (holder.isConnected && request===pageNum && wanted.page===pageNum) {
        surface.replaceChildren(canvas,band);shown=pageNum;view.hidden=false;follow(true);
      }
    } catch(e) { if(request===pageNum){status.hidden=false;status.textContent='Não consegui mostrar essa página. Tente abrir o PDF novamente.';} }
    finally { if (request===pageNum) request=0; }
  }
  file.addEventListener('change',async()=>{
    const picked=file.files?.[0]; if(!picked) return;
    open.disabled=true;status.hidden=false;status.textContent='Abrindo a partitura…';
    try {
      const base='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/';
      if (!pdfEngine) pdfEngine=import(base+'pdf.mjs').catch(e=>{pdfEngine=null;throw e;});
      const pdfjs=await pdfEngine;pdfjs.GlobalWorkerOptions.workerSrc=base+'pdf.worker.mjs';
      const pdf=await pdfjs.getDocument({data:new Uint8Array(await picked.arrayBuffer()),isEvalSupported:false}).promise;
      const offset=pdf.numPages===6?0:pdf.numPages===30?(song.id==='noite-feliz'?9:23):-1;
      if(offset<0) throw Error('pages');
      const first=await pdf.getPage(offset+1);
      const txt=(await first.getTextContent()).items.map(i=>i.str||'').join(' ').toLowerCase().replace(/\s+/g,' ');
      if(!(song.id==='noite-feliz'?txt.includes('noite feliz'):txt.includes('estrela ainda vai iluminar'))) throw Error('title');
      if(!holder.isConnected) return;
      doc={pdf,offset};scoreDocs.set(song.id,doc);request=0;shown=0;status.hidden=true;hint.textContent='Dê play. A página e a linha acompanham o áudio da cantata.';
      await paint();
    } catch(e) {status.hidden=false;status.textContent=['pages','title'].includes(e.message)?'Selecione o PDF original da cantata ou o PDF de seis páginas desta música.':'Não consegui abrir esse PDF neste navegador.';}
    finally {open.disabled=false;file.value='';}
  });
  if(doc) {hint.textContent='Dê play. A página e a linha acompanham o áudio da cantata.';requestAnimationFrame(paint);}
  return (beat,page)=>{
    const line=SCORE_ROWS[song.id].reduce((y,[m,at])=>m<=beat?at:y,0);
    wanted={page:page||1,row:line};
    if(doc) paint();
  };
}
function showScore(song, area) {
  if (song.group === 'coral') {
    const reader=el('div');
    let sync=null, latest=[0,1];
    showListen(song,area,true,(beat,page)=>{latest=[beat,page];if(sync)sync(beat,page);});
    area.append(reader);
    sync=addLocalScore(song,reader);sync(...latest);
    return;
  }
  showListen(song,area);
  area.append(el('p','Partitura oficial. Passe as páginas manualmente enquanto ensaia.','bodycopy'));
  const officialPdf = {
    emanuel: 'https://assets.churchofjesuschrist.org/4u/w4/4uw40c0zch0obygt9c3shtvqogd4mld0cxgc9x9z/o_come_o_come_emmanuel.pdf',
    menino: 'https://assets.churchofjesuschrist.org/58/9f/589fedbe0cb311efb8f9eeeeac1e6f4bd4ca924c/what_child_is_this.pdf'
  }[song.id];
  if (officialPdf) {
    const frame=el('iframe');frame.title='Partitura oficial: '+song.title;frame.src=officialPdf;
    frame.style.cssText='display:block;width:100%;height:55vh;border:1px solid var(--line);margin:10px 0;border-radius:10px';
    area.append(frame,link('Abrir PDF se não carregar',officialPdf));
  }
}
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
  const score = button("Partitura", () => select(song,"partitura"));
  score.setAttribute("aria-label","Partitura: " + song.title);
  actions.append(listen,score,lyrics); card.append(label,actions);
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
  for (const [key,label] of [["ouvir","Ouvir"],["partitura","Partitura"],["letra","Só a letra"]]) {
    const tab = button(label,() => select(song,key));
    tab.setAttribute("aria-pressed",String(key===mode)); rail.append(tab);
  }
  const content = el("div");
  const back = el("a","↑ Voltar às músicas","back-list"); back.href="#"+song.group;
  panel.replaceChildren(header,title,el("p",song.credit,"subtle"),rail,content,back);
  if (mode === "letra") return showLyrics(song,content);
  if (mode === "partitura") return showScore(song,content);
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
function showListen(song,area,compass=false,onBeat=null) {
  const tracks = song.voices.length ? song.voices : (song.recording ? [["Gravação oficial",song.recording]] : []);
  if (song.note) area.append(el("p",song.note,"bodycopy"));
  if (tracks.length) makePlayer(song,area,tracks,compass,onBeat);
  if (song.listen) {
    const remote = el("div","","remote");
    remote.append(link(song.listenLabel || "Ouvir na fonte",song.listen,!tracks.some(x=>x[1])));
    area.append(remote);
    if (song.listenHint) area.append(el("p",song.listenHint,"status"));
  }
  if (!song.listen && !tracks.length) area.append(el("p","O áudio ainda não foi adicionado.","hint"));
}
function makePlayer(song,area,tracks,compass,onBeat) {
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
  controls.append(speedLabel);
  const counter = el("p","","hint");
  const score = compass ? SCORE_TIMES[song.id] : null;
  let synchronized = false;
  function updateCounter() {
    if (!score) return;
    if (!synchronized) { counter.textContent = "Esta faixa de referência não tem contagem sincronizada."; return; }
    const beat = score.times.reduce((i,t,j) => t <= audio.currentTime + 0.05 ? j : i, -1) + 1;
    const page = score.starts.reduce((i,n,j) => n <= beat ? j : i, -1) + 1;
    if (onBeat) onBeat(beat,page);
    counter.textContent = beat ? "Compasso " + beat + " · Página " + page + " da partitura" : "Antes do compasso 1 · Página 1 da partitura";
  }
  audio.addEventListener("timeupdate", updateCounter);
  audio.addEventListener("seeked", updateCounter);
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
    synchronized = Boolean(source && !source.startsWith("https:"));
    updateCounter();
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
  area.append(voices,audio);
  if (score) area.append(counter);
  area.append(controls,status);
  const available = song.group === "coral" ? 0 : tracks.findIndex(t=>t[1]);
  changeTrack(rememberedVoice[song.id] ?? (available < 0 ? 0 : available));
}

function readHash() {
  const [id, mode] = location.hash.slice(1).split("/");
  const song = MUSICAS.find(s=>s.id===id);
  if (song) render(song,["letra","partitura"].includes(mode)?mode:"ouvir");
  else if (!selected || !["coral","grupos","ensaios"].includes(id)) render(null,"ouvir");
}
window.addEventListener("popstate",readHash);
window.addEventListener("hashchange",() => {
  const [id,mode] = location.hash.slice(1).split("/");
  if (selected?.id !== id || selectedMode !== mode) readHash();
});
readHash();
