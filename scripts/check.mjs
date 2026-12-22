import fs from 'node:fs'
import assert from 'node:assert/strict'
const html=fs.readFileSync('dist/index.html','utf8')
assert.equal((html.match(/<h1[ >]/g)||[]).length,1)
assert(html.includes('noindex') && html.includes('application/ld+json'))
for(const [,file] of html.matchAll(/(?:src|href)="([^"#:\?]+)"/g)){
  assert(fs.statSync('dist/'+file).size>0,file)
}
assert(fs.statSync('dist/media/centre.svg').size>0)
console.log('V14 static files verified')
