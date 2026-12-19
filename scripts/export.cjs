// Load only public sources, even on a machine with private imports.
const fs=require('node:fs')
const vm=require('node:vm')
const source=['cards','public-decks','defaults','tones']
  .map(file=>fs.readFileSync('web/'+file+'.js','utf8')).join('\n')
const decks=vm.runInNewContext('const window=globalThis;\n'+source+`
;({words:publicWords,phrases:publicPhrases,tones:numbers.map(n=>({
 en:'Tone '+n,han:toneNames[n],ping:pitch(n),id:'tone:'+n
}))})`,{})
module.exports=decks
if(require.main===module){
 fs.mkdirSync('exports',{recursive:true})
 for(const [name,items] of Object.entries(decks)){
  const rows=items.map(c=>c.en+'\t'+c.han+' · '+c.ping)
  fs.writeFileSync('exports/'+name+'.tsv','#separator:tab\n#html:false\n'+rows.join('\n')+'\n')
 }
}
