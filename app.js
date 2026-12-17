const $=s=>document.querySelector(s)
const fmt=n=>n<1000?n+' ms':Number((n/1000).toFixed(3))+' s'
function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag)
  el.textContent=text
  el.className=cls
  parent.append(el)
  return el
}
const chart=$('#chart'), detail=$('article')
function render(data,label){
  const {rows,total,origin,slowest}=analyze(data)
  $('#error').textContent=''
  $('#source').textContent=label+' / '+rows.length+' steps'
  $('#headline').textContent=fmt(total)+' elapsed'
  chart.replaceChildren()
  add(chart,'p','Solid = work   ·   Stripes = retry delay   ·   Coral = failed','mono')
  for(const row of rows){
    const button=add(chart,'button','','row')
    const title=add(button,'span',row.step)
    if(row===slowest) add(title,'b',' · slowest')
    const track=add(button,'span','','track')
    function segment(start,end,cls){
      const bar=add(track,'i','',cls)
      bar.style.left=100*(start-origin)/total+'%'
      bar.style.width=100*(end-start)/total+'%'
    }
    let last=row.start
    for(const a of row.attempts){
      if(last<a.start) segment(last,a.start,'delay')
      segment(a.start,a.end,a.status)
      last=a.end
    }
    const failed=row.attempts.filter(a=>a.status==='failed').length
    const duration=add(button,'output',fmt(row.duration))
    if(failed) add(duration,'span',' · '+failed+' failed','failed')
    button.onclick=()=>{
      for(const b of chart.querySelectorAll('button')) b.setAttribute('aria-pressed',b===button)
      detail.hidden=false
      detail.replaceChildren()
      add(detail,'small',row.step+' / '+(row.attempts.length===2?'1 retry':(row.attempts.length-1)+' retries'))
      add(detail,'h2',fmt(row.work)+' work + '+fmt(row.wait)+' waiting')
      if(row.wait) add(detail,'b',Math.round(100*row.wait/row.duration)+'% of this step was spent between attempts.')
      row.attempts.forEach((a,i)=>add(detail,'div',
        '#'+(i+1)+'   '+fmt(a.start-origin)+' → '+fmt(a.end-origin)+'   ·   '+a.status,'mono '+a.status))
    }
    if(row===slowest) button.click()
    else button.setAttribute('aria-pressed','false')
  }
}
let revision=0
async function load(file){
  const id=++revision
  try{
    if(!file || file.size>2000000) throw Error('Choose a JSON file under 2 MB.')
    const raw=await file.text()
    if(id===revision) render(JSON.parse(raw),'Local trace')
  }catch(e){
    if(id===revision) $('#error').textContent='File not loaded. '+(e instanceof SyntaxError?'Invalid JSON.':e.message)
  }
}
$('#sample').onclick=()=>{revision++;render(sample,'Research brief · synthetic')}
$('#open').onclick=()=>$('#file').click()
$('#file').onchange=e=>{load(e.target.files[0]);e.target.value=''}
window.ondragover=e=>e.preventDefault()
window.ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0])}
