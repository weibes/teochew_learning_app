// Legacy cards keep their due dates until their first rated FSRS review.
const scheduler=FSRS.fsrs({
 request_retention:0.90, enable_fuzz:false, enable_short_term:true,
 learning_steps:['1m','10m'],relearning_steps:['10m']
})
function scheduleChoices(c,now=new Date()){
 const prior=reviews[c.id]?.memory
 const card=prior ? {...prior,due:new Date(prior.due),last_review:new Date(prior.last_review)} : FSRS.createEmptyCard(now)
 const options=scheduler.repeat(card,now)
 return [1,2,3,4].map(i=>{
  const memory=options[i].card
  const minutes=Math.max(1,Math.round((memory.due-now)/60000))
  const label=minutes<60?minutes+'m':minutes<1440?Math.round(minutes/60)+'h':Math.round(minutes/1440)+'d'
  return {memory,due:memory.due.getTime(),label}
 })
}

const yiddish={'早':'Gut morgn','晚安':'A gute nakht','謝謝':'A dank','感谢':'A dank','濟謝':'A groysem dank'}
function sharedCue(c){
 return yiddish[c.han]?`<p>Yiddish · <b>${yiddish[c.han]}</b></p>`:''
}
function homeHub(){
 clearTimeout(timer)
 player.pause()
 mode='Home'
 scrollTo(0,0)
 main.innerHTML=`<button onclick="go(0)">‹ Today</button><h1>At home</h1>
 <p>Practice five at a time. Try saying a phrase to your partner and swapping languages.</p>
 <div class="list">${[8,9].map(i=>`<button class="row" onclick="lesson(${i})"><span class="tile heart">${icon('heart')}</span><span>${lessons[i][0]}<small>5 cards · Peng’im</small></span>${icon('next')}</button>`).join('')}</div>
 `
 if(!tracks.length || !tracks.every(t=>trackCards(t).every(Boolean))) return
 main.innerHTML+=`<h2 style="margin-top:25px">Listen hands-free</h2>
 <p>Start before you drive. Listen first, then use the pauses to recall each phrase. Listening leaves your review dates unchanged.</p>
 <div class="panel track"><h3>Full commute · 6 min 53 sec</h3><audio controls preload="metadata" aria-label="Full commute" src="commute.mp3" onplay="solo(this)"></audio><small>All 15 phrases · English prompts and Teochew replies</small></div>
 ${tracks.map((t,i)=>`<div class="panel track"><h3>${t.name}</h3>
 <audio controls preload="metadata" aria-label="${t.name}" src="${t.file}" onplay="solo(this)"></audio>
 <div class="between"><button onclick="learnTrack(${i})">Study these 5</button><small>${Math.floor(t.seconds/60)} min ${t.seconds%60} sec</small></div>
 <details><summary>Read along</summary>${trackCards(t).map(c=>`<p>${c.en}<br><b>${scriptText(c.han)}</b>${sharedCue(c)}</p>`).join('')}</details></div>`).join('')}`
}
function solo(active){
 document.querySelectorAll('audio').forEach(audio=>{if(audio!==active)audio.pause()})
}
function trackCards(t){return t.ids.map(id=>imported.find(c=>c.id===id))}
function learnTrack(i){
 solo()
 const group=trackCards(tracks[i])
 const fresh=group.filter(c=>!reviews[c.id])
 start(fresh.length?fresh:group,fresh.length?'Learn':'Practice')
}
