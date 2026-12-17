// Injected only by scripts/review.mjs. Uses the existing study controls.
const gables = location.port === '4301'
const stops = gables ? [
  ['Indiana Avenue', 'Face the triple gables. Check the crest, neon, stained glass and patio clearance.', [-29,58,229,18]],
  ['Doorway', 'Press E to enter. Check the timber divider and the stairs on your right.', [-24,63.8,270,9]],
  ['Dining room', 'Walk up and down. Check railings, booths, memorabilia, TVs, pennants and lamps. End upstairs.'],
  ['Counter', 'Go to counter. Order the $15.95 Becker. Read the boards and check the egg, bacon and pepperjack.'],
  ['Tray and booth', 'Check the bun logo, blue 1987 liner and curly fries. Pick up the tray, sit, take four bites and verify the journal.'],
  ['Mendoza', 'Stand, order Mendoza and eat. Exit and re-enter with E. Check the stairs and booth collisions.'],
  ['After dark', 'Check neon and windows. Walk back inside and compare light, legibility and FPS.', [-29,58,229,18]],
] : [
  ['Prebys', 'Walk straight past the right green pole. Go through the double doors, then turn left under the Prebys sign. Walk back out.', [657,-724,90,4]],
  ['Northeast lot', 'Walk between the parking rows. Look for floating tires, sunken paint or trees in the aisle.', [739,-757,180,5]],
  ['Fee Lane Garage', 'Count six decks. Check the monument, lit openings and clearance bar on 11th.', [660,-747,229,10]],
  ['Heating plant', 'Check the silo, white wings and three stacks. Back up to compare heights.', [614,-762,300,15]],
  ['Chilled water', 'Verify the low roof and position south of 13th. Walk the perimeter.', [300,-962,145,8]],
  ['Fee rail bridge', 'Walk under the girders. Check both piers. Trains alternate every 210 seconds.', [658,-748,0,6]],
  ['Woodlawn gates', 'Wait off the track. Watch the flashers alternate, gates lower and reopen after the last car.', [257,-873,0,3]],
  ['Eagleson', 'Look west from the road. Check the rail endpoint and walk the clear roadway.', [952,-735,270,3]],
  ['East canopy', 'Walk toward O’Neill. Look for gaps, trees in pavement and abrupt foliage changes.', [814,-622,270,8]],
  ['Red courtyard', 'Walk south down the red strip between Hodge and O’Neill. Try both sides of the lamps.', [728,-701,180,4]],
  ['Godfrey west', 'Follow the diagonal paths. Check tree clearance, terrace, ramp and stonework.', [564,-665,90,9]],
  ['Cox Arboretum', 'Face Tenth and check the canopy and sightline toward the bridge.', [657,-518,0,6]],
  ['Hodge facade', 'Check the projecting bay, gable lattice, arcade and balustrade right of center.', [720,-551,345,13]],
  ['Fee skybridge', 'Walk north. Check both wall joins and the strip inside the upper story.', [660,-592,0,6]],
  ['Inside the bridge', 'Turn to the upper north wall. Confirm the ticker moves inside the bridge.', [-39.25,5.6,-3,-Math.PI/2,.15]],
  ['Aron room', 'Walk the aisle. Check static charts and terminals. There should be no scrolling strip.', [-8,10,-17.2,Math.PI/2,0]],
]
const key = 'walk-review-v1'
const notes = JSON.parse(localStorage.getItem(key) || '{}')
const panel = document.createElement('aside')
panel.style.cssText='position:fixed;left:12px;top:68px;z-index:99999;color:#fff;background:#17191ff2;border:1px solid #ffffff38;border-radius:12px;width:min(320px,90vw);box-shadow:0 4px 24px #0004'
document.body.append(panel)
const ui=panel.attachShadow({mode:'open'})
ui.innerHTML=`<style>
section{font:14px/1.4 system-ui;padding:12px}summary{font-weight:700;cursor:pointer}
p{margin:9px 0}button,select{background:#363944;color:white;border:0;border-radius:6px;padding:7px;cursor:pointer;margin:2px;font:inherit}
button:hover,button:focus{background:#615968}select{width:98%}#next{background:#a52139}small{display:block;color:#ffd694;margin:5px}
</style><section><details open><summary></summary><select aria-label="Stop"></select><p></p>
<button id="prev">Back</button><button id="reset">Reset view</button><button id="light">Night</button>
<small></small><button id="pass">Pass</button><button id="flag">Flag</button><button id="retry">Recheck</button><button id="export">Report</button><button id="next">Next →</button></details></section>`
const el = s=>ui.querySelector(s)
const select=el('select')
stops.forEach(([name],i)=>select.add(new Option((i+1)+' · '+name,i)))
let index=0, generation=0
const wait=()=>new Promise(resolve=>setTimeout(resolve,120))
el('summary').textContent='Loading the walk…'
while (!window.walkStudy) await wait()
const game=window.walkStudy
const day=document.querySelector('#dayTime')
function light(t) {
  day.value=t
  day.dispatchEvent(new Event('change'))
  paint()
}
function paint(){
  el('summary').textContent=(gables?'Gables':'North quad')+' · '+(index+1)+' / '+stops.length+' · '+stops[index][0]
  select.value=index
  el('p').textContent=stops[index][1]
  el('#light').textContent=day.value==='night'?'Afternoon':'Night'
  el('small').textContent=['afternoon','night'].map(t=>t+' · '+(notes[index+'-'+t]?.result||'open')).join('   /   ')
  el('#prev').disabled=!index
  el('#retry').disabled=!Object.values(notes).some(n=>n.result==='fix')
  el('#next').textContent=index===stops.length-1?'Finish':'Next →'
}
async function go(i,reset=false){
  if(i<0)return
  if(i>=stops.length)return report()
  const id=++generation
  index=i
  location.hash=String(i+1)
  paint()
  const pose=stops[i][2]
  if(gables && i===6)light('night')
  if(!pose){
    // Preserve order, tray and bite state through the meal.
    if(reset || game.diagnostics().roomID!=='gables') {
      game.jump(-24,63.8,270,9)
      document.querySelector("#portal").click()
    }
  }else if(pose.length===5){
    game.enterHodge()
    while(!game.hodge() && id===generation)await wait()
    if(id===generation)game.roomPose(...pose)
  }else game.jump(...pose)
}
function record(result){
  const d=game.diagnostics()
  const k=index+'-'+d.time
  const note=result==='fix'?prompt('What looked wrong? Include what you expected.',notes[k]?.note||''):''
  if(note===null)return
  notes[k]={stop:stops[index][0],time:d.time,result,note,position:d.position,heading:d.heading,pitch:d.pitch,room:d.roomID,fps:d.fps}
  localStorage.setItem(key,JSON.stringify(notes))
  paint()
}
let retryIndex=-1
async function retry(){
  const flags=Object.values(notes).filter(n=>n.result==='fix')
  if (!flags.length)return
  const n=flags[++retryIndex%flags.length]
  await go(stops.findIndex(([name])=>name===n.stop))
  light(n.time)
  el('p').textContent='Recheck · '+n.note
}
function report(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({route:gables?'Gables':'North quad',notes},null,2)],{type:'application/json'}))
  a.download=gables?'gables-review.json':'quad-review.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
select.onchange=()=>go(Number(select.value))
for(const [name,fn] of Object.entries({
  prev:()=>go(index-1),next:()=>go(index+1),reset:()=>go(index,true),
  light:()=>light(day.value==='night'?'afternoon':'night'),
  pass:()=>record('pass'),flag:()=>record('fix'),export:report,retry,
}))el('#'+name).onclick=event=>{event.target.blur();fn()}
day.addEventListener('change',paint)
light('afternoon')
go(Math.max(0, Math.min(stops.length-1,parseInt(location.hash.slice(1)) - 1 || 0)))
