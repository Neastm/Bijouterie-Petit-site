const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const hero=$('#accueil'),tabs=all('.tabs button'),photos=all('.scene')
const chapters=[
 ['Bijoutier','& horloger','Explorer les vitrines','vitrines'],
 ['Pierres','de couleur','Découvrir la joaillerie','joaillerie'],
 ['L’art','du temps','Découvrir les montres','horlogerie'],
 ['Le geste','juste','Découvrir l’atelier','atelier']
]
let index=0,request=0,start
const motion=()=>window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches
async function select(n){
 const id=++request
 elapsed=0
 index=(n+4)%4
 const photo=photos[index]
 if(!photo.src)photo.src=photo.dataset.src
 try{await photo.decode()}catch{}
 if(request!==id)return
 photos.forEach((p,i)=>{
  p.classList.toggle('active',i===index)
  p.setAttribute('aria-hidden',i!==index)
  tabs[i].setAttribute('aria-pressed',i===index)
 })
 const [title,end,link,hash]=chapters[index]
 $('.scene-title').firstChild.nodeValue=title+' '
 $('.scene-title em').textContent=end
 $('#discover .action-label').textContent=link
 $('#discover').href='#'+hash
 if(motion())$('.copy>div').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:540,easing:'cubic-bezier(.22,.75,.19,1)'})
}


hero.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key))select(index+(e.key==='ArrowRight'?1:-1))}
let blockHeroClick=false
const gestureAxis=(x,y)=>Math.hypot(x,y)<9?'':Math.abs(x)>1.45*Math.abs(y)?'x':'y'
hero.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 blockHeroClick=false
 start={x:e.clientX,y:e.clientY,id:e.pointerId,axis:''}
})
hero.addEventListener('pointermove',e=>{
 if(!start||start.id!==e.pointerId)return
 const dx=e.clientX-start.x
 start.axis ||= gestureAxis(dx,e.clientY-start.y)
 if(start.axis!=='x')return
 blockHeroClick=true
 hero.setPointerCapture(e.pointerId)
 const next=photos[(index+(dx<0?1:3))%4]
 for(const p of photos){
 p.style.transition='none'
 p.style.opacity=p===next?'1':p===photos[index]?'1':'0'
 p.style.transform='translate3d('+(p===next?dx-Math.sign(dx||1)*hero.clientWidth:dx)+'px,0,0)'
 }
})
function releaseHero(e){
 if(!start||start.id!==e.pointerId)return
 const dx=e.clientX-start.x
 if(start.axis==='x'){
 const advance=e.type==='pointerup'&&Math.abs(dx)>Math.min(54,hero.clientWidth*.11)
 const outgoing=photos[index]
 const incoming=photos[(index+(dx<0?1:3))%4]
 for(const p of photos){
 p.style.transition=motion()?'transform .38s cubic-bezier(.22,.7,.25,1),opacity .38s':'none'
 p.style.removeProperty('opacity')
 const x=advance&&p===outgoing?Math.sign(dx)*100:!advance&&p===incoming?-Math.sign(dx)*100:0
 p.style.transform='translate3d('+x+'%,0,0)'
 const target=p.style.transform
 setTimeout(()=>{if(p.style.transform===target&&!start){p.style.removeProperty('transition');p.style.removeProperty('transform')}},410)
 }
 if(advance){paused=false;select(index+(dx<0?1:-1))}
 }
 start=null
}
window.addEventListener('pointerup',releaseHero)
window.addEventListener('pointercancel',releaseHero)
hero.addEventListener('click',e=>{if(blockHeroClick&&e.detail){e.preventDefault();e.stopPropagation()}},true)
const root=document.body,room=$('.showroom')
let elapsed=0,last=0,ready=false,paused=false,visible=true
tabs.forEach((b,i)=>{
 b.setAttribute('aria-label',b.textContent)
 b.textContent=''
 b.onclick=()=>{paused=i===index?!paused:false;if(i!==index)select(i)}
})
function play(now){
 if(visible&&!paused&&!document.hidden&&!start&&!$('dialog[open]')&&motion()&&!hero.matches(':has(:focus-visible)')){
 elapsed+=Math.min(100,now-last)
 if(elapsed>=6000)select(index+1)
 }
 last=now
 tabs.forEach((b,i)=>b.style.setProperty('--fill',i===index?(motion()?elapsed/6000:1):i<index?1:0))
 if(visible)requestAnimationFrame(play)
}
async function welcome(){
 try{await photos[0].decode()}catch{}
 const delay=root.classList.contains('waiting')&&motion()?920:0
 root.classList.add('polish')
 setTimeout(()=>{
 root.classList.remove('waiting')
 if(delay&&visible)$('#discover').classList.add('arrive')
 photos.slice(1).forEach(p=>p.src=p.dataset.src)
 setTimeout(()=>{ready=true;if(visible)requestAnimationFrame(play)},delay?760:0)
 },delay)
}
window.addEventListener('load',welcome,{once:true})
all('a[href="#accueil"]').forEach(a=>a.addEventListener('click',e=>{
 e.preventDefault()
 history.replaceState(null,'','#accueil')
 window.scrollTo({top:0,behavior:motion()?'smooth':'instant'})
}))

const dock=$('.dock'),bar=$('header')
let pivot=window.scrollY
function expandBar(){
 bar.classList.remove('compact')
 pivot=window.scrollY
}
bar.addEventListener('click',e=>{
 if(!bar.classList.contains('compact'))return
 if(e.target.closest('.logo')){e.preventDefault();e.stopPropagation()}
 expandBar()
},true)
bar.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))expandBar()})
// Keep Safari's collapsing chrome from moving the next section during a swipe.
let heroHeight=hero.offsetHeight, lastWidth=innerWidth, pending=false
const touchScreen=matchMedia('(hover:none) and (pointer:coarse)')
function measureHero(){
 if(touchScreen.matches&&scrollY>0&&innerWidth===lastWidth)return
 lastWidth=innerWidth
 hero.style.removeProperty('height')
 heroHeight=hero.offsetHeight
 if(touchScreen.matches)hero.style.height=heroHeight+'px'
}
measureHero()
function header(){
 pending=false
 const h=heroHeight,top=-scrollY
 const y=Math.max(0,scrollY)
 bar.classList.toggle('solid',y>45)
 if(y<55||y<pivot-11)expandBar()
 else if(y>82&&y>pivot+22&&!$('dialog[open]')){
  bar.classList.add('compact')
  pivot=y
 }
 dock.classList.toggle('show',top+h<=76)
 const was=visible
 visible=y<h*.06
 if(ready&&visible&&!was){last=performance.now();requestAnimationFrame(play)}

}
header()
function queueHeader(){if(!pending){pending=true;requestAnimationFrame(header)}}
addEventListener('resize',()=>{measureHero();queueHeader()})
addEventListener('scroll',queueHeader,{passive:true})
addEventListener('scrollend',()=>{if(scrollY<=0&&touchScreen.matches)measureHero()})
all('[data-open]').forEach(b=>b.onclick=()=>{
 $('dialog[open]')?.close()
 const d=document.getElementById(b.dataset.open)
 d.showModal()
 if(motion())gsap.fromTo(d,{opacity:0,x:d.id==='menu'?-60:0},{opacity:1,x:0,duration:.4})
})
all('dialog').forEach(d=>d.onclick=e=>{
 const r=d.getBoundingClientRect()
 if(e.target.closest('.close,dialog a')||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
})
if(motion()){
 const obs=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(!e.isIntersecting)return
 obs.unobserve(e.target)
 e.target.classList.remove('pre-enter')
 }),{threshold:.08})
 all('#maison .album,.duo .frame,#atelier .frame,figure').forEach(el=>{
  if(el.getBoundingClientRect().top<innerHeight)return
  el.classList.add('pre-enter')
  obs.observe(el)
 })
}
const stock=[
 [
  "herbelin",
  "Herbelin",
  "Montres",
  "Cadran ivoire et cuir cognac",
  "none"
 ],
 [
  "pierres",
  "Pierres de couleur",
  "Bijoux",
  "Bagues et pendentifs",
  "none"
 ],
 [
  "tissot",
  "Tissot",
  "Montres",
  "Chronographe à aiguille jaune",
  "none"
 ],
 [
  "perles",
  "Perles",
  "Bijoux",
  "Pendentifs et colliers",
  "none"
 ],
 [
  "seiko",
  "Seiko",
  "Montres",
  "Cadran bleu à cœur ouvert",
  "none"
 ],
 [
  "eclat",
  "Joaillerie",
  "Bijoux",
  "Bagues et colliers",
  "none"
 ],
 [
  "jourdan",
  "Jourdan",
  "Bijoux",
  "Bracelets et bijoux pour homme",
  "none"
 ],
 [
  "marcello",
  "Marcello Pane",
  "Bijoux",
  "Mailles et bijoux dorés",
  "none"
 ],
 [
  "agatha",
  "Agatha",
  "Bijoux",
  "Bracelets et boucles d’oreilles",
  "none"
 ],
 [
  "satellite",
  "Satellite",
  "Bijoux",
  "Colliers et détails colorés",
  "none"
 ]
]
const items=stock
function enlarge(i){
 const [file,name,,desc,fx]=items[i]
 $('#viewer img').style.filter=fx
 $('#viewer img').src='media/'+file+'.webp'
 $('#viewer img').alt=desc
 $('#viewer p').textContent=name
 $('#viewer').showModal()
}
 $('.track').innerHTML=items.map(([file,name,,desc,fx])=>`<div class="slide"><button class="plate" aria-label="Agrandir la vitrine ${name}"><span class="glass"><img style="filter:${fx}" decoding="async" loading="lazy" src="media/${file}.webp" alt="${desc}" draggable="false"></span></button></div>`).join('')
const choice=new URLSearchParams(location.search).get('cadre')
if(['chene','ebene'].includes(choice))room.dataset.cadre=choice
const viewport=$('.viewport')
// One compositor animation, with complete frames on either side of the loop.
const track=viewport.querySelector('.track'), originals=[...track.children]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let inside=false,held=false,drag=null,holdTimer,skipClick=false
let belt,step=0,viewWidth=0,captionTimer,focused=false
function duplicate(index){
 const copy=originals[(index%items.length+items.length)%items.length].cloneNode(true)
 copy.setAttribute('aria-hidden','true')
 copy.firstElementChild.tabIndex=-1
 return copy
}
function position(){
 return ((belt?.currentTime||0)/step||0)%items.length
}
function syncCaption(){
 clearTimeout(captionTimer)
 const at=position()
 changeTitle(Math.round(at)%items.length)
 if(belt.playState==='running')captionTimer=setTimeout(syncCaption,Math.max(32,(Math.floor(at+.5)+.5-at)*step+12))
}
function runRail(){
 if(!belt)return
 const playing=inside&&!held&&!focused&&!reduced.matches&&!document.hidden&&!$('dialog[open]')
 if(playing&&belt.playState!=='running')belt.play()
 if(!playing&&belt.playState!=='paused')belt.pause()
 syncCaption()
}
function layoutRail(){
 const width=viewport.clientWidth, size=originals[0].getBoundingClientRect().width
 if(!size||!width||width===viewWidth&&Math.abs(size-step*.096)<.01)return
 const at=position()
 viewWidth=width
 step=size/.096
 const extra=Math.ceil(width/(2*size))+1
 track.querySelectorAll('[aria-hidden="true"].slide').forEach(el=>el.remove())
 for(let i=0;i<extra;i++){
  track.prepend(duplicate(-i-1))
  track.append(duplicate(i))
 }
 const start=(width-size)/2-extra*size
 const frame=x=>({transform:'translate3d('+x+'px,0,0)'})
 belt?.cancel()
 belt=track.animate([frame(start),frame(start-size*items.length)],{
  duration:step*items.length,iterations:Infinity,easing:'linear'
 })
 belt.currentTime=at*step
 runRail()
}
function freezeRail(){
 held=true
 skipClick=true
 runRail()
}
viewport.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 skipClick=false
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,axis:''}
 holdTimer=setTimeout(freezeRail,210)
})
viewport.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 drag.axis ||= gestureAxis(e.clientX-drag.x,e.clientY-drag.y)
 if(!drag.axis)return
 clearTimeout(holdTimer)
 if(drag.axis==='y'){skipClick=true;releaseRail(e);return}
 skipClick=true
})
function releaseRail(e){
 if(!drag||drag.id!==e.pointerId)return
 clearTimeout(holdTimer)
 drag=null
 if(held){held=false;runRail()}
}
window.addEventListener('pointerup',releaseRail)
window.addEventListener('pointercancel',releaseRail)
viewport.addEventListener('contextmenu',e=>{if(held)e.preventDefault()})
const title=$('.showroom h2')
let word=title.firstElementChild
function changeTitle(i){
 const label=items[i][1]
 if(word.textContent===label)return
 if(!motion()){title.textContent='';word=document.createElement('span');word.textContent=label;title.append(word);return}
 const old=word
 old.setAttribute('aria-hidden','true')
 word=document.createElement('span')
 word.textContent=label
 gsap.set(word,{opacity:0})
 title.append(word)
 gsap.killTweensOf(old)
 gsap.to(old,{yPercent:-21,opacity:0,duration:.32,ease:'sine.inOut',overwrite:true,onComplete:()=>old.remove()})
 gsap.fromTo(word,{yPercent:25,opacity:0},{yPercent:0,opacity:1,delay:.14,duration:.56,ease:'power2.out'})
}
originals.forEach((slide,i)=>slide.dataset.index=i)
layoutRail()
const sizing=new ResizeObserver(layoutRail)
sizing.observe(viewport)
sizing.observe(originals[0])
new IntersectionObserver(([e])=>{inside=e.isIntersecting;runRail()},{rootMargin:'180px 0px'}).observe(viewport)
reduced.addEventListener('change',runRail)
viewport.addEventListener('focusin',e=>{
 if(!e.target.matches(':focus-visible'))return
 focused=true
 belt.currentTime=Number(e.target.closest('.slide').dataset.index)*step
 runRail()
})
viewport.addEventListener('focusout',()=>{focused=false;runRail()})
viewport.addEventListener('click',e=>{
 const slide=e.target.closest('.slide')
 if(!slide||e.detail&&skipClick)return
 enlarge(Number(slide.dataset.index))
})
all('dialog').forEach(d=>new MutationObserver(runRail).observe(d,{attributes:true,attributeFilter:['open']}))
document.addEventListener('visibilitychange',runRail)
const brands=$('.brands')
for(let i=0;i<3;i++){
 const copy=brands.firstElementChild.cloneNode(true)
 copy.setAttribute('aria-hidden','true')
 brands.append(copy)
}
const bounds=[[0,0],[950,1200]],center=[475,600]
const map=L.map('map',{crs:L.CRS.Simple,minZoom:-2,maxZoom:2,zoomSnap:.25,maxBounds:bounds,maxBoundsViscosity:1,scrollWheelZoom:false,zoomControl:false,attributionControl:false})
L.control.zoom({zoomInTitle:'Agrandir le plan',zoomOutTitle:'Réduire le plan'}).addTo(map)
L.imageOverlay('media/centre.svg',bounds).addTo(map)
function reset(){
 map.invalidateSize()
 const z=Math.ceil(Math.log2(Math.max(map.getSize().x/1200,map.getSize().y/950))*4)/4
 map.setMinZoom(z);map.setView(center,Math.max(z,map.getSize().x<420?0:.25),{animate:false})
}
reset()
L.marker(center,{icon:L.divIcon({className:'shop',html:'<div class="pin"><span>Petit</span></div>',iconSize:[74,46],iconAnchor:[37,46],popupAnchor:[0,-43]}),title:'Bijouterie Petit'}).addTo(map).bindPopup('<strong>Bijouterie Petit</strong><br>18 rue Saint-Vincent, Alès<br><a href="'+$('.route').href+'">Itinéraire à pied</a>')
$('.reset').onclick=reset
let mapWidth=innerWidth
window.addEventListener('resize',()=>{if(innerWidth!==mapWidth){mapWidth=innerWidth;reset()}})

$('#chrono').onclick=()=>enlarge(stock.findIndex(x=>x[0]==='tissot'))

all('.travel button').forEach(button=>button.onclick=()=>{
 all('.travel button').forEach(b=>b.setAttribute('aria-pressed',b===button))
 all('.trip').forEach(p=>p.hidden=p.id!==button.getAttribute('aria-controls'))
 map.closePopup();reset()
})
