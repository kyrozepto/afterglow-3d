import {cel,ink,S} from './curves.js'
import {group,PI,tau} from './model.js'

const skin='b69db4',shade='876f94',slate='58679f',cloth='8fa1d5',hair='715773'
function slippers(root){
  const {shape,stroke,oval,finish}=cel(root,11)
  function wool(x,y,w,h,n,r){
    for(let j=0;j<n;j++){
      const a=j*tau/n
      oval(x+Math.cos(a)*w,y+Math.sin(a)*h,r+.85,r+.85,ink)
    }
    for(let j=0;j<n;j++){
      const a=j*tau/n
      oval(x+Math.cos(a)*w,y+Math.sin(a)*h,r,r,j%3?'9daee6':'92a4d9')
    }
  }
  oval(691,555,42,13,'4e3548',ink,.19)
  oval(691,551,41,12,'895f77',ink,.19)
  shape(skin,'M677 469 Q695 515 695 542 L681 543 Q673 541 665 544 Q658 547 668 550 L713 558 Q723 557 714 547 Q706 504 700 466Z')
  shape(shade,'M679 473 L701 472 L703 481 Q692 487 683 484Z',null)
  wool(701,548,25,8,19,5.7)
  wool(680,539,5.6,11,9,5.4)
  oval(654,603,48,16,'513745',ink,.18)
  oval(654,596,48,17,'8a6378',ink,.18)
  shape('b39ab7','M644 468 Q659 500 661 538 Q665 578 657 586 L646 586 C634 579 626 574 617 579 Q611 583 622 585 Q613 589 627 593 L638 599 Q671 610 686 603 L687 595 Q681 590 680 567 Q685 507 668 465Z')
  shape(shade,'M646 475 L669 476 L672 488 L651 488Z',null)
  stroke('M621 585 L626 585 M624 590 L628 590',ink,.84)
  wool(669,596,24,10,19,6.15)
  wool(639,586,6.7,14,12,6.7)
  oval(639,586,9,15,'9baee3')
  oval(634,578,3,3,'b1bfec')
  finish()
}
function clothes(root){
  const {shape,stroke,finish}=cel(root,16)
  shape('8397cf','M674 393 L710 392 L722 439 Q725 450 701 456 L668 442Z')
  shape('8b9fd5','M636 389 Q628 419 632 469 Q657 490 705 476 L691 396Z')
  shape('6174ad','M635 399 Q635 451 659 454 Q649 435 650 414Z',null)
  stroke('M636 410 Q646 439 655 448 M679 414 L692 457','515181',.95)
  shape('8698cf','M624 374 C626 401 643 406 657 410 L661 398 L665 414 Q690 418 716 398 Q722 392 717 375Z')
  shape(cloth,'M648 239 C636 244 630 255 636 285 L628 327 L625 368 Q620 378 643 386 Q695 408 720 370 L722 361 Q714 356 717 311 Q722 273 706 251Z')
  shape('7184bf','M715 289 Q710 350 695 375 L716 358Z',null)
  shape('687ab4','M696 316 Q710 336 677 351 L681 329Z',null)
  stroke('M642 375 L653 385 M663 389 L657 380 L664 374 L660 371 L668 361 L659 355 M641 360 L644 374',ink,3.5)
  stroke('M642 375 L653 385 M663 389 L657 380 L664 374 L660 371 L668 361 L659 355 M641 360 L644 374','a74e77',1.85)
  shape('94a6da','M648 235 C672 220 703 229 720 255 C726 264 723 282 711 288 Q698 286 681 270 Q665 249 648 270 L643 296 Q620 282 628 260 Q635 249 648 235Z')
  stroke('M638 283 L639 264 L643 258 M647 263 C675 252 675 257 683 269 M700 290 L684 321 M689 293 L688 310','474875',1)
  stroke('M635 278 L632 267 Q627 264 634 256','b6c5e6',1.6)
  shape(skin,'M606 307 Q596 303 591 307 L582 313 Q584 316 591 316 L598 320 L607 320Z')
  stroke('M589 315 L594 312 M595 318 L599 315',shade,.92)
  shape('8d9cd2','M627 318 Q605 305 602 311 Q596 330 607 341 L625 349Z')
  shape('91a4d9','M682 312 C657 271 645 276 644 298 Q641 309 622 315 Q609 319 621 347 Q622 371 676 361 Q682 360 682 345 L689 298',null)
  stroke('M682 312 C657 271 645 276 644 298 Q641 309 622 315 Q609 319 621 347 Q622 371 676 361 Q682 360 682 345 L689 298')
  shape('6577ae','M637 321 Q653 365 638 344 L636 329 L631 328Z',null)
  stroke('M624 330 L637 321 L645 348 M623 332 L628 350 M647 292 L643 303 M639 315 L638 329','474878',1)
  finish()
}
function portrait(root){
  const braid=cel(root,17,691,221)
  for(let j=0;j<3;j++){
    const a=696+j*9,b=222+j*14
    braid.oval(a,b,14-j,10,hair,ink,.72)
    braid.oval(a-4,b+2,7,8,'594665',null,.67)
  }
  braid.shape(hair,'M719 261 Q704 278 713 308 L717 299 L720 305 Q727 305 731 289 L731 302 Q745 292 730 274 Q740 278 741 289 Q747 277 727 265Z')
  braid.stroke('M722 276 Q712 286 718 298 M729 274 Q737 287 725 301','4b3757',.9)
  braid.oval(723,265,7,3.8,'8597c8',ink,-.29)
  braid.oval(724,264,2,1,'aab7e3')
  braid.finish()
  const head=group(root,656,235)
  const layer=group(head,-656,-235)
  const {shape,stroke,oval,finish}=cel(layer,19)
  shape(hair,'M606 202 Q584 188 601 166 Q581 170 582 148 Q586 166 611 154 Q628 147 627 141 Q600 132 620 106 Q612 127 637 137 L660 139 Q660 128 647 118 Q666 117 675 143 Q684 130 699 135 L686 146 Q706 143 719 159 Q734 165 745 153 Q740 171 716 170 Q731 173 734 181 L716 177 Q731 187 730 202 L714 190 L725 209 L717 206 Q730 219 717 229 L709 218 L706 233 L691 228 L682 232 L651 232 L643 224 L613 214Z')
  shape('56435f','M684 210 Q698 224 702 199 L710 213 L708 227 L686 230 L668 230Z',null)
  shape(skin,'M615 180 C606 201 618 218 616 225 L620 225 Q625 239 633 242 L655 235 L666 215 L669 180Z')
  shape('9d85a8','M614 185 L616 208 L621 202 L636 207 L656 217 L661 197Z',null)
  shape(skin,'M659 213 Q677 203 688 203 Q672 228 657 231Z')
  shape('81698d','M663 218 L681 207 L663 226Z',null)
  stroke('M666 220 Q671 211 681 208 M666 217 L669 220','534268',.86)
  shape(hair,'M604 200 Q591 184 610 164 L649 151 L686 175 L687 196 L665 211 Q667 237 650 253 Q658 229 643 205 L651 212 Q638 206 629 181 Q632 197 638 205 Q620 198 615 184 Q620 197 614 204 L609 197Z',null)
  stroke('M694 187 Q699 221 678 231 M671 190 L664 210 Q666 239 650 253 Q658 229 643 205 L651 212 Q638 206 629 181 Q632 197 638 205 Q620 198 615 184 Q620 197 614 204 L609 197 M607 197 Q602 178 616 167 M630 141 Q641 136 653 141 M692 184 L709 204')
  shape('59475e','M647 152 Q660 155 661 162 L677 155 L666 155 Q663 148 647 152Z',null)
  stroke('M621 167 Q628 159 644 159 M686 164 Q694 163 702 171','836b84',1.14)
  stroke('M636 227 L637 230 M640 226 L641 228 M644 225 L645 227','b57d8d',1.2)
  oval(621.3,225.6,.86,.69,'715676')
  finish()
  const eye=cel(layer,20,631,221)
  eye.shape('e2cfe1','M625 208 Q635 211 642 220 Q636 232 629 226Z',null)
  eye.oval(631.7,218.5,2.7,8.3,'3b2947',null,-.19)
  eye.oval(631,215,.84,1.74,'f6dce4')
  eye.stroke('M624 208 Q635 209 642 221',ink,2.1)
  eye.finish()
  return (t,up)=>{
    const blink=Math.max(...[2.54,5.25,8.87,12.22].map(x=>Math.exp(-((x-t)**2)*202)))
    eye.mesh.scale.y=1-blink*.97
    head.rotation.z=Math.sin(t*tau/7.542)*.008-up*.036
    head.position.y=235+1.2*Math.sin(t*tau/5.028)-up*1.75
    braid.mesh.rotation.z=.052*Math.sin(t*tau/3.771)-up*.14
  }
}

function stirring(root){
  const arm=cel(root,14,631,267)
  arm.shape(skin,'M611 247 Q590 237 584 233 Q574 228 563 235 L556 245 Q557 252 561 250 L563 252 Q569 258 576 251 L607 264Z')
  arm.shape('a185a5','M571 248 Q583 249 605 260 L602 264 L575 251 L563 254Z',null)
  arm.stroke('M563 250 L568 242 M567 252 L572 245 M574 250 Q578 245 580 239',shade,.97)
  arm.shape('889acf','M638 249 Q621 247 603 239 Q594 247 596 267 L602 277 L612 281 L632 285 L644 298 L650 264Z')
  arm.shape('5b6ba7','M610 243 Q618 277 623 270 Q627 260 620 246Z',null)
  arm.stroke('M609 244 Q608 267 615 279 M624 252 Q632 255 634 270','434475')
  arm.finish()
  const chopsticks=cel(root,15)
  const noodles=cel(root,13)
  const fore=cel(root,15.5,631,267)
  fore.shape('bda5bb','M564 238 Q574 233 579 235 Q584 236 581 241 L575 240 L563 246 Q560 243 564 238Z')
  fore.finish()
  return (t,up)=>{
    const phase=t*tau*10/15.084
    const a=up*.288+(1-up)*.063*Math.cos(phase)
    const dx=up*-5+(1-up)*Math.sin(phase)*5
    for(const piece of [arm,fore]){
      piece.mesh.rotation.z=a
      piece.mesh.position.x=631+dx
    }
    const wrist={x:631-60*Math.cos(a)+26*Math.sin(a)+dx,y:267-60*Math.sin(a)-26*Math.cos(a)}
    const x=536+9*Math.sin(phase)*(1-up)-up*6
    const y=289+(1-up)*Math.cos(phase)*4-55*up
    for(const side of [-1,1]){
      const p=[{x:x+side*2,y:y+side*1.15},wrist,{x:1.5*wrist.x-.5*x-side*1.8,y:1.5*wrist.y-.5*y-side*2.6}]
      chopsticks.stroke(p,'382c4e',3.1)
      chopsticks.stroke(p,'c29897',1.56)
    }
    chopsticks.finish()
    if(up>.015)for(let j=0;j<11;j++){
      const ps=[]
      for(let i=0;i<=20;i++){
        const k=i/20
        ps.push({x:x+j*1.21-6+Math.sin(t*4+k*5+j*.7)*k*1.3,y:y+(296-y)*k+2*Math.cos(j*.77)*(1-k)})
      }
      noodles.stroke(ps,'936456',2.1)
      noodles.stroke(ps,j%2?'f1c584':'ffe19e',1.32)
    }
    noodles.mesh.visible=up>.015
    noodles.finish()
  }
}
export function cook(root){
  slippers(root)
  const body=group(root,0,0)
  clothes(body)
  const nod=portrait(body), stir=stirring(body)
  return t=>{
    const up=S(2.79,4.32,t)*(1-S(5.17,5.84,t))
    body.position.y=.67*Math.sin(t*tau/5.028)
    nod(t,up)
    stir(t,up)
  }
}
