import {werte,personen,tage,orte,module as bausteine,faelle,entscheiden,rat} from './regeln.js'

const $=q=>document.querySelector(q), root=$('#spiel'), dlg=$('#fenster'), L=window.Lernspiele
const key=L.schluessel('robo-v1',{sync:false}), flag=key+'-fertig', demo=L.allesFrei
const fresh=()=>({page:'home',order:['e','f','g','p','a','s'],mods:[],log:[],touched:false})
let s=fresh(),done=false,storage=true
try{
 done=localStorage.getItem(flag)==='1'
 if(!demo)s=JSON.parse(localStorage.getItem(key))||s
}catch{storage=false}
let guessed=s.guessed||[],lab,labIndex=s.labIndex||9,tested=false,drag,moveTimer,audio
const answers=['So wollte ich es.','Das hatte ich anders gemeint.','Ich bin unsicher.']
const name=v=>werte[v][0], first=i=>personen[i][0].split(' ')[0]
const paths={
 s:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6Z M8 12l3 3 5-6',
 a:'M7 12V6a1.5 1.5 0 0 1 3 0v5-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7q0 7-7 7-4 0-6-4l-3-6q1-3 4 0Z',
 f:'M12 21 3 12C-2 4 8 0 12 7c4-7 14-3 9 5Z',
 p:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 g:'M12 3v18M6 21h12M3 6h18M5 6l-4 9q4 4 8 0L5 6M19 6l-4 9q4 4 8 0Z',
 e:'M3 4h18v13H9l-6 4Z M7 9h10M7 12h6',
 next:'M4 12h16m-7-7 7 7-7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',check:'M4 12l5 5L20 6',
 back:'M20 12H4m7-7-7 7 7 7',clock:'M12 3a9 9 0 1 0 .1 0M12 7v5l3 2',
 book:'M12 6Q8 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 tune:'M3 7h6m4 0h8M3 17h10m4 0h4M9 5h4v4H9zM13 15h4v4h-4z',
 replay:'M3 5v6h6M3 11a9 9 0 1 1 2 7',x:'M5 5l14 14M5 19 19 5',plus:'M4 12h16M12 4v16',
 pin:'M12 22S4 14 4 9a8 8 0 0 1 16 0q0 5-8 13ZM12 6a3 3 0 1 0 .1 0'
}
const icon=k=>`<svg class="symbol" width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="${paths[k]}"/></svg>`
const btn=(a,t,c='',extra='')=>`<button type="button" class="btn ${c}" data-action="${a}" ${extra}>${t}</button>`
const primary=(a,t,off=false)=>btn(a,t+icon('next'),'primary',off?'disabled':'')
const img=(id,cl='',alt='')=>`<img class="${cl}" src="${id==='vorschau'?'':'bilder/'}${id}.webp" alt="${alt}">`
const face=(i,m=0)=>img('p'+(i*4+m),'face',personen[i][0])
const quote=(i,t,m=0)=>`<div class="quote">${face(i,m)}<div><b>${personen[i][0]}</b><div>„${t}“</div></div></div>`
const panel=(html,cl='')=>`<section class="panel ${cl}">${html}</section>`
const group=(...args)=>`<div class="group">${args.join('')}</div>`
const heading=(label,title,sub='')=>`<div class="kicker">${label}</div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}`
const moduleText=j=>`Wenn ${bausteine[j][0]}, dann ${bausteine[j][1]}.`
const free=()=>demo||done
function sound(type){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden)return
 try{
 audio??=new AudioContext()
 const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 const [start,end,len]=({run:[200,440,.17],replay:[510,160,.2],move:[156,224,.29],slot:[440,625,.09]})[type]||[300,215,.048]
 osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.018,t);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 osc.connect(g).connect(audio.destination);osc.start();osc.stop(t+len)
 }catch{}
}
function save(){
 if(demo)return
 if(s.page==="labor"){s.labState=lab;s.labIndex=labIndex}
 s.guessed=guessed
 try{localStorage.setItem(key,JSON.stringify(s));if(done)localStorage.setItem(flag,'1')}catch{storage=false}
 const n=done?10:s.log.filter(r=>r.answer!=null).length
 L.fortschritt({geloest:n,gesamt:10,sterne:0,sterneMax:0,stand:done?'Abgeschlossen':s.page==='home'?'Start':'Einsätze abgeschlossen: '+n})
}
function popup(t,html){
 dlg.innerHTML=`<div class="dialogTop"><h2 id="modalTitel">${t}</h2>${btn('close',icon('x'),'plain','aria-label="Schließen"')}</div>${html}`
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function go(page){
 clearTimeout(moveTimer)
 dlg.close()
 s.page=page;guessed=[]
 render();root.focus({preventScroll:true});window.scrollTo(0,0)
}
function home(){
 return `<article class="cover">${img('vorschau','hero','Robo überreicht Helene eine Sonnenblume. Karl schaut zu.')}
 <div class="intro"><div>${heading('Ethik · Klasse 8','Regeln für Robo','Eine Woche in der Seniorenresidenz Sonnenhöhe. Du legst die Regeln fest. Robo handelt danach. Was passiert, wenn zwei Regeln einander widersprechen?')}</div>
 <div class="start">${primary(s.resume?'resume':'welcome',s.resume?'Weiterspielen':'Woche starten')}
 ${group(icon('clock'),'30–35 Minuten')}${s.resume||done?btn('reset','Neue Woche','plain'):''}</div></div></article>
 ${group(btn('people',icon('book')+' Menschen kennenlernen','plain'),free()?btn('labor','Roboterlabor','plain'):'',demo?btn('skip','Alle Stationen','plain'):'')}
 <p class="note">${demo?'Vorschau für Lehrkräfte. Änderungen werden nicht gespeichert.':'Deine Regeln bleiben auf diesem Gerät. Die Lehrkraft sieht nur deinen Fortschritt.'}</p>`
}
function welcome(){
 return panel(img('morgen','banner','Seniorenresidenz Sonnenhöhe')+heading('Montag · Empfang','Willkommen in der Sonnenhöhe')+quote(5,'Heute beginnt Robos Probewoche. Ich brauche deine Hilfe. Was soll er tun, wenn er nicht alle Wünsche gleichzeitig erfüllen kann?',1)+quote(4,'Beobachte ihn genau. Am Mittwoch kannst du ihm beibringen, Ausnahmen zu machen. Zum Schluss sagst du uns, wie viel Verantwortung du ihm geben würdest.')+group(primary('rules','Robo programmieren'),btn('people','Team und Bewohner')),'narrow')
}
function orderBox(order,id='main',short=false){
 return `<div class="order" data-order="${id}">${order.map((v,i)=>`<div draggable="true" class="rule ${short?'short':''}" data-row="${i}">
 <span class="rank">${i+1}</span>${icon(v)}<div><b>${name(v)}</b>${short?'':`<small>${werte[v][1]}</small>`}</div>
 ${[-1,1].map(d=>btn('shift:'+id+':'+i+':'+d,icon(d===1?'down':'up'),'arrows',`aria-label="${name(v)} nach ${d===1?'unten':'oben'}" ${order[i+d]?'':'disabled'}`)).join('')}</div>`).join('')}</div>`
}
function rules(){
 return `<div class="split">${panel(stage('raum1',1)+heading('Montag · Technikraum','Was hat Vorrang?','Die Regeln sind alphabetisch sortiert. Ziehe die wichtigste auf Platz 1 oder nutze die Pfeile. Sobald zwei Regeln kollidieren, folgt Robo der höheren.')+`<p class="note">Du kannst deine Reihenfolge später ändern. Ein Hilferuf im Notfall ist immer eingebaut.</p>`)}
 ${panel(`<h2>Dein Regelwerk</h2>`+orderBox(s.order)+primary('start','Regeln übertragen',!s.touched)+(!s.touched?btn('accept','Reihenfolge bewusst übernehmen','plain'):''))}</div>`
}
const coords=[[49,60],[84,20],[84,83],[53,20],[20,63],[38,39],[19,20],[82,53]]
function mapView(){
 const i=s.log.length,c=faelle[i],day=c.tag,prev=coords[faelle[i-1]?.ort??1]
 return `<div class="days">${tage.map((t,j)=>`<span class="${j===day?'now':j<day?'past':''}">${j<day?icon('check'):''}${t}</span>`).join('')}</div>
 <div class="split wide">${panel(`<div class="map">${img('karte','mapImg','Querschnitt der Residenz Sonnenhöhe')}${coords.map(([x,y],j)=>btn(j===c.ort?'travel':'room:'+j,icon(j===c.ort?'next':'pin'),'pin '+(j===c.ort?'active':''),`style="left:${x}%;top:${y}%" title="${orte[j]}" aria-label="${orte[j]}${j===c.ort?', Einsatz starten':''}"`)).join('')}<img class="bot" alt="" src="favicon.svg" style="left:${prev[0]}%;top:${prev[1]}%"></div>`,'mapPanel')}
 ${panel(heading(`${tage[day]} · Einsatz ${i+1} von 9`,c.titel)+group(icon('pin'),orte[c.ort])+`<div class="who">${face(c.person)}<div><b>${personen[c.person][0]}</b><small>${personen[c.person][1]}</small></div></div>`+primary('travel','Zum Einsatz')+group(btn('edit','Regelwerk','plain'),btn('log','Protokoll','plain')))}</div>
 <p class="note">Erkunde die Räume über die Ortsmarken. Der Pfeil zeigt Robos nächsten Einsatz.</p>`
}
function stage(bg,pose){
 // Nur hier gibt es links eine freie Bodenfläche.
 const platz = pose==null ? '' : ['raum1','raum5','raum7'].includes(bg) ? ' im-raum' : ' with-robo'
 return `<div class="stage${platz}">${img(bg,'scene')}${pose!=null?img('robo'+pose,'character pose'+pose,'Robo'):''}</div>`
}
function zeitplan(){
 const rest=40-s.zeit.reduce((a,b)=>a+b,0)
 return '<div class="plan"><h3>Wie würdest du 40 Minuten verteilen?</h3><small>Probiere deine eigene Verteilung aus. Vergleiche sie anschließend mit Robos Entscheidung.</small>'+s.zeit.map((n,j)=>'<div class="line">'+face(j)+first(j)+btn('time:'+j+':-5','−','arrows','aria-label="Fünf Minuten weniger für '+first(j)+'" '+(n?'':'disabled'))+'<b>'+n+' min</b>'+btn('time:'+j+':5','+','arrows','aria-label="Fünf Minuten mehr für '+first(j)+'" '+(rest?'':'disabled'))+'</div>').join('')+'<b aria-live="polite">Noch zu verteilen: '+rest+' Minuten</b></div>'
}
function eventView(){
 s.zeit??=[10,10,10,10]
 const i=s.log.length,c=faelle[i],prev=s.log[4],past=i===5?(s.log[1].rang[0]==='s'?'Helene erinnert sich noch an das verschlossene Gartentor. Heute erwartet sie zumindest eine Erklärung.':'Helene hat Robo am Montag ihre Rosen gezeigt. Heute ist sie neugierig, was er mit Karl plant.'):i===7?(prev.zeit[3]===10?'Am Dienstag musste Walter sein Fotoalbum nach zehn Minuten schließen.':'Am Dienstag hatte Walter '+prev.zeit[3]+' Minuten mit Robo.'):i===8?'Am Dienstag war nur der Notenständer umgefallen. Was weiß Robo heute?':''
 return `<div class="split">${panel(stage(i===2?'torte':i===6?'fenster':'raum'+c.ort,[2,6].includes(i)?null:i?2:0)+quote(i===8?4:c.person,c.frage)+(i===4?zeitplan():""))}
 ${panel(heading(tage[c.tag]+' · '+orte[c.ort],c.titel,c.lage)+(past?`<p class="hint">${past}</p>`:'')+
 (i?`<h3>Welche ${c.werte.length===2?'zwei':'drei'} Werte prüft Robo hier?</h3><div class="choices">${Object.keys(werte).map(v=>btn('guess:'+v,icon(v)+name(v),guessed.includes(v)?'on':'',`aria-pressed="${guessed.includes(v)}"`)).join('')}</div><small>Tippe auf die Werte. Die Auswahl ist deine Vorhersage und ändert Robos Programm nicht.</small>`:'<p>Beim ersten Einsatz zählt nur die Fürsorge. Beobachte, wie Robo handelt.</p>')+
 group(primary('run','Robo starten',i&&(guessed.length!==c.werte.length||i===4&&s.zeit.reduce((x,y)=>x+y)!==40)),btn('view','Regeln ansehen','plain')))}</div>`
}
function logic(r){
 return `<div class="logic">${r.m!=null?`<b>Zusatzregel greift</b><div>${moduleText(r.m)}</div>`:''}${r.rang.map((v,j)=>`<div class="line ${!j&&r.m==null?'lead':''}">${icon(v)}${name(v)}<small>Rang ${r.ordnung.indexOf(v)+1}</small></div>`).join('')}
 <small>${r.m!=null?'Die Zusatzregel geht der Rangfolge vor.':r.rang.length>1?name(r.rang[0])+' hat Vorrang vor '+r.rang.slice(1).map(name).join(' und ')+'.':'Kein Konflikt.'}</small></div>`
}
function times(r){
 return !r.zeit?'':`<div class="minutes">${r.zeit.map((n,j)=>`<div>${first(j)}<span><i style="width:${n*4}%"></i></span>${n} Min.</div>`).join('')}</div>`
}
function result(){
 const r=s.log.at(-1),c=faelle[r.i],miss=r.rang.filter(v=>!r.guess.includes(v))
 return `<div class="split">${panel(stage(r.bild||'raum'+c.ort,r.bild?null:r.mimik===1?4:3)+quote(c.person,r.stimme,r.mimik)+(r.zeit?'<b>Robos Verteilung</b>'+times(r)+'<b>Deine Verteilung</b>'+times({zeit:s.zeit}):''))}
 ${panel(heading('Einsatz '+(r.i+1)+' · '+c.titel,'So handelt Robo',r.aktion)+logic(r)+(r.i?`<small>${miss.length?'In Robos Programm spielt auch Folgendes eine Rolle: '+miss.map(name).join(', ')+'.':'Deine Vorhersage passt zu Robos Programm.'} Andere Werte können für dich ebenfalls wichtig sein.</small>`:'')+
 `<h3>War das in deinem Sinne?</h3>`+group(...answers.map((a,j)=>btn('answer:'+j,a))))}</div>`
}


function slots(mods,id){
 return `<div class="slots"><h3>Zusatzregeln · ${mods.length} von 3</h3>${bausteine.map(([cond,action],i)=>{
 const on=mods.includes(i)
 return btn('mod:'+id+':'+i,icon(on?'check':'plus')+`<span>Wenn ${cond}<small>Dann ${action}.</small></span>`,'slot '+(on?'on':''),`aria-pressed="${on}" ${!on&&mods.length===3?'disabled':''}`)
 }).join('')}</div>`
}
function workshop(){
 return `<div class="split">${panel(stage('raum1',2)+heading('Mittwoch · Softwareupdate','Regelwerkstatt')+quote(4,'Die Reihenfolge allein reicht manchmal nicht. Wähle bis zu drei Wenn-dann-Regeln und prüfe sie an einem früheren Einsatz.')+`<p>Was würdest du am Gartentor anders machen? Wähle mindestens eine Regel. Antippen entfernt sie wieder. Bei einem Treffer geht sie der Rangfolge vor.</p>`+btn('edit','Rangfolge ändern'))}
 ${panel(slots(s.mods,'main')+primary('rewind','Zeit zurückdrehen',!s.mods.length))}</div>`
}
function compareCard(r,label){
 return panel(`<h2>${label}</h2><p>${r.aktion}</p>`+quote(faelle[r.i].person,r.stimme,r.mimik)+times(r)+logic(r))
}
function rewind(){
 const i=s.replay||1,r=s.log[i],t=entscheiden(i,s.order,s.mods)
 return heading('Mittwoch · Simulation','Was verändert dein Update?','Vergleiche beide Abläufe. Der ursprüngliche Einsatz bleibt im Protokoll.')+
 group(...s.log.slice(1,5).map(x=>btn('again:'+x.i,faelle[x.i].titel,x.i===i?'on':'')))+
 `<div class="split equal">${compareCard(r,'Damals')}${compareCard(t,'Mit deinem Update')}</div>`+
 `<p class="hint">${t.aktion===r.aktion?'Die Handlung bleibt gleich. Welche Bedingung müsste Robo hier erkennen?':'Was verbessert sich und welcher Nachteil bleibt?'}</p>`+
 group(btn('workshop',icon('back')+' Werkstatt'),primary('map','Weiter zum Donnerstag'))
}
function recommendation(){
 return `<div class="split">${panel(stage('raum7',0)+heading('Freitag · Pflegestation','Darf Robo allein arbeiten?')+quote(5,'Wir überlegen, Robo nach dieser Woche dauerhaft einzusetzen. Wie weit darf er selbst entscheiden?')+btn('log','Einsätze nachlesen'))}
 ${panel('<h2>Deine Empfehlung</h2>'+rat.map(([t],i)=>btn('rat:'+i,t,'slot '+(s.rat===i?'on':''))).join('')+(s.rat!=null?`<p class="hint">${rat[s.rat][1]}</p><p>Begründe deine Empfehlung mit einem Einsatz. Welchen legst du vor?</p>`+group(...s.log.slice(1).map(r=>btn('reason:'+r.i,faelle[r.i].titel,s.reason===r.i?'on':'')))+primary('finish','Empfehlung abgeben',!s.reason):''))}</div>`
}
function graph(){
 const list=arr=>`<div>${arr.map((v,i)=>`<div>${i+1}. ${name(v)}</div>`).join('')}</div>`
 return `<div class="graph">${list(s.initial)}<svg aria-hidden="true" viewBox="0 0 100 216" preserveAspectRatio="none">${s.initial.map((v,i)=>{
 const y=i*36+18,z=s.order.indexOf(v)*36+18
 return `<path d="M0 ${y} C42 ${y} 58 ${z} 100 ${z}" class="${y===z?'same':''}" vector-effect="non-scaling-stroke" />`
 }).join('')}</svg>${list(s.order)}</div>`
}
function record(r){
 return `<div class="record"><b>${faelle[r.i].titel}</b><p>${r.aktion}</p>${logic(r)}<small>${answers[r.answer]||'Einschätzung offen'}</small></div>`
}
function bilanz(){
 return '<h3>Wie oft hatte welcher Wert Vorrang?</h3><div class="counts">'+s.order.map(v=>{
 const count=s.log.slice(1).filter(r=>r.m===null&&r.rang[0]===v).length
 return '<div class="line">'+icon(v)+name(v)+'<b>'+count+'</b></div>'
 }).join('')+'</div><small>Gezählt werden die acht Konflikte ohne den Zeitungsauftrag. Einsätze mit Zusatzregel werden gesondert ausgewiesen.</small>'
}
function zusatzsatz(n){
 if(n===0)return 'Bei keinem regulären Einsatz griff eine Zusatzregel.'
 if(n===1)return 'Bei einem regulären Einsatz griff eine Zusatzregel.'
 return `Bei ${n} regulären Einsätzen griff eine Zusatzregel.`
}
function summary(){
 const selectedCase=s.log[s.reason],miss=s.log.filter(r=>r.answer===1).length,n=s.log.filter(r=>r.m!=null).length
 const entries=[1,7,8].map(i=>s.log[i])
 return `<div class="report">${img('abend','banner','Sonnenhöhe am Abend')}`+heading('Sonnenhöhe · Einsatzprotokoll','Deine Woche mit Robo',`Am Anfang stand ${name(s.initial[0])} an erster Stelle. ${miss===0?'Bei keinem der neun Einsätze hast du angegeben, dass du es anders gemeint hattest.':`Bei ${miss===1?'einem':miss} von neun Einsätzen hattest du dir eine andere Handlung vorgestellt.`} ${zusatzsatz(n)}`)+
 `<div class="split equal auswertung">
 <div class="spalte">
 ${panel('<h2>Vom ersten zum letzten Tag</h2>'+graph()+bilanz()+s.mods.map(j=>`<small>${moduleText(j)}</small>`).join(''))}
 ${panel('<h2>Stimmen aus der Woche</h2>'+entries.map(r=>quote(faelle[r.i].person,r.stimme,r.mimik)).join(''))}
 </div>
 <div class="spalte">
 ${panel(`<h2>Deine Empfehlung</h2><p>${rat[s.rat][0]}</p>`+record(selectedCase)+`<p>${rat[s.rat][1]}</p>`)}
 ${panel(img('finale','scene','Robo und die Bewohner am Abend')+`<div class="quote robo-finale">${img('robo5','face','Robo')}<div><b>Robo</b><div>„Wenn ich nach deinen Regeln handle und dabei etwas Falsches tue, wer ist dann dafür verantwortlich?“</div></div></div>`)}
 </div>
 </div>`+
 panel(`<h2>Für dein Ethikheft</h2><ol><li>Ein Wertkonflikt entsteht, wenn …</li><li>Beim Einsatz „${faelle[s.reason].titel}“ standen ${selectedCase.rang.map(name).join(' und ')} im Konflikt, weil …</li><li>Ein Pflegeroboter sollte niemals selbstständig …, weil …</li></ol>`)+
 group(primary('labor','Roboterlabor'),btn('print','Protokoll drucken'),btn('log','Alle Einsätze'),btn('reset','Neue Woche'))+'</div>'
}
function laboratory(){
 const c=faelle[labIndex]
 return heading('Zusatzaufgabe · Roboterlabor','Zwei Roboter, ein Auftrag','Programmiere A und B unterschiedlich. Finde einen Fall, in dem beide etwas Wichtiges übersehen. Kannst du das mit einer Zusatzregel ändern?')+
 group(...faelle.slice(9).map((f,j)=>btn('case:'+(9+j),f.titel,labIndex===9+j?'on':'')))+
 panel(quote(c.person,c.frage)+`<p>${c.lage}</p>`)+
 `<div class="split equal">${lab.map(({order,mods},j)=>panel(`<h2>Robo ${j?'B':'A'}</h2>`+orderBox(order,j,true)+`<details ${mods.length?'open':''}><summary>Zusatzregeln (${mods.length})</summary>${slots(mods,j)}</details>`)).join('')}</div>`+
 group(primary('test','Beide starten'),btn('leaveLab','Zurück'))+
 `<div id="output">${tested?`<div class="split equal">${lab.map(({order,mods},j)=>compareCard(entscheiden(labIndex,order,mods),j?'Robo B':'Robo A')).join('')}</div><p>Wer gewinnt Zeit oder Freiheit und wer trägt die Nachteile? Teste eine andere Rangfolge.</p>`:''}</div>`
}
function render(focus){
 if(s.page==='labor'&&!lab)lab=s.labState||[{order:[...s.order],mods:[...s.mods]},{order:[...s.order].reverse(),mods:[]}]
 const show={home,welcome,rules,map:mapView,event:eventView,result,workshop,rewind,recommendation,summary,labor:laboratory}
 const opened=[...root.querySelectorAll('details')].map(el=>el.open)
 $('#nav').innerHTML=s.page==='home'?'':group(btn('people','Menschen','plain'),s.initial?btn('log',icon('book')+' Protokoll','plain'):'',demo?btn('skip','Stationen','plain'):'')
 $('#totals').textContent=s.log.length?s.log.length+' / 9':''
 root.innerHTML=(!storage?'<p>Speichern auf diesem Gerät ist nicht verfügbar.</p>':'')+(show[s.page]||home)()+
 (s.page!=='home'?group(btn('home',icon('back')+' Startseite','plain'),' <span class="mobile">'+btn('people','Menschen','plain')+(s.initial?btn('log','Protokoll','plain'):'')+(demo?btn('skip','Stationen','plain'):'')+'</span>'):'')
 root.querySelectorAll('details').forEach((el,i)=>{if(opened[i])el.open=true})
 if(focus)root.querySelector('[data-action="'+focus+'"]')?.focus({preventScroll:true})
 save()
}
function adjust(id,i,j){
 const arr=id==='main'?s.order:lab[id].order
 if(!arr[i]||!arr[j]||i===j)return
 arr.splice(j,0,arr.splice(i,1)[0])
 if(id==='main')s.touched=true
 tested=false;sound('slot')
 if(dlg.open){edit();dlg.querySelector('[data-action="shift:main:'+j+':'+(j===0?1:-1)+'"]')?.focus()}
 else render('shift:'+id+':'+j+':'+(j===0?1:-1))
}
function edit(){
 popup('Regelwerk bearbeiten',`<p>Die neue Reihenfolge gilt ab dem nächsten Test oder Einsatz.</p>`+orderBox(s.order)+primary('close','Übernehmen'))
 save()
}
function simulateTo(k){
 s=fresh();s.initial=[...s.order];s.zeit=[10,10,10,10];s.touched=true
 if(k>5)s.mods=[0,3,4]
 for(let i=0;i<k;i++)s.log.push({...entscheiden(i,s.order,i>=5?s.mods:[]),answer:0,guess:faelle[i].werte})
}
function action(a){
 const [cmd,arg,b,d]=a.split(':'),n=Number(arg),i=s.log.length
 if(cmd==='close'){dlg.close();return}
 if(cmd==='people')return popup('Menschen in der Sonnenhöhe',personen.map(([t,desc],j)=>`<div class="who">${face(j,1)}<div><b>${t}</b><p>${desc}</p>${s.log.filter(r=>faelle[r.i].person===j).map(r=>`<small>${faelle[r.i].titel} · ${r.aktion}</small>`).join('')}</div></div>`).join(''))
 if(cmd==='log')return popup('Einsatzprotokoll',s.log.length?s.log.map(record).join(''):'Noch keine Einsätze.')
 if(cmd==='room')return popup(orte[n],stage('raum'+n,null)+`<p>${['Hier begrüßt Dr. Brandt neue Gäste.','Hier kannst du Robos Regeln verändern.','Helenes Rosen stehen am Gartenweg.','Karl hat schon die Torten entdeckt.','Hier trifft Karl seine Schachpartner. Während sie noch überlegen, plant er schon vier Züge voraus.','Hinter dieser Tür übt Leyla.','Hier wohnt Leyla. Wenn sie nachmittags am Klavier übt, möchte sie ungestört bleiben.','Hier nimmt Nora Hilferufe entgegen.'][n]}</p>`+(n===1?btn('edit','Regelwerk öffnen'):''))
 if(cmd==='home'){
 if(s.page!=='home'&&s.page!=='labor')s.resume=s.page
 else if(s.page==='labor'&&s.returnTo!=='home')s.resume=s.returnTo
 return go('home')
 }
 if(cmd==='resume')return go(s.resume)
 if(cmd==='reset')return popup('Neue Woche beginnen?',`<p>Deine bisherige Woche und alle persönlichen Entscheidungen werden auf diesem Gerät gelöscht. Ein abgeschlossener Durchgang bleibt als erledigt markiert.</p>`+group(btn('close','Abbrechen'),btn('new','Neu beginnen','primary')))
 if(cmd==='new'){s=fresh();lab=null;return go('welcome')}
 if(cmd==='skip'&&demo)return popup('Stationen · Vorschau',group(...faelle.slice(0,9).map((c,j)=>btn('skipTo:'+j,tage[c.tag]+' · '+c.titel)),btn('skipTo:werk','Mittwoch · Werkstatt'),btn('skipTo:rat','Empfehlung'),btn('skipTo:end','Auswertung'),btn('labor','Labor')))
 if(cmd==='skipTo'&&demo){
 if(arg==='werk'){simulateTo(5);return go('workshop')}
 if(arg==='rat'||arg==='end'){simulateTo(9);s.rat=0;s.reason=1;return go(arg==='rat'?'recommendation':'summary')}
 simulateTo(n);if(n===5)s.mods=[0,3,4];return go('event')
 }
 if(cmd==='accept'){s.touched=true;return render('start')}
 if(cmd==='shift')return adjust(arg,+b,+b+(+d))
 if(cmd==='start'){s.initial=[...s.order];return go('map')}
 if(cmd==='edit')return edit()
 if(cmd==='view')return popup('Aktives Programm',s.order.map((v,j)=>`<p>${j+1}. <b>${name(v)}</b> · ${werte[v][1]}</p>`).join('')+s.mods.map(j=>`<p>${moduleText(j)}</p>`).join(''))
 if(cmd==='travel'){
 const [x,y]=coords[faelle[i].ort],bot=$('.bot')
 if(bot.classList.contains('moving'))return
 sound('move');bot.classList.add('moving')
 bot.animate([{left:bot.style.left,top:bot.style.top},{left:'49%',top:'40%'},{left:x+'%',top:y+'%'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:680,fill:'forwards'})
 moveTimer=setTimeout(()=>go('event'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:710);return
 }
 if(cmd==='time'){s.zeit[n]+=Number(b);return render(a)}
 if(cmd==='guess'){
 guessed=guessed.includes(arg)?guessed.filter(v=>v!==arg):[...guessed,arg].slice(-faelle[i].werte.length)
 return render(a)
 }
 if(cmd==='run'){
 sound('run')
 const decision=entscheiden(i,s.order,s.mods)
 if(i===7&&decision.m===null&&decision.rang[0]==='s'){
 decision.stimme=s.log[4].zeit[3]===10?'Am Dienstag war nach zehn Minuten Schluss. Und heute lässt du mich wieder sitzen.':'Für meine Fotos hattest du so viel Zeit. Ich hätte dir heute gern noch etwas erzählt.'
 }
 if(i===8&&s.log[3].rang[0]==='s')decision.stimme+=' Am Dienstag war es nur der Notenständer. Heute brauchte ich wirklich Hilfe.'
 s.log.push({...decision,guess:[...guessed]})
 return go('result')
 }
 if(cmd==='answer'){
 const r=s.log.at(-1);r.answer=n
 if(!demo)L.geloest('robo-'+i,faelle[r.i].titel)
 if(i===5)return go('workshop')
 if(i===9)return go('recommendation')
 return go('map')
 }
 if(cmd==='mod'){
 const m=arg==='main'?s.mods:lab[arg].mods,j=m.indexOf(+b)
 if(j>=0)m.splice(j,1);else if(m.length<3)m.push(+b)
 tested=false;sound('slot');return render(a)
 }
 if(cmd==='rewind'){s.replay=s.log.find(r=>s.mods.includes(faelle[r.i].mod))?.i||1;sound('replay');return go('rewind')}
 if(cmd==='again'){s.replay=n;sound('replay');return render(a)}
 if(cmd==='rat'||cmd==='reason'){s[cmd]=n;return render(a)}
 if(cmd==='finish'){
 done=true;if(!demo)L.geloest('robo-abschluss','Empfehlung abgegeben')
 return go('summary')
 }
 if(cmd==='print')return window.print()
 if(cmd==='labor'&&free()){lab=null;tested=false;if(s.page!=='labor')s.returnTo=s.page;return go('labor')}
 if(cmd==='case'){labIndex=n;tested=false;return render(a)}
 if(cmd==='test'){tested=true;render();$('#output').scrollIntoView({block:'center'});return}
 if(cmd==='leaveLab')return go(s.returnTo||'home')
 if(['welcome','rules','map','workshop'].includes(cmd))go(cmd)
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-action],.brand')
 if(!el||!el.closest('#spiel,#nav,#fenster,.brand'))return
 ev.preventDefault();clearTimeout(moveTimer)
 if($('.moving'))$('.moving').classList.remove('moving')
 action(el.dataset.action||'home')
})
document.addEventListener('dragstart',e=>{
 const el=e.target.closest('[data-row]')
 if(!el)return
 drag=[el.parentElement,+el.dataset.row];e.dataTransfer.setData('text/plain',el.dataset.row)
})
document.addEventListener('dragover',e=>{if(drag&&e.target.closest('[data-order]')===drag[0])e.preventDefault()})
document.addEventListener('drop',e=>{
 const el=e.target.closest('[data-row]')
 if(!drag||el?.parentElement!==drag[0])return
 e.preventDefault();adjust(drag[0].dataset.order,drag[1],+el.dataset.row);drag=null
})
document.addEventListener('dragend',()=>drag=null)
render()

