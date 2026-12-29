import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {mkdirSync,createReadStream,statSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
const base=fileURLToPath(new URL('.',import.meta.url))
const folder=process.env.DATA_DIR||join(homedir(),'.lecture-classroom')
mkdirSync(folder,{recursive:true,mode:0o700})
const db=new DatabaseSync(join(folder,'classroom.sqlite'))
db.exec(`PRAGMA secure_delete=ON;
CREATE TABLE IF NOT EXISTS accounts(
uid TEXT PRIMARY KEY,school TEXT,sid TEXT,nick TEXT,salt TEXT,digest TEXT,
state TEXT DEFAULT '{}',rev INTEGER DEFAULT 0,updated TEXT DEFAULT CURRENT_TIMESTAMP);`)
const find=uid=>db.prepare('SELECT * FROM accounts WHERE uid=?').get(uid)
const port=Number(process.env.PORT||8787),url='http://127.0.0.1:'+port
const origins=new Set([url,'http://localhost:'+port,...(process.env.APP_ORIGIN||'').split(',').filter(x=>x.startsWith('https://'))])
const random=()=>randomBytes(32).toString('hex')
let setup=find('teacher')?null:random()
const sessions=new Map(),limits=new Map()
const ttl=3600000
setInterval(()=>{for(const m of [sessions,limits])for(const [k,v] of m)if(v.until<Date.now())m.delete(k)},60000).unref()
const derive=promisify(scrypt)
let busy=0
async function digest(pass,salt){
 busy++
 try{return await derive(pass,salt,64,{N:131072,r:8,p:1,maxmem:192*1024*1024})}
 finally{busy--}
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.ttf':'font/ttf','.webp':'image/webp'}
createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Frame-Options','DENY')
 const reply=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(typeof obj==='string'?{error:obj}:obj))}
 try{
 if(!path.startsWith('/api/')){
 if(!/^\/(index\.html|Jua\.ttf|sw\.js|style\.css|manifest\.webmanifest|(?:js|img|ai)\/[\w.-]+)?$/.test(path)||path.includes('..'))return reply(404,'경로 오류')
 const file=join(base,path==='/'?'index.html':path)
 if(!statSync(file,{throwIfNoEntry:false})?.isFile())return reply(404,'파일 없음')
 res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream')
 createReadStream(file).on('error',()=>res.destroy()).pipe(res);return
 }
 res.setHeader('Cache-Control','no-store')
 const origin=req.headers.origin
 if(origin&&!origins.has(origin))return reply(403,'등록되지 않은 접속 주소입니다.')
 if(origin)res.setHeader('Access-Control-Allow-Origin',origin)
 res.setHeader('Vary','Origin')
 res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type')
 res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS')
 if(req.method==='OPTIONS'){res.writeHead(204);res.end();return}
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return reply(400,'요청 형식 오류')
 const chunks=[];let size=0
 for await(const chunk of req){size+=chunk.length;if(size>4000000)return reply(413,'저장 용량을 초과했습니다.');chunks.push(chunk)}
 const b=JSON.parse(Buffer.concat(chunks).toString())
 const token=req.headers.authorization?.replace(/^Bearer /,'')
 const session=sessions.get(token)
 if(['/api/login','/api/register','/api/setup'].includes(path)){
 const {school,sid,nick,pass}=b,staff=path==='/api/setup'||(path==='/api/login'&&b.staff===true)
 if(!staff&&(!['K','G','H','N'].includes(school)||typeof sid!=='string'||!/^\d{4,20}$/.test(sid)))return reply(400,'학교와 학번을 확인하세요.')
 const uid=staff?'teacher':school+'-'+sid
 if(typeof pass!=='string'||pass.length<10||pass.length>128)return reply(400,'비밀번호는 10~128자로 설정하세요.')
 const rate=limits.get(uid)
 if(rate?.until>Date.now()&&rate.count>=8)return reply(429,'잠시 후 다시 시도하세요.')
 if(busy>=2)return reply(503,'다른 로그인 처리 중입니다. 잠시 후 다시 시도하세요.')
 limits.set(uid,{count:rate?.until>Date.now()?rate.count+1:1,until:Date.now()+60000})
 let user=find(uid)
 if(path!=='/api/login'){
 if(staff&&(!setup||b.code!==setup))return reply(403,'서버 창의 최초 설정 주소를 확인하세요.')
 if(!staff&&(typeof nick!=='string'||!nick.trim()||nick.length>16||b.agree!==true))return reply(400,'닉네임과 공유 동의를 확인하세요.')
 if(user)return reply(409,'이미 가입된 계정입니다.')
 const salt=random(),hash=await digest(pass,salt)
 const result=db.prepare('INSERT OR IGNORE INTO accounts(uid,school,sid,nick,salt,digest) VALUES(?,?,?,?,?,?)').run(uid,staff?'':school,staff?'':sid,staff?'교수자':nick.trim(),salt,hash.toString('hex'))
 if(!result.changes)return reply(409,'이미 가입된 계정입니다.')
 if(staff)setup=null
 limits.delete(uid);return reply(200,{ok:true})
 }
 const hash=await digest(pass,user?.salt||random())
 if(!user||!timingSafeEqual(hash,Buffer.from(user.digest,'hex')))return reply(401,'계정 정보 또는 비밀번호를 확인하세요.')
 limits.delete(uid)
 const key=random();sessions.set(key,{uid,until:Date.now()+ttl})
 return reply(200,{key,staff,school:user.school,nick:user.nick,rev:user.rev,state:JSON.parse(user.state)})
 }
 if(!session||session.until<=Date.now())return reply(401,'로그인 시간이 만료되었습니다. 다시 로그인하세요.')
 session.until=Date.now()+ttl
 if(path==='/api/logout'){sessions.delete(token);return reply(200,{ok:true})}
 if(path==='/api/save'&&session.uid!=='teacher'){
 if(!b.state||typeof b.state!=='object'||b.state.school!==session.uid[0]||!Number.isInteger(b.rev))return reply(400,'저장 형식 오류')
 const result=db.prepare('UPDATE accounts SET state=?,rev=rev+1,updated=CURRENT_TIMESTAMP WHERE uid=? AND rev=?').run(JSON.stringify(b.state),session.uid,b.rev)
 return result.changes?reply(200,{rev:b.rev+1}):reply(409,'다른 기기에서 수정했습니다. 다시 로그인해 최신 기록을 확인하세요.')
 }
 if(session.uid!=='teacher')return reply(403,'교수자 전용입니다.')
 if(path==='/api/list')return reply(200,db.prepare("SELECT uid,school,sid,nick,updated FROM accounts WHERE uid!='teacher' ORDER BY school,sid").all())
 if(path==='/api/detail'&&b.uid!=='teacher'){
 const u=find(b.uid);if(!u)return reply(404,'학생이 없습니다.')
 return reply(200,{state:JSON.parse(u.state),updated:u.updated})
 }
 reply(404,'경로 오류')
 }catch{if(!res.headersSent)reply(400,'요청을 처리할 수 없습니다.')}
}).listen(port,process.env.HOST||'127.0.0.1',()=>{
 console.log('강의실 '+url)
 if(setup)console.log('교수자 최초 설정 (공유 금지) '+url+'/#setup='+setup)
 console.log('기록 보관 위치 '+folder)
})
