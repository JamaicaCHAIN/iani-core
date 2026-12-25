// record: node rec.mjs rec file ; replay: node rec.mjs play file
import http from 'node:http';import fs from 'node:fs';const [,,mode,file]=process.argv;const port=mode=='rec'?9955:8080;
let d=mode=='play'?JSON.parse(fs.readFileSync(file)):{};let fixed=null;const k=(m,p)=>m+JSON.stringify(p);
const ask=b=>fetch('http://127.0.0.1:9944',{method:'POST',headers:{'content-type':'application/json'},body:b}).then(r=>r.json());
http.createServer(async(q,r)=>{let b='';for await(const c of q)b+=c;if(q.method!=='POST'){r.writeHead(200,{'content-type':'text/html'});return r.end('<h1>Test shop</h1><p><a href="jamwallet://open#/goods/0">Buy in LIGNUM</a></p><p><a href="http://example.com">insecure</a></p>')}
const {method:m,params:p=[]}=JSON.parse(b);let res;const key=k(m,p);
if(mode=='rec'){if(key in d)res=d[key];else{res=await ask(b);delete res.id;d[key]=res;fs.writeFileSync(file,JSON.stringify(d))}}else res=d[key]??{jsonrpc:'2.0',result:null};
r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify({...res,id:1}))}).listen(port,'0.0.0.0')
