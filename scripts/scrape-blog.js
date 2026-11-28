// Renders every blog post on petglamspa.com and saves title, date, description and body HTML.
const {chromium}=require(process.env.PW||'playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
const sm=await (await fetch('https://petglamspa.com/sitemap.blog.xml')).text();
const urls=[...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(u=>u.includes('/f/'));const out=[];
for(const u of urls){await p.goto(u,{waitUntil:'load',timeout:60000});await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const meta=n=>(document.querySelector('meta[property="'+n+'"],meta[name="'+n+'"]')||{}).content||'';const title=meta('og:title');
const hs=[...document.querySelectorAll('h1,h2,h3,h4')].filter(h=>title&&h.textContent.trim().startsWith(title.trim().slice(0,30)));let c=hs[hs.length-1];let body=null;
if(c){let e=c.parentElement;while(e&&e.innerText.length<1200)e=e.parentElement;body=e;}
const clean=el=>{const keep=['H2','H3','H4','P','UL','OL','LI','STRONG','B','EM','I','BR','A'];const walk=n=>{if(n.nodeType===3)return n.textContent.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'})[c]);if(n.nodeType!==1)return '';const inner=[...n.childNodes].map(walk).join('');const t=n.tagName;if(['SCRIPT','STYLE','BUTTON','svg','IMG','FORM','NAV'].includes(t))return '';if(keep.includes(t)){if(t==='BR')return '<br>';if(t==='A')return inner;const tt=t==='B'?'strong':t==='I'?'em':t.toLowerCase();return '<'+tt+'>'+inner+'</'+tt+'>';}return inner;};return walk(el);};
const date=(document.body.innerText.match(/(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}/)||[])[0]||'';
return {title,desc:meta('description'),image:meta('og:image'),date,html:body?clean(body):'',len:body?body.innerText.length:0};});
r.url=u;r.slug=u.split('/f/')[1];out.push(r);console.log(r.slug,r.date,r.len);}
fs.writeFileSync(process.env.OUT||'blog.json',JSON.stringify(out,null,1));await b.close();})();
