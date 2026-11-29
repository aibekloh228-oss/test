// Рендер: node render.cjs test <кадры через запятую> | node render.cjs full [w] [h]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const dir = require('path').resolve(__dirname,'..'), mode = process.argv[2] || 'test';
const W = +(process.argv[3] || 720), H = +(process.argv[4] || 1280);
const mime = { '.json':'application/json', '.html':'text/html', '.js':'text/javascript' };
const srv = http.createServer((q,r)=>{ const f=path.join(dir,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]); fs.readFile(f,(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}); r.end(d); }); });
(async()=>{
  await new Promise(r=>srv.listen(0,r)); const port=srv.address().port;
  const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
  const pg = await b.newPage({ viewport:{ width:W, height:H } });
  pg.on('console', m=>console.log('[page]', m.text())); pg.on('pageerror', e=>console.log('[err]', e.message));
  await pg.goto(`http://localhost:${port}/index.html?w=${W}&h=${H}`);
  await pg.waitForFunction('window.READY===true',{timeout:60000});
  const total = await pg.evaluate('window.TOTAL'); const frames = Math.round(total*30);
  console.log('total', total.toFixed(2), 's,', frames, 'frames');
  if (mode==='test') {
    fs.mkdirSync('/tmp/claude-0/-home-user-test/0b4a4564-00e8-5ddf-b850-dafc799684bc/scratchpad/ft',{recursive:true});
    const list=(process.argv[5]||'0').split(',').map(Number); const t0=Date.now();
    for (const f of list){ const d=await pg.evaluate(f=>window.renderFrame(f), f); fs.writeFileSync(`/tmp/claude-0/-home-user-test/0b4a4564-00e8-5ddf-b850-dafc799684bc/scratchpad/ft/f${String(f).padStart(4,'0')}.jpg`, Buffer.from(d,'base64')); }
    console.log('ms/frame', (Date.now()-t0)/list.length);
  } else {
    const out = path.join(dir,'out','video_silent.mp4');
    const ff = spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
    const t0=Date.now();
    for (let f=0; f<frames; f++){ const d=await pg.evaluate(f=>window.renderFrame(f), f); if(!ff.stdin.write(Buffer.from(d,'base64'))) await new Promise(r=>ff.stdin.once('drain',r)); if(f%60===0) console.log('frame',f,'/',frames,((Date.now()-t0)/1000).toFixed(0)+'s'); }
    ff.stdin.end(); await new Promise(r=>ff.on('close',r)); console.log('done', out);
  }
  await b.close(); srv.close();
})();
