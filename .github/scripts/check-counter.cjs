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

server.listen(4181,'127.0.0.1',async()=>{
  let browser
  try {
    browser=await chromium.launch()
    for (const [width,height] of [[390,844],[1255,557],[1440,900]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto('http://127.0.0.1:4181/')
      await page.waitForSelector('body:not(.waiting) #discover')
      assert.equal(await page.locator('.scene').count(),4)
      assert.equal(await page.locator('#discover').getAttribute('href'),'#vitrines')
      if(width===1255)assert((await page.locator('header').boundingBox()).height<=64)
      await page.screenshot({path:path.join(output,'accueil-'+width+'.png')})
      await page.locator('.tabs button').nth(1).click()
      await page.waitForSelector('#discover[href="#joaillerie"]')
      await page.locator('[data-open="rdv"]').first().click()
      await page.waitForSelector('dialog#rdv[open]')
      assert.deepEqual(errors,[])
      await page.close()
    }
  } catch(e){console.error(e);process.exitCode=1}
  finally{await browser?.close();server.close()}
})
