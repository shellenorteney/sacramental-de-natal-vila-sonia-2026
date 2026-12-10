"use strict";
const $=id=>document.getElementById(id);
const panel=$("detail"), cards=new Map();
let current, dispose=()=>{};
let pdfModule;
const bySong=id=>SONGS.find(x=>x.id===id);
function node(name,text,cls){const e=document.createElement(name);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
function btn(label,action,cls="button"){const b=node("button",label,cls);b.type="button";b.addEventListener("click",action);return b;}
function link(label,href,cls="button"){const a=node("a",label,cls);a.href=href;if(href.startsWith("https:")){a.target="_blank";a.rel="noopener noreferrer";}return a;}
function choose(song,scroll=true){
 if(location.hash!=="#"+song.id+"/partitura")history.pushState(null,"","#"+song.id+"/partitura");
 display(song);
 if(scroll){panel.scrollIntoView({block:"start"});panel.focus({preventScroll:true});}
}
for(const song of SONGS){
 const card=btn("",()=>choose(song),"song-card");card.append(node("strong",song.title),node("span",song.group+(song.pending?" · em breve":"")));
 $("song-list").append(card);cards.set(song.id,card);
}
const preludio={number:"Prelúdio",title:"Se Eu Estivesse Lá",group:"Primária",topic:"Antes da reunião"};
for(const song of [preludio,...SONGS]){
 const li=node("li");const text=node("div");text.append(node("h3",song.title),node("p",song.group+" · "+song.topic,"muted"));
 if(song.programNote)text.append(node("p",song.programNote,"muted"));
 if(song.id==="noite-feliz")text.append(node("p","1ª: mulheres em uníssono. 2ª: homens em uníssono. 3ª: opção de segunda voz.","muted"));
 li.append(node("span",song.number,"program-index"),text);
 if(song.id){
  const a=link(song.pending?"Ver referência":"Ensaiar","#"+song.id+"/partitura");
  a.setAttribute("aria-label",(song.pending?"Ver referência: ":"Ensaiar ")+song.title);
  a.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();choose(song);});
  li.append(a);
 }
 $("program-list").append(li);
}
function display(song){
 if(current===song)return;
 dispose();dispose=()=>{};current=song;
 for(const [id,card] of cards)card.setAttribute("aria-pressed",String(song?.id===id));
 panel.replaceChildren();
 if(!song){
  panel.append(node("h2","Qual é a sua parte?"),node("p","Escolha uma música acima para abrir o ensaio.","muted"));return;
 }
 panel.append(node("p",song.group,"eyebrow"),node("h2",song.title));
 if(song.pending){panel.append(node("p",song.pending,"muted"));return;}
 if(song.youtube){
  panel.append(node("p",song.lyrics,"verse"));
  const iframe=node("iframe",null,"yt");
  iframe.src="https://www.youtube-nocookie.com/embed/"+song.youtube;
  iframe.title="Gravação de "+song.title+" no YouTube";
  iframe.loading="lazy";iframe.allowFullscreen=true;
  iframe.referrerPolicy="strict-origin-when-cross-origin";iframe.allow="accelerometer; encrypted-media; picture-in-picture; web-share";
  panel.append(iframe,node("div",null,"score-actions"));
  panel.lastChild.append(link("Ouvir no YouTube","https://www.youtube.com/watch?v="+song.youtube));
  return;
 }
 if(song.note)panel.append(node("p",song.note,"note"));
 const score=makeScore(song);
 const audioBox=node("div",null,"audio-box");
 const audio=node("audio");audio.controls=true;audio.preload="metadata";
 const status=node("p",null,"note");status.setAttribute("role","status");
 const timingLabel=node("p",null,"note");
 let track=0, raf=0;
 if(song.tracks.length>1){
  const label=node("label",song.id==="noite-feliz"?"Faixa:":"Voz:","voice-control");
  const choices=node("select");
  song.tracks.forEach(([label],i)=>{const o=node("option",label);o.value=i;choices.append(o);});
  choices.addEventListener("change",()=>useTrack(+choices.value));label.append(choices);audioBox.append(label);
 }
 audioBox.append(audio,timingLabel,status);panel.append(score.element,audioBox);
 if(song.official)panel.append(link("Abrir no hinário oficial",song.official));
 function update(){
  const key=song.tracks[track][2], m=position(song,key,audio.currentTime);
  score.follow(m);
  const label=m.intro?"Introdução":(m.verse?"Estrofe "+m.verse+" · ":"")+"Compasso "+m.bar;
  if(timingLabel.textContent!==label)timingLabel.textContent=label;
 }
 function frame(){update();if(!audio.paused&&!audio.ended)raf=requestAnimationFrame(frame);}
 function useTrack(n){
  cancelAnimationFrame(raf);audio.pause();track=n;status.textContent="";
  audio.src=song.tracks[track][1];audio.setAttribute("aria-label",song.tracks[track][0]);
  audio.load();update();
 }
 audio.addEventListener("play",()=>{cancelAnimationFrame(raf);frame();});
 for(const ev of ["timeupdate","seeked","pause","ended"])audio.addEventListener(ev,update);
 audio.addEventListener("error",()=>{if(audio.getAttribute("src"))status.textContent="Não consegui carregar o áudio. Confira a conexão ou abra a fonte oficial.";});
 useTrack(0);
 dispose=()=>{cancelAnimationFrame(raf);score.close();audio.pause();audio.removeAttribute("src");audio.load();};
}
function position(song,key,t){
 if(key==="estrela"){
  let i=0;
  while(i+1<ESTRELA.length&&ESTRELA[i+1][0]<=t)i++;
  const [begin,page,left,right,top,bottom]=ESTRELA[i];
  const next=ESTRELA[i+1]?.[0]||begin+4;
  return {intro:t<begin,page,x:left+(right-left)*clip((t-begin)/(next-begin)),top,height:bottom-top,bar:i+1};
 }
 const [wide,rows]=GEOMETRY[song.score];
 const tm=TIMINGS[key];let k=0;
 while(k+1<tm.verse.length-1&&tm.verse[k+1]<=t)k++;
 let total=tm.beats.reduce((a,b)=>a+b,0), beat=clip((t-tm.verse[k])/(tm.verse[k+1]-tm.verse[k]))*total;
 let i=0;
 while(i+1<tm.beats.length&&beat>=tm.beats[i])beat-=tm.beats[i++];
 let j=i;
 for(const [top,height,bars] of rows){
  if(j<bars.length-1){
   const pct=clip(beat/tm.beats[i]);
   return {intro:t<tm.verse[0],page:1,x:(bars[j]+(bars[j+1]-bars[j])*pct)/wide,top:top/900,height:height/900,bar:i+1,verse:tm.number??k+1};
  }
  j-=bars.length-1;
 }
 throw new Error("Partitura sem posição para compasso "+i);
}
function clip(n){return Math.min(1,Math.max(0,n));}
function getPdf(){
 if(!pdfModule)pdfModule=import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.mjs")
  .then(m=>{m.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.worker.mjs";return m;})
  .catch(e=>{pdfModule=null;throw e;});
 return pdfModule;
}
const sessionFiles=new Map();
function cache(mode,key,blob){
 if(!("indexedDB" in window))return Promise.resolve(null);
 return new Promise(resolve=>{
  let open;
  try {open=indexedDB.open("partituras-vila-sonia",1);}catch{return resolve(null);}
  open.onupgradeneeded=()=>open.result.createObjectStore("pdf");
  open.onerror=open.onblocked=()=>resolve(null);
  open.onsuccess=()=>{
   const db=open.result;
   try{
    const tx=db.transaction("pdf",mode==="write"?"readwrite":"readonly");
    const store=tx.objectStore("pdf");
    const req=mode==="write"?store.put(blob,key):store.get(key);
    req.onsuccess=()=>resolve(req.result??null);
    req.onerror=()=>resolve(null);
    tx.oncomplete=tx.onabort=()=>db.close();
   }catch{db.close();resolve(null);}
  };
 });
}
function makeScore(song){
 const element=node("section");element.setAttribute("aria-label","Partitura de "+song.title);
 const win=node("div",null,"score-window");
 const viewport=node("div",null,"score-viewport"+(song.score==="estrela"?" multi":""));
 const canvas=node("canvas");canvas.hidden=true;
 const cursor=node("div",null,"cursor");cursor.hidden=true;cursor.setAttribute("aria-hidden","true");
 const iframe=song.pdf?node("iframe",null,"sheet-frame"):null;
 if(iframe){iframe.title="Prévia da partitura oficial de "+song.title;iframe.hidden=true;}
 viewport.append(canvas,cursor);win.append(viewport);
 if(iframe)win.append(iframe);
 const explanation=node("p",song.pdf?"Abrindo a partitura oficial…":"Abra o PDF da cantata para ver o cursor na partitura.","note");
 explanation.setAttribute("role","status");
 const actions=node("div",null,"score-actions");
 const file=node("input");file.type="file";file.accept="application/pdf,.pdf";file.hidden=true;
 if(song.pdf)actions.append(link("Baixar PDF oficial",song.pdf));
 const open=btn("Abrir PDF no ensaio",()=>file.click());actions.append(open,file);
 element.append(win,explanation,actions);
 win.hidden=!song.pdf;
 let doc=null,offset=0,active=true,last=null,drawn=0,wanted=0,drawing=false,lastLine=null,gen=0;
 function fallback(){
  if(!active||doc)return;
  explanation.textContent=song.pdf?"Para usar o cursor: abra o PDF oficial, salve uma cópia e selecione o arquivo em “Abrir PDF no ensaio”. Isso só é necessário uma vez neste navegador.":"Selecione o PDF original da cantata ou o PDF de seis páginas desta música.";
  if(iframe&&!iframe.src){iframe.src=song.pdf+"#toolbar=0&navpanes=0&view=FitH";iframe.hidden=false;}
 }
 async function openPdf(content,source){
  const token=++gen;
  try{
   const engine=await getPdf();
   const payload=source==="remote"?{url:content,disableRange:true,disableStream:true}:{data:new Uint8Array(await content.arrayBuffer())};
   const newDoc=await engine.getDocument({...payload,isEvalSupported:false}).promise;
   if(!active||token!==gen){newDoc.destroy();return;}
   const localOffset=song.score==="estrela"?(newDoc.numPages===30?23:newDoc.numPages===6?0:-1):(newDoc.numPages===1?0:-1);
   if(localOffset<0){await newDoc.destroy();throw Error("Páginas incorretas.");}
   if(source!=="remote"){
    const first=await newDoc.getPage(localOffset+1);
    const raw=(await first.getTextContent()).items.map(i=>i.str||"").join(" ");
    const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ");
    const titles={noite:"noite feliz",estrela:"estrela ainda vai iluminar",menino:"quem e o menino",mundo:"mundo feliz",emanuel:"emanuel"};
    if(!norm(raw).includes(titles[song.score])){await newDoc.destroy();throw Error("Título incorreto.");}
   }
   if(!active||token!==gen){newDoc.destroy();return;}
   if(doc)doc.destroy();
   doc=newDoc;offset=localOffset;drawn=0;lastLine=null;
   win.hidden=false;if(iframe){iframe.hidden=true;iframe.removeAttribute("src");}
   explanation.textContent=song.score==="estrela"?"Dê play para acompanhar os compassos.":"Dê play para acompanhar o cursor pelos compassos. A marcação segue o andamento desta gravação.";
   if(source==="local"){sessionFiles.set(song.id,content);void cache("write",song.id,content);}
   follow(last||{page:1,intro:true});
  }catch(_){
   if(!active||token!==gen)return;
   fallback();
   if(source==="local")explanation.textContent="Não consegui abrir essa partitura. Confira se o PDF é desta música.";
  }finally{if(active&&token===gen)open.disabled=false;}
 }
 async function paint(){
  if(drawing||!doc||!active||wanted===drawn)return;
  drawing=true;const page=wanted, token=gen;
  try{
   const p=await doc.getPage(page+offset);
   const base=p.getViewport({scale:1});
   const vp=p.getViewport({scale:Math.max(1.5,950/base.width)});
   const next=node("canvas");
   next.width=Math.ceil(vp.width);next.height=Math.ceil(vp.height);
   await p.render({canvasContext:next.getContext("2d"),viewport:vp}).promise;
   if(!active||token!==gen)return;
   viewport.querySelector("canvas").replaceWith(next);
   drawn=page;lastLine=null;
   if(last)follow(last);
  }catch(_){if(active&&token===gen){drawn=wanted;explanation.textContent="Não consegui mostrar esta página do PDF.";} }
  finally{drawing=false;if(active&&doc&&wanted!==drawn)void paint();}
 }
 function follow(mark){
  if(!mark)return;
  last=mark;wanted=mark.page;
  if(!doc||drawn!==wanted){cursor.hidden=true;if(doc)void paint();return;}
  cursor.hidden=!!mark.intro;
  if(mark.intro)return;
  cursor.style.left=mark.x*100+"%";
  cursor.style.top=mark.top*100+"%";
  cursor.style.height=mark.height*100+"%";
  const line=wanted+":"+mark.top;
  if(line!==lastLine){
   lastLine=line;win.scrollTop=Math.max(0,viewport.clientHeight*mark.top-16);
  }
 }
 file.addEventListener("change",()=>{
  const f=file.files?.[0];if(f){open.disabled=true;void openPdf(f,"local");}file.value="";
 });
 (async()=>{
  const cached=sessionFiles.get(song.id)||await cache("read",song.id);
  if(!active||gen)return;
  if(cached){await openPdf(cached,"cache");return;}
  if(song.pdf)await openPdf(song.pdf,"remote");else fallback();
 })();
 return {element,follow,close(){active=false;gen++;if(doc)doc.destroy();}};
}
function hashchange(){
 const raw=location.hash.slice(1).split("/")[0];
 const song=bySong(raw);
 if(song)display(song);else if(!current)display(null);
}
window.addEventListener("hashchange",hashchange);
window.addEventListener("popstate",hashchange);
current=undefined;
hashchange();
