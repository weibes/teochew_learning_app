const assert=require('node:assert/strict')
const decks=require('../scripts/export.cjs')
for(const [key,count] of Object.entries({words:250,phrases:245,tones:8})){
 const rows=decks[key]
 assert.equal(rows.length,count)
 for(const prop of ['id','en','han']){
  const seen=new Set()
  for(const row of rows){
   assert.ok(row[prop]&&!seen.has(row[prop]),row[prop])
   seen.add(row[prop])
   assert.doesNotMatch(row[prop],/[\t\n<>_]/)
  }
 }
 for(const c of rows){
  if(key==='tones') assert.match(c.ping,/^[1-5]{1,3}$/)
  else {
   assert.match(c.ping,/^[a-zê]+[1-8]( [a-zê]+[1-8])*$/)
   assert.equal(c.han.replace(/[，？]/g,'').length,c.ping.split(' ').length,c.han)
  }
 }
}
