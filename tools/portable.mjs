import {readFileSync, writeFileSync} from 'node:fs'
const load = path => readFileSync('dist/'+path,'utf8')
let html = load('index.html')
const media = {movie:readFileSync('1797434966975.mp4').toString('base64')}
for (const name of ['front','right','left','back','up','down']){
  media[name] = readFileSync('dist/room/'+name+'.webp').toString('base64')
}
const license = readFileSync('node_modules/three/LICENSE','utf8')
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_,path)=>'<style>'+load(path)+'</style>')
  .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, (_,path)=>
    '<!-- Three.js\n'+license+'-->\n<script id="media" type="application/json">'+JSON.stringify(media)+'</script>\n'+
    '<script type="module">'+load(path).replaceAll('</script','<\\/script')+'</script>')
if (!html.includes('id="media"') || !html.includes('<style>')) throw Error('Failed to inline the viewer')
writeFileSync('Afterglow.html',html)
console.log('Saved Afterglow.html for offline use')
