'use strict';
// Histórico de conversas: salvo somente neste navegador/dispositivo (localStorage). Nada é enviado a servidores.
const HKEY='cooperadinho-historico', CKEY='cooperadinho-atual', MAX_CONVERSAS=50, MAX_MENSAGENS=200;
let current=null;
function loadHistory(){try{const h=JSON.parse(localStorage.getItem(HKEY)||'[]');return Array.isArray(h)?h:[];}catch(e){return [];}}
function saveHistory(h){try{localStorage.setItem(HKEY,JSON.stringify(h.slice(0,MAX_CONVERSAS)));}catch(e){}}
function setCurrentId(id){try{id?localStorage.setItem(CKEY,id):localStorage.removeItem(CKEY);}catch(e){}}
function remember(msg){
  const h=loadHistory();
  if(!current){current={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:'',created:Date.now(),updated:Date.now(),messages:[]};setCurrentId(current.id);}
  if(!current.title&&msg.role==='user'){const t=msg.text.replace(/^Quero conhecer: /,'').trim();current.title=(t.charAt(0).toUpperCase()+t.slice(1)).slice(0,60);}
  current.messages.push(msg);current.messages=current.messages.slice(-MAX_MENSAGENS);current.updated=Date.now();
  saveHistory([current,...h.filter(c=>c.id!==current.id)]);
  if(typeof renderHistory==='function')renderHistory();
}
const base=window.COAPH_BASE;
const $=id=>document.getElementById(id);
const chat=$('stream'), input=$('question'), welcome=$('welcome');
const categories=[['COAPH','◈'],['Pessoas','♙'],['Tecnologia','⌘'],['Financeiro','$'],['Administrativo','▤'],['Jurídico','⚖'],['Comunicação','✦'],['Atendimento','☏']];
const stop=new Set('a o os as um uma de da do das dos e em para por com sobre eu meu minha como qual quais que se quero preciso gostaria saber favor pode posso voce me no na nos nas mais ao aos setor coaph'.split(' '));
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const tokens=s=>[...new Set(norm(s).split(' ').filter(w=>w.length>1&&!stop.has(w)))];
function score(q,row){const n=norm(q), qt=tokens(q);let best=0;for(const phrase of [row.title,...row.aliases]){const a=norm(phrase), at=tokens(phrase);if(n===a){best=Math.max(best,100);continue;}if(a.length>=5&&(' '+n+' ').includes(' '+a+' '))best=Math.max(best,65+Math.min(at.length,10));const overlap=qt.filter(w=>at.includes(w)).length;if(overlap&&at.length&&qt.length){const coverage=overlap/qt.length, precision=overlap/at.length;let v=45*coverage+30*precision+Math.min(overlap,4)*4;if(overlap===1&&qt.length>2)v*=.55;best=Math.max(best,v);}}return best;}
function search(q){return base.map(row=>({row,score:score(q,row)})).filter(x=>x.score>=40).sort((a,b)=>b.score-a.score);}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
function scroll(){$('chat').scrollTop=$('chat').scrollHeight;}
function addUser(q,time,record=true){welcome.querySelector('.starter').hidden=true;time=time||new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});const line=el('div','message user');const bubble=el('div','bubble',q);bubble.append(el('span','time',time));line.append(bubble);chat.append(line);scroll();if(record)remember({role:'user',text:q,time});}
function askButton(q){const b=el('button','',q);b.type='button';b.addEventListener('click',()=>ask(q));return b;}
function addBot(title,answer,kind,link,related=[],record=true){if(record)remember({role:'bot',title,answer,kind,link:link||null,related:related.map(r=>typeof r==='string'?r:r.title)});const line=el('div','message bot'), avatar=el('div','avatar'), bubble=el('div','bubble');avatar.setAttribute('aria-hidden','true');bubble.append(el('div','sender','Cooperadinho'),el('strong','',title),el('p','',answer));if(link){const a=el('a','','Consultar fonte oficial ↗');a.href=link;a.target='_blank';a.rel='noopener noreferrer';bubble.append(a);}bubble.append(el('span','source',kind==='publico'?'Fonte: site oficial da COAPH • informação pública':kind==='demo'?'Base demonstrativa • informação fictícia, não validada':'Assistente demonstrativo • consulta local'));if(related.length){const box=el('div','related');related.forEach(r=>box.append(askButton(typeof r==='string'?r:r.title)));bubble.append(box);}line.append(avatar,bubble);chat.append(line);scroll();}
function ask(q){q=q.trim();if(!q)return;closeMenu();input.value='';addUser(q);const n=norm(q);if(/^(quem e voce|quem e o cooperadinho|quem voce e|qual seu nome|qual e seu nome|quem e cooperadinho|se apresente|cooperadinho)$/.test(n)){addBot('Prazer, sou o Cooperadinho!','Sou o assistente virtual da COAPH. Estou aqui para ajudar você a encontrar informações sobre a empresa, os setores e os procedimentos cadastrados. Em que posso ajudar?','system');return;}if(/^(oi|ola|bom dia|boa tarde|boa noite|e ai|opa)[ !]*$/.test(n)){addBot('Olá!','Eu sou o Cooperadinho, o assistente virtual da COAPH. Em que posso ajudar você hoje? Posso consultar informações sobre a empresa e seus setores.','system',null,[base[0],base[8],base[12]]);return;}if(/^(obrigad[oa]|valeu|muito obrigad[oa])$/.test(n)){addBot('Por nada!','Se precisar, é só fazer outra pergunta.','system');return;}const result=search(q);if(!result.length){addBot('Não encontrei essa informação.','Minha base ainda é limitada. Tente uma pergunta mais específica ou escolha um setor no menu. Não vou inventar uma resposta.','system',null,[base[0],base[7],base[12],base[19]]);return;}const top=result[0];const tied=result.filter(x=>top.score-x.score<=5);if(tied.length>1&&top.score<100){addBot('Qual destes assuntos você procura?','Encontrei mais de um assunto relacionado à sua pergunta. Selecione uma das opções abaixo.','system',null,tied.slice(0,5).map(x=>x.row));return;}const r=top.row;addBot(r.title,r.answer,r.kind,r.url,base.filter(x=>x.category===r.category&&x.id!==r.id).slice(0,3));}
function openCategory(cat){closeMenu();addUser('Quero conhecer: '+cat);addBot(cat,'Escolha uma pergunta cadastrada neste assunto.','system',null,base.filter(r=>r.category===cat));}
function closeMenu(){ $('sidebar').classList.remove('open');$('overlay').hidden=true;$('menu').setAttribute('aria-expanded','false');}
function openMenu(){$('sidebar').classList.add('open');$('overlay').hidden=false;$('menu').setAttribute('aria-expanded','true');$('close').focus();} $('menu').addEventListener('click',openMenu);$('topics').addEventListener('click',openMenu);$('close').addEventListener('click',closeMenu);$('overlay').addEventListener('click',closeMenu);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
function clearScreen(){[...chat.children].filter(e=>e.classList.contains('message')).forEach(e=>e.remove());welcome.hidden=false;welcome.querySelector('.starter').hidden=false;input.value='';}
$('newChat').addEventListener('click',()=>{current=null;setCurrentId(null);clearScreen();renderHistory();closeMenu();scroll();});
$('form').addEventListener('submit',e=>{e.preventDefault();ask(input.value);});
for(const [cat,icon] of categories){const b=el('button');b.type='button';b.append(el('span','',icon),document.createTextNode(cat));b.addEventListener('click',()=>openCategory(cat));$('categories').append(b);}
for(const [id,icon] of [[1,'◈'],[9,'◷'],[13,'⌘'],[20,'▤']]){const r=base.find(x=>x.id===id);const b=el('button');b.type='button';b.textContent=r.title;b.addEventListener('click',()=>ask(r.title));$('suggestions').append(b);}

// Modo widget: quando aberto dentro do botão flutuante (widget.js), exibe o botão de fechar.
const params=new URLSearchParams(location.search);
const embedded=params.get('embed')==='1'&&window.parent!==window;
if(embedded){document.documentElement.classList.add('embed');$('closeWidget').hidden=false;$('closeWidget').addEventListener('click',()=>window.parent.postMessage({type:'cooperadinho:close'},'*'));window.addEventListener('message',e=>{if(e.source===window.parent&&e.data&&e.data.type==='cooperadinho:focus'&&matchMedia('(pointer:fine)').matches)input.focus();});}

// App instalável (PWA): computador (Chrome/Edge) e celular (Android e iPhone).
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(!embedded)$('install').hidden=false;});
window.addEventListener('appinstalled',()=>{$('install').hidden=true;installPrompt=null;});
if(isIOS&&!standalone&&!embedded)$('install').hidden=false;
$('install').addEventListener('click',async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice.catch(()=>{});installPrompt=null;$('install').hidden=true;return;}if(isIOS){addBot('Instalar no iPhone','1. Toque no botão Compartilhar do Safari (quadrado com seta para cima).\n2. Escolha "Adicionar à Tela de Início".\n3. Toque em "Adicionar". Pronto: o Cooperadinho aparece como um app!','system');}});

// App instalado no computador: abre como janelinha no canto inferior direito (perto do relógio)
// e o botão de expandir alterna entre compacto e tamanho grande. A preferência fica salva.
const COMPACT={w:420,h:700}, EXPANDED={w:1000,h:780}, MARGIN=12;
const desktopApp=standalone&&!embedded&&matchMedia('(pointer:fine)').matches;
function placeWindow(size){
  const sw=screen.availWidth, sh=screen.availHeight, left=screen.availLeft||0, top=screen.availTop||0;
  const w=Math.min(size.w,sw-MARGIN*2), h=Math.min(size.h,sh-MARGIN*2);
  try{window.resizeTo(w,h);window.moveTo(left+sw-w-MARGIN,top+sh-h-MARGIN);}catch(e){}
}
function setDock(expanded){
  document.documentElement.classList.toggle('expanded',expanded);
  document.documentElement.classList.toggle('compact',!expanded);
  $('dock').setAttribute('aria-label',expanded?'Voltar para o cantinho':'Expandir janela');
  $('dock').title=expanded?'Voltar para o cantinho':'Expandir janela';
  try{localStorage.setItem('cooperadinho-dock',expanded?'expanded':'compact');}catch(e){}
  placeWindow(expanded?EXPANDED:COMPACT);
}
if(desktopApp){
  $('dock').hidden=false;
  let saved='compact';try{saved=localStorage.getItem('cooperadinho-dock')||'compact';}catch(e){}
  setDock(saved==='expanded');
  $('dock').addEventListener('click',()=>setDock(!document.documentElement.classList.contains('expanded')));
}

// Histórico: lista no menu lateral, reabrir e apagar conversas.
function fmtDate(t){const d=new Date(t), hoje=new Date(), ontem=new Date(Date.now()-864e5);const hora=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});if(d.toDateString()===hoje.toDateString())return 'Hoje, '+hora;if(d.toDateString()===ontem.toDateString())return 'Ontem, '+hora;return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+', '+hora;}
function openConversation(id){
  const c=loadHistory().find(x=>x.id===id);if(!c)return;
  current=c;setCurrentId(c.id);clearScreen();
  for(const m of c.messages){if(m.role==='user')addUser(m.text,m.time,false);else addBot(m.title,m.answer,m.kind,m.link,m.related||[],false);}
  renderHistory();closeMenu();scroll();
}
function deleteConversation(id){
  saveHistory(loadHistory().filter(c=>c.id!==id));
  if(current&&current.id===id){current=null;setCurrentId(null);clearScreen();}
  renderHistory();
}
function renderHistory(){
  const list=$('historyList'), h=loadHistory();list.textContent='';
  $('clearHistory').hidden=!h.length;
  if(!h.length){list.append(el('p','history-empty','Suas conversas aparecem aqui.'));return;}
  for(const c of h){
    const row=el('div','history-item'+(current&&current.id===c.id?' active':''));
    const open=el('button','history-open');open.type='button';
    open.append(el('span','history-title',c.title||'Conversa'),el('span','history-date',fmtDate(c.updated)+' · '+c.messages.filter(m=>m.role==='user').length+' pergunta(s)'));
    open.addEventListener('click',()=>openConversation(c.id));
    const del=el('button','history-del','×');del.type='button';del.title='Apagar conversa';del.setAttribute('aria-label','Apagar conversa: '+(c.title||'Conversa'));
    del.addEventListener('click',()=>deleteConversation(c.id));
    row.append(open,del);list.append(row);
  }
}
$('clearHistory').addEventListener('click',()=>{if(!confirm('Apagar todo o histórico de conversas deste dispositivo?'))return;saveHistory([]);current=null;setCurrentId(null);clearScreen();renderHistory();});
$('historyBtn').addEventListener('click',()=>{openMenu();$('historySection').scrollIntoView({block:'start'});});
// Ao abrir, continua a última conversa (não some ao recarregar a página).
(function(){let id=null;try{id=localStorage.getItem(CKEY);}catch(e){}if(id&&loadHistory().some(c=>c.id===id))openConversation(id);else renderHistory();})();
