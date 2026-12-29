function health(){
 const $=id=>document.getElementById(id),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const iso=d=>date(d).split('-').map(v=>v.padStart(2,'0')).join('-')
 let day=iso(new Date()),section=journalTab,cart=[],url,token=0
 const book=a.health??={days:{},mode:0,rest:''}
 const tabs=['식사','운동','코치','추이']
 const sum=(arr,k)=>arr.reduce((v,x)=>v+(x[k]||0),0)
 const round=Math.round,fmt=x=>x==null?'—':round(x).toLocaleString('ko')
 function stats(d){
 const items=d?.items||[],e=sum(items,'k'),ex=sum(items,'cal'),active=d?.watch!==''&&d?.watch!=null?+d.watch:d?.life!==''&&d?.life!=null&&!items.some(x=>x.minutes&&x.cal==null)?+d.life+ex:null
 const rest=d?.rest||book.rest
 const out=rest&&active!=null&&items.some(x=>x.k!=null)?+rest+active+.1*e:null
 return {e,ex,out,bal:out==null?null:e-out}
 }
 function cleanup(){token++;cancelPhoto();if(url)URL.revokeObjectURL(url);url=null}
 function render(){
 cleanup()
 const d=book.days[day]??={items:[]},items=d.items,{e,ex,out,bal}=stats(d)
 const number=(id,label,value='',min=0)=>`<label>${label}<input id="${id}" type="number" min="${min}" step="any" value="${value}" inputmode="decimal"></label>`
 const metrics=(labels,vals)=>'<div class="metrics">'+labels.map((l,i)=>'<div>'+l+'<b>'+fmt(vals[i])+'</b></div>').join('')+'</div>'
 const entries=arr=>arr.map((x,i)=>`<div class="entry"><span>${esc(x.name)}<br><small>${esc(x.info)} · ${x.minutes&&x.cal==null?'열량 미입력':fmt(x.k??x.cal)+' kcal'}</small></span><button data-del="${i}">삭제</button></div>`).join('')
 const leave=main.querySelector('[data-i]');main.innerHTML=`<div id="well"><button id="exit" class="back">‹ 이전</button><h1>나의 에너지 일지</h1><div class="row"><span>${esc(a.course)}</span><input aria-label="기록 날짜" id="day" type="date" value="${day}" max="${iso(new Date())}"></div>
 <article>${metrics(['섭취','예상 소비','차이'],[items.some(x=>x.k!=null)?e:null,out,bal])}<p>${bal==null?'식사와 운동 탭의 소비량 정보를 채워 주세요.':round(bal)===0?'기록상 섭취와 소비가 비슷해요.':'기록상 '+fmt(Math.abs(bal))+' kcal만큼 '+(bal>0?'섭취량':'소비량')+'이 더 많아요.'}</p><small>단위 kcal · 하루 전체를 기록한 뒤 비교하세요.</small></article>
 <div class="row">${tabs.map((t,i)=>'<button data-tab="'+i+'" class="'+(section===i?'on':'')+'">'+t+'</button>').join('')}</div><div id="pane"></div>
 <article><h2>이날의 기록</h2>${entries(items)||'아직 저장된 기록이 없어요.'}
 ${items.some(x=>x.mac)?'<p>영양정보가 있는 항목 합계 (g)</p>'+metrics(['탄수화물','단백질','지방'],[2,0,1].map(j=>items.some(x=>x.mac?.[j]!=null)?sum(items.map(x=>x.mac||[]),j):null)):''}
 <small>직접 입력한 열량과 누락된 영양소는 영양 합계에서 제외합니다.</small></article>
 <details><summary>계산 근거와 개인정보</summary><p>예상 소비 = 안정 시 대사량 + 활동량 + 섭취량 × 0.1. 혼합식의 식이성 열발생은 개인과 식단에 따라 달라집니다. 차이 = 섭취 − 소비.</p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5568065/">Hall & Guo (2017)</a> · <a href="https://fdc.nal.usda.gov/">USDA SR Legacy (2018)</a><p>식품의약품안전처 통합식품영양성분정보(음식) · 2026-11-25 기준. 사진은 저장하지 않습니다. 기록은 계정 서버에 저장되며 교수자가 조회할 수 있습니다.</p><button id="clear">에너지 일지 전체 삭제</button></details></div>`
 const pane=$('pane'),well=$('well');if(preview&&leave?.dataset.i!=null)main.prepend(leave)
 function commit(){
 const id=day.split('-').map(Number).join('-')
 a.minutes[id]=sum(items,'minutes')
 if(day===iso(new Date())&&a.minutes[id])credit(0)
 if(week().reduce((n,k)=>n+(a.minutes[k]||0),0)>=150)credit(1)
 save();render()
 }
 $('clear').onclick=()=>{if(confirm('모든 날짜의 에너지 일지와 연결된 운동 시간을 삭제할까요?')){for(const k of Object.keys(book.days))delete a.minutes[k.split('-').map(Number).join('-')];delete a.health;cleanup();save();health()}}
 $('exit').onclick=()=>{if(cart.length&&!confirm('저장 전 음식을 버릴까요?'))return;cleanup();show(journalFrom)}
 $('day').onchange=function(){if(this.value&&this.checkValidity()&&(!cart.length||confirm('저장 전 음식을 버리고 날짜를 바꿀까요?'))){day=this.value;cart=[]}render()}
 well.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{section=+b.dataset.tab;render()})
 well.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('이 기록을 삭제할까요?')){items.splice(+b.dataset.del,1);commit()}})
 if(section===0){
 pane.innerHTML=`<article><h2>식사 추가</h2><small>한 가지 음식을 중앙에 크게 담아 주세요. 101종 분류 모델로 한식과 여러 반찬은 인식이 제한됩니다. 첫 분석 시 약 100MB를 내려받습니다.</small>
 <div class="row"><button id="camera" class="mint">📷 촬영</button><button id="gallery">사진 선택</button></div>
 <input type="file" hidden accept="image/*" capture="environment" id="take"><input type="file" hidden accept="image/*" id="pick">
 <img hidden id="pic" alt="선택한 음식"><div id="status" role="status"></div>
 <button class="yellow" id="search">🔍 음식 검색하기</button><button id="manual">칼로리 직접 입력</button>
 <div id="find" hidden><input type="search" id="q" aria-label="음식명" placeholder="쌀밥, 계란, 피자, chicken"><small>식약처 19,669건 · USDA 7,793건 · 음식명 또는 업체명 검색</small><div id="hits"></div></div>
 <form id="food"></form></article>
 <article id="basket"><h2>저장 전 확인 · ${cart.length}개</h2>${entries(cart)}<p>합계 ${fmt(sum(cart,'k'))} kcal</p><button id="more">＋ 다른 음식 검색</button><select aria-label="식사 구분" id="meal"><option>아침</option><option>점심</option><option>저녁</option><option>간식</option><option>음료</option></select><button class="mint" id="finish" ${cart.length?'':'disabled'}>확인하고 식사 저장</button></article>`
 $('basket').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.del,1);render()})
 $('finish').onclick=()=>{items.push(...cart.map(x=>({...x,info:$('meal').value+' · '+x.info})));cart=[];credit(2);commit();scrollTo(0,0)}
 function edit(row,name=''){
 const unit=row?.[11]||'g', source=row?.[11]?'식약처 ':'FDC '; const form=$('food');$('find').hidden=true
 form.innerHTML=(row?'<p>'+esc(row[0]||row[1])+'</p><small>'+esc(row[1])+' · '+source+esc(String(row[2]))+' · 100'+unit+'당 '+row[3]+' kcal'+'</small>'+number('amount','제공량 ('+unit+')',100,.1):'<label>음식명<input id="name" maxlength="90" required value="'+esc(name)+'"></label>'+number('amount','제공량 전체 열량 (kcal)'))+`<label>먹은 비율 (%)<input type="number" min="1" max="100" value="100" id="percent" required></label><div class="row">${[25,50,75,100].map(n=>'<button type="button">'+n+'%</button>').join('')}</div><p id="result"></p><button class="yellow">확인 목록에 추가</button>`
 $('amount').required=true
 const factor=()=>+$('amount').value*$('percent').value/100
 const kcal=()=>factor()*(row?row[3]/100:1)
 form.oninput=()=>{$('result').textContent=(row?row[3]+' × '+Number(factor().toFixed(3))+' ÷ 100 = ':'섭취 예정 기록 · ')+fmt(kcal())+' kcal'}
 form.querySelectorAll('[type=button]').forEach(b=>b.onclick=()=>{$('percent').value=parseInt(b.textContent);form.oninput()})
 form.oninput();form.scrollIntoView({block:'center'})
 form.onsubmit=ev=>{ev.preventDefault();if(!row&&!$('name').value.trim())return
 cart.push({name:row?row[0]||row[1]:$('name').value.trim(),info:row?factor().toFixed(1)+unit+' · '+source+row[2]:'직접 입력 '+$('percent').value+'%',k:kcal(),mac:row?row.slice(4,11).map(v=>v==null?null:v*factor()/100):null})
 render();$('basket').scrollIntoView()}
 }
 function find(name=''){
 $('food').innerHTML='';$('find').hidden=false;$('q').value=name;$('q').oninput();$('q').focus();$('q').scrollIntoView({block:'center'})
 }
 $('search').onclick=$('more').onclick=()=>find()
 $('manual').onclick=()=>edit(null,$('q').value)
 $('q').oninput=()=>{
 const norm=x=>x.toLowerCase().replace(/\s/g,'')
 const q=norm($('q').value),rows=[...koreanFoods,...foods].filter(r=>norm(r[0]+' '+r[1]).includes(q))
 if(q)rows.sort((a,b)=>Number(norm(b[0])===q)-Number(norm(a[0])===q)||a[0].length-b[0].length)
 $('hits').innerHTML=rows.length?'':'일치하는 음식이 없어요. 다른 이름이나 영문으로 검색하거나 직접 입력해 주세요.'
 let shown=0
 function moreResults(){
 rows.slice(shown,shown+40).forEach(r=>{const b=document.createElement('button');b.textContent=(r[0]?r[0]+' · ':'')+r[1]+' · ' +r[3]+' kcal / 100'+(r[11]||'g');b.onclick=()=>edit(r);$('hits').append(b)})
 shown+=40;if(shown<rows.length){const next=document.createElement('button');next.textContent='더 보기 · 총 '+rows.length+'건';next.onclick=()=>{next.remove();moreResults()};$('hits').append(next)}
 } moreResults()
 if(!rows.length){const b=document.createElement('button');b.textContent='이 이름으로 직접 입력';b.onclick=$('manual').onclick;$('hits').append(b)}
 }
 $('camera').onclick=()=>$('take').click();$('gallery').onclick=()=>$('pick').click()
 $('take').onchange=$('pick').onchange=async function(){
 const f=this.files[0];if(!f)return
 cleanup();const id=token,status=$('status'),img=$('pic');this.value=''
 img.hidden=true; $('find').hidden=true;$('food').innerHTML='';status.innerHTML='<p>기기에서 분석 중… 기다리는 동안 직접 검색할 수 있어요.</p>'
 img.src=url=URL.createObjectURL(f)
 const fail=msg=>{status.innerHTML='<p class="note">'+msg+'<br>아래에서 음식명을 검색하거나 다시 촬영해 주세요.</p>'}
 try{
 await img.decode();if(id!==token)return;img.hidden=false
 const list=await recognize(img)
 if(id!==token)return
 if(!list.length||!(list[0][1]>=.18))fail('음식을 인식하지 못했어요.')
 else{
 status.innerHTML='<p>혹시 이 음식인가요? 후보를 눌러 검색 결과를 확인하세요. 해당 음식이 없으면 직접 검색해 주세요.</p>'
 for(const [name,v] of list.filter(x=>x[1]>.025)){const b=document.createElement('button');b.textContent=name;b.onclick=()=>find(name);status.append(b)}
 }
 }catch{if(id===token)fail('사진을 분석하지 못했어요. 파일과 인터넷 연결을 확인하세요.')}
 finally{if(id===token){cancelPhoto();$('camera').textContent='다시 촬영';$('gallery').textContent='다른 사진 선택'}}
 }
 }
 if(section===1){
 pane.innerHTML=`<article><h2>이번 주 운동 · ${fmt(week().reduce((n,k)=>n+(a.minutes[k]||0),0))}분</h2><p>운동 시간은 홈에 자동 반영됩니다.</p></article><article><h2>하루 소비량 설정</h2><form id="base">${number('rest','안정 시 대사량 (kcal/일)',d.rest||book.rest,1)}<small>측정 결과지의 추정값 등을 입력하세요. 새 날짜의 기본값으로도 사용됩니다.</small>${number('life','운동 외 일상 활동 (kcal)',d.life??'')}${number('watch','또는 워치의 총 활동 열량 (kcal)',d.watch??'')}<small>워치 값에는 운동을 포함하고 안정 시 대사량은 제외하세요. 워치 입력 시 일상 활동과 운동 열량은 별도로 더하지 않습니다. 0도 입력할 수 있어요.</small><button class="mint">소비량 설정 저장</button></form></article>
 <article><h2>열량을 입력한 운동 합계 · ${fmt(ex)} kcal</h2><form id="move">${metPicker()}<label>운동명<input required id="sport" list="sports" placeholder="걷기, 수영 등"></label><datalist id="sports">${'걷기 달리기 수영 자전거 등산 요가 필라테스 근력운동 축구 농구 테니스 배드민턴'.split(' ').map(s=>'<option>'+s+'</option>').join('')}</datalist>${number('minutes','운동 시간 (분)','',1)}${number('cal','운동으로 추가 소비한 열량 (kcal)')}<small>시간만 기록하려면 열량은 비워 두세요. 열량을 추정하려면 체중과 MET를 입력하세요. (MET − 1) × 3.5 × 체중 × 분 ÷ 200으로 추정합니다.</small><div class="row">${number("mass","체중 (kg)","",1)}${number("mets","강도 (MET)","",1)}</div><button class="yellow">운동 기록 저장</button></form></article>`
 $('rest').required=$('minutes').required=true
 pickMet($('mets'),$('sport'))
 $('base').onsubmit=ev=>{ev.preventDefault();book.rest=d.rest=+$('rest').value;d.life=$('life').value;d.watch=$('watch').value;commit()}
 $('move').oninput=e=>{if(['mass','mets'].includes(e.target.id)||e.target.id==='minutes'&&($('mass').value||$('mets').value))$('cal').value=+$('mass').value>0&&+$('mets').value>=1&&+$('minutes').value>0?Math.round(($('mets').value-1)*3.5*$('mass').value*$('minutes').value/200):''}
 $('move').onsubmit=ev=>{ev.preventDefault();if(!$('sport').value.trim())return;items.push({name:$('sport').value,info:$('minutes').value+'분',minutes:+$('minutes').value,cal:$('cal').value===''?null:+$('cal').value});commit()}
 }
 if(section===2){
 const m=book.mode,meals=items.filter(x=>x.k!=null),mins=sum(items,'minutes')
 const pick=(...v)=>v[m]
 const nutrition=!meals.length?'식사 기록을 먼저 추가해 보세요.':meals.some(x=>!x.mac||x.mac[0]==null)?'단백질 정보가 빠진 음식이 있어요. 열량만으로는 단백질 섭취량을 판단할 수 없어요.':pick('기록한 단백질은 ','단백질 섭취량은 ','식품 DB 기반 단백질 추정량은 ')+fmt(sum(meals.map(x=>x.mac),0))+'g입니다. 끼니별로 단백질 식품이 있었는지 확인해 보세요.'
 const activity=mins?fmt(mins)+'분 운동을 기록했어요. '+pick('다음 운동 전 피로감을 살펴보세요.','운동시간과 함께 자각강도도 확인하세요.','운동 부하 해석에는 시간 외에 세션 RPE도 필요합니다.'):'운동 기록이 없어요. 오늘 걸은 시간부터 확인해 보세요.'
 const balance=bal==null?'식사와 소비량 설정을 입력하면 차이를 확인할 수 있어요.':pick('하루 차이보다 여러 날의 흐름을 살펴보세요.','에너지 균형은 일별 편차가 있어 주간 추세를 함께 확인하세요.','섭취량과 TDEE의 추정 오차 때문에 하루 차이로 체지방 변화를 추론하기 어렵습니다.')
 pane.innerHTML=`<article><span class="pill">기기 내 규칙 기반 · 짧은 답변</span><h2>나의 운동·영양 코치</h2><div class="row">${['일반','전공자','학술'].map((v,i)=>'<button data-mode="'+i+'" class="'+(i===m?'mint':'')+'">'+v+'</button>').join('')}</div><p>🍽️ ${nutrition}</p><p>👟 ${activity}</p><p>📊 ${balance}</p><small>학습용 안내입니다. 개인별 처방이나 진단을 제공하지 않습니다.</small></article>`
 pane.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{book.mode=+b.dataset.mode;save();render()})
 }
 if(section===3){
 const keys=Object.keys(book.days).filter(k=>k<=day&&book.days[k].items.length).sort().reverse().slice(0,30)
 const rows=keys.map(k=>[k,stats(book.days[k])])
 const max=Math.max(1,...rows.flatMap(([,s])=>[s.e,s.out]))
 pane.innerHTML='<article><h2>최근 30개 기록일</h2><small>섭취 / 예상 소비 (kcal) · 미완성 기록 포함</small>'+rows.map(([k,s])=>'<p>'+k+'　'+(book.days[k].items.some(x=>x.k!=null)?fmt(s.e):'—')+' / '+fmt(s.out)+'</p><progress value="'+s.e+'" max="'+max+'"></progress>'+(s.out!=null?'<progress style="accent-color:#7460d2" value="'+s.out+'" max="'+max+'"></progress>':'')).join('')+(rows.length?'<button id="csv">CSV 내려받기</button>':'<p>저장된 기록이 없어요.</p>')+'</article>'
 if(rows.length)$('csv').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff날짜,섭취(kcal),예상소비(kcal),차이(kcal)\n'+rows.map(([k,s])=>[k,book.days[k].items.some(x=>x.k!=null)?s.e:'',s.out,s.bal].join(',')).join('\n')],{type:'text/csv'}));link.download='energy.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)}
 }
 }
 render()
}
