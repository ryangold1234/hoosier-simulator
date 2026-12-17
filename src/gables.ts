import * as T from 'three/webgpu'
import { RoomKit } from './campusFurniture'
import { guests } from './walnutDining'
import './gables.css'

export const menu = ['Becker Double Decker', 'Mendoza Burger'] as const
const red = 0x981c23, oak = 0xa95729, iron = 0x261d19, cream = 0xffe8be

// Estimated dining layout inside the existing Indiana Avenue storefront.
export function gables() {
  const k = new RoomKit('BuffaLouie’s · 114 S Indiana Ave', true)
  const people = guests(k)
  for (let i = 0; i < 40; i++)
    k.box([oak,0x97522d,0x88442a][i%3], i*.25-4.875,-.05,-3,.248,.1,10)
  k.box(iron,0,3.65,-3,10,.1,10)
  for (const s of [-1,1]) {
    k.box(cream,5*s,1.8,-3,.1,3.6,10)
    k.box(cream,0,1.8,-3+5*s,10,3.6,.1)
    k.box(red,4.91*s,.59,-3,.1,1.18,10)
    for (let i=0;i<5;i++) {
      const z = .65-i*1.84
      k.box(iron,4.9*s,2.15,z,.12,1.36,1.13)
      k.label(['IU','53','B-TOWN','11','IU'][i],4.83*s,2.15,z,1,1.22,-s*Math.PI/2,i%2?'#32231d':'#a82127')
      k.box(oak,1.6*s,3.51,z,6.8,.16,.15)
    }
    for (const z of [-.3,-3.2]) {
      const x = 2.85*s
      k.block(x,z,3,1.45)
      k.shade(x,z,3.6,2)
      k.box(iron,x,.38,z,.16,.76,.16)
      k.box(iron,x,.04,z,.84,.08,.65)
      k.box(oak,x,.76,z,1.56,.1,1.22)
      for(const side of [-1,1]){
        k.box(red,x+side*1.12,.25,z,.62,.5,1.35)
        k.box(red,x+side*1.42,.76,z,.15,.8,1.35)
      }
      k.bar(red,[x,.81,z-.46],[x,1.02,z-.46],.045)
      k.bar(iron,[x,2.55,z],[x,3.6,z],.012)
      k.bar(red,[x,2.36,z],[x,2.59,z],.09,.32,24)
      k.bar(k.lamp,[x,2.34,z],[x,2.36,z],.26,.26,24)
      k.point(x,2.28,z,4,3)
      if(s<0) people.seat(x-1.08,.51,z,Math.PI/2)
    }
  }
  k.box(red,0,.52,-5.85,8,1.04,.86)
  for(let i=-19;i<=19;i++) k.box(0x751719,i*.2,.5,-5.41,.04,.95,.04)
  k.box(oak,0,1.06,-5.85,8.13,.12,1)
  k.label('BUFFALOUIE’S',0,2.85,-7.91,5.8,.78)
  k.label('THE GABLES    •    114 S INDIANA AVE',0,2.2,-7.91,5.8,.45,0,'#30251f')
  k.label('ORDER',-1.2,.65,-5.37,1.42,.36)
  k.label('PICK UP',1.2,.65,-5.37,1.42,.36)
  k.box(iron,-1.2,1.33,-5.86,.56,.42,.22)
  people.seat(-.35,.82,-6.5,0,true)
  k.done()

  const tray = new T.Group(), burger = new T.Group()
  k.scene.add(tray)
  tray.add(burger)
  const plate = new T.Mesh(new T.BoxGeometry(.48,.025,.34),new T.MeshStandardMaterial({color:red}))
  tray.add(plate)
  const paper = new T.Mesh(new T.BoxGeometry(.45,.003,.31),new T.MeshStandardMaterial({color:cream}))
  paper.position.y=.014
  tray.add(paper)
  let y=.016
  function layer(color:number,h:number,r:number,top=r) {
    const mesh = new T.Mesh(new T.CylinderGeometry(top,r,h,32),new T.MeshStandardMaterial({color}))
    mesh.position.y=y+h/2
    y+=h
    burger.add(mesh)
    return mesh
  }
  layer(0xd68b32,.032,.096)
  layer(0x532413,.026,.103)
  layer(0xffb72c,.009,.105)
  const extra = [layer(0x492011,.026,.104),layer(0xb4411d,.011,.109),layer(0xfff6de,.017,.098)]
  const bun = new T.Mesh(new T.SphereGeometry(.101,32,12,0,Math.PI*2,0,Math.PI/2),
    new T.MeshStandardMaterial({color:0xec9937}))
  bun.scale.y=.62
  burger.add(bun)
  const seedShape = new T.SphereGeometry(.003,6,4)
  const seedColor = new T.MeshStandardMaterial({color:0xffe7b1})
  for(let i=0;i<32;i++){
    const seed = new T.Mesh(seedShape,seedColor)
    const a=i*2.4, r=.082*Math.sqrt(i/32)
    seed.position.set(r*Math.cos(a),Math.sqrt(.101**2-r*r),r*Math.sin(a))
    seed.scale.set(1.55,.65,.75)
    seed.rotation.y=a
    bun.add(seed)
  }
  const panel = document.createElement('div')
  panel.id='gablesMeal'
  panel.hidden=true
  document.body.append(panel)
  let stage = 'walk', name:string = menu[0], bites=0, elapsed=0, reduced=false
  const seated = () => ['sit','eat','bite','done'].includes(stage)
  function display(title:string, actions:Record<string,()=>void>, detail='') {
    panel.replaceChildren()
    const heading=document.createElement('strong')
    heading.textContent=title
    panel.append(heading)
    if(detail) {
      const p=document.createElement('p')
      p.textContent=detail
      panel.append(p)
    }
    for(const [label,action] of Object.entries(actions)){
      const button=document.createElement('button')
      button.textContent=label
      button.onclick=action
      panel.append(button)
    }
  }
  function order(i:number) {
    name=menu[i]
    extra.forEach(m=>m.visible=i===0)
    bun.position.y=y-(i===0?0:.054)
    bites=0
    burger.scale.setScalar(1)
    burger.position.set(0,0,0)
    tray.visible=true
    tray.position.set(1.2,1.12,-5.65)
    stage='pickup'
    display(name,{'Pick up tray':()=>{
      stage='carry'
      display(name,{'Sit at booth':()=>{ stage='sit'; elapsed=0; panel.replaceChildren() }})
    }})
  }
  function showMenu(){
    stage='menu'
    display('BuffaLouie’s  •  Order at the counter',{
      'Becker Double Decker · $15.95':()=>order(0),
      'Mendoza Burger':()=>order(1),
      'Back':reset,
    },'Charlie Becker’s Double Decker pairs two smash burgers with a fried over-easy egg, crispy bacon, pepperjack and SouthernQ sauce.')
  }
  function reset(){
    stage='walk'
    tray.visible=false
    display('The Gables  •  114 S Indiana Ave',{'Go to counter':showMenu})
  }
  function eat(){
    stage='eat'
    display(name,{'Take a bite':()=>{stage='bite';elapsed=0;panel.replaceChildren()}},bites+' of 4 bites')
  }
  reset()
  return {
    scene:k.scene,
    allowed:(x:number,z:number)=>stage==='walk' && Math.abs(x)<4.6 && z>-5 && z<1.6 && k.clear(x,z),
    leave(){panel.hidden=true; reset(); people.leave()},
    update(dt:number,camera:T.PerspectiveCamera,still:boolean){
      panel.hidden=false
      people.update(dt,camera,still)
      reduced=still
      elapsed+=dt
      if(stage==='walk')return
      if(!seated()){
        const x=stage==='menu'?-.8:1.2
        camera.position.set(x,1.65,-4.5)
        camera.lookAt(x,stage==='menu'?1.45:1.12,-5.85)
        if(stage==='carry')tray.position.set(x,1.25,-5.22)
        return
      }
      const sit=stage==='sit'&&!reduced?Math.min(1,elapsed/.65):1
      tray.position.set(2.61,.81,-3.2)
      camera.position.set(1.78,1.65-.42*sit,-3.2)
      camera.lookAt(2.65,.95,-3.2)
      if(stage==='sit' && sit===1)eat()
      if(stage==='bite'){
        const t=Math.min(1,elapsed/(reduced ? .15 : .9))
        const lift=reduced?0:Math.sin(Math.PI*t)
        burger.position.set(-.59*lift,.31*lift,0)
        if(t===1){
          bites++
          burger.scale.setScalar(1 - bites / 4)
          if(bites<4)eat()
          else {
            stage='done'
            window.dispatchEvent(new Event('gables-meal'))
            display('Meal finished · Journal updated',{'Stand up':reset})
          }
        }
      }
    }
  }
}
