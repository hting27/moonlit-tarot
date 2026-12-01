(function(){
'use strict';
const T=window.Tarot,el=id=>document.getElementById(id);
const room=el('tarot-room'),fan=el('table-fan'),idle=el('idle-deck');
fan.tabIndex=0;
let table=null,reading=null,onComplete=null,phase='idle',generation=0;
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,reduced()?0:ms));
idle.innerHTML=Array.from({length:22},(_,i)=>'<div class="stack-card" style="--layer:'+i+'">'+(i===21?T.cardSVG(T.cards[0],true):'')+'</div>').join('');
function whisper(text){el('room-whisper').textContent=text;}
function controls(){const choosing=phase==='ready',complete=table.chosen.length===table.limit;el('selection-controls').hidden=!choosing;el('confirm-table').disabled=!complete;el('confirm-table').textContent=complete?'確認選牌，輕輕翻開':'已選 '+table.chosen.length+' / '+table.limit+' 張';el('clear-selection').disabled=!table.chosen.length;el('table-hint').textContent=choosing?'選中的牌會先保留牌背，再點一次可取消。':'';}
function renderFan(){
  fan.hidden=false;fan.classList.remove('spread-ready');
  fan.innerHTML=Array.from({length:3},(_,row)=>'<div class="fan-tier" role="group" aria-label="第 '+(row+1)+' 層，26 張牌">'+table.deck.slice(row*26,row*26+26).map((entry,column)=>{
    const index=row*26+column,g=T.fanGeometry(index),card=T.cards.find(c=>c.id===entry.id);
    return '<div class="fan-slot" style="--left:'+g.left+'%;--angle:'+g.angle+'deg;--bow:'+g.bow+'px;--row:'+g.row+';--order:'+g.column+'"><div class="slot-outline" aria-hidden="true"></div><button class="fan-card" data-slot="'+index+'" disabled aria-label="選擇第 '+(row+1)+' 層第 '+(column+1)+' 張牌" aria-pressed="false"><span class="card-rise"><span class="fan-inner"><span class="fan-back" aria-hidden="true">'+T.cardSVG(card,true)+'</span><span class="fan-front '+(entry.reversed?'is-reversed':'')+'" aria-hidden="true">'+T.cardSVG(card)+'</span></span></span><span class="pick-marker" aria-hidden="true"></span></button></div>';
  }).join('')+'</div>').join('');
  fan.querySelectorAll('[data-slot]').forEach(button=>button.addEventListener('click',()=>select(Number(button.dataset.slot))));
  requestAnimationFrame(()=>requestAnimationFrame(()=>fan.classList.add('spread-ready')));
}
function paintChosen(){
  fan.querySelectorAll('[data-slot]').forEach(button=>{
    const index=Number(button.dataset.slot),order=table.chosen.indexOf(index),selected=order!==-1,entry=table.deck[index];
    const visible=table.confirmed&&(phase==='revealing'||phase==='complete');
    button.classList.toggle('chosen',selected);button.classList.toggle('revealed',selected&&visible);button.parentElement.classList.toggle('occupied',selected);
    button.parentElement.style.setProperty('--gather-column',table.limit===1?0:order-1);
    button.disabled=table.confirmed||phase!=='ready';button.setAttribute('aria-pressed',selected?'true':'false');
    const g=T.fanGeometry(index),base='第 '+(g.row+1)+' 層第 '+(g.column+1)+' 張牌';
    if(selected){const position=T.spreads[reading.spread].positions[order];button.querySelector('.pick-marker').textContent=String(order+1);button.setAttribute('aria-label',visible?position+'：'+T.cards.find(c=>c.id===entry.id).name+'，'+(entry.reversed?'逆位':'正位'):base+'，已選為'+position+(phase==='ready'?'，再點一次可取消':'，等待翻開'));button.parentElement.style.zIndex=200+order;}
    else{button.setAttribute('aria-label','選擇'+base);button.parentElement.style.zIndex=g.row*30+g.column;}
  });
  el('table-selection').innerHTML=table.chosen.map((index,i)=>{const entry=table.deck[index],position=T.spreads[reading.spread].positions[i],visible=table.confirmed&&(phase==='revealing'||phase==='complete');return '<span>'+T.esc(position)+(visible?' · '+T.esc(T.cards.find(c=>c.id===entry.id).name)+' <small>'+(entry.reversed?'逆位':'正位')+'</small>':' · 已選')+'</span>';}).join('');controls();
}
function select(index){if(phase!=='ready')return;if(!T.pickTableCard(table,index)){whisper('「已經選齊了。若想換一張，輕點原先選中的牌就好。」');return;}paintChosen();whisper(table.chosen.length===table.limit?'「選好了，就讓它們先陪你停留片刻。等你確認，我們再一起翻開。」':'「三層牌面都在這裡。慢慢選，不需要急著決定。」');}
async function confirm(){
  if(phase!=='ready'||!T.confirmTable(table))return;const token=generation;phase='clearing';paintChosen();room.classList.add('is-clearing');fan.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'center'});
  whisper('「其餘的牌慢慢隱去，留下這次與你相遇的訊息。」');
  await pause(1050);if(token!==generation)return;
  phase='gathering';room.classList.add('is-gathering');
  whisper('「微光牽引著它們，來到我們面前。」');
  await pause(1700);if(token!==generation)return;
  phase='revealing';paintChosen();whisper('「好，我們一起翻開，慢慢看。」');
  await pause(1000);if(token!==generation)return;
  reading.cards=table.chosen.map(i=>({...table.deck[i]}));reading.tableSnapshot={layout:'three-tier-dealer',deck:table.deck.map(c=>({...c})),chosen:[...table.chosen],confirmed:true};
  phase='complete';onComplete?.(reading);el('read-table').hidden=false;whisper('「這些訊息已經來到眼前。我們可以慢慢理解，讓感受有自己的空間。」');controls();el('read-table').focus({preventScroll:true});
}
async function start(options,complete){
  const token=++generation;phase='invoking';reading={...options,cards:[]};onComplete=complete;table=T.createTable(T.shuffleDeck(options.allowReversals),T.spreads[options.spread].positions.length);delete reading.allowReversals;
  el('room-begin').hidden=true;el('read-table').hidden=true;el('selection-controls').hidden=true;el('table-selection').innerHTML='';el('table-hint').textContent='微光正在聚集，牌面稍後會慢慢展開。';fan.hidden=true;fan.innerHTML='';idle.hidden=false;
  room.classList.remove('has-fan','is-unveiling','is-channeling','is-clearing','is-gathering');room.classList.add('is-invoking');whisper('「讓微光在掌心聚起，水晶會映照此刻的故事。」');room.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
  await new Promise(resolve=>setTimeout(resolve,reduced()?400:1350));if(token!==generation)return;
  room.classList.add('is-channeling');whisper('「光霧慢慢流動，有一段訊息正在成形。」');
  await new Promise(resolve=>setTimeout(resolve,reduced()?400:2450));if(token!==generation)return;
  room.classList.remove('is-invoking','is-channeling');room.classList.add('has-fan','is-unveiling');idle.hidden=true;phase='opening';renderFan();
  whisper('「微光落在桌上了。78 張牌，正為你慢慢展開。」');await pause(1250);if(token!==generation)return;
  room.classList.remove('is-unveiling');phase='ready';paintChosen();fan.focus({preventScroll:true});
}
el('confirm-table').addEventListener('click',confirm);
el('clear-selection').addEventListener('click',()=>{if(phase!=='ready')return;table.chosen=[];paintChosen();whisper('「好，讓我們重新感受一次。這裡沒有需要趕上的步調。」');});
el('read-table').addEventListener('click',()=>el('reading-result').scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'}));
fan.addEventListener('keydown',event=>{if(phase!=='ready'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;const buttons=[...fan.querySelectorAll('button')],at=buttons.indexOf(document.activeElement);event.preventDefault();if(at<0){buttons[event.key==='Home'?0:event.key==='End'?25:12]?.focus({preventScroll:true});return;}const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-26,ArrowDown:26}[event.key];const next=event.key==='Home'?Math.floor(at/26)*26:event.key==='End'?Math.floor(at/26)*26+25:Math.max(0,Math.min(77,at+delta));buttons[next].focus({preventScroll:true});});
function reset(){generation++;table=null;reading=null;onComplete=null;phase='idle';fan.hidden=true;fan.innerHTML='';idle.hidden=false;room.classList.remove('has-fan','is-invoking','is-channeling','is-unveiling','is-clearing','is-gathering');el('read-table').hidden=true;el('selection-controls').hidden=true;el('room-begin').hidden=false;el('table-selection').innerHTML='';el('table-hint').textContent='一點燭光，一個問題，一段與自己的對話。';whisper('「不必急著找到答案，我會陪你慢慢看。」');}
function restore(saved){reset();const s=saved.tableSnapshot;if(!s)return;try{const restored=T.createTable(s.deck,T.spreads[saved.spread].positions.length);if(!Array.isArray(s.chosen)||s.chosen.length!==saved.cards.length||new Set(s.chosen).size!==s.chosen.length)return;for(const index of s.chosen)if(!T.pickTableCard(restored,index))return;const picks=restored.chosen.map(i=>restored.deck[i]);if(!picks.every((c,i)=>c.id===saved.cards[i].id&&c.reversed===saved.cards[i].reversed)||!T.confirmTable(restored))return;table=restored;reading=saved;phase='complete';idle.hidden=true;el('room-begin').hidden=true;room.classList.add('has-fan','is-clearing','is-gathering');renderFan();paintChosen();el('read-table').hidden=false;whisper('「這是那一次相遇的牌。現在的你，也許會讀到不同的感受。」');}catch{reset();}}
window.TarotRoom={start,reset,restore};
})();
