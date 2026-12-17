import {readFileSync, writeFileSync,readdirSync} from 'node:fs'
const load = path => readFileSync('dist/'+path,'utf8')
let html = load('index.html')
const license = readFileSync('node_modules/three/LICENSE','utf8')
const audio=readdirSync('dist/assets').find(file=>file.endsWith('.mp3'))
const embedded='data:audio/mpeg;base64,'+readFileSync('dist/assets/'+audio).toString('base64')
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_,path)=>'<style>'+load(path)+'</style>')
  .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, (_,path)=>
    '<!-- Three.js\n'+license+'-->\n<script type="module">'+
    load(path).replaceAll(audio,embedded).replaceAll('</script','<\\/script')+'</script>')
if (!html.includes('data:audio/') || html.split('data:image/webp;base64,').length-1 !== 2 || !html.includes('<style>')) {
  throw Error('Failed to inline the viewer, illustrated prints, harbor horizon or soundtrack')
}
writeFileSync('Afterglow.html',html)
console.log('Saved Afterglow.html for offline use')
