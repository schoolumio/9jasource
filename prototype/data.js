/* 9jaSource prototype seed data.
   ALL businesses, people, prices and figures below are FICTIONAL demonstration data.
   Nothing here is a real manufacturer, and no demo business has been verified. */
window.SEED = (function () {
  const CATS = ["Footwear","Leather goods","Bags and luggage","Garments and fashion","Textiles","Furniture","Building materials","Industrial components","Plastics and packaging","Agricultural processing","Machinery and tools","Other"];
  const BADGES = [
    {lvl:0,name:"Listed",desc:"Self-declared profile. No checks completed by 9jaSource."},
    {lvl:1,name:"Identity & Registration checked",desc:"Owner identity and business registration (e.g. CAC) reviewed by 9jaSource staff."},
    {lvl:2,name:"Premises verified",desc:"Level 1 plus a physical visit or live video inspection of the factory/workshop."},
    {lvl:3,name:"Quality documented",desc:"Level 2 plus product quality documentation or certification reviewed, and at least one trade reference contacted."}
  ];
  const CHECKS = [
    ["identity","Owner identity (NIN/BVN-linked or government ID)"],
    ["registration","Business registration (CAC) cross-checked"],
    ["premises","Factory / workshop visited or live-inspected"],
    ["quality","Quality documents / certification reviewed"],
    ["reference","Trade reference contacted"]
  ];
  const mf = (id,name,city,state,cats,about,moq,cap,lead,custom,checks,certs,exportReady) =>
    ({id,name,city,state,address:"(demo address) "+city+", "+state,cats,about,moq,capacity:cap,leadDays:lead,custom,checks,certs,exportReady,demo:true,joined:"2026-01"});
  const ck = n => Object.fromEntries(CHECKS.map((c,i)=>[c[0], i<n]));
  const manufacturers = [
    mf("m1","DEMO · Ariaria Step Footwear Ltd","Aba","Abia",["Footwear"],"Fictional Aba footwear workshop producing men's leather loafers, sandals and safety boots. Sample profile for demonstration.",100,"Approx. 2,000 pairs/month (demo, unverified claim)",21,["Custom sizing","Own-brand labelling","Sole colour choice"],ck(3),["SON registration (demo placeholder)"],true),
    mf("m2","DEMO · Osisioma Leatherworks","Aba","Abia",["Footwear","Leather goods"],"Fictional Aba workshop making leather sandals, belts and wallets for wholesale.",50,"Approx. 1,200 units/month (demo)",14,["Embossed logo","Custom colours"],ck(2),[],false),
    mf("m3","DEMO · Aba Road Bags & Luggage Co.","Aba","Abia",["Bags and luggage"],"Fictional maker of school bags, travel bags and corporate-branded backpacks.",100,"Approx. 3,000 bags/month (demo)",18,["Logo print","Fabric choice","Size variants"],ck(1),[],false),
    mf("m4","DEMO · Enyimba Garments Hub","Aba","Abia",["Garments and fashion"],"Fictional garment cluster: uniforms, polo shirts, native wear. CMT and full-package production.",50,"Approx. 5,000 pieces/month (demo)",25,["Embroidery","Private label","Uniform sizing"],ck(2),[],false),
    mf("m5","DEMO · Kano Hide & Tan Industries","Kano","Kano",["Leather goods","Textiles"],"Fictional tannery supplying finished leather and leather accessories.",200,"Approx. 8,000 sq ft/month (demo)",30,["Colour matching","Thickness grades"],ck(3),["Quality lab report (demo placeholder)"],true),
    mf("m6","DEMO · Nnewi Precision Components","Nnewi","Anambra",["Industrial components"],"Fictional auto-parts and metal components fabricator.",500,"Approx. 20,000 parts/month (demo)",35,["Drawings-based machining"],ck(2),[],false),
    mf("m7","DEMO · Lagos PackRight Plastics","Lagos","Lagos",["Plastics and packaging"],"Fictional maker of printed polybags, cartons and bottles.",1000,"Approx. 500,000 units/month (demo)",20,["Custom print","Custom dimensions"],ck(1),[],false),
    mf("m8","DEMO · Ogun Timberline Furniture","Abeokuta","Ogun",["Furniture"],"Fictional office and school furniture workshop.",20,"Approx. 400 pieces/month (demo)",28,["Dimensions","Finish choice"],ck(0),[],false)
  ];
  const t = (a)=>a.map(([min,price])=>({min,price}));
  const pr = (id,mid,name,cat,desc,tiers,moq,lead,variants) =>
    ({id,mid,name,cat,desc,tiers:t(tiers),moq,leadDays:lead,variants,demo:true});
  const products = [
    pr("p1","m1","Men's Leather Loafers (demo)","Footwear","Genuine-leather slip-on loafer, rubber sole. Illustrative product.",[[100,18500],[250,16800],[500,15200]],100,21,{Sizes:"40–46",Colours:"Black, Brown, Tan"}),
    pr("p2","m1","Men's Safety Boots (demo)","Footwear","Steel-toe work boot. Compliance claims must be verified before purchase.",[[100,26000],[300,24000],[600,22500]],100,28,{Sizes:"40–47",Colours:"Black, Brown"}),
    pr("p3","m1","Ladies' Leather Sandals (demo)","Footwear","Flat leather sandal for wholesale resale.",[[100,9800],[300,8900],[600,8200]],100,18,{Sizes:"36–42",Colours:"Black, Tan, Wine"}),
    pr("p4","m2","Leather Slides (demo)","Footwear","Everyday leather slide sandals.",[[50,7500],[200,6800],[500,6200]],50,14,{Sizes:"38–46",Colours:"Black, Brown"}),
    pr("p5","m2","Leather Belt (demo)","Leather goods","Full-grain belt with metal buckle.",[[50,3800],[200,3400],[500,3100]],50,10,{Sizes:"S–XL",Colours:"Black, Brown"}),
    pr("p6","m3","School Backpack (demo)","Bags and luggage","Water-resistant 25L school bag.",[[100,6500],[500,5800],[1000,5200]],100,18,{Colours:"Navy, Black, Red",Print:"Logo print available"}),
    pr("p7","m3","Branded Travel Duffel (demo)","Bags and luggage","Corporate-branded duffel bag.",[[100,9500],[300,8700],[600,8000]],100,21,{Colours:"Black, Grey"}),
    pr("p8","m4","Polo Shirt – Corporate (demo)","Garments and fashion","Cotton-blend polo with embroidery option.",[[50,4800],[200,4300],[500,3900]],50,20,{Sizes:"S–3XL",Colours:"Multiple"}),
    pr("p9","m4","School Uniform Set (demo)","Garments and fashion","Shirt and bottoms, made to school specification.",[[100,7200],[300,6600],[800,6000]],100,25,{Sizes:"Age 4–18"}),
    pr("p10","m5","Finished Cow Leather, per sq ft (demo)","Leather goods","Tanned and finished leather hides.",[[200,1800],[1000,1600],[3000,1450]],200,30,{Grades:"A, B",Colours:"Custom matching"}),
    pr("p11","m6","Motorcycle Brake Pad Set (demo)","Industrial components","Fabricated component set. Specs to be confirmed against drawings.",[[500,1900],[2000,1700],[5000,1500]],500,35,{Fit:"Per drawing"}),
    pr("p12","m7","Printed Polybags 12x16 (demo)","Plastics and packaging","Custom-printed polythene bags.",[[1000,45],[5000,38],[20000,32]],1000,20,{Print:"1–2 colour"}),
    pr("p13","m7","Corrugated Carton – Medium (demo)","Plastics and packaging","Custom-size corrugated cartons.",[[500,520],[2000,470],[5000,430]],500,18,{Size:"Custom"}),
    pr("p14","m8","Student Desk & Chair Set (demo)","Furniture","Wood-and-steel school desk set.",[[20,28000],[100,25500],[300,23000]],20,28,{Finish:"Varnish, Paint"})
  ];
  const users = [
    {id:"b1",role:"buyer",name:"DEMO Buyer · Lagos Retail Ltd",email:"demo.buyer@example.com",city:"Lagos"},
    {id:"b2",role:"buyer",name:"DEMO Buyer · Port Harcourt Stores",email:"demo.buyer2@example.com",city:"Port Harcourt"},
    {id:"u_m1",role:"maker",name:"DEMO Maker · Ariaria Step",email:"demo.maker@example.com",mid:"m1"},
    {id:"u_admin",role:"admin",name:"DEMO Admin · 9jaSource Ops",email:"admin@example.com"}
  ];
  const rfqs = [
    {id:"r0",buyerId:"b2",mid:null,product:"Safety boots, steel toe",cat:"Footwear",specs:"Steel toe, slip-resistant sole, black.",qty:300,loc:"Abia",budgetMin:20000,budgetMax:26000,destCity:"Port Harcourt",destState:"Rivers",needBy:"2027-02-15",custom:"Company logo on tongue",status:"open",created:"2026-11-28"}
  ];
  return {CATS,BADGES,CHECKS,manufacturers,products,users,rfqs,quotes:[],orders:[]};
})();
