"use strict";
const $=id=>document.getElementById(id);
const cards=new Map();
let panel;
let current, dispose=()=>{};
let pdfModule;
const bySong=id=>SONGS.find(x=>x.id===id);
function node(name,text,cls){const e=document.createElement(name);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
function btn(label,action,cls="button"){const b=node("button",label,cls);b.type="button";b.addEventListener("click",action);return b;}
function link(label,href,cls="button"){const a=node("a",label,cls);a.href=href;if(href.startsWith("https:")){a.target="_blank";a.rel="noopener noreferrer";}return a;}
const summaries={

 maria:"Moças · material em breve"
};
function openCard(song,fromLink=false){
 const card=cards.get(song.id);
 if(!card.open)card.open=true;
 for(const [id,other] of cards)if(id!==song.id)other.open=false;
 if(current!==song){panel=card.querySelector(".practice");display(song);}

}
for(const song of SONGS){
 const li=node("li");
 const card=node("details",null,"song");card.id="hino-"+song.id;
 const head=node("summary");
 const lane=node("span");
 lane.append(node("span",song.number+" · "+song.title,"song-title"),node("span",summaries[song.id]||song.group,"song-group"));
 if(song.programNote)lane.append(node("span",song.programNote,"song-group"));
 const arrow=node("span",null,"arrow");arrow.setAttribute("aria-hidden","true");
 head.append(lane,arrow);
 const content=node("div",null,"practice");card.append(head,content);li.append(card);
 card.addEventListener("toggle",()=>{
  if(card.open)openCard(song);
  else if(current===song){
   dispose();dispose=()=>{};current=null;content.replaceChildren();

  }else content.replaceChildren();
 });
 $("song-list").append(li);cards.set(song.id,card);
}
function display(song){
 if(current===song)return;
 dispose();dispose=()=>{};current=song;
 panel.replaceChildren();
 if(song.pending){panel.append(node("p",song.pending,"muted"));return;}
 if(song.youtube){
  panel.append(renderLyrics(song).element);
  const iframe=node("iframe",null,"yt");
  iframe.src="https://www.youtube-nocookie.com/embed/"+song.youtube;
  iframe.title="Gravação de "+song.title+" no YouTube";
  iframe.loading="lazy";iframe.allowFullscreen=true;
  iframe.referrerPolicy="strict-origin-when-cross-origin";iframe.allow="accelerometer; encrypted-media; picture-in-picture; web-share";
  panel.append(iframe);
  return;
 }
 const score=makeScore(song);
 const reading=song.lyrics?renderLyrics(song):null;
 const view=node("div",null,"reading");
 if(song.score==="estrela")view.append(score.element);
 if(song.pdf){
  view.classList.add(reading||song.id==="mundo-feliz"?"reading-with-score":"reading-score");
  view.append(score.element);
 }
 if(reading)view.append(reading.element);
 if(song.id==="mundo-feliz"){
  const holder=node("section",null,"official-reading");
  const f=node("iframe",null,"official-text"); f.src=MUNDO_READING; f.title="Letra oficial de Mundo Feliz, Nasceu Jesus";
  f.setAttribute("sandbox","allow-scripts allow-same-origin");
  f.referrerPolicy="strict-origin-when-cross-origin"; holder.append(f);view.append(holder);
 }
 panel.append(view);
 const audioBox=node("div",null,"audio-box");
 const audio=node("audio");audio.controls=true;audio.preload="metadata";
 const status=node("p",null,"note");status.setAttribute("role","status");
 let track=0, raf=0;
 const choices=[];
 if(song.tracks.length>1){
  const row=node("div",null,"voice-choices");row.setAttribute("role","group");
  row.setAttribute("aria-label",song.id==="noite-feliz"?"Faixas de Noite Feliz":"Vozes do coral");
  song.tracks.forEach(([label],i)=>{
   const short=song.id==="noite-feliz"?(i===0?"Música inteira":"2ª voz · 3ª estrofe"):label;
   const choice=btn(short,()=>{
    if(track!==i){useTrack(i);audio.play().catch(()=>{});}
    else if(audio.paused)audio.play().catch(()=>{});
    else audio.pause();
   });
   choice.setAttribute("aria-label",label);choice.setAttribute("aria-pressed",String(i===0));
   row.append(choice);choices.push(choice);
  });
  audioBox.append(row);
 }
 audioBox.append(audio,status);panel.append(audioBox);
 function update(){
  const mark=position(song,song.tracks[track][2],audio.currentTime);
  score.follow(mark);
  if(reading)reading.highlight(mark,audio.currentTime);
 }
 function frame(){update();if(!audio.paused&&!audio.ended)raf=requestAnimationFrame(frame);}
 function useTrack(n){
  cancelAnimationFrame(raf);audio.pause();track=n;status.textContent="";
  audio.src=song.tracks[track][1];audio.setAttribute("aria-label",song.tracks[track][0]);
  choices.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===track)));
  audio.load();update();
 }
 audio.addEventListener("play",()=>{cancelAnimationFrame(raf);frame();});
 for(const ev of ["timeupdate","seeked","pause","ended"])audio.addEventListener(ev,update);
 audio.addEventListener("error",()=>{if(audio.getAttribute("src"))status.textContent="Não consegui carregar o áudio. Confira a conexão ou abra a fonte oficial.";});
 useTrack(0);
 dispose=()=>{cancelAnimationFrame(raf);score.close();audio.pause();audio.removeAttribute("src");audio.load();};
}
function renderLyrics(song){
 const pane=node("div",null,"lyric-pane");
 pane.setAttribute("role","region");
 pane.setAttribute("aria-label","Letra de "+song.title);
 pane.setAttribute("tabindex","0");
 let text=song.lyrics.trim();
 const blocks=[];
 if(["noite-feliz","emanuel","menino"].includes(song.id)){
  text=text.replace(/^(Calmo|Só homens|Só mulheres)\s*\n+/u,"");
  const pattern=/^(\d)(?:ª estrofe[^\n]*|\.)[ \t]*$/gmu;
  const matches=[...text.matchAll(pattern)];
  for(const [i,m] of matches.entries()){
   const content=text.slice(m.index+m[0].length,matches[i+1]?.index).trim();
   const b=node("div",null,"stanza");
   const title=song.id==="noite-feliz"?m[0]:m[1]+"ª estrofe";
   b.append(node("h3",title),node("p",content,"verse"));pane.append(b);blocks.push(b);
  }
 }
 if(song.id==="estrela"){
  const labels=[...text.matchAll(/^(Mulheres|Todos)[ \t]*$/gmu)];
  for(const [i,m] of labels.entries()){
   const section=node("div",null,"stanza");
   section.append(node("h3",m[1]),node("p",text.slice(m.index+m[0].length,labels[i+1]?.index).trim(),"verse"));
   pane.append(section);
  }
  if(!labels.length)pane.append(node("p",text,"verse"));
 }else if(!blocks.length)pane.append(node("p",text,"verse"));
 let last=0;
 return {element:pane,highlight(mark){
  const id=mark.intro?0:(mark.verse||0);
  if(!blocks.length||id===last)return;
  last=id;blocks.forEach((b,i)=>b.classList.toggle("playing-stanza",i+1===id));
  if(id>0&&blocks[id-1])pane.scrollTop=blocks[id-1].offsetTop-8;
 }};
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
 const element=node("section",null,"inline-score");element.setAttribute("aria-label","Partitura de "+song.title);
 const win=node("div",null,"score-window");
 const viewport=node("div",null,"score-viewport"+(song.score==="estrela"?" multi":""));
 const canvas=node("canvas");canvas.hidden=true;
 const cursor=node("div",null,"cursor");cursor.hidden=true;cursor.setAttribute("aria-hidden","true");
 const iframe=song.pdf?node("iframe",null,"sheet-frame"):null;
 if(iframe){iframe.title="Prévia da partitura oficial de "+song.title;iframe.hidden=true;}
 viewport.append(canvas,cursor);win.append(viewport);
 if(iframe)win.append(iframe);
 const explanation=node("p",null,"note");
 explanation.setAttribute("role","status");
 element.append(win,explanation);win.hidden=true;
 let doc=null,offset=0,active=true,last=null,drawn=0,wanted=0,drawing=false,lastLine=null,gen=0;
 function fallback(){
  if(!active||doc)return;
  if(song.pdf&&iframe&&navigator.pdfViewerEnabled!==false){
   iframe.src=song.pdf+"#toolbar=0&navpanes=0&view=FitH";iframe.hidden=false;win.hidden=false;
  }else{
   element.hidden=true;
  }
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
   element.hidden=false;win.hidden=false;if(iframe){iframe.hidden=true;iframe.removeAttribute("src");}
   explanation.textContent="";
   follow(last||{page:1,intro:true});
  }catch(_){
   if(!active||token!==gen)return;
   fallback();
  }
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
 if(song)openCard(song,true);
}
window.addEventListener("hashchange",hashchange);
window.addEventListener("popstate",hashchange);
current=undefined;
hashchange();
