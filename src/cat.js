import {cel,S} from './curves.js'
import {PI,tau} from './model.js'

const cream='d5ccdb',patch='9c94ae',blue='6375ad',line='443654',shade='383550'
const pose=(a,b,t)=>{
  let j=0
  const vals=b.match(/-?\d+/g)
  return a.replace(/-?\d+/g,n=>Number(n)*(1-t)+Number(vals[j++])*t)
}
function ears(g,shadow){
  const c=shadow?shade:cream,st=shadow?null:line
  const {shape,oval,stroke,finish}=cel(g,shadow?9:33,745,617)
  shape(c,'M723 595 Q725 590 729 586 L726 576 Q736 575 745 583 Q757 583 763 593 L781 594 Q781 601 768 611 Q767 620 762 626 Q748 635 729 626 L716 617 L723 615 Q716 605 723 595Z',st,.86)
  if(!shadow){
    shape(patch,'M728 577 Q737 575 745 583 Q755 583 763 593 C772 624 734 617 730 608 C726 601 730 595 733 590Z',null)
    shape('b09eba','M767 597 L776 596 L768 605Z',null)
    stroke('M728 585 L733 590 M718 614 L711 614 M719 617 L711 619',line,.8)
    oval(721.8,605,1.4,2,'574564')
  }
  return finish()
}

export function cat(g){
  const body=cel(g,31), shadow=cel(g,8)
  const head=ears(g,false),headShade=ears(g,true)
  const tail=cel(g,32), castTail=cel(g,8.5)
  shadow.mesh.position.set(46,2,0)
  shadow.mesh.material.opacity=1
  headShade.material.opacity=1
  return t=>{
    const stand=S(3.02,4.56,t)*(1-S(10.62,12.31,t))
    const look=S(2.58,3.95,t)*(1-S(11.26,12.58,t))
    const breath=Math.sin(t*tau/3.771)
    const tilt=.025*Math.sin(t*tau/5.028)
    head.position.set(745-30*look,617-18*look+breath,0)
    head.rotation.z=-.69*look+tilt
    headShade.position.set(head.position.x+58,head.position.y+13,0)
    headShade.rotation.z=head.rotation.z+.071
    const morph=(a,b)=>pose(a,b,stand)
    const back=morph(
      'M726 609 C702 624 704 668 717 680 Q705 708 742 703 C776 714 781 684 772 655 Q776 631 759 613 Q746 597 726 609Z',
      'M704 594 C678 608 700 634 710 649 Q745 667 751 668 C781 665 792 640 765 618 Q750 604 724 601 Q718 584 704 594Z')
    shadow.shape(shade,back,null)
    shadow.oval(745,687-6*stand,31,12+stand*5,shade)
    shadow.finish()
    body.shape(blue,morph(
      'M768 645 Q791 648 785 683 Q782 698 766 698 Q757 661 768 645Z',
      'M762 632 Q789 638 778 680 Q774 698 762 687 Q775 678 751 658Z'),line)
    if(stand>.015){
      body.shape(cream,morph('M713 641 Q714 653 715 671 Q728 679 730 665 L741 641Z','M696 613 Q696 634 709 671 Q715 679 721 670 L721 627Z'),line)
      body.shape(cream,morph('M737 654 Q732 675 729 693 Q732 702 740 701 Q765 694 765 662Z','M715 643 Q726 676 727 696 Q729 704 737 702 Q759 694 768 648Z'),line)
    }
    body.shape(cream,back,line,.86)
    body.shape(cream,morph('M727 671 L729 694 L755 695 L762 668Z','M714 630 L727 671 L752 679 L766 639Z'),null)
    body.oval(741-2*stand,663-44*stand+breath*.76,15+5*stand,26-16*stand,patch,null,-.46+.7*stand)
    if(stand>.1)body.oval(731,660-44*stand,10*stand,9*stand,patch)
    body.finish()

    const s=S(3.0,4.3,t)*(1-S(10.9,12.22,t))
    const curve=[]
    for(let j=0;j<=30;j++){
      const f=j/30
      const u=.52*f+1.38*f*f
      const x=752+49*Math.sin(u)+4*f*breath
      const y=690+16*Math.sin(1.92*u)+5*Math.cos(f*PI)
      const a=t*2.06-1.45*f-.65
      const dx=758+76*f-15*f*f*Math.sin(a)
      const dy=644+Math.sin(a)*56*Math.pow(f,1.48)+f*7
      curve.push({x:x+(dx-x)*s,y:y+(dy-y)*s})
    }
    const tip=curve[curve.length-1]
    const width=u=>12.6-4*u
    tail.stroke(curve,line,u=>width(u)+1.8)
    tail.oval(tip.x,tip.y,5.1,5.1,line)
    tail.stroke(curve,cream,width)
    tail.oval(tip.x,tip.y,4.23,4.23,cream)
    tail.stroke(curve.slice(19),patch,u=>9.5-u)
    tail.oval(tip.x,tip.y,4.32,4.32,patch)
    tail.finish()
    const cast=curve.map(({x,y},i)=>({x:x+16+21*s,y:y-9-10*Math.cos(i/30*PI)*s}))
    castTail.stroke(cast,shade,u=>width(u)+1)
    castTail.oval(cast[30].x,cast[30].y,4.8,4.8,shade)
    castTail.finish()
  }
}
