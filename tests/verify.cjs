const assert=require('node:assert/strict');
const T=require('../tarot.js');
assert.equal(T.cards.length,78);assert.equal(new Set(T.cards.map(c=>c.id)).size,78);
assert.equal(T.cards.filter(c=>c.suit==='major').length,22);
for(const suit of Object.keys(T.suits))assert.equal(T.cards.filter(c=>c.suit===suit).length,14);
assert.equal(T.cards.find(c=>c.name==='力量').number,'VIII');assert.equal(T.cards.find(c=>c.name==='正義').number,'XI');
for(const c of T.cards){for(const key of ['name','en','keywords','upright','reversed','action','question'])assert.ok(c[key],c.id+' '+key);assert.notEqual(c.upright,c.reversed);assert.ok(T.cardSVG(c).includes('<svg'));}
for(let i=0;i<300;i++){const drawn=T.draw(3,true);assert.equal(new Set(drawn.map(c=>c.id)).size,3);assert.ok(drawn.every(c=>typeof c.reversed==='boolean'));assert.ok(T.draw(3,false).every(c=>!c.reversed));}
let count=0;for(const c of T.cards)for(const reversed of [false,true])for(const topic of Object.keys(T.topics)){const r={spread:'single',topic,cards:[{id:c.id,reversed}]};const [d]=T.interpret(r);assert.equal(d.meaning,reversed?c.reversed:c.upright);assert.ok(d.context&&d.action&&d.positionMeaning&&T.overview(r));count++;}
for(const spread of ['journey','insight']){const r={spread,topic:'love',cards:[{id:'major-0',reversed:false},{id:'cups-2',reversed:true},{id:'swords-6',reversed:false}]};assert.equal(T.interpret(r).length,3);assert.ok(T.overview(r).includes('過渡・前行'));}
assert.throws(()=>T.interpret({spread:'journey',topic:'general',cards:Array(3).fill({id:'major-0',reversed:false})}));
assert.throws(()=>T.interpret({spread:'single',topic:'general',cards:[{id:'bad',reversed:false}]}));
assert.equal(T.esc('<script>"&'),'&lt;script&gt;&quot;&amp;');
console.log('PASS: 78 cards, RWS order, 600 random draws, '+count+' card/orientation/topic combinations, spreads and invalid inputs.');
for(const perFan of [12,22])for(const limit of [1,3]){
  const deck=T.shuffleDeck(true),original=structuredClone(deck),table=T.createTable(deck,limit,perFan);
  const visited=new Set();for(let page=0;page<Math.ceil(78/perFan);page++){table.deck.slice(table.page*perFan,(table.page+1)*perFan).forEach(c=>visited.add(c.id));if(page<Math.ceil(78/perFan)-1)assert.equal(T.turnTable(table,1),true);}
  assert.equal(visited.size,78,'all cards available across fans');
  const start=table.page*perFan;assert.equal(T.pickTableCard(table,start-1),false,'cannot select a hidden slot');
  assert.equal(T.pickTableCard(table,start),true);assert.equal(T.pickTableCard(table,start),false,'no duplicate picks');assert.equal(T.turnTable(table,-1),false,'table stays fixed after first pick');
  for(let i=1;i<limit;i++)assert.equal(T.pickTableCard(table,start+i),true);
  assert.equal(T.pickTableCard(table,start+limit),false,'cannot overdraw');
  assert.deepEqual(table.deck,original,'selected slots and all neighboring cards stay in place');
  const restored=JSON.parse(JSON.stringify(table));assert.deepEqual(restored.chosen,table.chosen);assert.deepEqual(restored.deck,original,'saved table preserves positions');
}
assert.ok(T.shuffleDeck(false).every(c=>!c.reversed));
assert.ok(T.cardSVG(T.cards[0],true).includes('linearGradient'));
console.log('PASS: mobile/desktop fan pagination, 78-card coverage, fixed positions, duplicate/overdraw protection, saved table positions, metallic card backs.');
