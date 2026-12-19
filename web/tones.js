// Use the contours from the learner's eight Anki tone cards.
const toneNames=['','Mid level','Falling','Dipping','Short low','High level','Rising','Low level','Short high']
const numbers=Object.keys(tones)
const pitch=n=>tones[n].split(' - ')[1].replace('.','')
let context,osc,round,step,missed,reverse,answered

function contour(n){
 const levels=pitch(n).split('').map(Number)
 const clipped=levels.length===1
 if(clipped)levels.push(levels[0])
 const points=levels.map((level,i)=>[5+i*(clipped?24:78)/(levels.length-1),45-level*8].join(','))
 return `<svg class="contour" viewBox="0 0 88 42" aria-hidden="true">
 <path d="M5 5H83 M5 21H83 M5 37H83" stroke="#d3dfda"/>
 <polyline points="${points.join(' ')}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/></svg>`
}

async function soundTone(n){
 context??=new AudioContext()
 await context.resume()
 if(osc)osc.stop()
 osc=context.createOscillator()
 const gain=context.createGain(),start=context.currentTime
 const levels=pitch(n).split('').map(Number),duration=levels.length===1?.19:.68
 const hz=level=>150*2**((level-1)/5)
 osc.frequency.setValueAtTime(hz(levels[0]),start)
 levels.slice(1).forEach((v,i)=>osc.frequency.exponentialRampToValueAtTime(hz(v),start+duration*(i+1)/(levels.length-1)))
 gain.gain.setValueAtTime(0,start)
 gain.gain.linearRampToValueAtTime(.22,start+.015)
 gain.gain.setValueAtTime(.22,start+duration-.025)
 gain.gain.linearRampToValueAtTime(0,start+duration)
 osc.connect(gain).connect(context.destination)
 osc.start(start)
 osc.stop(start+duration)
}

function toneGuide(){
 main.innerHTML=`<h1>Peng’im tones</h1>
 <p>In <b>ho2</b>, the 2 names the tone. Its pitch pattern is <b>52</b>, so your voice falls from high (5) to low (2).</p>
 <div class="actions toneStart"><button onclick="quiz(false)">Find the number</button><button onclick="quiz(true)">Find the pattern</button></div>
 <div class="between"><h2>Eight tones</h2><small>1 lowest · 5 highest</small></div>
 <p>Tap a row to hear a synthetic pitch example. Short lines end quickly.</p>
 <div class="list tones">${numbers.map(n=>`<button class="row" onclick="soundTone(${n})"><span class="tile">${n}</span><span>${toneNames[n]}<small>${pitch(n)}${pitch(n).length===1?' · clipped':''}</small></span><span class="push">${contour(n)}</span>▷</button>`).join('')}</div>
 <p>These are the dictionary tones from your Anki deck. In phrases, tones can change through tone sandhi.</p>`
}

function shuffle(list){
 const a=[...list]
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function quiz(direction,items=numbers){
 reverse=direction
 round=shuffle(items)
 step=0
 missed=[]
 question()
}
function question(){
 answered=false
 scrollTo(0,0)
 if(step===round.length){
  main.innerHTML=`<div class="panel"><h1>${step-missed.length} / ${step} correct</h1>${pip(missed.length?'Good effort! Let’s listen to the tricky tones again.':'Every tone matched! My crest is standing straight up.',true)}
  <p>${missed.length?'Try the tones you missed again.':'You matched every tone in this round.'}</p>
  <button class="primary" onclick="quiz(reverse,missed.length?missed:numbers)">${missed.length?'Retry missed tones':'Play again'}</button>
  <div><button onclick="toneGuide()">Tone chart</button></div></div>`
  return
 }
 const n=round[step]
 const options=reverse?shuffle([n,...shuffle(numbers.filter(x=>x!==n)).slice(0,3)]):numbers
 main.innerHTML=`<div class="between"><button onclick="toneGuide()">‹ Tone chart</button><b>${step+1} / ${round.length}</b></div>
 <progress value="${step+1}" max="${round.length}"></progress>
 <section class="panel"><h2>${reverse?'Which pitch pattern?':'Which tone number?'}</h2>
 <div class="big">${reverse?'Tone '+n:contour(n)+'<div>'+toneNames[n]+' · '+pitch(n)+'</div>'}</div>
 <button class="play" onclick="soundTone(${n})">▶ Hear pitch</button>
 <div class="choices ${reverse?'patterns':''}">${options.map(x=>`<button data-tone="${x}" onclick="answerTone(this)">${reverse?contour(x)+toneNames[x]+' · '+pitch(x):x}</button>`).join('')}</div>
 <div role="status" id="feedback"></div></section>`
}
function answerTone(button){
 if(answered)return
 answered=true
 recordEffort()
 const n=round[step],right=button.dataset.tone===n
 if(!right)missed.push(n)
 document.querySelectorAll('[data-tone]').forEach(b=>{
  b.disabled=true
  if(b.dataset.tone===n)b.classList.add('correct')
  else if(b===button)b.classList.add('wrong')
 })
 document.querySelector('#feedback').innerHTML=`<p>${right?'Correct!':'Try to remember this one.'} <b>Tone ${n} · ${toneNames[n]} · ${pitch(n)}</b></p>
 <button class="primary" onclick="step++;question()">${step+1===round.length?'See results':'Next'}</button>`
}
