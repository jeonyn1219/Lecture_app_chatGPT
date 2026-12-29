const dishes='애플파이 등갈비 바클라바 소고기카르파초 육회 비트샐러드 베녜 비빔밥 브레드푸딩 브렉퍼스트부리토 브루스케타 시저샐러드 카놀리 카프레제 당근케이크 세비체 치즈케이크 치즈플레이트 치킨카레 구운닭가슴살 닭날개 초콜릿케이크 초콜릿무스 추로스 클램차우더 클럽샌드위치 크랩케이크 크렘브륄레 크로크마담 컵케이크 달걀요리 도넛 만두 에다마메 에그베네딕트 에스카르고 팔라펠 필레미뇽 피시앤칩스 푸아그라 양파수프 감자튀김 프렌치토스트 오징어튀김 볶음밥 프로즌요거트 마늘빵 뇨키 그릭샐러드 치즈샌드위치 구운연어 과카몰리 교자 햄버거 수프 핫도그 우에보스란체로스 후무스 아이스크림 라자냐 랍스터비스크 랍스터롤 마카로니치즈 마카롱 된장국 홍합 나초 오믈렛 어니언링 굴 팟타이 파에야 팬케이크 판나코타 북경오리 쌀국수 피자 돼지갈비 푸틴 프라임립 샌드위치 라멘 라비올리 레드벨벳케이크 리조또 사모사 회 관자 해초샐러드 새우요리 볼로네제 카르보나라 스프링롤 스테이크 딸기케이크 초밥 타코 타코야키 티라미수 참치회 와플'.split(' ')
let worker,photoTimer
function cancelPhoto(){clearTimeout(photoTimer);worker?.terminate();worker=null}
async function recognize(img){
 const c=document.createElement('canvas'),w=img.naturalWidth,h=img.naturalHeight,s=Math.min(w,h)
 c.width=c.height=224
 const ctx=c.getContext('2d')
 ctx.drawImage(img,(w-s)/2,(h-s)/2,s,s,0,0,224,224)
 const pix=ctx.getImageData(0,0,224,224).data,n=224*224,data=new Float32Array(n*3)
 let total=0,squares=0
 for(let i=0;i<n;i++){
 total+=pix[4*i];squares+=pix[4*i]**2
 for(let j=0;j<3;j++)data[j*n+i]=(pix[i*4+j]/255-[.485,.456,.406][j])/[.229,.224,.225][j]
 }
 if(squares/n-(total/n)**2<36)return []
return new Promise((resolve,reject)=>{
 cancelPhoto()
 worker=new Worker('./ai/worker.js')
 const timer=photoTimer=setTimeout(()=>{cancelPhoto();reject()},90000)
 worker.onerror=()=>{clearTimeout(timer);reject()}
 worker.onmessage=({data:values})=>{
 clearTimeout(timer)
 if(!values)return reject()
 resolve(values.map((v,i)=>[dishes[i],v]).sort((a,b)=>b[1]-a[1]).slice(0,5))
 }
 worker.postMessage(data,[data.buffer])
 })
}
