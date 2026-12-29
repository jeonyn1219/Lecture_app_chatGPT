for(const [k,v] of Object.entries(C.colors)) document.documentElement.style.setProperty('--'+k,v)
const main=document.querySelector('main'),modal=document.querySelector('dialog'),key='lecture.v1'
const fresh=()=>({school:'G',term:0,course:'운동생리학',section:'',gender:0,skin:0,eye:0,mouth:0,hair:0,color:0,events:{},minutes:{}})
let a=fresh(),teacher=false,preview=false,tab=0,page='start',editing=false
try{Object.assign(a,JSON.parse(localStorage.getItem(key)))}catch{}
const hairNames=[['짧은 머리','가르마','댄디컷','컬펌'],['단발','긴 머리','양갈래','웨이브']]
if(!hairNames[a.gender]?.[a.hair])a.hair=a.gender
const save=()=>{if(!preview)try{localStorage.setItem(key,JSON.stringify(a))}catch{alert('기기 저장 공간을 확인해 주세요.')}}
const date=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
function week(){
let d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7)
return Array.from({length:7},()=>{let x=date(d);d.setDate(d.getDate()+1);return x})
}
const xp=()=>Object.values(a.events).reduce((n,i)=>n+C.rules[i][1],0)
const level=()=>C.levels.filter(x=>x<=xp()).length
function award(i,id){
if(i===5&&!id)return
let k=i+':'+(i===5?id:i===1?week()[0]:date(new Date()))
if(k in a.events)return
let old=level();a.events[k]=i;save();show(page)
if(level()>old)popup('<h1>LEVEL UP!</h1>'+avatar(a,level())+'<h2>'+C.gear[level()-1]+' 획득!</h2>')
}
function popup(html){modal.innerHTML=html+'<form method="dialog"><button class="yellow">확인</button></form>';modal.showModal()}
let actions=[]
function btn(label,fn,cls=''){return '<button class="'+cls+'" '+(fn?'data-i="'+(actions.push(fn)-1)+'"':'disabled')+'>'+label+'</button>'}
main.onclick=e=>{let b=e.target.closest('[data-i]');if(b)actions[b.dataset.i]()}
const go=p=>()=>show(p),back=p=>btn('‹  이전',go(p),'back')
const logo=g=>'<img class="logo" src="./img/'+g+'.webp" alt="'+C.schools[g][0]+'">'
const icons=['🧪','🧮','💡','📋','📊','👟']
const menus=list=>'<div class="grid">'+list.map(i=>btn(icons[i]+' '+C.menus[i],null,['mint','yellow','pink','violet'][i%4])).join('')+'</div>'
const groups=()=>C.schedule[a.school][a.term]
const sections=()=>groups()?.[a.course]||[]
function show(p){
if(p==='admin'&&!teacher)p='login'
if(p!==page)window.scrollTo(0,0)
page=p;actions=[]
let out=preview?btn('← 교수자 화면으로 돌아가기',()=>{preview=false;a=student;show('admin')},'violet'):''
const l=level(),n=xp(),home=['home','badges','menu'].includes(p)
if(['term','course','section','avatar'].includes(p)||home)out+='<header>'+logo(a.school).replace('class="logo"','')+(p==='term'?'':'<span class="pill">'+C.terms[a.term]+(p==='course'?'':' · '+a.course+' '+a.section)+'</span>')+'</header>'
if(p==='start')out+='<div class="hero"><img src="./img/class.png" alt="칠판과 책상이 있는 교실"><h1>나의 강의실</h1><p>수업이 즐거워지는 나만의 학습 공간에서 레벨 업!</p>'+btn('🎒　학생으로 시작　 →',go('school'),'yellow')+btn('📚　교수자로 들어가기　 →',go('login'),'mint')+'</div>'
if(p==='school')out+=(preview?'':back('start'))+'<h1>우리 학교는?</h1><p>소속 학교를 선택해 주세요.</p><div class="grid">'+Object.keys(C.schools).map(g=>btn(logo(g),()=>{a.school=g;show('term')})).join('')+'</div>'
if(p==='term')out+=back('school')+'<h1>학기를 선택해요</h1>'+C.terms.map((t,i)=>btn((i?'🍂 ':'🌱 ')+t,()=>{a.term=i;show('course')},i?'pink':'mint')).join('')
if(p==='course')out+=back('term')+'<h1>어떤 수업을 들을까요?</h1>'+Object.keys(groups()||C.courses).map((c,i)=>btn(c+'　›',()=>{a.course=c;a.section='';editing=false;tab=0;show(sections().length?'section':'avatar')},['mint','pink','violet','yellow',''][i])).join('')
if(p==='section')out+=back('course')+'<h1>분반 선택</h1>'+sections().map(s=>btn(s,()=>{a.section=s;show('avatar')})).join('')
if(p==='avatar'){
const fields=[[['성별','gender','남성','여성'],['피부','skin','밝은 톤','중간 톤','짙은 톤']],[['눈','eye','반짝눈','웃는 눈','동그란 눈'],['입','mouth','미소','활짝','오!']],[['스타일','hair',...hairNames[a.gender]],['색','color','흑갈색','갈색']]]
out+=back(editing?'home':sections().length?'section':'course')+'<h2>나만의 캐릭터</h2>'+avatar(a,l)+'<div class="row">'+['기본','얼굴','헤어'].map((t,i)=>btn(t,()=>{tab=i;show(p)},tab===i?'on':'')).join('')+'</div><article>'+fields[tab].map(([label,k,...opts])=>label+'<div class="row">'+opts.map((x,i)=>btn(x,()=>{if(k==='gender'&&a.gender!==i){a.styles??={};a.styles[a.gender]=a.hair;a.hair=a.styles[i]??i}a[k]=i;show(p)},'small '+(a[k]===i?'mint':''))).join('')+'</div>').join('')+'</article>'+btn(editing?'저장하기':'강의실 입장 →',()=>{save();show('home')},'yellow')
}
if(home){
const days=week().map(k=>a.minutes[k]||0),total=days.reduce((x,y)=>x+y,0)
const card='<article class="profile">'+avatar(a,l)+'<div><span class="pill">Lv. '+l+'</span><h2>'+n+' XP</h2><div class="track"><div style="width:'+(l===5?100:100*(n-C.levels[l-1])/(C.levels[l]-C.levels[l-1]))+'%"></div></div><small>'+(l===5?'최고 레벨 달성!':'다음 레벨까지 '+(C.levels[l]-n)+' XP')+'</small></div></article>'
if(p==='home')out+=card+'<div class="row">'+btn('캐릭터 꾸미기',()=>{editing=true;tab=0;show('avatar')},'small')+btn('수업 변경',go('course'),'small')+'</div><article><div class="row"><h2>이번 주 운동</h2><span style="text-align:right">'+total+' / 150분</span></div><div class="days">'+[...'월화수목금토일'].map((d,i)=>days[i]?'<span class="done">✓'+d+'</span>':'<span>'+d+'</span>').join('')+'</div></article>'
if(p!=='badges'&&a.course==='운동과 다이어트')out+=btn('🍽️ 식사 · 운동 기록과 코칭  ›',go('health'),'mint')
if(p!=='badges')out+='<h2>수업 도구</h2>'+menus(C.courses[a.course])
else{
let counts=C.rules.map((_,i)=>Object.values(a.events).filter(x=>x===i).length)
let [x,y,z,b,w,f]=counts,ok=[x,y,z,b,w,f,f>=3,x>=7,Object.keys(a.events).length>=30,z>=7,b>=3,l===5]
out+=card+'<article><h2>나의 뱃지</h2><div class="badges">'+C.badges.map((v,i)=>'<div class="'+(ok[i]?'':'off')+'">'+(ok[i]?'🏅':'🔒')+'<br>'+v+'</div>').join('')+'</div></article><article><h2>레벨별 소품</h2>'+C.gear.map((g,i)=>'<p>'+(l>i?'✓':'🔒')+' Lv.'+(i+1)+' · '+C.levels[i]+' XP　'+g+'</p>').join('')+'</article><article><h2>경험치 받는 방법</h2>'+C.rules.map(([r,v,t])=>'<p class="small">'+r+'　+'+v+' XP　'+t+' 1회</p>').join('')+'</article>'
}
if(!preview)out+=btn('첫 화면으로',go('start'),'back')
out+='<nav>'+['home','menu','badges'].map((q,i)=>btn(['홈','수업 도구','뱃지'][i],go(q),q===p?'on':'')).join('')+'</nav>'
}
if(p==='login')out+=back('start')+'<h1>교수자 강의실</h1><form id="login"><label>비밀번호<input type="password" autocomplete="current-password" required></label><button class="yellow">들어가기</button><p role="alert"></p></form>'
if(p==='admin')out+='<h1>교수자 강의실</h1><article>수업 미리보기<select aria-label="교과목">'+Object.keys(C.courses).map(c=>'<option>'+c+'</option>').join('')+'</select>'+btn('학생 화면 그대로 보기',()=>{student=a;a={...fresh(),school:'K',course:main.querySelector('select').value};preview=true;show('home')},'yellow')+'</article><h2>전체 메뉴</h2>'+menus(C.menus.map((_,i)=>i))+btn('교수자 로그아웃',()=>{teacher=false;show('start')})
main.innerHTML=out
if(p==="health"){
 main.insertAdjacentHTML('beforeend','<p>일지를 준비하고 있어요…</p>')
 if(typeof health==='function'&&typeof foods!=='undefined'&&typeof recognize==='function')health()
 else Promise.all(['db','photo','health'].map(k=>new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src='./js/'+k+'.js'
 script.onload=resolve;script.onerror=reject
 document.head.append(script)
 }))).then(()=>{if(page==='health')health()}).catch(()=>{if(page==='health')main.innerHTML='<p>일지를 열 수 없습니다. 연결을 확인하고 새로고침해 주세요.</p>'+back('home')})
}
if(p==='login')main.querySelector('form').onsubmit=async e=>{
e.preventDefault();const form=e.target,pass=form.querySelector('input').value
let valid=lock&&await verifyValue(pass,lock.salt)===lock.value
if(!form.isConnected)return
if(valid){teacher=true;show('admin')}else{form.reset();form.querySelector('p').textContent=lock?'비밀번호를 다시 확인해 주세요.':'교수자 접근이 잠겨 있습니다.'}
}
}
let student
show('start')
if(location.protocol!=='file:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js')
