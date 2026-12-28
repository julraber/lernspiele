import assert from 'node:assert/strict'
import {werte,faelle,entscheiden} from '../js/regeln.js'
import {readFileSync,existsSync} from 'node:fs'
const root=new URL('../',import.meta.url)
function* perm(list){
 if(!list.length){yield [];return}
 for(const v of list)for(const rest of perm(list.filter(x=>x!==v)))yield [v,...rest]
}
let count=0,ranks=0
for(const p of perm(Object.keys(werte))){
 ranks++
 for(let mask=0;mask<128;mask++){
 const mods=Array.from({length:7},(_,i)=>i).filter(i=>mask&(1<<i))
 if(mods.length>3)continue
 for(const [i,c] of faelle.entries()){
 const r=entscheiden(i,p,mods)
 assert.ok(r.aktion&&r.stimme)
 assert.equal(r.rang[0],p.find(v=>c.werte.includes(v)))
 assert.equal(r.aktion,(mods.includes(c.mod)?c.extra:c.wege[r.rang[0]])[0])
 if(i===4)assert.equal(r.zeit.reduce((a,b)=>a+b),40)
 if(i===8)assert.match(r.aktion,/Nora/)
 count++
 }
 }
}
assert.equal(ranks,720)
console.log(ranks,'Rangfolgen,',count,'Entscheidungen geprüft.')
const meta=JSON.parse(readFileSync(new URL('spiel.json',root)))
assert.ok(existsSync(new URL(meta.bild,root)))
for(const file of ['index.html','favicon.svg','css/style.css','js/app.js'])assert.ok(existsSync(new URL(file,root)))

