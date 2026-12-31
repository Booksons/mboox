// Turns a Studio project file into the list of passages to narrate.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
  const [project,out]=process.argv.slice(2);
  const S=JSON.parse(fs.readFileSync(project,'utf8')).state;
  const browser=await chromium.launch();
  const page=await browser.newPage({javaScriptEnabled:true});
  await page.route(/^https?:/,r=>r.abort());
  const segments=[];
  if(S.fixedLayout){
    let n=0;
    for(const p of S.fixedLayout.pages){
      n++;
      const clean=String(p.html).replace(/<script[\s\S]*?<\/script>/gi,'');
      await page.setContent('<style>'+(p.css||S.fixedLayout.css||'')+'</style><body>'+clean+'</body>');
      const text=(await page.evaluate(()=>document.body.innerText)).replace(/\u00AD/g,'').replace(/\s+/g,' ').trim();
      if(text)segments.push({page:n,text});
    }
  }else{
    await page.setContent('<body></body>');
    const blocks=await page.evaluate(html=>{
      const doc=new DOMParser().parseFromString(html,'text/html');
      return [...doc.body.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,blockquote,figcaption')]
        .filter(e=>!e.querySelector('p,li,blockquote'))
        .map(e=>e.textContent.replace(/\u00AD/g,'').replace(/\s+/g,' ').trim()).filter(Boolean);
    },S.manuscript);
    const splitter=new Intl.Segmenter('en',{granularity:'sentence'});
    for(const block of blocks){
      let carry='';
      const parts=[...splitter.segment(block)].map(x=>x.segment);
      parts.forEach((part,i)=>{
        carry+=part;
        // Join very short sentences so the voice keeps its flow and each clip is findable.
        if(carry.trim().length<25&&i<parts.length-1)return;
        segments.push({block:block.slice(0,80),phrase:carry.trim(),text:carry.trim()});
        carry='';
      });
    }
  }
  fs.writeFileSync(out,JSON.stringify(segments));
  console.log(segments.length+' passages, '+segments.reduce((a,s)=>a+s.text.length,0)+' characters');
  await browser.close();
})();
