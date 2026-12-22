import {createRoot} from 'react-dom/client'
import TextAnimation from './scroll-text'
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.querySelectorAll('main h2:not(.showroom h2)').forEach(title=>{
  if(title.getBoundingClientRect().bottom<0)return
  const lines=Array.from(title.childNodes).map(n=>({italic:n.nodeName==='EM',text:n.textContent.trim()})).filter(l=>l.text)
  const variants={hidden:{opacity:0,y:'80%'},visible:{opacity:1,y:0,transition:{duration:.8,ease:[.22,.75,.19,1]}}}
  createRoot(title).render(<>{lines.map((l,i)=><TextAnimation key={i} as={l.italic?'em':'span'} text={l.text} variants={{...variants,visible:{...variants.visible,transition:{...variants.visible.transition,delay:i*.1}}}} viewport={{once:true,amount:.15}} lineAnime />)}</>)
 })
}
