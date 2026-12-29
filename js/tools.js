let toolFrom,toolIndex,journalTab=0,journalFrom='home',calcIndex=0
const el=id=>document.getElementById(id)
const html=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt1=n=>Number(n.toFixed(1))
const todayISO=()=>date(new Date()).split('-').map(s=>s.padStart(2,'0')).join('-')
const options=arr=>arr.map((v,i)=>'<option value="'+i+'">'+html(v)+'</option>').join('')
const field=(id,label,min,max,step='any')=>'<label>'+label+'<input type="number" required inputmode="decimal" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>'
function credit(i,id){
 if(teacher||preview)return
 a.events[i+':'+(i===5?id:i===1?week()[0]:date(new Date()))]=i
 save()
}
function journal(tab){
 journalTab=tab;journalFrom=page;show('health')
}
function openTool(i){
 if(page==='admin'){
  student=a;a={...fresh(),course:main.querySelector('select').value};preview=true
 }
 toolFrom=page==='admin'?'home':page;toolIndex=i;calcIndex=0
 if(i===5){journalTab=1;journalFrom=toolFrom;show('health')}
 else if(i===1){bmiFrom=toolFrom;show('bmi')}
 else show('tool')
}
function renderTool(){
 const root=el('work')
 root.innerHTML='<h1>'+C.menus[toolIndex]+'</h1><p>'+html(a.course)+' · '+(preview?'교수자 미리보기':'서버 저장 · 교수자 열람 가능')+'</p><section id="panel"></section>'
 ;[lab,calculator,quiz,guide,bodyLog][toolIndex](el('panel'))
}
function persist(){
 if(preview)return '미리보기에서만 반영됩니다.'
 syncState();return '저장을 요청했습니다. 상단 상태를 확인하세요.'

}
const calcNames=['BMI 계산기','식사 칼로리','운동 칼로리','대사당량(METs)','최대·여유·목표 심박수','기초대사량·일일 에너지 소비량','1RM 추정']
function calculatorHeader(){return '<label>계산기 공방<select id="choose">'+options(calcNames)+'</select></label>'}
function calculatorSwitch(){
 el('choose').value=calcIndex
 el('choose').onchange=e=>{
  calcIndex=+e.target.value
  if(calcIndex===1){calcIndex=0;journalFrom='bmi';journalTab=0;show('health')}
  else show(calcIndex?'tool':'bmi')
 }
}
function calculator(r){
 const w=['체중 (kg)',1,1000],age=['만 나이 (세)',18,100,1]
 const specs={
 2:[[w,['운동 강도 (MET)',1,40],['운동 시간 (분)',0.1,1440]],'총 열량 = MET × 3.5 × 체중 × 분 ÷ 200 · ACE 대사 계산식',([k,m,t])=>m+' × 3.5 × '+k+' × '+t+' ÷ 200 = '+fmt1(m*3.5*k*t/200)+' kcal (총량) · 안정 시 1 MET를 뺀 추가 소비량은 '+fmt1((m-1)*3.5*k*t/200)+' kcal입니다. 일지에는 추가 소비량을 쓰세요.'],
 3:[[['상대 산소섭취량 (mL/kg/min)',0.1,150]],'표준 1 MET = 3.5 mL/kg/min · 2024 Adult Compendium',([v])=>v+' ÷ 3.5 = '+fmt1(v/3.5)+' MET · 표준 안정 시 산소섭취량의 약 '+fmt1(v/3.5)+'배입니다.'],
 4:[[age,['안정 시 심박수 (회/분)',20,220],['목표 강도 (%HRR)',0,100]],'Tanaka 등(2001) · 최대 = 208 − 0.7 × 나이, 여유 = 최대 − 안정 시, 목표 = 안정 시 + 여유 × 강도 비율 (Karvonen)',([y,b,i])=>{
 const m=208-.7*y
 if(b>=m)throw Error('안정 시 심박수가 예측 최대심박수 이상입니다. 입력값을 확인하세요.')
 return '최대 208 − 0.7 × '+y+' = '+fmt1(m)+'회/분 · 여유 '+fmt1(m)+' − '+b+' = '+fmt1(m-b)+'회/분 · 목표 '+b+' + '+fmt1(m-b)+' × '+i+'% = '+fmt1(b+(m-b)*i/100)+'회/분. 입력 강도에 해당하는 예측값이며 개인차와 약물 영향을 고려하세요.'}],
 5:[[w,['키 (cm)',30,300],age,['하루 활동계수 (배)',1,5]],'Mifflin–St Jeor(1990) · 기초대사량의 대용값으로 안정 시 에너지 소비량(REE)을 추정합니다. 활동계수는 수업에서 정한 총소비량/REE 비율입니다.',([k,h,y,f])=>{
 const c=+el('sex').value,b=10*k+6.25*h-5*y+c
 if(b<=0)throw Error('추정 범위를 벗어났습니다. 신체 수치를 확인하세요.')
 return '안정 시 10 × '+k+' + 6.25 × '+h+' − 5 × '+y+(c===5?' + 5':' − 161')+' = '+fmt1(b)+' kcal/일 · 일일 총소비량 '+fmt1(b)+' × '+f+' ≈ '+fmt1(b*f)+' kcal/일. 활동을 포함한 추정치입니다.'}],
 6:[[['사용 중량 (kg)',0.1,1500],['최대 반복 횟수 (회)',1,10,1]],'Epley 식 · 중량 × (1 + 반복 횟수 ÷ 30). 1회는 실제 성공 중량을 사용합니다.',([k,n])=>n===1?'1회 성공 중량 '+k+' kg입니다.':k+' × (1 + '+n+' ÷ 30) ≈ '+fmt1(k*(1+n/30))+' kg · 같은 동작을 한 번 수행할 수 있는 추정 최대 중량입니다.']
 }
 const [fields,note,compute]=specs[calcIndex]
 r.innerHTML=calculatorHeader()+'<article><h2>'+calcNames[calcIndex]+'</h2><form id="compute">'+(calcIndex===2?metPicker():'')+(calcIndex===5?'<label>계산식 성별<select id="sex" required><option value="">선택</option><option value="5">남성</option><option value="-161">여성</option></select></label>':'')+fields.map((f,i)=>field('v'+i,...f)).join('')+'<button class="yellow">계산하기</button></form><div id="answer" role="status"></div><p>'+note+'</p></article><div id="saved"></div>'
 calculatorSwitch()
 if(calcIndex===2)pickMet(el('v1'))
 const logs=(a.calcs??={})[calcIndex]??=[]
 function draw(){el('saved').innerHTML='<h2>저장 기록</h2>'+logs.map(x=>'<article>'+html(x)+'</article>').join('')}
 draw()
 el('compute').oninput=()=>el('answer').replaceChildren()
 el('compute').onsubmit=e=>{
  e.preventDefault()
  try{
   const vals=fields.map((_,i)=>+el('v'+i).value),text=compute(vals)
   el('answer').innerHTML='<h2>계산 결과</h2><p>'+html(text)+'</p><button class="mint" id="keep">결과 저장</button>'
   el('keep').onclick=()=>{
    logs.unshift(new Date().toLocaleString('ko-KR')+' · '+text)
    credit(5,calcNames[calcIndex]);el('keep').replaceWith(persist());draw()
   }
  }catch(err){el('answer').textContent=err.message}
 }
}
function chart(values,labels,unit){
 const max=Math.max(...values,1),x=i=>values.length===1?150:20+260*i/(values.length-1),y=v=>116-90*v/max
 return '<svg width="100%" viewBox="0 0 300 145" role="img" aria-label="'+html(labels.map((l,i)=>l+' '+fmt1(values[i])+unit).join(', '))+'"><path d="M10 116H290" stroke="#23264a"/><polyline stroke="#157d71" stroke-width="3" fill="none" points="'+values.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>'+values.map((v,i)=>'<g text-anchor="middle" font-size="12" fill="#23264a"><circle cx="'+x(i)+'" cy="'+y(v)+'" r="4"/><text x="'+x(i)+'" y="'+(y(v)-9)+'">'+fmt1(v)+'</text><text x="'+x(i)+'" y="135">'+html(labels[i])+'</text></g>').join('')+'</svg>'
}
function lab(r){
 const labs=[
 ['심박출량','1회박출량을 고정하고 심박수를 바꿔 보세요.','심박수 (회/분)',40,200,5,'1회박출량 (mL/회)',40,160,5,'L/분','심박수 × 1회박출량 ÷ 1,000',(x,y)=>x*y/1000,'1회박출량이 일정하면 심박수가 2배일 때 심박출량은?','2배','그대로'],
 ['산소섭취량','Fick 원리로 산소 운반과 조직의 산소 추출 관계를 알아봅니다.','심박출량 (L/분)',3,30,1,'동정맥 산소차 (mL/dL)',3,18,1,'mL/분','심박출량 × 동정맥 산소차 × 10',(x,y)=>x*y*10,'심박출량이 일정할 때 동정맥 산소차가 감소하면 산소섭취량은?','감소','증가']]
 r.innerHTML='<label>실험 선택<select id="experiment">'+options(labs.map(l=>l[0]))+'</select></label><article id="sim"></article><div id="past"></div>'
 function loadLab(){
 const j=+el('experiment').value,[name,goal,x,min,max,step,y,lo,hi,inc,unit,eq,fn,q,yes,no]=labs[j]
 const slider=(id,t,l,h,s)=>'<label>'+t+' <output id="'+id+'val"></output><input style="padding:0;box-shadow:none" id="'+id+'" type="range" min="'+l+'" max="'+h+'" step="'+s+'" value="'+l+'"></label>'
 el('sim').innerHTML='<span class="pill">교육용 가상 실험 · 실제 측정값 아님</span><p>'+goal+'</p><p>'+name+' = '+eq+'</p>'+slider('xx',x,min,max,step)+slider('yy',y,lo,hi,inc)+'<div id="simout" aria-live="polite"></div><button class="mint" id="snap">실험값 저장</button><p>'+q+'</p>'+[yes,no].sort().map(v=>'<button class="small">'+v+'</button>').join('')+'<p id="check"></p>'
 el('sim').querySelectorAll('button.small').forEach(b=>b.onclick=()=>el('check').textContent=(b.textContent===yes?'정답입니다. ':'다시 생각해 보세요. ')+'두 변수의 곱에 비례합니다. 실제 운동에서는 두 변수가 함께 달라질 수 있어요.')
 function update(){
 const v=+el('xx').value,w=+el('yy').value,z=fn(v,w)
 el('xxval').textContent=v;el('yyval').textContent=w
 const series=[min,min+(max-min)/3,min+2*(max-min)/3,max,v].sort((a,b)=>a-b).filter((n,i,arr)=>!i||n!==arr[i-1])
 el('simout').innerHTML='<h2>'+name+' '+fmt1(z)+' '+unit+'</h2>'+chart(series.map(n=>fn(n,w)),series.map(fmt1),unit)+'<small>가로축 '+x+' · 세로축 '+name+' ('+unit+') · '+y+' 고정</small>'
 el('snap').disabled=false;el('snap').textContent='실험값 저장'
 el('snap').onclick=()=>{(a.trials??=[]).unshift(name+' · '+x+' '+v+' × '+y+' '+w+' → '+fmt1(z)+' '+unit);el('snap').textContent=persist();el('snap').disabled=true;past()}
 }
 el('xx').oninput=el('yy').oninput=update;update()
 }
 function past(){el('past').innerHTML=(a.trials||[]).map(s=>'<article>'+html(s)+'</article>').join('')}
 el('experiment').onchange=loadLab;loadLab();past()
}
function bodyLog(r){
 const rows=a.composition??=[]
 const names=['체중 (kg)','체지방률 (%)','골격근량 (kg)','체지방량 (kg)','제지방량 (kg)','BMI (kg/m²)']
 r.innerHTML='<p>인바디 결과지의 실측값을 입력하세요. 체지방량과 제지방량은 체중과 체지방률로 계산합니다.</p><article><form id="bodyForm"><label>측정일<input type="date" id="measured" required max="'+todayISO()+'" value="'+todayISO()+'"></label>'+field('bh','키 (cm)',30,300)+field('bw',names[0],1,1000)+field('bf',names[1],0,99.9)+field('bm',names[2],0,1000)+'<button class="yellow">분석하기</button></form><div id="analysis" role="status"></div></article><label>변화 추이<select id="metric">'+options(names)+'</select></label><div id="records"></div>'
 const output=el('analysis')
 function draw(){
 const k=+el('metric').value,part=rows.slice(-6)
 el('records').innerHTML=rows.length?'<article><h2>'+names[k]+'</h2>'+chart(part.map(x=>x.v[k]),part.map(x=>x.day.slice(5)),'')+'<small>최근 최대 6회 · 월-일 순</small></article>'+rows.map((x,i)=>{
 const prev=rows[i-1]?.v[k],diff=x.v[k]-prev
 return '<article>'+html(x.day)+' · 키 '+x.h+' cm<h2>'+names[k]+' '+fmt1(x.v[k])+'</h2>'+(i?'직전 대비 '+(diff>0?'+':'')+fmt1(diff)+(k===1?'%p':'')+(prev?' ('+fmt1(100*diff/prev)+'%)':''):'첫 측정')+'<p>'+names.map((n,j)=>n+' '+fmt1(x.v[j])).join(' · ')+'</p><button class="small" data-remove="'+i+'">기록 삭제</button></article>'
 }).reverse().join('')+'<button id="export">엑셀용 CSV 다운로드</button><button id="print">인쇄 · PDF 저장</button>':'<p>저장 후 측정일별 변화를 볼 수 있어요.</p>'
 if(!rows.length)return
 el('records').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{if(confirm('이 날짜의 기록을 삭제할까요?')){rows.splice(+b.dataset.remove,1);output.textContent=persist();draw()}})
 el('print').onclick=()=>window.print()
 el('export').onclick=()=>downloadText('body.csv','\ufeff측정일,키(cm),'+names.join(',')+'\n'+rows.map(x=>[x.day,x.h,...x.v.map(fmt1)].join(',')).join('\n'),'text/csv')
 }
 el('metric').onchange=draw;draw()
 el('bodyForm').oninput=()=>output.replaceChildren()
 el('bodyForm').onsubmit=e=>{
 e.preventDefault()
 const [h,w,f,m]=['bh','bw','bf','bm'].map(id=>+el(id).value),fat=w*f/100,day=el('measured').value
 if(m>w-fat+1e-8){output.textContent='골격근량이 제지방량보다 큽니다. 입력값을 확인하세요.';return}
 const bmi=bmiResult(h,w)
 output.innerHTML='<h2>BMI '+bmi.value+' · '+bmi.label+'</h2><p>체지방량 '+fmt1(fat)+' kg = '+w+' × '+f+'% · 제지방량 '+fmt1(w-fat)+' kg = 체중 − 체지방량</p><small>한국 성인 기준 · 대한비만학회 2022. 제지방량에는 골격근 외에 뼈와 장기 등도 포함됩니다.</small><button class="mint" id="bodySave">체성분 저장</button>'
 el('bodySave').onclick=()=>{
 const idx=rows.findIndex(x=>x.day===day)
 if(idx>=0){if(!confirm('같은 날짜의 측정값을 교체할까요?'))return;rows.splice(idx,1)}
 rows.push({day,h,v:[w,f,m,fat,w-fat,+bmi.value]});rows.sort((x,y)=>x.day.localeCompare(y.day))
 credit(3);el('bodySave').replaceWith(persist());draw()
 }
 }
}
function downloadText(name,s,type){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([s],{type}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
const quizSets=[
[['심박출량을 구하는 식은?','심박수 × 1회박출량','심박수 ÷ 1회박출량','1분간 박동 수와 한 번에 내보내는 혈액량을 곱합니다.'],['표준 1 MET의 산소섭취량은?','3.5 mL/kg/min','35 mL/kg/min','표준 환산값은 3.5이며 개인의 실제 안정 시 대사량과 다를 수 있습니다.'],['Fick 원리에서 산소섭취량은 심박출량과 무엇의 곱인가요?','동정맥 산소차','수축기 혈압','혈류량과 혈액에서 추출한 산소의 농도 차이를 곱합니다.']],
[['무릎을 펴는 주된 근육군은?','대퇴사두근','햄스트링','대퇴사두근은 무릎 신전을 담당합니다.'],['팔꿈치를 굽힐 때 작용하는 근육은?','상완근','상완삼두근','상완근은 팔꿈치 굽힘에, 상완삼두근은 폄에 작용합니다.'],['발끝으로 설 때 일어나는 발목 동작은?','발바닥굽힘','발등굽힘','발뒤꿈치를 들어 올리며 발바닥굽힘을 합니다.']],
[['FITT에서 F는?','빈도','강도','Frequency는 얼마나 자주 운동하는지를 뜻합니다.'],['최대 180, 안정 시 60회/분일 때 HRR은?','120회/분','240회/분','최대심박수에서 안정 시 심박수를 뺍니다.'],['주 5회 30분 운동의 주간 시간은?','150분','35분','빈도와 회당 시간을 곱합니다.']],
[['BMI 계산 시 키의 단위는?','m','cm','kg 단위의 체중을 m 단위 키의 제곱으로 나눕니다.'],['체중 60 kg, 체지방률 20%일 때 체지방량은?','12 kg','48 kg','60 × 0.20 = 12 kg입니다.'],['총 운동 소비 열량에서 추가 소비량을 구하려면?','같은 시간의 안정 시 소비량을 뺀다','안정 시 소비량을 더한다','총소비량에는 안정 시 소비량이 이미 포함돼 있습니다.']],
[['2, 4, 9의 산술평균은?','5','4','세 값의 합 15를 3으로 나눕니다.'],['2, 4, 9의 중앙값은?','4','5','크기순으로 정렬한 가운데 값입니다.'],['동일한 사람의 전후 측정값은?','대응 자료','독립 자료','동일인에게서 얻은 두 관측값은 한 쌍입니다.']]]
function quiz(r){
 const course=a.course,bank=(a.bank??={})[course]??=[],stats=(a.attempts??={})[course]??={}
 const questions=()=>[...(quizSets[Object.keys(C.courses).indexOf(course)]||[]),...bank]
 const id=q=>JSON.stringify(q)
 function lobby(msg=''){
 const qs=questions(),wrong=qs.filter(q=>stats[id(q)]?.wrong)
 r.innerHTML='<p role="status">'+html(msg)+'</p><button class="yellow" id="startQuiz">전체 '+qs.length+'문제 풀기</button>'+(wrong.length?'<button class="pink" id="retry">오답 '+wrong.length+'문제 다시 풀기</button>':'')+'<h2>내 문항별 정답률</h2>'+qs.map((q,i)=>{
 const s=stats[id(q)]
 return '<article>'+ (i+1)+'. '+html(q[0])+'<p>'+(s?s.ok+' / '+s.n+'회 정답 · '+Math.round(100*s.ok/s.n)+'%'+(s.wrong?' · 복습 필요':''):'미응시')+'</p></article>'
 }).join('')+'<details><summary>문제은행 · 문항 등록 및 파일 공유</summary><p>이 과목에 연습 문제를 추가합니다. 파일에는 문항과 정답 및 해설만 포함됩니다.</p><form id="addQ">'+['질문','정답','오답 선택지','해설'].map((l,i)=>'<label>'+l+'<input id="qv'+i+'" required maxlength="300"></label>').join('')+'<button>문항 등록</button></form><button id="qout">문제 파일 내보내기</button><label>문제 파일 가져오기<input type="file" id="qin" accept=".json"></label></details>'
 el('startQuiz').onclick=()=>run(qs)
 if(wrong.length)el('retry').onclick=()=>run(wrong)
 function insert(arr){
 if(!Array.isArray(arr)||arr.length>300||!arr.every(q=>Array.isArray(q)&&q.length===4&&q.every(x=>typeof x==='string'&&x.trim()&&x.length<=300)&&q[1].trim()!==q[2].trim()))return alert('질문, 서로 다른 두 선택지, 해설을 확인하세요.')
 const before=bank.length
 for(const q of arr)if(!questions().some(old=>id(old)===id(q)))bank.push(q)
 lobby((bank.length-before)+'문항 추가 · '+persist())
 }
 el('addQ').onsubmit=e=>{e.preventDefault();insert([[0,1,2,3].map(i=>el('qv'+i).value.trim())])}
 el('qout').onclick=()=>downloadText(course+'.json',JSON.stringify({course,questions:qs}),'application/json')
 el('qin').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{if(f.size>2000000)throw Error();const data=JSON.parse(await f.text());if(data.course!==course)throw Error();insert(data.questions)}
 catch{alert('현재 과목의 문제 파일인지 확인하세요.')}
 }
 }
 function run(qs){
 let i=0,correct=0
 function ask(){
 const q=qs[i],choices=Math.random()<.5?[1,2]:[2,1]
 r.innerHTML='<article><span class="pill">'+(i+1)+' / '+qs.length+'</span><h2>'+html(q[0])+'</h2><div id="choices">'+choices.map(k=>'<button>'+html(q[k])+'</button>').join('')+'</div><div id="feedback" role="status"></div></article>'
 el('choices').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
 const ok=choices[j]===1,s=stats[id(q)]??={ok:0,n:0}
 ;(a.responses??=[]).unshift(new Date().toLocaleString("ko-KR")+" · "+course+" · "+q[0]+" · "+b.textContent+(ok?" (정답)":" (오답)"))
 s.n++;s.wrong=!ok;if(ok){correct++;s.ok++}
 el('choices').textContent='내 답 · '+b.textContent
 el('feedback').innerHTML='<h2>'+(ok?'정답입니다':'정답은 '+html(q[1]))+'</h2><p>'+html(q[3])+'</p><small>'+persist()+'</small><button class="mint" id="nextQ">'+(i+1===qs.length?'결과 보기':'다음 문제')+'</button>'
 el('nextQ').onclick=()=>++i===qs.length?lobby('이번 결과 · '+correct+' / '+qs.length+'문제 정답 ('+Math.round(correct*100/qs.length)+'%)'):ask()
 })
 }
 ask()
 }
 lobby()
}
function guide(r){
 const groups=['일반 성인','노인','비만 성인','고혈압 성인','제2형 당뇨병 성인']
 const notes=['빠르게 걷기나 자전거 타기 등 지속 가능한 활동을 선택하세요.','낙상 예방을 위해 균형과 근력을 포함한 복합 활동을 주 3일 이상 구성하세요. 필요하면 지지대를 사용하세요.','관절 부담을 고려해 평지 걷기, 실내 자전거 등 편안한 활동부터 시작하세요. 체중 변화만으로 효과를 평가하지 마세요.','운동 전후에 천천히 걷고 근력운동 중 숨을 참지 마세요. 혈압 조절 상태와 약물 영향을 의료진과 확인하세요.','인슐린 등 저혈당 위험이 있는 약물을 사용하면 운동 전후 혈당 확인과 저혈당 대처 계획을 의료진과 정하세요.']
 r.innerHTML='<label>대상자<select id="population">'+options(groups)+'</select></label><article id="advice"></article><article><h2>중강도 유산소 계획 실습</h2><form id="plan">'+field('freq','주당 일수',1,7,1)+field('duration','하루 운동 시간 (분)',1,1440)+'<button class="yellow">주간 운동량 확인</button></form><div id="volume"></div></article><div id="plans"></div><small>교육용 일반 지침입니다. 질환이나 운동 제한이 있으면 개인별 처방을 의료진과 상의하세요.</small>'
 const plans=a.plans??=[]
 function update(){
 const i=+el('population').value
 el('advice').innerHTML='<h2>'+groups[i]+' · FITT-VP</h2><p>'+notes[i]+'</p><p>빈도(F) · 주중 여러 날에 나누어 실시</p><p>강도(I) · 중강도는 대화는 가능하지만 노래하기는 어려운 수준</p><p>시간(T) · 짧게 나눠 누적 가능</p><p>유형(T) · 유산소와 주요 근육군 근력운동(주 2일 이상)을 병행</p><p>총량(V) · 중강도 주 150~300분 또는 고강도 75~150분에 해당하는 유산소 활동</p><p>진행(P) · 현재 가능한 양부터 시작해 시간과 빈도를 점진적으로 늘립니다.</p><p>보완 활동 · 주요 근육 스트레칭 주 2일 이상, 균형과 협응 훈련 포함</p><small>WHO 신체활동 지침(2020) · ACSM Garber 등(2011) · CDC 활동 강도 안내 · AHA 및 ADA 운동 안내</small>'
 el('volume').replaceChildren()
 el('plans').innerHTML=plans.map(s=>'<article>'+html(s)+'</article>').join('')
 }
 el('population').onchange=update;update()
 el('plan').oninput=()=>el('volume').replaceChildren()
 el('plan').onsubmit=e=>{
 e.preventDefault()
 const f=+el('freq').value,t=+el('duration').value,v=f*t
 const text=groups[+el('population').value]+' · 주 '+f+'일 × '+t+'분 = '+v+'분 · '+(v<150?'주 150분까지 '+(150-v)+'분 남았습니다. 적은 양도 의미가 있습니다.':v<=300?'중강도 권장 범위입니다.':'기본 권장 범위를 넘습니다. 회복과 개인 여건을 확인하세요.')
 el('volume').innerHTML='<p>'+text+'</p><button id="savePlan" class="mint">계획 저장</button>'
 el('savePlan').onclick=()=>{plans.unshift(text);const msg=persist();update();el('volume').textContent=msg}
 }
}
const metExamples=[['평지 걷기 4.5~5.5 km/h',3.8],['평지 빠른 걷기 5.6~6.3 km/h',4.8],['달리기 8.0~8.4 km/h',8.5],['여가 자전거 16 km/h 미만',4],['느린 자유형',5.8],['빠른 자유형',9.8],['여가 평영',5.3],['하타 요가',2.3]]
function metPicker(){return '<label>운동별 강도 · 2024 Adult Compendium<select id="metPick"><option value="">직접 입력</option>'+metExamples.map(([n,m],i)=>'<option value="'+i+'">'+n+' · '+m+' MET</option>').join('')+'</select></label>'}
function pickMet(target,sport){
 const box=el('metPick')
 box.onchange=()=>{
 const example=metExamples[box.value]
 target.value=example?example[1]:''
 if(sport)sport.value=example?example[0]:''
 target.dispatchEvent(new Event('input',{bubbles:true}))
 }
 target.addEventListener('input',e=>{if(e.isTrusted)box.value=''})
}
