const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium,webkit} = require(path.join(process.env.PETIT_TEST_TOOLS, 'node_modules/playwright'));

const root = path.resolve('dist');
const output = path.join(process.env.RUNNER_TEMP, 'petit-layout');
fs.mkdirSync(output, {recursive: true});
const mime = {'.webp':'image/webp','.woff2':'font/woff2','.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const target = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!target.startsWith(root + path.sep)) {
    response.writeHead(403).end();
    return;
  }
  fs.readFile(target, (error, bytes) => {
    if (error) response.writeHead(404).end();
    else {
      response.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
      response.end(bytes);
    }
  });
});

async function test(type, name) {
  const browser = await type.launch()
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto('http://127.0.0.1:4180/')
    await page.waitForSelector('body:not(.waiting) #discover')
    await page.waitForFunction(() => document.querySelectorAll('.track .slide').length >= 10)
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior='auto'
      window.scrollTo(0,document.querySelector('#accueil').offsetHeight)
    })
    await page.waitForFunction(() => document.querySelector('.track').getAnimations().some(a=>a.playState==='running'))
    const before = await page.evaluate(() => document.querySelector('.track').getAnimations()[0].currentTime)
    await page.evaluate(() => window.scrollBy(0,85))
    await page.waitForFunction(t=>document.querySelector('.track').getAnimations()[0].currentTime > t+260,before)
    assert(await page.evaluate(()=>window.scrollY>document.querySelector('#accueil').offsetHeight))
    await page.locator('.dock.show').waitFor()
    await page.screenshot({path:path.join(output,name+'-vitrines.png')})
    assert.deepEqual(errors,[])
  } finally { await browser.close() }
}
server.listen(4180,'127.0.0.1',async()=>{
  try { await test(chromium,'chrome'); await test(webkit,'webkit') }
  catch(e){console.error(e);process.exitCode=1}
  finally{server.close()}
})
