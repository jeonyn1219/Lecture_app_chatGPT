// GitHub Pages에서 사용할 때 아래에 서버의 HTTPS 주소를 입력합니다.
const API_BASE=''
let auth=null,pending=false,flight=null,problem='',setupCode=location.hash.startsWith('#setup=')?location.hash.slice(7):''
if(setupCode)history.replaceState(null,'',location.pathname)
async function api(path,data={}){
 if(!API_BASE&& !['localhost','127.0.0.1'].includes(location.hostname)&&location.hostname.endsWith('github.io'))throw Error('계정 서버 주소를 먼저 연결해 주세요. 서버 실행 안내를 참고하세요.')
 const headers={'Content-Type':'application/json'}
 if(auth)headers.Authorization='Bearer '+auth.key
 let res
 try{res=await fetch(API_BASE+'/api/'+path,{method:'POST',headers,body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(18000)})}
 catch{throw Error('계정 서버에 연결할 수 없습니다. 서버와 인터넷 연결을 확인하세요.')}
 const result=await res.json().catch(()=>({error:'계정 서버 설정을 확인하세요.'}))
 if(!res.ok||result.error)throw Error(result.error||'서버 오류')
 return result
}
function statusLine(){
 const box=el('sync')
 if(!box)return
 box.hidden=!auth||teacher
 box.textContent=problem|| (pending||flight?'서버에 저장 중…':'서버 연결됨 · 저장 대기 없음')
 if(problem){
 const retry=document.createElement('button');retry.textContent='저장 다시 시도';retry.onclick=()=>save();box.append(retry)
 const stop=document.createElement('button');stop.textContent='미저장 변경을 버리고 로그아웃';stop.onclick=()=>{if(confirm('서버에 저장되지 않은 변경을 버릴까요?'))logout(true)};box.append(stop)
 }
}
function syncState(){
 if(!auth||teacher||preview)return
 pending=true;problem=''
 if(!flight){
 const who=auth
 flight=Promise.resolve().then(async()=>{
 while(pending&&who===auth){
 pending=false
 const r=await api('save',{state:a,rev:who.rev})
 who.rev=r.rev
 }
 }).catch(e=>{problem=e.message;pending=true}).finally(()=>{flight=null;statusLine()})
 }
 statusLine()
}
window.addEventListener('beforeunload',e=>{if(pending||flight){e.preventDefault();e.returnValue=true}})
async function logout(discard=false){
 if(flight)await flight
 if(pending&&!discard){statusLine();return}
 try{await api('logout')}catch{}
 auth=null;teacher=false;preview=false;student=null;pending=false;problem='';a=fresh();editing=false;tab=0;show('start');statusLine()
}
function accountPage(p){
 const register=p==='register',init=p==='setup',staff=init||p==='login',create=init||register
 return back('start')+'<h1>'+({register:'학생 회원가입',signin:'학생 로그인',login:'교수자 로그인',setup:'교수자 비밀번호 설정'})[p]+'</h1><form id="account">'+(staff?'':'<label>학교<select id="univ">'+Object.entries(C.schools).map(([k,x])=>'<option value="'+k+'">'+x[0]+'</option>').join('')+'</select></label><label>아이디(학번)<input id="sid" autocomplete="username" inputmode="numeric" pattern="[0-9]{4,20}" required maxlength="20"></label>')+(register?'<label>닉네임<input id="nick" maxlength="16" required></label>':'')+'<label>비밀번호<input type="password" autocomplete="'+(create?'new':'current')+'-password" id="pass" required minlength="10" maxlength="128" placeholder="10자 이상"></label>'+(create?'<label>비밀번호 확인<input type="password" id="confirmPass" required autocomplete="new-password"></label>':'')+(register?'<article>학교·학번·닉네임과 학습 기록, 퀴즈, BMI, 체성분, 운동 및 식사 일지를 서버에 보관하며 담당 교수자가 조회할 수 있습니다. 비밀번호와 음식 사진은 교수자에게 표시되지 않습니다. 동의하지 않으면 가입되지 않습니다.<label><input type="checkbox" required id="agree" style="width:22px;min-height:20px;vertical-align:middle;box-shadow:none"> 기록 저장 및 교수자 열람에 동의합니다.</label></article>':'')+'<p role="alert" id="msg"></p><button class="yellow">'+(create?'등록하기':'로그인')+'</button></form>'+(p==='signin'?btn('학생 회원가입',go('register'),'mint'):'')
}
function bindAccount(p){
 const form=el('account')
 form.onsubmit=async e=>{
 e.preventDefault()
 const msg=el('msg'),send=form.querySelector('button')
 const pass=el('pass').value,school=el('univ')?.value,sid=el('sid')?.value
 if(el('confirmPass')&&el('confirmPass').value!==pass){msg.textContent='비밀번호가 서로 다릅니다.';return}
 send.disabled=true;msg.textContent='확인 중…'
 try{
 const data={pass,school,sid,nick:el('nick')?.value,agree:el('agree')?.checked,code:setupCode,staff:p==='login'}
 const res=await api(['setup','register'].includes(p)?p:'login',data)
 if(!form.isConnected)return
 if(p==='register'||p==='setup'){
 setupCode='';show(p==='register'?'signin':'login')
 if(school){el('univ').value=school;el('sid').value=sid}
 el('msg').textContent='등록되었습니다. 로그인해 주세요.';return
 }
 auth={key:res.key,rev:res.rev};teacher=res.staff
 a=teacher?fresh():{...fresh(),...res.state,school:res.school,nick:res.nick}
 show(teacher?'admin':a.ready?'home':'term');statusLine()
 }catch(err){msg.textContent=err.message}finally{send.disabled=false}
 }
}
function enterCourse(){
 if(a.ready||preview){if(!editing&&!preview)(a.visits??=[]).unshift(new Date().toLocaleString('ko-KR')+' · '+C.terms[a.term]+' · '+a.course+' '+a.section);editing=false;save();show('home')}else show('avatar')
}
function displayNick(){return html(a.nick||(preview?'미리보기':'학생'))}
function roster(){
 const box=el('roster')
 box.innerHTML='<h2>학생 기록</h2><input type="search" placeholder="학교, 학번 또는 닉네임 검색" aria-label="학생 검색" id="filter"><button id="refresh">목록 새로고침</button><div id="people"></div>'
 const list=el('people'),field=el('filter')
 let users=[]
 function draw(){
 list.replaceChildren()
 const filtered=users.filter(u=>[C.schools[u.school][0],u.sid,u.nick].join(' ').includes(field.value.trim()))
 list.textContent=filtered.length+'명'
 for(const u of filtered){
 const b=document.createElement('button')
 b.textContent=C.schools[u.school][0]+' · '+u.sid+' · '+u.nick
 b.onclick=async()=>{
 list.textContent='기록 불러오는 중…'
 try{
 const {state:s,updated}=await api('detail',{uid:u.uid})
 list.replaceChildren()
 const prev=document.createElement('button');prev.textContent='‹ 학생 목록';prev.onclick=draw;list.append(prev)
 const title=document.createElement('h2');title.textContent=b.textContent;list.append(title)
 const note=document.createElement('p');note.textContent='최근 저장 '+new Date(updated.replace(' ','T')+'Z').toLocaleString('ko-KR')+' · '+(s.course||'입장 전');list.append(note)
 const group=(label,lines)=>{
 const d=document.createElement('details'),h=document.createElement('summary')
 h.textContent=label+' ('+lines.length+')';d.append(h)
 for(const line of lines){const p=document.createElement('p');p.textContent=line;d.append(p)}
 list.append(d)
 }
 const lines=o=>Object.entries(o||{}).map(([k,v])=>k+' · '+v)
 group('과목별 활동',s.visits||[])
 group('BMI',(s.bmi||[]).map(x=>new Date(x.time).toLocaleString('ko-KR')+' · '+x.h+' cm · '+x.w+' kg · BMI '+bmiResult(x.h,x.w).value))
 group('체성분',(s.composition||[]).map(x=>x.day+' · '+x.h+' cm · '+['체중 kg','체지방률 %','골격근량 kg','체지방량 kg','제지방량 kg','BMI'].map((n,i)=>n+' '+fmt1(x.v[i])).join(' / ')))
 group('날짜별 운동 시간(분)',lines(s.minutes))
 group('식사·운동 일지',Object.entries(s.health?.days||{}).map(([k,v])=>k+' · '+v.items.map(x=>x.name+' '+x.info+' '+(x.k??x.cal??'열량 미입력')+((x.k??x.cal)!=null?' kcal':'')).join(' / ')+' · 안정 시 '+(v.rest||s.health.rest||'—')+' · 일상 활동 '+(v.life||'—')+' · 워치 '+(v.watch||'—')))
 group('계산기',Object.entries(s.calcs||{}).flatMap(([k,v])=>v.map(t=>calcNames[k]+' · '+t)))
 group('가상 실험',s.trials||[]);group('운동처방 계획',s.plans||[])
 group('퀴즈 결과',Object.entries(s.attempts||{}).flatMap(([course,v])=>Object.entries(v).map(([q,z])=>course+' · '+JSON.parse(q)[0]+' · '+z.ok+'/'+z.n+'회 정답'+(z.wrong?' · 복습 필요':''))))
 group('퀴즈 응답 이력',s.responses||[])
 group('경험치',Object.entries(s.events||{}).map(([k,v])=>C.rules[v][0]+' · '+k.slice(2)+' · '+C.rules[v][1]+' XP'))
 const all=document.createElement('details'),h=document.createElement('summary'),pre=document.createElement('pre')
 h.textContent='전체 저장 기록 상세';pre.textContent=JSON.stringify(s,null,2);all.append(h,pre);list.append(all)
 }catch(err){list.textContent='기록 조회 실패 · '+err.message}
 }
 list.append(b)
 }
 }
 field.oninput=draw
 const reload=async()=>{try{users=await api('list');draw()}catch(e){list.textContent=e.message}}
 el('refresh').onclick=reload;reload()
}

function previousLook(){
 try{
 const old=JSON.parse(localStorage.getItem('lecture.v1'))
 if(!old)return ''
 const limits={gender:1,hair:3,eye:2,mouth:2,skin:2,color:1}
 if(!Object.entries(limits).every(([k,max])=>Number.isInteger(old[k])&&old[k]>=0&&old[k]<=max))return ''
 return btn('이 기기의 이전 캐릭터 불러오기',()=>{
 for(const k of Object.keys(limits))a[k]=old[k]
 show('avatar')
 },'mint')
 }catch{return ''}
}
