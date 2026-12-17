const sample = [
  ['Plan questions', 0, 800],
  ['Search archives', 800, 2100],
  ['Read field notes', 1100, 3600],
  ['Fetch citations', 2100, 3000, 'failed'],
  ['Fetch citations', 9000, 10100],
  ['Write brief', 10100, 12000]
].map(([step,start,end,status='ok'])=>({step,start,end,status}))

function analyze(events) {
  if (!Array.isArray(events) || !events.length || events.length>2000)
    throw Error('Supply an array of 1–2,000 attempts.')
  const groups = new Map()
  for (const [i,event] of events.entries()) {
    const {step,start,end,status='ok'} = event || {}
    if (typeof step !== 'string' || !step.trim() || step.length>120 ||
        !Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
        start<0 || end<=start || !['ok','failed'].includes(status))
      throw Error('Check attempt '+(i+1)+'. Use a step name, increasing integer milliseconds and ok or failed.')
    if (!groups.has(step)) groups.set(step,[])
    groups.get(step).push({start,end,status})
  }
  const rows = Array.from(groups,([step,attempts])=>{
    attempts.sort((a,b)=>a.start-b.start)
    const start=attempts[0].start
    let end=start,work=0,wait=0
    for (const a of attempts) {
      if (a.start<end) throw Error('Overlapping attempts need different step names.')
      wait+=a.start-end
      work+=a.end-a.start
      end=a.end
    }
    return {step,start,end,attempts,work,wait,duration:end-start}
  }).sort((a,b)=>a.start-b.start)
  const origin=rows[0].start
  return {rows,origin,total:Math.max(...rows.map(r=>r.end))-origin,
          slowest:rows.reduce((a,b)=>a.duration>=b.duration?a:b)}
}
if(typeof module!=='undefined') module.exports={sample,analyze}
