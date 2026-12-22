// Create a portable, self-contained HTML preview from the local assets.
const fs=require('node:fs'),path=require('node:path')
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8')
const data=(mime,p)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(__dirname,p)).toString('base64')
const photos={}
for(const file of fs.readdirSync(path.join(__dirname,'assets'))){
 if(file.endsWith('.webp'))photos[file.slice(0,-5)]=data('image/webp','assets/'+file)
}
const html=read('index.html')
 .replaceAll('assets/crest.png',data('image/png','assets/crest.png'))
 .replace('assets/campus-building.webp',photos['campus-building'])
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>{
  const style=read(file).replace(/url\((vendor\/[^)]+\.woff2)\)/g,(_,font)=>'url('+data('font/woff2',font)+')')
  return '<style>'+style+'</style>'
 })
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
  if(file==='assets/crest.js')return '<script>window.offlinePhotos='+JSON.stringify(photos)+'</script>'
  const js=read(file).replace('assets/${name}.webp','${window.offlinePhotos[name]}')
  return '<script>'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>'
 })
const licences=['LICENSE','inter-license.txt','poppins-license.txt','playfair-display-license.txt'].map(file=>read('vendor/'+file)).join('\n')
fs.writeFileSync(path.join(__dirname,'..','A Day at Vedanth.html'),html+'\n<!--\n'+licences+'\n-->')
