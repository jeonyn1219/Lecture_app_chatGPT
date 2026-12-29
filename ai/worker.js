importScripts('./ort.wasm.min.js')
let net
onmessage=async({data})=>{try{
 ort.env.wasm.numThreads=1
 ort.env.wasm.simd=true
 ort.env.wasm.wasmPaths=new URL('./',location.href).href
 if(!net){
 const chunks=await Promise.all([0,1,2,3,4].map(async k=>{
 const r=await fetch('./part0'+k)
 if(!r.ok)throw Error()
 return r.arrayBuffer()
 }))
 net=await ort.InferenceSession.create(await new Blob(chunks).arrayBuffer(),{executionProviders:['wasm']})
}
 const logits=(await net.run({pixel_values:new ort.Tensor('float32',data,[1,3,224,224])})).logits.data
 const exp=Array.from(logits,x=>Math.exp(x-Math.max(...logits))),sum=exp.reduce((a,b)=>a+b)
postMessage(exp.map(v=>v/sum))
}catch{postMessage(null)}}
