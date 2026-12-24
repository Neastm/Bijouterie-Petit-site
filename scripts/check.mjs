import fs from 'node:fs'
import assert from 'node:assert/strict'
const html=fs.readFileSync('dist/index.html','utf8')
assert.equal((html.match(/<h1[ >]/g)||[]).length,1)
const origin='https://bijouteriepetit.com/'
const read=name=>fs.readFileSync('dist/'+name,'utf8')
assert(!/<meta\b[^>]*(noindex|nofollow|content=["']none["'])/i.test(html))
assert(html.includes('rel="canonical" href="'+origin+'"'))
assert(html.includes('property="og:url" content="'+origin+'"'))
assert(read('robots.txt').includes('Sitemap: '+origin+'sitemap.xml'))
assert(read('sitemap.xml').includes('<loc>'+origin+'</loc>'))
const shop=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
assert.equal(shop.url,origin)
assert.equal(shop['@type'],'JewelryStore')
assert.equal(shop.address.addressLocality,'Alès')
assert.deepEqual(shop.openingHoursSpecification.map(s=>[s.opens,s.closes]),[['10:00','12:15'],['14:30','18:45']])
for(const image of [...shop.image,shop.logo])assert(fs.statSync('dist'+new URL(image).pathname).size>0)
assert(read('mentions-legales.html').includes(shop.email))
for(const [,file] of html.matchAll(/(?:src|href)="([^"#:\?]+)"/g)){
  assert(fs.statSync('dist/'+file).size>0,file)
}
assert(fs.statSync('dist/media/centre.svg').size>0)
console.log('V14 static files verified')
