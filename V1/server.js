const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
process.env.VEDANTH_ENQUIRY_DIR ||= path.resolve(__dirname,'../.vedanth-enquiries')
const type={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',png:'image/png',woff2:'font/woff2'}
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost')
  if(url.pathname==='/api/enquiry')return await require('./api/enquiry.js')(req,res)
  let key=decodeURIComponent(url.pathname.slice(1))||'index.html'
  if(!/^(?:(assets|vendor)\/)?[\w. -]+$/.test(key)||key==='server.js'||!Object.hasOwn(type,key.split('.').pop())){res.writeHead(404);return res.end()}
  const data=await fs.promises.readFile(path.join(__dirname,key))
  res.writeHead(200,{'Content-Type':type[key.split('.').pop()],'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});res.end(data)
 }catch(err){res.writeHead(err.code==='ENOENT'?404:500);res.end()}
})
server.listen(Number(process.env.PORT)||4187,'127.0.0.1',()=>console.log('Vedanth • http://127.0.0.1:'+server.address().port))
