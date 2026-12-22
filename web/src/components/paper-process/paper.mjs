// Orthographic paper model. One unit of progress per phase, 0 through 6.
// Everything is drawn from local geometry, with no raster images or network requests.
const ink='#141a18', green='#baf750', moss='#78a932', ivory='#f6f6ed', gray='#abb3a9', mono='monospace'
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const smooth=v=>(v=clamp(v),v*v*(3-2*v))
const mix=(a,b,t)=>a+(b-a)*t
const deg=a=>a*Math.PI/180
const n=v=>+v.toFixed(3)
const times=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('')
const group=(s,t='',o=1,extra='')=>'<g transform="'+(t||'translate(0)')+'" opacity="'+n(clamp(o))+'" '+extra+'>'+s+'</g>'
const xy=(x,y)=>'translate('+n(x)+' '+n(y)+')'
const rot=v=>' rotate('+n(v)+')'
const sc=(a,b=a)=>' scale('+n(a)+' '+n(b)+')'
const line=(d,c=ink,w=2,extra='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>'
const shape=(d,c,extra='')=>'<path d="'+d+'" fill="'+c+'" '+extra+'/>'
const box=(x,y,w,h,r,c,stroke='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`
const dot=(x,y,r,c,s='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const txt=(x,y,s,str,c=ink,w=500,style='',font='Arial, sans-serif')=>`<text x="${x}" y="${y}" fill="${c}" font-family="${font}" font-size="${s}" font-weight="${w}" ${style}>${str}</text>`
const label=(x,y,s,str,c=ink,style='')=>txt(x,y,s,str,c,600,style,mono)
const dash=(d,c,w,len,v)=>line(d,c,w,`stroke-dasharray="${len}" stroke-dashoffset="${n(len*(1-v))}"`)
function mark(size,fold=1){
 const a=1-fold
 return group(
 group(shape('M-118 -86H-49L25 81H-44Z','#acde54')+shape('M-118 -86L-44 81L-51 -86Z','#d2ff81')+shape('M-49 -86L25 81H-44Z','#82b635'),xy(-a*44,-a*26)+rot(-27*a))+
 group(shape('M-44 81L31 -86H106L29 81Z',green)+shape('M31 -86H106L-44 81Z','#e0ff9e')+shape('M-44 81L106 -86L29 81Z','#a6e73c'),xy(a*48,-a*21)+rot(25*a))
 ,sc(size/224))
}
const grid=(w,h,step,c)=>times(Math.floor(w/step)+1,i=>line('M'+(step*i)+' 0v'+h,c,.75))+times(Math.floor(h/step)+1,i=>line('M0 '+step*i+'h'+w,c,.75))
const graphPaper=group(grid(252,280,14,'#dee2d7'),xy(-126,-136))
const pencil=shape('M0 0L37 -12H199V12H37Z','#d7b886')+shape('M0 0L13 -4V4Z',ink)+shape('M37 -12H193V12H37Z','#92bc42')+shape('M37 -12H193V-5H34Z','#e5ffa9')+shape('M34 -5H193V5H34L38 0Z',green)+box(185,-12,17,24,1,'#aeb6a2')+box(185,-9,17,5,1,'#f6f6ed')+shape('M202 -12H214Q222 -12 222 -5V5Q222 12 214 12H202Z','#333c38')
const noteShape='M-145 -155H104L145 -114V155H-145Z'
const bulb='M-26 42C-27 18 -60 9 -60 -28A60 60 0 0 1 60 -28C60 9 27 18 26 42Z'
const sketch=shape(bulb,'#dafa94')+line(bulb,ink,4)+line('M-13 42L-23 -14L-9 -5L0 -16L9 -5L23 -14L13 42',ink,3)+
 line('M-22 52H22M-19 62H19M-10 72H10',ink,5)+times(7,i=>group(line('M0 -102V-116',ink,3),rot(30*i-90)))+line('M-41 -32Q-38 -54 -20 -63',ivory,6)
const chart=times(4,i=>box(-92+45*i,49-[37,68,52,93][i],26,[37,68,52,93][i],2,i===3?'#9fda35':'#c7d0bf'))+line('M-99 51H94',ink,2)+line('M-91 -12L-36 -48L6 -31L73 -82M52 -82H73V-61',ink,4)
const lens=shape('M41 46L58 29L142 111Q150 120 138 132Q129 140 120 132Z','#303835')+line('M68 55L133 119',green,8)+dot(0,0,76,'#111814')+dot(0,0,69,'#d7ff84','#808c7d',3)+dot(0,0,62,'#edf8df')+group(chart,xy(0,15)+sc(.52))+line('M-55 -17Q-45 -48 -16 -55','white',5)
const paperStack=shape(noteShape,'#8b9584')+group(shape(noteShape,ivory),xy(0,-4))
const task=(x,y,title,index)=>group(box(0,0,194,69,4,'#00000030')+box(0,-5,194,69,4,index===1?green:ivory)+label(54,19,12,title)+line('M18 40H159M18 50H112','#667158',2),xy(x,y)+rot(8))
const siteTop=box(0,0,450,270,9,ivory)+box(0,0,450,30,8,'#d7dcd3')+box(0,20,450,10,0,'#d7dcd3')+
 times(3,i=>dot(15+11*i,15,3,'#788276'))+box(134,7,183,16,8,'#f7f9f4')+label(185,18,9,'vmakitec.tech',ink)+
 line('M20 82H428','#d6dacf',1.25)+group(mark(23),xy(33,57))+txt(52,62,13,'VMAKITEC',ink,700)+
 txt(234,61,11,'Work      Studio',ink,500)+box(342,43,87,27,5,green)+txt(355,60,11,'Contact  ↗',ink,700)
const siteHero=txt(21,148,59,'Make it',ink,600,'letter-spacing="-4"')+txt(21,202,59,'easy.',ink,600,'letter-spacing="-4"')+shape('M28 216Q80 210 146 216L144 221Q94 216 28 222Z',green)+box(25,234,96,5,2,'#b9c1b5')+box(127,234,53,5,2,'#d6dbd2')+
 box(248,96,181,154,5,'#202723')+group(mark(126),xy(343,173))
const wire=box(0,0,450,270,5,'#f5f6eb')+group(grid(450,270,15,'#dce4d6'))+
 line('M0 29H450M0 80H450','#7d8a7a',1.5)+times(3,i=>dot(15+11*i,15,3,'#71806e'))+
 box(20,45,94,19,1,'#ced6c8')+box(340,42,90,27,3,green)+
 line('M240 55H268M284 55H311','#566452',4)+box(21,105,184,25,1,'#39433d')+box(21,143,134,25,1,'#39433d')+
 line('M22 190H188M22 201H160M22 212H181','#84907e',4)+box(22,230,89,19,2,'#b5c3b2')+
 box(247,96,181,154,0,'#d4dbce','#596653',2)+line('M247 96L428 250M247 250L428 96','#596653',1.4)
const cursor=shape('M0 0L12 51L23 37L38 59L48 52L32 31L50 26Z',green,'stroke="#1b211d" stroke-width="3" stroke-linejoin="round"')
const code=box(0,0,450,270,8,'#212d27','#96aa91',1.5)+label(20,29,13,'&lt;/&gt;   BUILD',green)+
 times(9,i=>group(label(17,5,10,'0'+(i+1),'#93a497')+box(48+i%3*17,-3,26,6,2,i%3===0?green:'#a2bb99')+box(83+i%3*17,-3,40+18*(i%4),6,2,'#eef5e4'),xy(0,53+i*22)))
const keyboard=box(-252,0,504,103,6,'#b9c1b9','#e3e9e0',2)+times(4,j=>times(14,i=>box(-213+i*31,9+j*14,26,11,2,'#252b28')))+box(-71,69,142,29,3,'#bfc7bf','#8a9289',1)
const mobile=box(-3,-3,131,246,22,'#161a17','#879489',2)+box(2,2,121,236,19,ivory)+box(42,7,42,8,4,ink)+label(15,39,10,'VMAKITEC')+line('M95 31H108M95 36H108',ink,2)+txt(13,70,25,'Make it',ink,700,'letter-spacing="-1.6"')+txt(13,93,25,'easy.',ink,700,'letter-spacing="-1.6"')+box(13,105,99,88,4,ink)+group(mark(69),xy(64,148))+box(13,202,99,21,4,green)+txt(40,216,10,'Contact ↗',ink,700)
const ticks=times(4,i=>group(line('M0 13V0H13','#819181',1.4),[xy(43,30),xy(677,30)+rot(90),xy(677,440)+rot(180),xy(43,440)+rot(270)][i]))
const under=times(14,i=>`<ellipse cx="360" cy="404" rx="${147+i*7}" ry="${9+i*1.1}" fill="#050807" opacity=".055"/>`)
const ring=group('<ellipse rx="308" ry="104" fill="none" stroke="#94a68c" stroke-dasharray="3 8" opacity=".5"/>',xy(360,238)+rot(-18))
const key=(t,values)=>mix(values[Math.floor(t)],values[Math.min(6,Math.floor(t)+1)],smooth(t%1))
const col=(x,y,z)=>[x,y,z]
function plane(x,y,twist,pitch,scale=1,fold=0){
 // Two rotations of a rectangular panel around its hinge, then an in-plane rotation.
 const a=deg(twist),b=deg(pitch),c=deg(fold)
 const u=col(Math.cos(c),-Math.sin(b)*Math.sin(c),Math.cos(b)*Math.sin(c))
 const v=col(0,Math.cos(b),Math.sin(b))
 const axis=([i,j])=>[n(scale*(i*Math.cos(a)-j*Math.sin(a))),n(scale*(i*Math.sin(a)+j*Math.cos(a)))]
 return 'matrix('+[...axis(u),...axis(v),n(x),n(y)].join(' ')+')'
}
function shadow(x,y,sw=1){return group(under,xy(x,y)+sc(sw)+xy(-360,-404))}
export function drawing(progress){
 const t=clamp(progress,0,6)
 const phase=(a,b)=>smooth((t-a)/(b-a))
 const research=phase(.04,.91),design=phase(1.08,1.94),build=phase(2.02,2.92),test=phase(3.06,3.86),launch=phase(4.04,4.95),end=phase(5.04,5.95)
 const start=phase(1.22,1.67),explode=build-test
 const twist=key(t,[-10,-5,-5,-12,3,-3,0]),pitch=key(t,[17,20,15,41,10,6,0])
 const x=key(t,[338,320,354,356,352,321,360]),y=key(t,[218,226,232,227,218,203,217])
 const size=key(t,[1.08,1.02,1.04,.92,1,1,.45])
 const layer=(dx=0,dy=0)=>plane(x+dx,y+dy,twist,pitch,size)
 let s=group(ticks,'',.64)+group(ring,'',1-end)+shadow(358,415,.82+.24*design-.55*end)
 const a=deg(-215+t*51)
 s+=group(dot(308*Math.cos(a),104*Math.sin(a),5,green),xy(360,238)+rot(-18),1-end)
 if(t<1.91){
  s+=group(task(438,74,'AUDIENCE',1)+task(458,165,'WORKFLOW',2),xy(100*(1-research),0),research*(1-design))
  s+=group(group(paperStack,xy(-9,2)+rot(-6))+group(paperStack,xy(-5,1)+rot(-3)),layer(),1-start)
  let content=paperStack+graphPaper+shape('M104 -159L145 -118H104Z','#cbd2c4')+
   label(-119,-114,12,'VMK  /  0'+(t<.6?'1':'2'))+line('M-118 115H-31M-118 126H23','#87937d',3)+box(83,112,34,16,1,green)
  content+=group(sketch,xy(-13,7)+sc(.99-.2*research),1-research)+group(chart,xy(-8,4),research)
  content+=dash('M-92 91Q-22 78 81 90','#a2da39',6,189,1-research)
  s+=group(content,layer(),1-start)
  s+=group(pencil,xy(410+80*research,304-65*research)+rot(-51-16*research),1-phase(.14,.68))
  s+=group(lens,xy(477-100*research,134+80*research)+rot(-14+19*research)+sc(.65+.35*research),phase(.2,.79)*(1-phase(1.05,1.52)))
 }
 if(t>1.18 && t<5.96){
  const spread=phase(1.15,1.96),turn=84*(1-spread)
  const device=phase(4.08,4.8)
  let work=''
  if(explode>0)work+=group(group(code,xy(-225,-135)),layer(-56*explode,-85*explode),explode)
  if(t<2.85){
   let frame=wire
   if(spread<1){
    const half=(side)=>`<svg x="${side<0?-225:0}" y="-135" width="225" height="270" viewBox="${side<0?0:225} 0 225 270" overflow="hidden">${wire}</svg>`
    work+=group(half(-1),plane(x,y,twist,pitch,size,-turn),start)+group(half(1),plane(x,y,twist,pitch,size,turn),start)
   }else work+=group(group(frame,xy(-225,-135)),layer(),1-build)
   work+=group(line('M-225 -158H225M-225 -166V-151M225 -166V-151M-248 -135V135M-255 -135H-241M-255 135H-241',green,1.6)+label(-39,-168,13,'12 COLS',green),layer(),phase(1.66,1.98)*(1-build))
  }
  if(build>0){
   let screen=group(box(-237,-148,474,296,15,'#131613','#abb6ab',2)+dot(0,-142,2,'#a2aaa0'),'',device)
   screen+=group(box(0,6,450,270,9,'#8b968b')+siteTop,xy(-225,-135))
   work+=group(screen,layer(),build)
   const panel=group(box(0,0,450,190,5,'#e4f6cb',green,1.5),xy(-225,-49),explode)+group(siteHero,xy(-225,-135))
   work+=group(panel,layer(44*explode,72*explode),build)
  }
  if(t>4){
   const w=key(t,[0,0,0,0,0,1,0]),ax=deg(twist)
   const bx=x-147*Math.sin(ax)*Math.cos(deg(pitch)),by=y+147*Math.cos(ax)*Math.cos(deg(pitch))
   work+=group(group(box(-252,11,504,102,7,'#748078'),'',w)+keyboard,plane(bx,by,twist,86-20*device,size),device)
  }
  if(t>3.1&&t<4.6){
   const scan=phase(3.12,4.02)
   const quality=phase(3.15,3.57)*(1-phase(4.08,4.49))
   work+=group(line('M0 -143V143',green,3)+box(-6,-140,12,280,0,'#baf75044'),layer()+xy(-218+428*scan,0),quality)
   work+=group(times(3,i=>group(box(0,0,148,43,6,'#243329','#92ae82',1.25)+dot(22,21,11,green)+line('M17 21l4 4 7 -9',ink,2.5)+label(42,26,13,['LAYOUT','LINKS','MOBILE'][i],ivory),xy(0,52*i),phase(3.35+i*.2,3.56+i*.2))),xy(486,129+12*(1-test))+rot(4),quality)
  }
  work+=group(cursor,xy(507-64*build,290+28*build)+rot(-7),phase(1.65,1.98)*(1-phase(2.37,2.84)))
  work+=group(mobile,xy(478+60*(1-launch),145+60*(1-launch))+rot(6-12*end)+sc(.97),launch*(1-end))
  s+=group(work,xy(360,222)+sc(1-.65*end,1-.9*end)+xy(-360,-222),1-phase(5.21,5.75))
 }
 if(t>5.1){
  s+=group(mark(245,end),xy(365,215-48*end)+sc(.4+.6*end),phase(5.27,5.83))
  s+=group(txt(360,332,52,'VMAKITEC',ivory,700,'text-anchor="middle" letter-spacing="-2"')+label(361,369,19,'WE MAKE IT EASY',green,'text-anchor="middle" letter-spacing="3"'),xy(0,30*(1-end)),phase(5.48,5.98))
 }
 return s
}
export const stages=['Understand','Research','Design','Develop','Test','Deploy','Support']
