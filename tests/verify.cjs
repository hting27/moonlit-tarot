const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const T=require('../interpretation.js');
assert.equal(T.cards.length,78);assert.equal(new Set(T.cards.map(c=>c.id)).size,78);
assert.equal(T.cards.filter(c=>c.suit==='major').length,22);
for(const suit of Object.keys(T.suits))assert.equal(T.cards.filter(c=>c.suit===suit).length,14);
assert.equal(T.cards.find(c=>c.name==='力量').number,'VIII');assert.equal(T.cards.find(c=>c.name==='正義').number,'XI');
for(const c of T.cards){for(const key of ['name','en','keywords','upright','reversed'])assert.ok(c[key]);assert.notEqual(c.upright,c.reversed);assert.ok(T.cardSVG(c).includes('<svg'));}
for(let i=0;i<100;i++){const deck=T.shuffleDeck(true);assert.equal(new Set(deck.map(c=>c.id)).size,78);assert.ok(T.shuffleDeck(false).every(c=>!c.reversed));}
for(const limit of [1,3]){
  const deck=T.shuffleDeck(true),original=structuredClone(deck),table=T.createTable(deck,limit);
  assert.equal(T.confirmTable(table),false,'incomplete selection cannot reveal');
  assert.equal(T.pickTableCard(table,77),true,'last slot is available without paging');
  assert.equal(T.pickTableCard(table,77),true,'selected card can be deselected');assert.deepEqual(table.chosen,[]);
  const picks=limit===1?[65]:[2,38,77];for(const i of picks)assert.equal(T.pickTableCard(table,i),true,'cross-layer selection');
  assert.equal(table.confirmed,false,'selection alone never flips cards');
  assert.equal(T.pickTableCard(table,0),false,'cannot overdraw');
  assert.deepEqual(table.deck,original,'selection preserves every slot');
  assert.equal(T.confirmTable(table),true);assert.equal(T.confirmTable(table),false,'confirmation only happens once');
  assert.equal(T.pickTableCard(table,picks[0]),false,'confirmed choices are locked');
  assert.deepEqual(table.deck,original);assert.deepEqual(JSON.parse(JSON.stringify(table)).chosen,picks);
}
const geometry=Array.from({length:78},(_,i)=>T.fanGeometry(i));
for(let row=0;row<3;row++){
  const layer=geometry.filter(g=>g.row===row);assert.equal(layer.length,26);
  assert.ok(layer[0].angle>0&&layer[25].angle<0,'fan points toward dealer above');
  assert.ok(layer[12].bow>layer[0].bow,'arc centre is below the sides');
}
let count=0;
const directive=/請(?:你|先|把|將|選擇)|應該|務必|你必須|可以試試|列出|安排一|寫下|停止一|選一個/;
for(const c of T.cards)for(const reversed of [false,true])for(const topic of Object.keys(T.topics)){
  const reading={spread:'single',topic,cards:[{id:c.id,reversed}]},d=T.interpret(reading)[0];
  assert.equal(d.meaning,reversed?c.reversed:c.upright);assert.ok(d.symbolism&&d.context&&d.positionMeaning);
  assert.ok(!('action' in d)&&!('question' in d),'reading contains no action list or reflection question');
  assert.ok(d.meaning.length>40&&d.context.length>45&&d.positionMeaning.length>45,'each section explains a distinct aspect');
  assert.ok(d.reference.url.startsWith('https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot/'));
  assert.ok(d.reference.locator.includes(c.en));
  assert.ok(!directive.test([d.meaning,d.context,d.positionMeaning,T.overview(reading)].join('')),'descriptive tone: '+c.id);count++;
}
for(const topic of Object.keys(T.topics)){
 const contexts=T.cards.flatMap(c=>[false,true].map(reversed=>T.interpret({spread:'single',topic,cards:[{id:c.id,reversed}]})[0].context));
 assert.equal(new Set(contexts).size,156,'each card and orientation has its own topic context');
}
for(const c of T.cards){const b=T.readingBasis[c.id];assert.equal(Object.keys(b.topics).length,4);assert.equal(new Set(Object.values(b.topics)).size,4);assert.notEqual(b.lenses[0],b.lenses[1]);}
const reading={spread:'journey',topic:'love',cards:[{id:'major-0',reversed:false},{id:'cups-2',reversed:true},{id:'swords-6',reversed:false}]};
assert.equal(T.interpret(reading).length,3);assert.ok(T.overview(reading).includes('過渡・前行'));
assert.throws(()=>T.interpret({...reading,cards:Array(3).fill({id:'major-0',reversed:false})}));
assert.throws(()=>T.createTable([{id:'major-0',reversed:false}],3));
assert.ok(T.cardSVG(T.cards[0],true).includes('linearGradient'));
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),room=fs.readFileSync(path.join(__dirname,'../room.js'),'utf8');
assert.ok(!html.includes('previous-fan')&&!html.includes('next-fan'),'no paging controls');
assert.equal((html.match(/class="spread-icon"/g)||[]).length,3);
assert.ok(!app.includes('c.action')&&!app.includes('d.action')&&!app.includes('d.question'),'no action or reflection section in reading, library or exported text');
for(const removed of ['給自己一點空間，想想：','偉特系統 · 心理探索取向','抽出的牌留在原位，其他牌不會補位。','這一扇，為你留在原位'])assert.ok(![html,app,room].join('').includes(removed),'removed requested copy');
console.log('PASS: 78 cards, RWS order, 200 full shuffles, three dealer-facing layers, reversible selection, explicit confirmation, fixed slots, '+count+' descriptive readings and requested copy removal.');
