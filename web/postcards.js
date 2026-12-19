const postcards=[
 ['chaozhou','Guangji Bridge','Chaozhou · 潮州','Imagine meeting an old friend on the bridge. How would you greet them?','好久無睇','Guangji Bridge.JPG','小杰杰','by/3.0'],
 ['queshi','The Queshi hills','Shantou · 汕头','You’ve reached the lookout. Say good morning to another walker.','早','Kakchio 20120713.jpg','drnan tu','by-sa/2.0'],
 ['hill','Windmill Hill','Nan’ao Island · 南澳岛','I’d love to see those wind turbines up close. Ask a friend to join you.','汝欲去無？',"南澳島風車山 Windmill Hill, Nan'ao Island.jpg",'Dust Chan 塵寞賢','by-sa/4.0'],
 ['noodles','Teochew rice noodle soup','Photographed in Clovis, California','Before we sit down to noodles, ask if I’ve eaten yet.','汝食飽無？','Teochew rice noodle soup (潮州粿條).jpg','NeoBatfreak','by-sa/4.0'],
 ['tea','Gongfu tea','Tea table and utensils','The cups are ready. How would you offer tea to a guest?','請食茶','Gong fu cha.jpg','Neptunati',null],
 ['bridge','Queshi Bridge','Shantou · View from Xidi Park','Someone showed us the way to the waterfront. Let’s thank them.','謝謝','Queshi Bridge, Shantou City (82712).jpg','Kbseah','by-sa/4.0']
]
function postcardLink(i){
 const [photo,title]=postcards[i]
 return `<button class="row postcard" onclick="openPhoto(${i})"><img src="photos/${photo}.webp" alt=""><span>Postcards from Pip<small>${title}</small></span><span class="push">${icon('next')}</span></button>`
}
function openPhoto(i){
 const dialog=document.querySelector('#postcards')
 const [photo,title,place,prompt,phrase,file,author,license]=postcards[i]
 const card=cards.find(c=>c.han===phrase)
 const url='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_'))
 const rights=license?`<a href="https://creativecommons.org/licenses/${license}/">CC ${license.replace('/',' ').toUpperCase()}</a>`:'Public domain'
 dialog.innerHTML=`<div class="between"><button onclick="openPhoto(${(i+5)%6})">‹ Prev</button><small>${i+1} / 6</small><button onclick="openPhoto(${(i+1)%6})">Next ›</button><button aria-label="Close postcards" onclick="this.closest('dialog').close()">✕</button></div>
 <img class="scenery" src="photos/${photo}.webp" alt="${title}">
 <h2>${title}</h2><small>${place}</small>
 ${pip(prompt)}
 <details><summary>Show phrase</summary><div class="between"><div><b>${card.ping}</b><br>${card.han} · ${card.en}</div>${bookmark(card)}</div></details>
 <small>Photo by ${author} · <a href="${url}">Wikimedia Commons</a> · ${rights} · Optimized for mobile</small>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
