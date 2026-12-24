// Vector scenes in a 1000 × 660 view box. The device screens are presentation
// layouts made with the studio's source assets. Override with fresh captures.
const rect=(x,y,w,h,r,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`
const text=(x,y,size,color,words,weight=500,extra='')=>`<text x="${x}" y="${y}" fill="${color}" font-family="Inter, Arial, sans-serif" font-size="${size}" font-weight="${weight}" ${extra}>${words}</text>`
const path=(d,stroke,width,extra='')=>`<path fill="none" d="${d}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`
const pic=(file,x,y,w,h)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="${file}" preserveAspectRatio="xMidYMid slice"/>`
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const grad=(id,colors,vertical=false)=>`<linearGradient id="${id}" x2="${vertical?0:1}" y2="${vertical?1:0}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const metal='url(#metal)',rim='url(#rim)',ink='#121615',white='#ffffff',lime='#B7F34A',blue='#145af6',navy='#142B4A'
const defs=`<defs>
${grad('metal',['#323638','#bfc3c3','#656866','#242827','#434744','#b3b5b3','#1e2221'])}
${grad('rim',['#f7f9fa','#a5aaac','#53575a','#303436'],true)}
${grad('lens',['#010311','#26394c','#111329','#020914','#27384a'],true)}
${grad('casing',['#080b0c','#343739','#171a19','#0e1110','#1b201f','#070908'])}
${grad('strap',['#222922','#434a43','#1e251e','#161c17'])}
<radialGradient id="shade"><stop stop-color="#192019" stop-opacity=".28"/><stop offset="1" stop-color="#192019" stop-opacity="0"/></radialGradient>
<radialGradient id="dial" cx=".35" cy=".18" r=".85"><stop stop-color="#323b32"/><stop offset="1" stop-color="#080c0b"/></radialGradient>
<clipPath id="phoneclip"><rect width="192" height="395" rx="25"/></clipPath>
<clipPath id="display"><rect width="642" height="395" rx="5"/></clipPath>
<clipPath id="inscreen"><rect width="510" height="286" rx="6"/></clipPath>
</defs>`
const shade=(x,y,w,h)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#shade)"/>`
const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 660" aria-hidden="true">${defs}${body}</svg>`
function phone(content) {
 return `${rect(-13,63,4,27,2,'#454747')}${rect(-13,105,4,44,2,'#454747')}${rect(201,116,4,61,2,'#454747')}
 ${rect(-11,-11,214,417,34,metal)}${rect(-8,-9,208,412,32,'#090b0a')}
 <g clip-path="url(#phoneclip)">${content}${rect(67,5,58,13,7,'#090a09')}${circle(115,11,3,'#24303a')}${rect(60,384,72,3,2,'#8f918f')}</g>`
}
function laptop(content) {
 return `<g class="lid">${rect(57,0,686,453,22,metal)}${rect(60,2,680,450,20,'#111415')}${circle(400,12,3,'#384550')}
 <g transform="translate(79 22)"><g clip-path="url(#display)">${content}</g></g>
 ${rect(60,429,680,21,4,'#191b1e')}${rect(81,448,638,5,1,'#050706')}</g>
 ${rect(0,451,800,18,4,metal)}${rect(1,451,798,7,2,'#bdc1c3')}${rect(338,451,124,6,3,'#787c80')}
 <path d="M1 467H799Q789 480 755 481H45Q11 480 1 467Z" fill="${rim}"/>`
}
function web(base,multo,images) {
 const red='#ed1927',photo=(base==='/vma-showcase/'?'/optimized/yas-technician-640.webp':base+'yas-technician.jpg'),profile=(base==='/vma-showcase/'?'/optimized/multhazim-512.webp':base+'multhazim.png')
 const home=multo ? `
 ${rect(0,0,642,395,0,'#f7faff')}${rect(0,0,642,48,0,white)}
 ${text(22,30,15,navy,'Ahamed Multhazim',750)}${text(290,30,10,navy,'About       Projects       Services',550)}
 ${rect(514,11,104,27,7,blue)}${text(530,29,11,white,'Contact me  ↗',650)}
 ${text(27,98,10,blue,'AI  /  DATA SCIENCE  /  FULL STACK',700)}
 ${['Building intelligent','solutions for real-','world problems.'].map((s,i)=>text(26,147+39*i,34,i===2?blue:navy,s,750,'letter-spacing="-1.4"')).join('')}
 ${text(27,261,13,'#576679','Ahamed Multhazim  ·  Chennai, India')}
 ${rect(26,290,131,36,7,blue)}${text(42,313,12,white,'Explore projects   ↗',650)}
 ${rect(377,74,239,276,13,'#dfebff')}${pic(profile,383,78,227,268)}
 ${rect(358,294,178,46,8,white)}${text(370,313,12,navy,'Ahamed Multhazim',700)}${text(370,329,10,blue,'AI &amp; Data Science')}
 ${rect(0,365,642,30,0,navy)}${text(26,385,11,white,'TECHNOLOGY     /     SOFTWARE     /     DIGITAL SERVICES',600)}
 ` : `
 ${rect(0,0,642,580,0,'#f6f6f6')}${rect(0,0,642,54,0,white)}${pic((base==='/vma-showcase/'?'/optimized/yas-logo-128.webp':base+'yas-logo.jpg'),21,3,47,47)}
 ${text(80,33,16,ink,'YAS Kitchen Service',750)}${text(310,32,10,ink,'Services       Gallery       Contact',550)}
 ${rect(512,13,109,28,6,red)}${text(525,31,11,white,'Book a service',700)}
 ${rect(0,54,642,303,0,'#111115')}${pic(photo,399,54,243,303)}
 ${text(26,110,11,'#ff848a','DOORSTEP SERVICE   /   CHENNAI',700)}
 ${text(25,158,34,white,'YAS Kitchen Service',800,'letter-spacing="-1.4"')}
 ${text(26,197,22,white,'Expert chimney, gas stove',650)}${text(26,225,22,white,'and hob services.',650)}
 ${text(26,255,14,'#cccdd1','Fast  ·  Reliable  ·  Affordable')}
 ${rect(26,282,137,36,6,red)}${text(42,305,13,white,'Book a Service   ↗',650)}
 ${text(184,305,13,white,'Call us',600)}
 ${text(24,406,23,ink,'Services &amp; pricing',750)}
 ${['Chimney cleaning','Gas stove service','Hob repair'].map((v,i)=>`<g transform="translate(${25+i*200} 429)">${rect(0,0,189,94,7,white)}${text(13,27,11,red,'0'+(i+1),700)}${text(13,55,15,ink,v,700)}${path('M13 74h148','#e5e5e6',1)}</g>`).join('')}
 `
 const small=multo?`
 ${rect(0,0,192,395,0,'#f3f7ff')}${text(15,49,12,blue,'MULTO  /  SERVICES',750)}
 ${text(15,91,23,navy,'Digital citizen',700)}${text(15,117,23,navy,'services.',700)}
 ${['e-Sevai','Driving licences','Land records','Vehicle services'].map((s,i)=>`<g transform="translate(12 ${145+51*i})">${rect(0,0,168,43,6,white)}${text(10,26,12,navy,s,600)}${text(145,26,14,blue,'↗')}</g>`).join('')}
 `:`
 ${rect(0,0,192,395,0,white)}${rect(0,0,192,65,0,'#141416')}${text(15,45,13,white,'YAS Kitchen Service',750)}
 ${text(14,99,18,ink,'Book your service',750)}
 ${['Your name','Phone number','Select a service','Preferred date'].map((s,i)=>`<g transform="translate(13 ${120+48*i})">${rect(0,0,166,37,5,'#f3f4f6')}${text(10,23,11,'#4e5054',s)}</g>`).join('')}
 ${rect(13,322,166,39,6,'#0c7446')}${text(28,346,12,white,'Book via WhatsApp',700)}`
 const desk=images?pic(images[0],0,0,642,395):`<g class="${multo?'':'scrollsite'}">${home}</g>`
 const mobile=images?pic(images[1],0,0,192,395):small
 return svg(`${shade(489,566,485,49)}<g transform="translate(45 84)"><g class="rise">${laptop(desk)}</g></g>${shade(834,581,150,26)}<g transform="translate(727 171) rotate(5 96 200)"><g class="slidein">${phone(mobile)}</g></g>`)
}
function mind(){
 const heart='M-143 5h32l11 -17 11 29 14 -60 14 86 13 -38h31l9 -13 11 23 19 -54 13 81 14 -37h29l11 -10 10 14 12 -21 12 22H143'
 const mini=`${rect(0,0,192,395,0,'#161d1c')}${text(15,51,17,white,'MindTwin',700)}${text(15,76,10,lime,'SAMPLE DATA',700)}
 ${text(15,112,14,'#d4dfd8','Heart rate')}${text(14,163,50,white,'76',700)}${text(82,162,14,lime,'bpm')}
 ${rep(4,i=>path('M15 '+(193+i*22)+'H177','#36413e',1))}
 ${rep(22,i=>rect(15+i*7.5,257-(15+42*Math.pow(Math.sin(i*.35),2)),4.7,15+42*Math.pow(Math.sin(i*.35),2),2,i<16?'#67a08c':lime))}
 ${text(15,288,10,'#a1afa7','RECENT READINGS',650)}
 ${text(15,316,15,white,'Resting',600)}${text(116,316,14,lime,'64 bpm')}
 ${text(15,347,15,white,'Walking',600)}${text(116,347,14,lime,'92 bpm')}`
 return svg(`${shade(487,594,439,42)}<g transform="translate(619 71) scale(1.21) rotate(7 96 200)"><g class="slidein">${phone(mini)}</g></g>
 <g transform="translate(328 322) rotate(-11)"><g class="rise">
 ${rect(-110,-290,220,580,61,'url(#strap)')}${rep(14,i=>path('M-96 '+(207+i*4)+'h192','#626b62',.8))}
 ${rect(192,-98,26,66,10,metal)}${rect(192,33,26,66,10,metal)}${circle(0,0,211,metal)}${circle(0,0,203,'#060808')}${circle(0,0,193,'url(#dial)')}
 ${rep(60,i=>path('M0 -188V-'+(i%5===0?177:183),'#768175',i%5===0?2:1,'transform="rotate('+i*6+')"'))}
 ${text(0,-110,17,lime,'MINDTWIN',700,'text-anchor="middle" letter-spacing="2"')}
 ${text(-83,-14,98,white,'76',650,'letter-spacing="-5"')}${text(30,-15,24,lime,'bpm',600)}
 <g transform="translate(0 54)">${path(heart,'#29382a',4)}${path(heart,lime,4,'class="pulse" pathLength="1"')}</g>
 ${text(0,132,16,'#d1ddd1','HEART RATE',500,'text-anchor="middle" letter-spacing="2"')}
 </g></g>`)
}
function camera(){
 const points=[[-10,90],[90,45],[238,109],[450,14],[555,50]]
 const lines=points.map(([x,y],i)=>`<g transform="translate(${x} ${y})">${rep(5,j=>path('M0 '+(j*42)+'h122','#607461',2))}${rep(5,j=>path('M'+(j*30)+' 0v220','#46614c',2))}</g>`).join('')
 const worker=(x,y,q)=>`<g transform="translate(${x} ${y}) scale(${q})">${circle(0,-8,9,'#e4c6a5')}${path("M-10 -11Q0 -28 10 -11Z","#ffd560",5)}${rect(-13,1,26,40,5,'#eeb647')}${path('M-10 2L0 26L10 2M-12 32h24',white,3)}${path('M-7 42L-10 76M6 42L10 76','#a0b5ae',8)}
 ${rect(-25,-30,50,117,1,'none','stroke="#b7f34a" stroke-width="2"')}${rect(-25,-47,54,16,1,lime)}${text(-21,-35,10,ink,'Person',700)}</g>`
 return svg(`${shade(489,595,420,36)}
 <g transform="translate(358 137)"><g class="slidein">
 ${rect(-16,-49,542,391,19,metal)}${rect(-13,-46,536,385,18,'#101916')}${circle(15,-21,5,lime)}${text(31,-16,14,white,'Inspection view',650)}${text(385,-16,12,lime,'CONCEPT   /   360°',650)}
 <g clip-path="url(#inscreen)">${rect(0,0,510,286,0,'#20342f')}${lines}${path('M0 226H510M0 262H510M170 286l85 -60 68 60','#547263',2)}${worker(191,152,1.15)}${worker(376,169,.78)}${path('M0 0V286',lime,2,'class="scan"')}</g>
 ${text(67,318,13,white,'Frame review')}${path('M163 313H485','#43544c',3)}${path('M163 313H345',lime,3)}${circle(345,313,6,lime)}
 </g></g>
 <g transform="translate(262 320) rotate(-9)"><g class="cam">
 ${rect(-116,-273,232,535,65,metal)}${rect(-110,-267,218,524,62,'url(#casing)')}
 ${rep(8,i=>path('M-87 '+(35+i*21)+'H84','#323536',.8))}
 ${circle(0,-140,103,'#0d0d0f')}${circle(0,-140,96,metal)}${circle(0,-140,91,'#0b0b0c')}${circle(0,-140,80,'url(#lens)')}${circle(0,-140,59,'#070816')}${circle(0,-140,48,'url(#lens)')}${circle(-9,-144,32,'#050615')}
 ${path('M-71 -144Q-62 -203 3 -211','#bed6ea',5,'opacity=".54"')}${circle(-20,-170,11,'#809eae','opacity=".42"')}
 ${rect(-75,-15,150,152,15,'#050807')}${text(-44,23,15,lime,'360°   •   X5',650)}
 ${path('M-57 90L-26 56L14 81L32 46L60 86','#628462',2)}${circle(0,181,26,metal)}${circle(0,181,22,'#141716')}${circle(0,181,10,'#da5b3e')}
 ${text(-43,236,17,'#dadeda','Insta360',700)}</g></g>`)
}
function telemedicine(){
 return svg(`<g transform="translate(24 -36) scale(.85)"><g class="rise">
  <ellipse cx="215" cy="740" rx="135" ry="20" fill="#222a1b" opacity=".1"/>
  <ellipse cx="560" cy="740" rx="165" ry="22" fill="#222a1b" opacity=".1"/>
  <ellipse cx="905" cy="740" rx="130" ry="20" fill="#222a1b" opacity=".1"/>
  <text x="560" y="130" font-size="16" font-weight="600" font-family="ui-monospace,monospace" fill="#28543A" text-anchor="middle" letter-spacing="2">SAMPLE WORKFLOW · IN DEVELOPMENT</text>
  <!-- Connectors -->
  <path d="M312 430 H408" stroke="#28543A" stroke-width="3" stroke-dasharray="8 6"/>
  <path d="M712 430 H792" stroke="#28543A" stroke-width="3"/>
  <!-- Left: Basic Keypad Phone -->
  <g transform="translate(115 215)">
   <rect x="0" y="0" width="200" height="450" rx="34" fill="#171A18" stroke="#303630" stroke-width="3"/>
   <rect x="20" y="34" width="160" height="170" rx="12" fill="#F8F8F3"/>
   <rect x="34" y="64" width="132" height="44" rx="10" fill="#171A18"/>
   <text x="100" y="92" font-size="16" font-weight="700" font-family="ui-monospace,monospace" fill="#B7F34A" text-anchor="middle">BOOK 3812</text>
   <text x="100" y="142" font-size="12" font-family="ui-monospace,monospace" fill="#555D55" text-anchor="middle">SMS · NO DATA</text>
   <text x="100" y="166" font-size="11" font-family="ui-monospace,monospace" fill="#28543A" text-anchor="middle">QUEUED</text>
   <!-- Keypad grid -->
   ${rep(3,r=>rep(3,c=>rect(34+c*48,236+r*52,36,34,7,'#262B27')))}
   <rect x="34" y="394" width="132" height="24" rx="6" fill="#303630"/>
  </g>
  <!-- Center: Clinic Queue Token #07 Card -->
  <g transform="translate(405 245)">
   <rect x="0" y="0" width="310" height="390" rx="20" fill="#0B0D0C" stroke="#303630" stroke-width="3"/>
   <text x="34" y="54" font-size="14" font-family="ui-monospace,monospace" fill="#B7F34A" letter-spacing="2">CLINIC QUEUE</text>
   <rect x="34" y="84" width="242" height="122" rx="14" fill="#B7F34A"/>
   <text x="155" y="128" font-size="14" font-weight="600" font-family="ui-monospace,monospace" fill="#0B0D0C" text-anchor="middle">APPOINTMENT TOKEN</text>
   <text x="155" y="182" font-size="52" font-weight="800" font-family="Inter,Arial,sans-serif" fill="#0B0D0C" text-anchor="middle">#07</text>
   <rect x="34" y="236" width="242" height="52" rx="10" fill="#171A18" stroke="#303630"/>
   <circle cx="58" cy="262" r="7" fill="#B7F34A"/>
   <text x="78" y="268" font-size="16" font-family="Inter,Arial,sans-serif" fill="#F8F8F3">Doctor review</text>
   <rect x="34" y="304" width="242" height="52" rx="10" fill="#171A18" stroke="#303630"/>
   <text x="54" y="336" font-size="14" font-family="ui-monospace,monospace" fill="#B2B6B0">App or SMS → 1 queue</text>
  </g>
  <!-- Right: Pharmacy Availability Smartphone -->
  <g transform="translate(790 225)">
   <rect x="0" y="0" width="220" height="430" rx="34" fill="#171A18" stroke="#303630" stroke-width="3"/>
   <rect x="16" y="24" width="188" height="382" rx="22" fill="#F8F8F3"/>
   <rect x="78" y="34" width="64" height="6" rx="3" fill="#D9DDD5"/>
   <text x="110" y="88" font-size="13" font-family="ui-monospace,monospace" fill="#28543A" text-anchor="middle" letter-spacing="1.5">PHARMACY</text>
   <circle cx="110" cy="182" r="44" fill="#B7F34A"/>
   <path d="M90 182 L104 196 L132 166" fill="none" stroke="#0B0D0C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
   <text x="110" y="262" font-size="22" font-weight="700" font-family="Inter,Arial,sans-serif" fill="#0B0D0C" text-anchor="middle">Available</text>
   <text x="110" y="294" font-size="12" font-family="ui-monospace,monospace" fill="#555D55" text-anchor="middle">Token #07 · Status</text>
   <rect x="34" y="324" width="152" height="46" rx="10" fill="#EFF3E9" stroke="#D9DDD5"/>
   <text x="110" y="352" font-size="12" font-weight="600" font-family="Inter,Arial,sans-serif" fill="#28543A" text-anchor="middle">EN / தமிழ்</text>
  </g>
 </g></g>`)
}
export function artwork(i,base,images){
 if(i===1||i===4)return web(base,i===4,images)
 if(i===2)return mind()
 if(i===3)return camera()
 if(i===5)return telemedicine()
 return ''
}
