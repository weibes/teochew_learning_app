const library=cards.concat(imported,publicWords,publicPhrases)
const player=new Audio()
function playClip(button,file){
 player.pause()
 player.src=file
 player.play().catch(e=>{if(e.name!=='AbortError')button.textContent='Unavailable'})
}
function listen(c){
 return c.audio?`<button class="play" aria-label="Play recording" onclick="playClip(this,'${c.audio}')">▶ Play</button>`:''
}
function scriptText(str){
 return str.replace(/\[(no|mi|diang)\]/g,'<img class="glyph" src="audio/$1.png" alt="$1">')
}
function translation(c){
 return scriptText(c.han)+(c.trad&&c.han!==c.trad?'<small>'+scriptText(c.trad)+'</small>':'')
}
document.querySelector('#help a').insertAdjacentHTML('beforebegin',Object.entries(tones).map(([n,t])=>`<div><b>${n}</b> · ${t}</div>`).join(''))
const paths={
 bell:'M5 16h14l-1-3V9a6 6 0 0 0-12 0v4zM10 20q2 2 4 0',
 tones:'M3 10v4m4-8v12m5-16v20m5-15v10m4-7v4',
 learn:'M3 10L12 3l9 7v10H3z M9 20v-7h6v7',
 review:'M3 10a9 9 0 1 1 2 8 M3 4v6h6 M12 7v5l3 2',
 book:'M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14',
 save:'M6 3h12v18l-6-4-6 4z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6M12 7v.3',
 chat:'M4 17Q-2 4 12 3q10 0 10 8t-11 8l-8 3z M8 11h.1m4 0h.1m4 0h.1',
 people:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M2 21q0-7 8-7t8 7M17 5q6 3 0 6m2 4q3 1 3 5',
 heart:'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
 cup:'M3 9h14v5q0 6-7 6t-7-6z M17 10q9 0 0 6 M7 3v2m5-2v2',
 hash:'M9 3L6 21M18 3l-3 18M4 9h17M3 15h17',
 arrow:'M3 12h18m-7-7 7 7-7 7', next:'M9 6l6 6-6 6',check:'M4 12l5 5L20 6'
}
function icon(name,fill=false){
 return `<svg viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
}
const main=document.querySelector('main'), nav=document.querySelector('nav')
document.querySelector('#info').innerHTML=icon('info')
const state=JSON.parse(localStorage.getItem('teochew1')||'null')||{reviews:{},saved:[],daily:{}}
const {reviews,saved,daily}=state
const today=()=>new Date().toDateString()
const due=()=>library.filter(c=>reviews[c.id]?.due<=Date.now()).sort((a,b)=>reviews[a.id].due-reviews[b.id].due)
const persist=()=>localStorage.setItem('teochew1',JSON.stringify(state))
let page=0,queue=[],pos=0,revealed=false,mode='',timer
function navigation(){
 nav.innerHTML=['Learn','Review','Dictionary','Saved','Tones'].map((name,i)=>`<button class="${i===page?'active':''}" onclick="go(${i})">${icon(['learn','review','book','save','tones'][i])}${name}${i===1&&due().length?' ('+due().length+')':''}</button>`).join('')
}
function go(i){
 solo()
 player.pause()
 page=i;mode='';clearTimeout(timer);navigation();scrollTo(0,0)
 if(i<2) dashboard()
 else if(i===4) toneGuide()
 else dictionary()
}
const ring=(n,max=5)=>`<span class="ring" style="--fill:${Math.min(n,max)*100/max}%"></span>`
function dashboard(){

 const next=cards.find(c=>!reviews[c.id])?.lesson
 const waiting=due().length
 const ready=waiting>0, review=page===1||ready
 const times=Object.values(reviews).map(r=>r.due)
 const first=Math.min(...times)
 const when=times.length?'Next review '+new Date(first).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Learn a phrase to schedule your first review.'
 const all=next===undefined
 const title=review?(ready?'Time to review':times.length?'All caught up':'Your reviews'):all?'Course complete':lessons[next][0]
 const n=review?Math.min(waiting,5):cards.filter(c=>c.lesson===next&&!reviews[c.id]).length
 main.innerHTML=`<div class="between"><h1>${page?'Review':'Today'}</h1><button id="dailyGoal" aria-label="Practice plan and reminders" class="goal between" onclick="openPlan()"></button></div>
 <section class="hero"><div class="label">${review?'Spaced repetition':all?'Free practice':'Lesson '+String(next+1).padStart(2,'0')}</div>
 <h2>${title}</h2><p>${n?icon('review')+' '+n+' card'+(n===1?'':'s')+' · '+Math.ceil(n*.4)+' min':when}</p>
 <button class="primary" onclick="${n?(review?'startReview()':'lesson('+next+')'):page?'go(0)':'lesson(0)'}">${n?(review?'Start review':n===5?'Start lesson':'Continue lesson'):page?'View lessons':'Practice again'} ${icon('arrow')}</button></section>`
 if(page){
 main.innerHTML+=`<h2>${waiting} due now</h2><p>${times.length} cards in your review schedule. Each round has up to five cards. Try recalling the phrase before you reveal it. FSRS adapts the next interval to your ratings, targeting 90% recall. Missed cards return sooner.</p>`
 }else{
 main.innerHTML+=`${habits()}<button class="row hub" onclick="homeHub()"><span class="tile heart">${icon('heart')}</span><span>At home &amp; on the go<small>${tracks.length?'Family phrases · Hands-free audio':'Family phrases'}</small></span><span class="push">${icon('next')}</span></button>${postcardLink(Math.floor(Date.now()/86400000)%6)}<div class="between"><h2>Your course</h2><small>${cards.filter(c=>reviews[c.id]).length} / ${cards.length} cards</small></div><div class="list">${lessons.map(([title,symbol],i)=>{
 const done=cards.filter(c=>c.lesson===i&&reviews[c.id]).length
 return `<button class="row" onclick="lesson(${i})"><span class="tile ${symbol}">${icon(symbol)}</span><span>${title}<small>Lesson ${i+1} · ${done?done===5?'Completed':done+' of 5 learned':'5 cards'}</small></span><span class="push">${done===5?icon('check'):ring(done)}</span>${icon('next')}</button>`
 }).join('')}</div>`
 }
 updateGoal();refreshReminder()
 if(!ready&&times.length) timer=setTimeout(()=>go(page),Math.min(2147483647,Math.max(500,first-Date.now()+50)))
}
function lesson(i){
 const group=cards.filter(c=>c.lesson===i),fresh=group.filter(c=>!reviews[c.id])
 start(fresh.length?fresh:group,fresh.length?'Learn':'Practice')
}
function startReview(){start(due().slice(0,5),'Review')}
function start(group,type){
 solo()
 clearTimeout(timer);queue=group;pos=0;mode=type;show()
}
function bookmark(c){
 return `<button class="save" aria-label="Save ${c.en}" aria-pressed="${saved.includes(c.id)}" onclick="toggle(${library.indexOf(c)},this)">${icon('save',saved.includes(c.id))}</button>`
}
function toggle(i,btn){
 const c=library[i],index=saved.indexOf(c.id)
 if(index<0)saved.push(c.id)
 else saved.splice(index,1)
 persist();btn.outerHTML=bookmark(c)
 if(page===3&&!mode)results()
}
function show(open=false){
 player.pause()
 scrollTo(0,0);revealed=open||mode==='Learn'
 const c=queue[pos]
 if(!c){
 main.innerHTML=`<section class="panel"><h1>Round complete</h1>${pipFinish()}<p>+${pos} XP · ${due().length} due now</p><p>${practiceCount()>=goal()?'Daily goal reached. Nice work!':practiceCount()+' of '+goal()+' today'}</p>${week()}<button onclick="oneCard()">One more card</button> <button class="primary" onclick="go(${page})">Done ${icon('check')}</button>${postcardLink((queue[0].lesson??points())%6)}</section>`
 return
 }
 main.innerHTML=`<div class="between"><button onclick="go(${page})">‹ Back</button><b>${mode} · ${pos+1} / ${queue.length}</b>${bookmark(c)}</div>
 <progress value="${pos+1}" max="${queue.length}"></progress>
 <section class="panel"><small>${c.topic||c.kind||lessons[c.lesson][0]}</small><div class="big">${c.en}</div>
 ${revealed?`<div class="ping">${c.ping}</div><div class="han" lang="zh">${translation(c)}</div>${listen(c)}${sharedCue(c)}<p>${c.cue||'Say it aloud, then try it from memory.'}</p>
 <button onclick="help.showModal()">${icon('info')} Peng’im guide</button>
 ${mode==='Practice'?'<div><button class="primary" onclick="rate(2)">Next</button></div>':`<p>Again if forgotten · Hard if recalled with effort</p><div class="actions">${scheduleChoices(c).map((d,i)=>`<button onclick="rate(${i})">${['Again','Hard','Good','Easy'][i]}<small>${d.label}</small></button>`).join('')}</div>`}`:
 '<p>How would you say this in Teochew?</p><button class="primary" onclick="show(true)">Show answer</button>'}</section>`
}
function rate(i){
 if(!revealed||!queue[pos])return
 const c=queue[pos]
 if(mode!=='Practice'){
 reviews[c.id]=scheduleChoices(c)[i]
 navigation()
 }
 recordEffort()
 pos++;show()
}
function dictionary(){
 main.innerHTML=`<h1>${page===2?'Dictionary':'Saved'}</h1><input type="search" aria-label="Search" placeholder="Search English, Peng’im or Chinese" oninput="results()">
 <div class="between" style="margin-top:12px"><select aria-label="Deck" onchange="results()"><option value="">All decks</option>${imported.length?'<option>Vocabulary</option><option>Phrases</option>':''}<option>Course</option><option>Words</option><option>Everyday phrases</option></select><small>${imported.length?imported.length+' recordings':library.length+' cards'}</small></div><div id="results"></div><p><a href="https://whattcsay.com/en">Open WhatTCSay online ↗</a></p>`
 results()
}
function results(){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'\s]/g,'')
 const q=norm(document.querySelector('input').value)
 const kind=document.querySelector('select').value
 const group=library.filter(c=>(!kind||(c.kind||'Course')===kind)&&(page===2||saved.includes(c.id))&&[c.en,c.han,c.trad||"",c.ping,c.ping.replace(/\d/g,'')].some(s=>norm(s).includes(q)))
 const fresh=group.filter(c=>(c.audio||c.topic)&&!reviews[c.id]).slice(0,5)
 window.studyAudio=()=>start(fresh,'Learn')
 document.querySelector('#results').innerHTML=group.length?`
 <div class="between"><small>${group.length} results</small>${fresh.length?`<button onclick="studyAudio()">Learn ${fresh.length}</button>`:''}<button onclick="practice()">Practice ${Math.min(group.length,5)} ${icon('arrow')}</button></div>
 <div class="list">${group.map(c=>`<div class="row"><div class="entry"><h3>${c.en}</h3><b>${c.ping}</b> · ${translation(c)}</div>${listen(c)}${bookmark(c)}</div>`).join('')}</div>`:
 `<p>${page===3&&!saved.length?'Tap the bookmark on a card to save it here.':'No matches in the offline dictionary.'}</p>`
 window.practice=()=>start(group.slice().sort(()=>Math.random()-.5).slice(0,5),'Practice')
}
window.addEventListener('focus',()=>{if(!mode&&page<2)go(page)})
go(0)
