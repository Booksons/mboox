/* ===== Page narration add-on (test version) ===== */
function mbxNarrationReader(items, offset){
  var audio=new Audio(), enabled=false, lastKey='', queue=[];
  var bar=document.createElement('div');
  bar.id='mbxNarr';
  bar.style.cssText='position:fixed;left:12px;bottom:72px;z-index:2147483000;display:flex;gap:8px;align-items:center;padding:6px 10px;border-radius:22px;background:#f6efdf;color:#3b2f1c;font:600 13px system-ui,sans-serif;box-shadow:0 4px 14px #0006';
  function button(text){var b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText='font:inherit;border:1px solid #a98246;background:#fffaf0;color:inherit;border-radius:16px;padding:6px 12px;cursor:pointer';bar.appendChild(b);return b;}
  var main=button('\u25B6 Start narration'), pause=button('Pause'), replay=button('Replay');
  pause.hidden=replay.hidden=true;
  var voices=[];items.forEach(function(n){if(n.voice&&voices.indexOf(n.voice)<0)voices.push(n.voice);});
  var voice=voices[0]||'',current=-1;
  try{var kept=localStorage.getItem('mbxNarrVoice');if(voices.indexOf(kept)>-1)voice=kept;}catch(e){}
  if(voices.length>1){
    var pick=document.createElement('select');pick.setAttribute('aria-label','Narrator voice');pick.style.cssText='font:inherit;border-radius:12px;padding:5px;background:#fffaf0;color:inherit;border:1px solid #a98246';
    voices.forEach(function(v){var o=document.createElement('option');o.value=v;o.textContent='Voice: '+v;pick.appendChild(o);});
    pick.value=voice;bar.appendChild(pick);
    pick.onchange=function(){voice=pick.value;try{localStorage.setItem('mbxNarrVoice',voice);}catch(e){}lastKey='';if(enabled){var f=onScreen();lastKey=f.join();start(f);}pick.blur();};
  }
  var speed=document.createElement('select');speed.id='mbxNarrSpeed';speed.setAttribute('aria-label','Narration speed');speed.style.cssText='font:inherit;border-radius:12px;padding:5px;background:#fffaf0;color:inherit;border:1px solid #a98246';
  [0.75,0.9,1,1.15,1.3,1.5].forEach(function(r){var o=document.createElement('option');o.value=r;o.textContent='Speed: '+r+'\u00D7';speed.appendChild(o);});
  var rate=1;try{var saved=Number(localStorage.getItem('mbxNarrSpeed'));if(saved>=0.75&&saved<=1.5)rate=saved;}catch(e){}
  function setRate(){audio.defaultPlaybackRate=audio.playbackRate=rate;}
  speed.value=rate;setRate();bar.appendChild(speed);
  speed.onchange=function(){rate=Number(speed.value);setRate();try{localStorage.setItem('mbxNarrSpeed',rate);}catch(e){}speed.blur();};
  var byBlock={};items.forEach(function(n,i){if(n.block){var k=norm(n.block);(byBlock[k]=byBlock[k]||[]).push(i);}});
  var BLOCKS='p,h1,h2,h3,h4,h5,h6,li,blockquote,figcaption';
  ['pointerdown','mousedown','touchstart','click'].forEach(function(t){bar.addEventListener(t,function(e){e.stopPropagation();});});
  bar.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')e.stopPropagation();});
  bar.addEventListener('mouseup',function(){setTimeout(function(){if(bar.contains(document.activeElement))document.activeElement.blur();},0);});
  function norm(s){return String(s||'').toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/\u00AD/g,'').replace(/\s+/g,' ').trim();}
  function seenIn(el,want){
    var walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),node,text='',map=[];
    while((node=walker.nextNode())){for(var c=0;c<node.data.length;c++){var ch=node.data[c];if(ch==='\u00AD')continue;if(/\s/.test(ch)){if(!text||text.slice(-1)===' ')continue;ch=' ';}text+=norm(ch)||ch;map.push([node,c]);}}
    var at=text.indexOf(want); if(at<0)return false;
    var range=document.createRange();range.setStart(map[at][0],map[at][1]);range.setEnd(map[at][0],map[at][1]+1);
    var r=range.getClientRects()[0]; if(!r)return false;
    var x=r.left+r.width/2,y=r.top+r.height/2;
    if(x<0||y<0||x>innerWidth||y>innerHeight)return false;
    return document.elementsFromPoint(x,y).some(function(n){return n===el||el.contains(n);});
  }
  function textOnScreen(){
    var found={},blocks=document.querySelectorAll(BLOCKS);
    for(var i=0;i<blocks.length;i++){
      var el=blocks[i];if(bar.contains(el)||!el.getClientRects().length)continue;
      var whole=norm(el.textContent),list=byBlock[whole.slice(0,80).trim()]||[];
      list.forEach(function(k){if(!found[k]&&items[k].voice===voice&&seenIn(el,norm(items[k].phrase)))found[k]=1;});
      items.forEach(function(n,k){if(!n.block&&!n.page&&!found[k]&&whole.indexOf(norm(n.phrase))>-1&&seenIn(el,norm(n.phrase)))found[k]=1;});
    }
    return found;
  }
  function fixedPages(){
    var view=[];
    try{view=window.jQuery('#book').turn('view')||[];}catch(e){}
    if(!view.length){var input=document.getElementById('page');if(input)view=[Number(input.value)];}
    return view.filter(Boolean).map(function(n){return n-offset;});
  }
  function onScreen(){
    var fixed=null,text=null;
    return items.map(function(item,i){
      if(item.voice&&item.voice!==voice)return -1;
      if(item.page){fixed=fixed||fixedPages();return fixed.indexOf(Number(item.page))>-1?i:-1;}
      text=text||textOnScreen();return text[i]?i:-1;
    }).filter(function(i){return i>-1;}).sort(function(a,b){return (items[a].page||0)-(items[b].page||0)||a-b;});
  }
  function playNext(){
    if(!queue.length){current=-1;pause.hidden=true;return;}
    current=queue.shift();audio.src=items[current].data;setRate();pause.hidden=false;pause.textContent='Pause';
    var p=audio.play();if(p&&p.catch)p.catch(function(){pause.textContent='Resume';});
  }
  function start(found){audio.pause();current=-1;queue=found.slice();replay.hidden=!found.length;if(found.length)playNext();else pause.hidden=true;}
  function follow(found){
    // Sentence clips finish before the next page's begin, so a sentence that crosses pages is not cut off.
    if(current>-1&&items[current].block&&!audio.paused){queue=found.filter(function(i){return i!==current;});replay.hidden=!found.length;}
    else start(found);
  }
  audio.addEventListener('ended',playNext);
  main.onclick=function(){
    enabled=!enabled;main.textContent=enabled?'\u25A0 Narration on':'\u25B6 Start narration';
    if(enabled){var f=onScreen();lastKey=f.join();start(f);}else{audio.pause();queue=[];pause.hidden=replay.hidden=true;}
  };
  pause.onclick=function(){if(audio.paused){audio.play();pause.textContent='Pause';}else{audio.pause();pause.textContent='Resume';}};
  replay.onclick=function(){start(onScreen());};
  setInterval(function(){if(!enabled)return;var f=onScreen(),key=f.join();if(key!==lastKey){lastKey=key;follow(f);}},500);
  document.body.appendChild(bar);
  window.mbxNarrationState=function(){return {enabled:enabled,rate:audio.playbackRate,playing:!audio.paused,onScreen:onScreen(),src:audio.src.slice(0,60)};};
}
function mbxNarrationExport(offset){
  var items=(S.narration||[]).filter(function(n){return S.fixedLayout?n.page:n.phrase;});
  if(!items.length)return '';
  var json=JSON.stringify(items.map(function(n){return S.fixedLayout?{page:n.page,voice:n.voice,data:n.data}:{phrase:n.phrase,block:n.block,voice:n.voice,data:n.data};})).replace(/</g,'\\u003c');
  return '<script>('+mbxNarrationReader.toString()+')('+json+','+(Number(offset)||0)+');<\/script>';
}
(function(){
  function make(tag,css,text){var n=document.createElement(tag);if(css)n.style.cssText=css;if(text)n.textContent=text;return n;}
  var look='font:600 13px system-ui,sans-serif;border:1px solid #a98246;background:#fffaf0;color:#3b2f1c;border-radius:8px;padding:8px 12px;cursor:pointer';
  var open=make('button',look+';position:fixed;left:16px;bottom:34px;z-index:9000;box-shadow:0 4px 14px #0007','\uD83C\uDF99 Page narration');
  open.id='mbxNarrOpen';open.type='button';
  var panel=make('dialog','width:min(560px,92vw);max-height:85vh;border:2px solid #a98246;border-radius:14px;padding:20px;background:#f6efdf;color:#3b2f1c;font:14px/1.5 system-ui,sans-serif;margin:auto');
  panel.id='mbxNarrPanel';
  panel.appendChild(make('h2','margin:0 0 6px;font:700 20px Georgia,serif','Page narration'));
  var help=make('p','margin:0 0 12px');panel.appendChild(help);
  var list=make('div');panel.appendChild(list);
  var file=make('input','display:none');file.type='file';file.accept='audio/*';file.multiple=true;file.id='mbxNarrFile';panel.appendChild(file);
  var row=make('div','display:flex;gap:10px;margin-top:14px;flex-wrap:wrap');panel.appendChild(row);
  var add=make('button',look,'+ Add recordings'),done=make('button',look,'Done');add.type=done.type='button';row.appendChild(add);row.appendChild(done);
  function changed(){if(typeof queueSave==='function')queueSave();
    var note=document.getElementById('genStatus');if(note&&lastHTML){note.textContent='Narration changed. Click Generate Interactive Edition again.';note.className='genstatus';}}
  function draw(){
    var fixed=!!S.fixedLayout;
    help.textContent=fixed?'Give each recording its InDesign page number. Then click Generate Interactive Edition.':'For each recording, type a few words from the spot in your text where it should begin (5 to 8 words that appear only once). Then click Generate Interactive Edition.';
    list.textContent='';
    var made=(S.narration||[]).filter(function(n){return n.auto;});
    if(made.length){
      var note=make('div','border-top:1px solid #a9824666;padding:10px 0;display:grid;gap:6px');
      note.appendChild(make('strong','',made.length+' generated recordings (Heart and Bella)'));
      var drop=make('button',look+';justify-self:start','Remove generated narration');drop.type='button';
      drop.onclick=function(){S.narration=S.narration.filter(function(n){return !n.auto;});changed();draw();};
      note.appendChild(drop);list.appendChild(note);
    }
    (S.narration||[]).forEach(function(n,i){
      if(n.auto)return;
      var box=make('div','border-top:1px solid #a9824666;padding:10px 0;display:grid;gap:6px');
      box.appendChild(make('strong','',n.name));
      var input=make('input','font:inherit;padding:7px;border:1px solid #a98246;border-radius:6px;width:100%');
      input.type=fixed?'number':'text';input.min=1;input.placeholder=fixed?'Page number':'First words of the passage';
      input.value=(fixed?n.page:n.phrase)||'';input.setAttribute('aria-label',input.placeholder+' for '+n.name);
      input.oninput=function(){if(fixed)n.page=Number(input.value)||0;else n.phrase=input.value;changed();};
      var player=make('audio','width:100%;height:34px');player.controls=true;player.src=n.data;
      var remove=make('button',look+';justify-self:start','Remove');remove.type='button';
      remove.onclick=function(){S.narration.splice(i,1);changed();draw();};
      box.appendChild(input);box.appendChild(player);box.appendChild(remove);list.appendChild(box);
    });
  }
  add.onclick=function(){file.click();};
  done.onclick=function(){panel.close();};
  file.onchange=function(){
    var files=Array.prototype.slice.call(file.files).sort(function(a,b){return a.name.localeCompare(b.name,undefined,{numeric:true});});file.value='';
    Promise.all(files.map(function(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok({name:f.name,data:r.result,page:0,phrase:''});};r.onerror=no;r.readAsDataURL(f);});}))
    .then(function(items){
      S.narration=S.narration||[];
      items.forEach(function(item){var m=item.name.match(/(?:page|^p)[ _-]*0*(\d+)/i);if(m&&S.fixedLayout)item.page=Number(m[1]);S.narration.push(item);});
      changed();draw();
    }).catch(function(){alert('One of those audio files could not be read.');});
  };
  open.onclick=function(){draw();panel.showModal();};
  document.body.appendChild(open);document.body.appendChild(panel);
})();
