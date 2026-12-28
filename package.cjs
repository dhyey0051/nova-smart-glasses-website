const fs=require('fs');process.chdir(__dirname);const read=f=>fs.readFileSync(f,'utf8');const uri=f=>'data:image/webp;base64,'+fs.readFileSync(f).toString('base64');let h=read('index.html');
let html=h;
for(let f of ['style.css','v5.css','type7.css'])html=html.replace('<link rel="stylesheet" href="'+f+'">',()=>'<style>'+read(''+f)+'</style>');
for(let m of [...html.matchAll(/<script src="(.*?)"><\/script>/g)]) html=html.replace(m[0],()=>'<script>'+read(''+m[1])+'</script>');
let files=['portrait.webp','product.webp','pov.webp',...fs.readdirSync('assets/reel').map(f=>'reel/'+f),'pov/cycling.mp4','pov/walking.mp4'];
const media={};for(const f of files){const file='assets/'+f; if(f.endsWith('mp4')||f.includes('look'))media[file]='data:'+(f.endsWith('mp4')?'video/mp4':'image/webp')+';base64,'+fs.readFileSync(''+file).toString('base64');else html=html.replaceAll(file,()=>uri(''+file))}
for(const f of fs.readdirSync('assets/fonts').filter(f=>f.endsWith('.woff2')))html=html.replaceAll('assets/fonts/'+f,()=> 'data:font/woff2;base64,'+fs.readFileSync('assets/fonts/'+f).toString('base64'));html=html.replace('<body>',()=>'<body><script>window.embedded='+JSON.stringify(media)+'</script>');fs.writeFileSync('NOVA-Smart-Glasses.html',html);console.log(html.length)
