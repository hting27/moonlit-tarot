'use strict';
const {cards,suits,spreads,topics,draw,interpret,overview,cardSVG,esc}=Tarot;
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const STORAGE_KEY='moonlit-tarot-journal-v1';
let current=null,revealed=[],filter='all',toastTimer;

function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,3500);}
function switchView(view){if(!['reading','library','journal','about'].includes(view))return;$$('.view').forEach(el=>el.hidden=el.id!=='view-'+view);$$('.nav-button').forEach(b=>{b.classList.toggle('active',b.dataset.view===view);if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});if(view==='library')renderLibrary();if(view==='journal')renderJournal();window.scrollTo({top:0,behavior:'smooth'});}
document.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)switchView(b.dataset.view);const home=e.target.closest('.brand,.footer-brand');if(home){e.preventDefault();switchView('reading');}});
$('#question').addEventListener('input',()=>$('#question-count').textContent=$('#question').value.length+' / 300');

function selectedSpread(){return $('input[name=spread]:checked').value;}
function updateManual(){const manual=$('#method').value==='manual';const old=$$('.manual-card').map(el=>el.value),oldReverse=$$('.manual-reverse').map(el=>el.checked);$('#manual-fields').hidden=!manual;$('#draw-button').innerHTML=manual?'解讀我的牌 <span>✧</span>':'開始占卜，等待牌面 <span>✦</span>';$('#reversals').disabled=manual;if(!manual){$('#manual-fields').innerHTML='';return;}$('#manual-fields').innerHTML=spreads[selectedSpread()].positions.map((pos,i)=>'<div><label for="manual-card-'+i+'">'+esc(pos)+'</label><select id="manual-card-'+i+'" class="manual-card" aria-label="'+esc(pos)+'的牌" required><option value="">請選擇一張牌</option>'+cards.map(c=>'<option value="'+c.id+'"'+(old[i]===c.id?' selected':'')+'>'+esc(c.name)+' · '+esc(c.en)+'</option>').join('')+'</select><label class="reverse-choice"><input class="manual-reverse" type="checkbox"'+(oldReverse[i]?' checked':'')+' aria-label="'+esc(pos)+'為逆位">這張是逆位</label></div>').join('');}
$('#method').addEventListener('change',updateManual);$$('input[name=spread]').forEach(el=>el.addEventListener('change',updateManual));

$('#reading-form').addEventListener('submit',e=>{
  e.preventDefault();$('#form-error').hidden=true;
  const spread=selectedSpread(),manual=$('#method').value==='manual';
  try{
    const reading={id:crypto.randomUUID(),createdAt:new Date().toISOString(),spread,topic:$('#topic').value,question:$('#question').value.trim(),cards:[]};
    if(manual){
      reading.cards=$$('.manual-card').map((el,i)=>({id:el.value,reversed:$$('.manual-reverse')[i].checked}));
      if(reading.cards.some(c=>!c.id))throw Error('慢慢來，請為每個牌位選一張牌。');
      if(new Set(reading.cards.map(c=>c.id)).size!==reading.cards.length)throw Error('這裡有一張重複的牌，換一張不同的就可以了。');
      interpret(reading);TarotRoom.reset();current=reading;revealed=reading.cards.map(()=>true);renderResult();$('#reading-result').scrollIntoView({behavior:'smooth',block:'start'});
    }else{
      current=null;$('#reading-result').hidden=true;
      TarotRoom.start({...reading,allowReversals:$('#reversals').checked},completed=>{interpret(completed);current=completed;revealed=completed.cards.map(()=>true);renderResult();});
    }
  }catch(err){$('#form-error').textContent=err.message==='Invalid or duplicate card'?'請再看一下選擇的牌，換掉重複的那一張就好。':err.message;$('#form-error').hidden=false;}
});

function sourceNote(d){return '<details class="reading-source"><summary>牌義依據與延伸說明</summary><p>原牌圖線索參考偉特原典。正逆位敘述、主題及牌位連結是本站現代詮釋，並非原文引述。</p><a href="'+esc(d.reference.url)+'" target="_blank" rel="noopener noreferrer">'+esc(d.reference.label)+'</a><p class="source-locator">'+esc(d.reference.locator)+'</p></details>';}
function renderResult(){
  if(!current)return;
  const spread=spreads[current.spread],details=interpret(current),result=$('#reading-result');
  const paragraphs=text=>text.split('\n\n').map(p=>'<p>'+esc(p)+'</p>').join('');
  result.hidden=false;
  result.innerHTML='<div class="result-heading"><p class="eyebrow">A GENTLE READING, JUST FOR YOU</p><h2>讓我們，一起慢慢看</h2><p>'+esc(spread.name)+' · '+esc(topics[current.topic].name)+'</p><p>每張牌像一扇窗，讓同一段經驗有了不同的光線。</p>'+(current.question?'<p class="result-question">「'+esc(current.question)+'」</p>':'')+'</div><div class="card-table '+(details.length===1?'single':'')+'">'+details.map((d,i)=>'<button class="reading-card '+(d.reversed?'reversed':'')+'" data-reveal="'+i+'" aria-label="查看'+esc(d.card.name)+'牌義"><div class="card-image">'+cardSVG(d.card)+'</div><span class="card-label">'+esc(d.position)+'</span><span class="card-title">'+esc(d.card.name)+'</span><span class="card-orientation">'+(d.reversed?'逆位':'正位')+'</span></button>').join('')+'</div><div class="center-actions"><button class="button primary" id="save-reading">留住這次對話</button><button class="button" id="copy-reading">複製解讀</button><button class="button" id="new-reading">再問一個問題</button></div><div class="reading-overview"><h3>這組牌，映照了怎樣的風景</h3>'+paragraphs(overview(current))+'</div><div class="reading-details">'+details.map(d=>'<article class="interpretation"><span class="tag">'+esc(d.card.keywords)+'</span><h3>'+esc(d.position)+' · '+esc(d.card.name)+'<small>'+(d.reversed?'逆位':'正位')+'</small></h3><div class="reading-section"><h4>牌面與'+(d.reversed?'逆位':'正位')+'的意義</h4><p>'+esc(d.meaning)+'</p><p class="symbolism">'+esc(d.symbolism)+'</p></div><div class="reading-section"><h4>放在「'+esc(d.position)+'」的位置</h4><p>'+esc(d.positionMeaning)+'</p></div><div class="reading-section"><h4>與'+esc(topics[current.topic].name)+'的連結</h4><p>'+esc(d.context)+'</p></div>'+sourceNote(d)+'</article>').join('')+'</div><p class="reading-note">解讀呈現象徵與可能的理解；它的意義，也會隨你的經驗與處境而不同。</p>';
  $$('[data-reveal]').forEach(b=>b.addEventListener('click',()=>openCard(details[Number(b.dataset.reveal)].card.id)));
  $('#save-reading').addEventListener('click',saveCurrent);$('#copy-reading').addEventListener('click',copyReading);$('#new-reading').addEventListener('click',()=>{$('#ritual').scrollIntoView({behavior:'smooth'});$('#question').focus({preventScroll:true});});
}

function validateStored(entry){if(!entry||typeof entry.id!=='string'||entry.id.length>80||typeof entry.question!=='string'||entry.question.length>300||typeof entry.createdAt!=='string'||!Number.isFinite(Date.parse(entry.createdAt))||!Array.isArray(entry.cards)||entry.cards.some(c=>typeof c.reversed!=='boolean'))return false;try{interpret(entry);return true;}catch{return false;}}
function readJournal(){try{const data=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');return Array.isArray(data)?data.filter(validateStored).slice(0,100):[];}catch{return [];}}
function saveCurrent(){try{const entries=readJournal();if(entries.some(e=>e.id===current.id)){toast('這次占卜已在你的日誌裡。');return;}entries.unshift({...current});localStorage.setItem(STORAGE_KEY,JSON.stringify(entries.slice(0,100)));toast('已保存到這個瀏覽器的占卜日誌。');}catch{toast('此瀏覽器無法保存資料，可使用「複製解讀」留下紀錄。');}}
function readingText(r){return '月見塔羅｜'+spreads[r.spread].name+'\n'+topics[r.topic].name+' · '+new Date(r.createdAt).toLocaleString('zh-TW')+'\n'+(r.question?'問題：'+r.question+'\n':'')+'\n整體解讀\n'+overview(r)+'\n\n'+interpret(r).map(d=>d.position+'：'+d.card.name+'（'+(d.reversed?'逆位':'正位')+'）\n'+d.meaning+'\n'+d.symbolism+'\n牌位：'+d.positionMeaning+'\n主題：'+d.context+'\n牌義依據：'+d.reference.label+' / '+d.reference.locator+'\n'+d.reference.url+'\n原牌圖參考原典；正逆位、主題與牌位敘述為本站現代詮釋。').join('\n\n')+'\n\n解讀呈現象徵與可能的理解，並非未來的保證。';}

async function copyReading(){const text=readingText(current);try{await navigator.clipboard.writeText(text);toast('解讀已複製，可以貼到你的筆記裡。');}catch{const blob=new Blob([text],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='月見塔羅-'+current.createdAt.slice(0,10)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('無法使用剪貼簿，已改為下載文字紀錄。');}}

function renderLibrary(){const query=$('#card-search').value.toLowerCase().trim();const filtered=cards.filter(c=>(filter==='all'||c.suit===filter)&&[c.name,c.en,c.keywords,c.upright,c.reversed].some(x=>x.toLowerCase().includes(query)));$('#library-count').textContent='共 '+filtered.length+' 張牌';$('#library-grid').innerHTML=filtered.length?filtered.map(c=>'<button class="library-card" data-card="'+c.id+'" aria-label="查看'+esc(c.name)+'正逆位牌義">'+cardSVG(c)+'<strong>'+esc(c.name)+'</strong><small>'+esc(c.keywords)+'</small></button>').join(''):'<p class="muted">沒有找到符合的牌，試試不同的關鍵字。</p>';$$('[data-card]').forEach(b=>b.addEventListener('click',()=>openCard(b.dataset.card)));}
$('#card-search').addEventListener('input',renderLibrary);$$('[data-filter]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.filter===filter?'true':'false');b.addEventListener('click',()=>{filter=b.dataset.filter;$$('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});renderLibrary();});});
function openCard(id){const c=cards.find(x=>x.id===id);if(!c)return;$('#dialog-content').innerHTML='<div class="dialog-grid"><div>'+cardSVG(c)+'</div><div><span class="tag">'+esc(c.suit==='major'?'大阿爾克那':suits[c.suit].name+' · '+suits[c.suit].area)+'</span><h2>'+esc(c.name)+'</h2><p class="english">'+esc(c.en)+'</p><p>'+esc(c.keywords)+'</p><h3>正位 · 順流中的訊息</h3><p>'+esc(c.upright)+'</p><h3>逆位 · 換個角度看見</h3><p>'+esc(c.reversed)+'</p><h3>這張牌的象徵背景</h3><p>'+esc(interpret({spread:"single",topic:"general",cards:[{id:c.id,reversed:false}]})[0].symbolism)+'</p>'+sourceNote(interpret({spread:"single",topic:"general",cards:[{id:c.id,reversed:false}]})[0])+'</div></div>';$('#card-dialog').showModal();}
$('#close-dialog').addEventListener('click',()=>$('#card-dialog').close());$('#card-dialog').addEventListener('click',e=>{if(e.target===$('#card-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
function renderJournal(){
  const entries=readJournal();
  $('#journal-list').innerHTML=entries.length?entries.map(r=>'<article class="journal-item"><div class="journal-top"><span>'+esc(new Date(r.createdAt).toLocaleString('zh-TW',{dateStyle:'medium',timeStyle:'short'}))+'</span><span>'+esc(spreads[r.spread].name)+' · '+esc(topics[r.topic].name)+'</span></div><h3>'+esc(r.question||'給此刻的自己，一份指引')+'</h3><p>'+r.cards.map(c=>esc(cards.find(x=>x.id===c.id).name)+'（'+(c.reversed?'逆位':'正位')+'）').join(' · ')+'</p><div class="journal-buttons"><button class="button" data-open-entry="'+esc(r.id)+'">再次閱讀</button><button class="button delete-entry" data-delete-entry="'+esc(r.id)+'">刪除此筆</button></div></article>').join(''):'<div class="empty-state"><span>☾</span><h2>這裡，等著你的第一段對話。</h2><p>完成占卜後按下「留住這次對話」，就能在這裡回看。</p><button class="button primary" data-view="reading">開始第一次探索</button></div>';
  $$('[data-open-entry]').forEach(b=>b.addEventListener('click',()=>{current=readJournal().find(r=>r.id===b.dataset.openEntry);if(!current)return;revealed=current.cards.map(()=>true);TarotRoom.restore(current);switchView('reading');renderResult();$('#reading-result').scrollIntoView({behavior:'smooth'});}));
  $$('[data-delete-entry]').forEach(b=>b.addEventListener('click',()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(readJournal().filter(r=>r.id!==b.dataset.deleteEntry)));renderJournal();toast('已刪除此筆紀錄。');}catch{toast('此瀏覽器無法更新紀錄，請檢查儲存權限。');}}));
}
window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY&&!$('#view-journal').hidden)renderJournal();});
$('.nav-button.active').setAttribute('aria-current','page');
