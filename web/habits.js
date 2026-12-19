const reminder=window.PracticeReminder
const goal=()=>state.target||5
const points=()=>Object.values(daily).reduce((sum,n)=>sum+n,0)
const practiceCount=()=>daily[today()]||0
function recordEffort(){
 daily[today()]=practiceCount()+1
 persist()
 const notice=document.querySelector('#reward')
 notice.textContent=practiceCount()===goal()?'✓ Daily goal reached · +1 XP':'+1 XP · '+practiceCount()+' today'
 notice.hidden=false
 clearTimeout(recordEffort.timeout)
 recordEffort.timeout=setTimeout(()=>notice.hidden=true,1600)
}
function oneCard(){
 const review=due()[0]
 const fresh=cards.find(c=>!reviews[c.id])
 const fallback=cards[points()%cards.length]
 start([review||fresh||fallback],review?'Review':fresh?'Learn':'Practice')
}
function week(){
 const days=Array.from({length:7},(_,i)=>{
  const date=new Date()
  date.setDate(date.getDate()-6+i)
  const count=daily[date.toDateString()]||0
  return {day:date.toLocaleDateString(undefined,{weekday:'short'}),count}
 })
 const active=days.filter(d=>d.count).length
 return `<div class="between"><b>${active} of 7 days active</b><small>★ ${points()} XP</small></div>
 <div class="week">${days.map(d=>`<div><small>${d.day}</small><span class="${d.count?'marked':''}">${d.count||'·'}</span></div>`).join('')}</div>`
}
function habits(){
 return `<section class="habit">${pipToday()}${week()}
 <div class="between"><button class="play" onclick="oneCard()">Just one card</button>
 <button onclick="openPlan()">${icon('bell')}<span id="alarmLabel">Reminders</span></button></div></section>`
}
function clockText(m){
 return [Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':')
}
function refreshReminder(){
 const minutes=reminder?reminder.minutes():-1
 const enabled=minutes>=0
 const blocked=enabled&&!reminder.allowed()
 const label=document.querySelector('#alarmLabel')
 if(label)label.textContent=blocked?'Blocked':enabled?clockText(minutes):'Reminders'
 const status=document.querySelector('#alarmStatus')
 if(status)status.innerHTML=!reminder?'Phone reminders are available in the Android app.':
 !enabled?'Daily reminder off':blocked?`Notifications are blocked. Allow them in Android settings. <button onclick="PracticeReminder.settings()">Open settings ↗</button>`:
 `Daily around ${clockText(minutes)} · <button onclick="PracticeReminder.test()">Send test</button>`
}
function openPlan(){
 const dialog=document.querySelector('#plan')
 const m=reminder?reminder.minutes():-1
 dialog.innerHTML=`<div class="between"><h2>Practice plan</h2><button aria-label="Close" onclick="this.closest('dialog').close()">✕</button></div>
 <h3>Daily goal</h3><p>Each card or tone attempt earns 1 XP, even when you miss. Days off never cost points.</p>
 <div class="targets">${[1,3,5,10].map(n=>`<button aria-pressed="${goal()===n}" onclick="changeGoal(${n})">${n}</button>`).join('')}</div>
 <div id="goalStatus" role="status">Goal · ${goal()} per day</div>
 <h3>Daily reminder</h3>${pip('Choose a time and I’ll pop by for a quick practice.')}
 ${reminder?`<label for="alarmTime">Local time</label><input id="alarmTime" type="time" value="${clockText(m<0?540:m)}">
 <small>Android may deliver a little later. Choose a time when you usually have a minute free.</small>
 <div class="between"><button class="play" onclick="saveTime()">Set reminder</button><button onclick="PracticeReminder.configure(-1)">Turn off</button></div>`:''}
 <div id="alarmStatus" role="status"></div>
 <button class="primary" onclick="this.closest('dialog').close()">Done</button>`
 refreshReminder()
 dialog.showModal()
}
function saveTime(){
 const time=document.querySelector('#alarmTime')
 if(!time.value){document.querySelector('#alarmStatus').textContent='Choose a time first.';return}
 const [h,m]=time.value.split(':').map(Number)
 reminder.configure(60*h+m)
}
function changeGoal(n){
 state.target=n
 persist()
 document.querySelectorAll('.targets button').forEach(b=>b.setAttribute('aria-pressed',Number(b.textContent)===n))
 document.querySelector('#goalStatus').textContent='Goal saved · '+n+' per day'
 updateGoal()
}
function updateGoal(){
 const el=document.querySelector('#dailyGoal')
 if(el)el.innerHTML=ring(practiceCount(),goal())+' '+practiceCount()+' / '+goal()+' today'
}

function pip(message,cheer=false){
 return `<aside class="pip ${cheer?'cheer':''}"><img alt="" src="${cheer?'cheer':'icon'}.png"><div><strong>Pip</strong>${message}</div></aside>`
}
function pipToday(){
 if(practiceCount()>=goal())return pip('You hit your goal! I’ll save your place for tomorrow.',true)
 if(due().length)return pip('I found a card ready for another try. Want to do one together?')
 if(!points())return pip('Hi, I’m Pip! Let’s try one Teochew greeting together.')
 return pip(practiceCount()?'I’m glad you’re back. One card at a time!':'Ready to stretch your wings? Let’s say one phrase aloud.')
}
function pipFinish(){
 if(practiceCount()===goal())return pip('You reached your goal! I’m doing my happy hop.',true)
 if(pos===1)return pip('One card counts! Thanks for practicing with me.',true)
 if(mode==='Review')return pip('You came back to practice. That’s how a phrase starts to stick!',true)
 const phrase=queue.find(c=>c.ping&&c.ping.length<22)
 return pip(phrase?`Nice work! Can you say “${phrase.en}” once more without looking?`:'High wing! You finished the round. Pick a favorite to try at home.',true)
}
