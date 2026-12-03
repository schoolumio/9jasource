const { chromium } = require('playwright'); const U=process.env.BASE_URL||'http://localhost:3000'; let fails=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++;};
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:900}}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
// public
await p.goto(U); ok((await p.title()).includes('9jaSource'),'home title'); ok(await p.locator('.floor').count()===2,'home floors from DB');
await p.fill('#q','shoes'); await p.click('.search .btn'); await p.waitForURL(/products/); ok(await p.locator('.pc').count()===4,'search shoes -> 4 products');
// quick RFQ -> login redirect -> demo buyer -> prefilled
await p.goto(U); await p.fill('.rfq-q [name=pn]',"Men's leather loafers"); await p.fill('.rfq-q [name=qty]','500'); await p.fill('.rfq-q [name=dest]','Lagos, Lagos'); await p.click('.rfq-q .btn');
await p.waitForURL(/login/); ok(p.url().includes('next='),'rfq gate redirects to login with next');
await p.click('.demobox button:has-text("Buyer")'); await p.waitForURL(/rfq\/new/); ok(await p.inputValue('[name=product]')==="Men's leather loafers",'prefilled product after login'); ok(await p.inputValue('[name=qty]')==='500','prefilled qty');
// direct RFQ to demo manufacturer m1
await p.goto(U+'/manufacturers?cat=Footwear'); await p.click('a:has-text("Ariaria Step Footwear")'); await p.click('.mh-in a:has-text("Request a quotation")');
await p.fill('[name=product]',"Men's leather loafers"); await p.fill('[name=qty]','500'); await p.fill('[name=specs]','Black, sizes 40-46'); await p.fill('[name=destCity]','Lagos'); await p.fill('[name=needBy]','2027-06-01');
await p.click('button:has-text("Submit RFQ")'); await p.waitForURL(/\/buyer/); ok(await p.locator('.notice').count()===1,'rfq submitted notice');
const q=await p.locator('.quote').first().innerText(); ok(/₦15,200/.test(q)&&/₦7,600,000/.test(q),'sample quotation 15,200 x 500 = 7,600,000');
// validation error
await p.goto(U+'/rfq/new'); await p.fill('[name=product]','x'); await p.fill('[name=qty]','5'); await p.fill('[name=specs]','abc de'); await p.fill('[name=destCity]','Lagos'); await p.fill('[name=needBy]','2027-06-01'); await p.fill('[name=product]','a'); await p.click('button:has-text("Submit RFQ")'); await p.waitForSelector('.err'); ok(true,'server-side validation error shown: '+(await p.locator('.err').innerText()));
// accept
await p.goto(U+'/buyer'); await p.click('button:has-text("Accept & create purchase order")'); await p.waitForSelector('.order'); ok(/PO-\d{4}-[0-9A-F]{6}/.test(await p.locator('.order h3').innerText()),'PO created');
// dispute
await p.fill('.order input[name=reason]','Sample colour does not match'); await p.click('.order button:has-text("Raise dispute")'); await p.waitForSelector('.order .warn'); ok(true,'dispute raised');
// authz: buyer to admin/maker
await p.goto(U+'/admin'); ok(p.url().includes('wrong-role'),'buyer blocked from /admin'); await p.goto(U+'/maker'); ok(p.url().includes('wrong-role'),'buyer blocked from /maker');
// maker flow with demo maker
await p.goto(U+'/login?error=x'); await p.click('form button:has-text("Sign out")').catch(()=>{}); 
await ctx.clearCookies(); await p.goto(U+'/login'); await p.click('.demobox button:has-text("Manufacturer")'); await p.waitForURL(/maker/);
ok(await p.locator('.card h3:has-text("Safety boots")').count()>=1,'maker sees seeded open RFQ in inbox');
await p.click('summary:has-text("Send quotation") >> nth=0'); await p.fill('.qform [name=unit]','23500'); await p.fill('.qform [name=valid]','2027-01-30'); await p.click('.qform button:has-text("Submit quotation")'); await p.waitForURL(/notice=quote-sent/); ok(true,'maker sent quote');
await p.click('.order button:has-text("Mark as")'); await p.waitForSelector('.stages li.now:has-text("In production")'); ok(true,'maker advanced order to In production');
// new manufacturer registers with real password, logs out, logs back in
await ctx.clearCookies(); await p.goto(U+'/register-manufacturer'); await p.fill('[name=owner]','Chika Obi'); await p.fill('[name=phone]','08031234567'); await p.fill('[name=email]','chika@example.com'); await p.fill('[name=password]','Str0ngPass!9'); await p.fill('[name=name]','Chika Sandals Co'); await p.fill('[name=address]','12 Factory Rd, Aba'); await p.fill('[name=about]','We make leather sandals in Aba.'); await p.click('button:has-text("Create profile")'); await p.waitForURL(/maker/); ok(await p.locator('h1:has-text("Chika Sandals Co")').count()===1,'new manufacturer registered');
await p.click('summary:has-text("Add a product")'); await p.fill('.addp [name=name]','Chika Sandal'); await p.fill('.addp [name=desc]','Handmade leather sandal'); await p.fill('.addp [name=t1p]','5200'); await p.click('.addp button:has-text("Publish product")'); await p.waitForURL(/product-added/); ok(await p.locator('.pc:has-text("Chika Sandal")').count()===1,'product published');
await p.click('button:has-text("Sign out")'); await p.goto(U+'/login'); await p.fill('form >> nth=1 >> [name=email]','chika@example.com').catch(()=>{});
await p.locator('input[name=email]').first().fill('chika@example.com'); await p.locator('input[name=password]').first().fill('wrongpass'); await p.locator('button:has-text("Sign in")').click(); await p.waitForSelector('.err'); ok((await p.locator('.err').innerText()).includes('Incorrect'),'wrong password rejected');
await p.locator('input[name=password]').first().fill('Str0ngPass!9'); await p.locator('button:has-text("Sign in")').click(); await p.waitForURL(/maker/); ok(true,'real password login works');
// admin verification + dispute resolution
await ctx.clearCookies(); await p.goto(U+'/login'); await p.click('.demobox button:has-text("Admin")'); await p.waitForURL(/admin/);
const card=p.locator('.card:has-text("Chika Sandals Co")'); ok((await card.innerText()).includes('L0'),'new maker is L0');
await card.locator('form:has-text("Owner identity") button').click(); await p.waitForTimeout(800); await p.locator('.card:has-text("Chika Sandals Co") form:has-text("Business registration") button').click(); await p.waitForTimeout(800);
ok((await p.locator('.card:has-text("Chika Sandals Co")').innerText()).includes('L1'),'admin verification -> L1');
await p.click('.order button:has-text("Mark dispute resolved")'); await p.waitForTimeout(800); ok((await p.locator('.order .warn').first().innerText()).includes('Resolved'),'admin resolved dispute');
await p.goto(U+'/manufacturers'); ok(await p.locator('.badge.b1:has-text("L1")').count()>=1,'public profile shows L1 badge');
// headers
const r=await p.request.get(U+'/'); const h=r.headers(); ok(!!h['content-security-policy']&&h['x-frame-options']==='DENY'&&!h['x-powered-by'],'security headers set');
// mobile
await p.setViewportSize({width:390,height:844}); await p.goto(U); ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no horizontal scroll on mobile');
await p.screenshot({path:'e2e-mobile.png'}); await p.setViewportSize({width:1280,height:900}); await p.goto(U); await p.screenshot({path:'e2e-home.png'});
console.log('console errors:',errs.filter(e=>!/Failed to load resource.*(401|404)/.test(e))); console.log(fails?`${fails} FAILED`:'ALL PASSED'); await b.close();})();
