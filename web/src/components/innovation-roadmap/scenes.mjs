// Original axonometric miniatures. Height is Z, front faces point towards +Y.
const ink='#172422',edge='#354641',lime='#b8f466',sand='#ede8d7',snow='#fffef6',aqua='#79dbc9'
const grey=['#ecf0e6','#cdd7ca','#9cafa5'],dark=['#435752','#2e403c','#182b28'],apple=['#dcff96','#b8ef57','#80b841'],paper=[snow,'#eeefe5','#c9d4c8'],wood=['#f0c990','#d39c62','#a07043'],glass=['#c6e9dc','#70aba5','#396965']
const n=v=>Math.round(v*100)/100
const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('')
const pt=(x,y,z)=>[n(355+.99*(x-y)),n(295+.445*(x+y)-z)]
const pair=p=>p.join(' ')
const shift=(x,y)=>'translate('+n(x)+' '+n(y)+')'
const scale=x=>'scale('+n(x)+')'
const g=(s,t='',o=1)=>'<g transform="'+(t||'translate(0)')+'" opacity="'+n(o)+'">'+s+'</g>'
const poly=(points,c,s='none',w=.9)=>'<polygon points="'+points.map(pair).join(' ')+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
const path=(d,c,w=1,extra='')=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" d="'+d+'" '+extra+'/>'
const line=(p,c,w=1,other='')=>path('M'+p.map(pair).join('L'),c,w,other)
const rect=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
const oval=(x,y,a,b,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>'
const text=(x,y,s,t,c=ink,b=650,font='Inter,Arial,sans-serif')=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-weight="'+b+'" fill="'+c+'" font-family="'+font+'">'+t+'</text>'
function box(x,y,z,w,d,h,colors=grey,s='none'){
 const face=(v,i)=>poly(v.map(([a,b,c])=>pt(x+a,y+b,z+c)),colors[i],s)
 return face([[0,d,0],[w,d,0],[w,d,h],[0,d,h]],1)+face([[w,d,0],[w,0,0],[w,0,h],[w,d,h]],2)+face([[0,0,h],[w,0,h],[w,d,h],[0,d,h]],0)
}
function cyl(x,y,z,r,h,col){
 const [a,b]=pt(x,y,z+h),ry=r*.47
 return oval(a,b+h,r,ry,col[2])+rect(a-r,b,r*2,h,0,col[2])+rect(a-r*.82,b,r*1.15,h,0,col[1])+oval(a,b,r,ry,col[0])
}
function tree(x,y,height=58){
 const [a,b]=pt(x,y,0)
 return g(oval(5,0,23,8,'#81967855')+rect(-3,-37,6,37,1,'#66523d')+oval(0,-47,20,34,'#466540')+oval(-5,-50,16,31,'#799c4d')+oval(-8,-59,10,19,'#b2d777')+path('M0 -18V-50M0 -29L-8 -39M0 -36L7 -44','#4d683d',2),shift(a,b)+scale(height/80))
}
const check=(x,y,r=17)=>g(oval(0,0,r,r,lime)+path('M-7 0l5 5 10 -11',ink,3),shift(x,y))
const front=(x,y,z)=>shift(...pt(x,y,z))+' matrix(.99 .445 0 1 0 0)'
const side=(x,y,z)=>shift(...pt(x,y,z))+' matrix(.99 -.445 0 1 0 0)'
const plus=(c)=>rect(-5,-15,10,30,2,c)+rect(-15,-5,30,10,2,c)
function plaque(x,y,title,t,w=166){
 return g(rect(2,5,w,43,9,'#26352b1c')+rect(0,0,w,43,9,ink)+check(22,21,13)+text(44,27,15,title,snow),shift(x,y+18*(1-t)),t)
}
const base=oval(355,367,226,58,'#28382209')+oval(355,370,198,50,'#2838220d')+box(-140,-117,-23,280,234,17,dark)+box(-140,-117,-6,280,234,6,grey)+
 many(4,i=>line([pt(-140,-74+i*46,0),pt(140,-74+i*46,0)],'#dce2d8',1))+
 many(5,i=>line([pt(-98+i*49,-117,0),pt(-98+i*49,117,0)],'#dce2d8',1))
const facade=(x,y,z,k,w=26,h=39)=>many(k,i=>box(x+i*w,y,z,w-4,3,h,dark)+box(x+2+i*w,y+3,z+2,w-8,1,h-4,glass)+box(x+3+i*w,y+4,z+3,2,1,h-6,grey))
function clinic(p){
 let s=base+tree(-124,-80,88)+box(-110,-82,0,146,115,122,paper)+facade(-101,33,71,5)+facade(-101,33,10,5)+box(-115,-87,119,156,125,8,dark)+box(-107,-80,127,139,111,4,paper)
 s+=box(-87,-66,131,59,42,12,grey)+many(6,i=>box(-84+i*9,-61,143,5,30,1,dark))
 s+=box(19,-63,0,84,120,156,grey)+box(14,-68,156,94,130,7,paper)+box(30,57,0,61,3,54,dark)+facade(34,60,3,2,28,48)
 s+=g(rect(-26,-26,52,52,8,ink)+plus(lime),front(61,59,116))+box(8,40,57,105,43,7,apple)
 s+=many(4,i=>box(103,-48+i*23,58,2,11,77,glass))+tree(110,-77,91)+tree(-114,73,73)
 s+=box(16,65,0,87,24,6,paper)+box(18,85,0,86,13,3,paper)
 const van=box(-44,-16,8,81,35,28,paper)+box(-44,-16,36,52,35,13,paper)+box(9,-16,31,24,35,10,glass)+box(-43,19,15,76,2,5,apple)+box(-29,-3,49,19,9,5,apple)+g(plus(ink),front(-20,22,32)+' scale(.48)')+many(2,i=>g(oval(0,0,9,11,ink)+oval(0,0,4,6,grey[1]),front(-29+53*i,22,10)))
 s+=g(van,shift(...pt(-47-26*(1-p),80,0))+shift(-355,-295))
 return s+plaque(439,58,'Token #07',p,149)
}
function site(p){
 let s=base
 const a=-104,b=-64
 s+=box(a-5,b-5,0,30,30,159,['#f7d488','#c8944b','#b47739'])
 s+=many(5,i=>line([pt(a-5,b+25,4+32*i),pt(a+23,b+25,32+32*i),pt(a-5,b+25,32+32*i)],'#82542c',1.5))
 s+=box(-141,b-4,158,274,26,9,wood)+box(-141,b-6,167,32,30,14,dark)+box(a+1,b,167,15,15,28,wood)
 s+=line([pt(-140,b,176),pt(a+8,b,196),pt(132,b,167)],ink,2)+box(a+18,b-4,131,26,27,27,glass)
 s+=many(2,k=>box(-62,-60,k*49,166,133,8,grey)+many(3,j=>many(4,i=>box(-60+50*i,-55+58*j,8+k*49,9,9,41,paper))))
 s+=box(-62,-60,98,166,133,8,grey)+box(-57,-56,106,11,11,28,paper)+box(-56,58,106,11,11,28,paper)
 const z=137-23*p
 s+=line([pt(93,b,158),pt(93,b,z+9)],ink,2.4)+box(82,b-5,z,21,12,10,apple)
 const scan=-46+132*p
 s+=poly([pt(scan,-64,0),pt(scan,74,0),pt(scan,74,117),pt(scan,-64,117)],'#bbff5355',lime,2)
 s+=g(rect(-13,-59,26,57,10,ink)+oval(0,-45,9,9,'#718780')+oval(0,-45,6,6,'#0b1419')+oval(2,-47,2,2,snow)+rect(-4,-28,8,8,3,lime)+path('M0 -2v18m0 -3l-16 27m16 -27 16 27M0 13v34',ink,4),shift(...pt(63,98,40)))
 return s+plaque(459,42,'Frame review',p,167)
}
function villa(p){
 let s=base+tree(-117,-79,102)+tree(105,-91,114)
 const pool=box(-66,55,0,167,49,3,paper)+box(-60,60,3,155,39,1,['#6bc4c6','#399490','#348487'])
 s+=pool+many(4,i=>line([pt(-53,64+i*9,5),pt(70,64+i*9,5)],'#9ce0de',1.1))
 s+=box(-103,-78,0,190,108,9,grey)+box(-96,-70,9,179,92,56,dark)+facade(-91,22,9,6,28,53)+box(-106,-81,65,205,118,9,paper)
 s+=box(-76,-81,74,166,98,58,paper)+facade(-68,17,77,5,29,50)
 s+=many(9,i=>box(-98+5*i,30,4,3,4,61,wood))+many(8,i=>box(92,-73+i*11,73,5,5,57,wood))
 s+=box(-100,-89,132+30*(1-p),207,119,6,wood)+box(-103,-93,138+30*(1-p),214,125,9,paper)
 s+=box(-48,32,0,108,12,6,paper)+tree(-102,70,90)+tree(115,30,62)
 s+=g(many(7,i=>line([pt(-120+i*43,46,0),pt(-120+i*43,46,160)],'#5f8e69',1.6))+many(4,i=>line([pt(-120,46,5+i*50),pt(140,46,5+i*50)],'#5f8e69',1.6)), '',1-p)
 return s+plaque(446,72,'3D walkthrough',p,186)
}
function water(p){
 let s=base+tree(-128,-73,95)+tree(102,-90,81)
 const tank=(x,y,h,f)=>cyl(x,y,0,60,h,grey)+cyl(x,y,h,53,3,['#69caba','#5eb0a7','#267a75'])+
  g(rect(-10,10,20,h-26,7,ink)+rect(-6,14+(h-34)*(1-f),12,(h-34)*f,4,aqua)+many(4,i=>line([[15,19+19*i],[24,19+19*i]],'#58756e',2)),shift(...pt(x,y+59,h-7)))
 s+=tank(-67,-41,112,.4+p*.52)+tank(55,-38,141,.3+p*.6)
 s+=line([pt(-67,-38,118),pt(-67,-38,169),pt(55,-38,169),pt(55,-38,148)],ink,12)+line([pt(-67,-38,118),pt(-67,-38,169),pt(55,-38,169),pt(55,-38,148)],aqua,4,'stroke-dasharray="6 12" stroke-dashoffset="'+n(-128*p)+'"')
 s+=box(-101,64,1,173,25,13,dark)+box(-92,65,14,151,20,39,paper)+g(rect(0,0,83,26,5,ink)+path('M8 14L21 13 26 6 31 19 40 12H73',lime,2.4),front(-72,86,47))
 s+=cyl(95,68,0,24,49,glass)+cyl(95,68,49,25,6,apple)
 return s+plaque(453,54,'Sample logged',p,178)
}
function billing(p){
 let s=base+box(-89,-71,0,166,120,64,dark)+box(-93,-74,63,174,127,11,grey)
 s+=box(-70,-37,74,131,20,2,dark)+box(-57,-24,75,106,5,5,grey)
 const h=95+67*p
 s+=g(rect(0,0,106,h,1,snow)+text(11,23,12,'RECEIPT',ink,750)+many(4,i=>path('M12 '+(36+i*10)+'h'+(62+i%2*18),'#91a298',3))+(p>.25?g(many(22,i=>rect(12+i*3.7,h-38,1+i%3,21,0,ink)),'',Math.min(1,(p-.25)*3)):'')+path('M0 1h106','#bdd982',4),front(-57,-19,h+76))
 s+=g(rect(0,0,137,41,6,'#14201c')+text(9,26,13,'MultoBill',snow)+oval(118,20,5,5,lime),front(-76,50,56))
 s+=box(-103,63,0,82,39,14,grey)+many(6,i=>box(-99+i*13,71,14,9,21,4,i===5?apple:dark))
 s+=box(87,-30,0,41,75,38,wood)+box(100,-30,38,10,75,1,grey)
 s+=g(rect(-36,0,72,97,8,ink)+rect(-29,6,58,67,3,'#d4e3d7')+many(11,i=>rect(-24+i*4.5,21,2+i%2,27,0,ink))+line([[-30,17+44*p],[30,17+44*p]],'#599b29',3)+oval(0,85,5,5,lime),front(95,94,97))
 return s+plaque(452,88,'Bill created',p,147)
}
function watch(p){
 const marks=many(48,i=>g(path('M0 -104v'+(i%4===0?10:4),'#95a698',i%4===0?2.6:1.3),'rotate('+7.5*i+')'))
 const pulse='M-83 35H-57L-50 25L-40 45L-29 9L-19 57L-9 35H8L14 29L22 38L32 11L39 55L47 35H83'
 const band=rect(-67,-188,134,376,39,'#637369')+rect(-62,-188,124,376,39,ink)+many(12,i=>path('M-54 '+(i<6?-164+i*7:128+(i-6)*7)+'h108','#42564a',2))
 let s=base+box(-72,-44,1,145,73,38,dark)+box(-49,-43,39,97,42,64,grey)
 s+=g(rect(-8,-8,159,270,23,edge)+rect(-4,-4,151,262,20,'#15201e')+rect(3,3,137,248,14,'#f4f7ed')+rect(52,8,42,8,4,ink)+text(15,45,20,'MindTwin')+text(15,67,10,'SAMPLE DATA',edge)+many(14,i=>{const h=17+Math.pow(Math.sin(i*.4+p*2),2)*48;return rect(16+i*8,146-h,5,h,2,i>9?'#83b92a':'#3c7c6b')})+text(16,181,16,'Heart rate')+text(16,218,33,'76')+text(65,218,17,'bpm'),shift(451,113)+' rotate(7 70 124)')
 s+=g(band+rect(109,-52,19,44,8,'#758279')+oval(0,0,122,122,'#82938a')+oval(0,0,118,118,'#374941')+oval(0,0,113,113,'#0c1514')+marks+text(-45,-58,16,'MINDTWIN',lime)+text(-66,-2,60,'76',snow)+text(6,-6,18,'bpm',lime)+path(pulse,'#3a514a',3)+path(pulse,lime,4,'stroke-dasharray="370" stroke-dashoffset="'+n(320*(1-p))+'"')+text(-36,78,11,'HEART RATE',snow),shift(273,215)+' rotate(-12)')
 return s
}
const scenes=[clinic,site,villa,water,billing,watch]
export function scene(index,phase=.8){
 const p=Math.min(1,Math.max(0,phase))
 return scenes[index](p)
}
