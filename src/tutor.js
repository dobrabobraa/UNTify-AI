// Character n-gram TF-IDF nearest-neighbor retrieval for bilingual study queries
function grams(s){
 return s.toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean).flatMap(w=>w.length<4?[w]:Array.from({length:w.length-2},(_,i)=>w.slice(i,i+3)))
}
export function nearest(query,docs){
 let freq={},sets=docs.map(d=>new Set(grams(d.text)))
 for(let s of sets)for(let g of s)freq[g]=(freq[g]||0)+1
 const q=new Set(grams(query)),weight=g=>(1+Math.log((sets.length+1)/((freq[g]||0)+1)))**2
 let best=.085,hit=null
 sets.forEach((s,i)=>{
 let dot=0,a=0,b=0
 for(let g of s){a+=weight(g);if(q.has(g))dot+=weight(g)}
 for(let g of q)b+=weight(g)
 let score=dot/Math.sqrt(a*b)
 if(score>best){best=score;hit=docs[i]}
 })
 return hit
}
export function plan(bank,log){
 let topics=[...new Map(bank.map(x=>[JSON.stringify([x.s,x.t]),x])).values()]
 return topics.map(({t,s})=>{
 let past=log.filter(x=>x.t===t&&x.s===s).slice(0,12)
 let risk=(1+past.filter(x=>x.ans!==x.i).length)/(past.length+2)
 return {t,risk,n:past.length,items:bank.filter(x=>x.t===t&&x.s===s)}
 }).sort((a,b)=>b.risk-a.risk)
}
