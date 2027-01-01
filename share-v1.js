'use strict';
(() => {
  const toolkit = !!document.getElementById('calculator');
  const root = document.getElementById(toolkit ? 'calculator' : 'calculator-panel');
  if (!root) return;
  const $ = (selector, scope=document) => scope.querySelector(selector);
  const txt = (selector, scope=document) => $(selector, scope)?.textContent.trim() || '';
  const create = (tag, content, cls) => {
    const n=document.createElement(tag);
    if(content) n.textContent=content;
    if(cls) n.className=cls;
    return n;
  };
  const style=create('style');
  style.textContent=`
    .seh-share{margin:16px 0 0;border:1px solid #c9cbbf;background:#fbf9f2;color:#12392e;min-width:0}
    .seh-share summary{list-style:none;cursor:pointer;padding:15px 18px;font-weight:800;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:16px}
    .seh-share summary::-webkit-details-marker{display:none}
    .seh-share summary::after{content:'+';font-size:23px;font-weight:400;line-height:1}
    .seh-share[open] summary::after{content:'−'}
    .seh-share[open] summary{border-bottom:1px solid #c9cbbf}
    .seh-share-body{padding:16px 18px 18px}
    .seh-share-body p{font-size:13px;line-height:1.5;margin:0 0 12px;color:#58675e}
    .seh-share-choice{display:flex!important;align-items:flex-start;gap:9px;cursor:pointer;margin:11px 0;font-size:14px;font-weight:600;line-height:1.45}
    .seh-share-choice input{appearance:auto;width:17px!important;height:17px!important;flex:0 0 17px;margin:2px 0 0;accent-color:#12392e}
    .seh-share-choice input:disabled{opacity:.5}
    .seh-share-preview{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:13px;line-height:1.5;background:#eeeee2;border-left:3px solid #12392e;margin:12px 0;padding:12px;max-height:300px;overflow:auto}
    .seh-share-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    .seh-share-actions button{min-width:0;white-space:normal;min-height:44px;border:1px solid #12392e;border-radius:3px;padding:10px 9px;font:inherit;font-size:14px;font-weight:700;background:transparent;color:#12392e;cursor:pointer}
    .seh-share-actions button:first-child{background:#12392e;color:#fff}
    .seh-share-actions button:disabled{opacity:.48;cursor:default}
    .seh-share-body .seh-share-status{min-height:1.5em;margin:10px 0 0}
    @media(max-width:350px){.seh-share-actions{grid-template-columns:1fr}}
  `;
  document.head.append(style);
  const panel=create('details',null,'seh-share');
  panel.id='seh-share-results';
  panel.append(create('summary','Share with friends'));
  const body=create('div',null,'seh-share-body');
  body.append(create('p','Ask a friend for feedback. Start with a calculator link, or choose which figures to include. Nothing is posted automatically.'));
  function checkbox(label){
    const l=create('label',null,'seh-share-choice'), i=create('input');
    i.type='checkbox';l.append(i,document.createTextNode(label));body.append(l);return i;
  }
  const include=checkbox('Include my calculated result');
  const details=checkbox('Include my entered amounts and detailed comparison');
  details.disabled=true;
  const preview=create('pre',null,'seh-share-preview');preview.setAttribute('aria-label','Sharing preview');
  body.append(preview);
  const actions=create('div',null,'seh-share-actions');body.append(actions);
  const buttons={};
  for(const [key,label] of [['native','Share'],['whatsapp','WhatsApp'],['copy','Copy message'],['image','Share / save image']]){
    const b=create('button',label);b.type='button';actions.append(b);buttons[key]=b;
  }
  body.append(create('p','For Instagram, save the image or choose Instagram if it appears in your phone’s share menu. Paste a copied message into any chat.'));
  const status=create('p',null,'seh-share-status');status.setAttribute('role','status');body.append(status);
  panel.append(body);
  if(toolkit) root.after(panel);
  else {
    const note=document.getElementById('calc-note');
    note.after(panel);
    panel.style.margin='0 16px 16px';
  }
  const home='https://sehfinance.github.io/';
  const compact=s=>s.replace(/\s+/g,' ').trim();
  function data(){
    const active=toolkit?$('.nav-button.active')?.dataset.tab:($('.calc-tabs[hidden]',root)?'miri':$('.calc-tabs button[aria-pressed="true"]',root)?.textContent.trim()||'');
    const title=toolkit?txt('.inputs h2',root):active==='miri'?'Miri price check':active||'Quick planning';
    const result=toolkit?$('#results',root):$('#calc-result',root);
    if(!result)return {key:active,title,url:home,valid:false,headline:'',value:'',sub:'',note:'',inputs:[]};
    const headline=txt(toolkit?'.overline':'.kicker',result);
    const value=txt(toolkit?'.hero-value':'.value',result);
    const sub=txt(toolkit?'.value-sub':'.sub',result);
    let note=toolkit?txt('.assumptions',result):txt('#calc-note',root);
    if(active==='miri')note+=' Reference exchange rates are not counter quotes; actual fees and duties may differ.';
    const inputs=[...root.querySelectorAll('input[type=number]')].map(i=>{
      const label=[...root.querySelectorAll('label')].find(l=>l.htmlFor===i.id)?.textContent.trim()||i.id;
      const unit=txt('.unit',i.parentElement)||txt('.suffix',i.parentElement)||txt('.input-wrap span',i.closest('.field')||i.parentElement);
      return label+': '+(i.value||'0')+(unit?' '+unit:'');
    });
    const summaryRows=toolkit?[...result.querySelectorAll('.result-row')].map(row=>[...row.children].map(c=>compact(c.textContent)).join(': ')):[];
    const loanRows=toolkit&&active==='loan'?[...result.querySelectorAll('.loan-compare tbody tr')].map(row=>{
      const cells=[...row.querySelectorAll('th,td')].map(c=>c.textContent.trim());return cells[0]+': '+cells[1]+' → '+cells[2];
    }):[];
    const quick=['Emergency fund','Savings goal','Debt share'].indexOf(active);
    const url=toolkit?home+'toolkit/?tab='+encodeURIComponent(active||'salary'):active==='miri'?home+'#miri':home+'?quick='+Math.max(0,quick)+'#tools';
    return {key:active,title,url,valid:!!value&&headline!=='CHECK INPUT',headline,value,sub,note,inputs,rows:[...loanRows,...summaryRows]};
  }
  let previousKey;
  function payload(){
    const d=data(), show=include.checked&&d.valid, full=show&&details.checked;
    const lines=['Ask SEH | '+d.title];
    if(show){
      lines.push(d.headline+': '+d.value,d.sub);
      if(full)lines.push('',...d.rows,...d.inputs);
      if(d.note)lines.push('',d.note);
      lines.push('Illustrative estimate; not personalised financial advice.');
    }else lines.push('Try this free Brunei money tool. No sign-up required.');
    lines.push('','What do you think? ',d.url);
    return {d,show,full,text:lines.filter(x=>x!==undefined).join('\n')};
  }
  function refresh(){
    const d=data();
    if(previousKey!==undefined&&previousKey!==d.key){include.checked=false;details.checked=false;status.textContent='';}
    previousKey=d.key;
    include.disabled=!d.valid;
    if(!d.valid)include.checked=false;
    details.disabled=!include.checked;
    if(!include.checked)details.checked=false;
    const p=payload();preview.textContent=p.text;buttons.image.disabled=!p.show;
  }
  panel.addEventListener('toggle',()=>{if(panel.open)refresh();else {include.checked=false;details.checked=false;refresh();}});
  include.addEventListener('change',refresh);details.addEventListener('change',refresh);
  new MutationObserver(records=>{
    if(!panel.open)return;
    if(toolkit||records.some(r=>!panel.contains(r.target)))refresh();
  }).observe(toolkit?root:$('#calc-result',root),{childList:true,subtree:true});
  if(!toolkit)new MutationObserver(()=>{if(panel.open)refresh()}).observe($('#calc-tabs',root),{childList:true,subtree:true,attributes:true});
  async function copy(text){
    if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(text);return true}catch{}}
    const t=create('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();return ok;
  }
  buttons.copy.onclick=async()=>{const ok=await copy(payload().text);status.textContent=ok?'Message copied. Paste it into a chat.':'Copy the text from the preview above.'};
  buttons.native.onclick=async()=>{
    const p=payload();
    if(navigator.share){try{await navigator.share({title:'Ask SEH | '+p.d.title,text:p.text});status.textContent='Share menu completed.';return}catch(e){if(e.name==='AbortError')return;}}
    buttons.copy.click();
  };
  buttons.whatsapp.onclick=()=>{window.open('https://wa.me/?text='+encodeURIComponent(payload().text),'_blank','noopener,noreferrer');status.textContent='Opening WhatsApp. Choose a recipient and review before sending.'};
  function makeImage(p){
    const c=document.createElement('canvas'), ctx=c.getContext('2d'), W=1080, margin=72, width=W-2*margin;
    function wrap(text,font){ctx.font=font;const lines=[];for(const para of String(text).split('\n')){let line='';for(const word of para.split(/\s+/)){if(line&&ctx.measureText(line+' '+word).width>width){lines.push(line);line=word}else line+=(line?' ':'')+word}lines.push(line)}return lines}
    const blocks=[
      ['SEH.FINANCE','bold 30px Arial','#12392e',42],
      ['ASK SEH · '+p.d.title.toUpperCase(),'bold 27px Arial','#58675e',40],
      [p.d.headline,'bold 42px Arial','#12392e',54],
      [p.d.value,'bold 72px Arial','#12392e',88],
      [p.d.sub,'bold 34px Arial','#12392e',46],
      ...(p.full?[...p.d.rows,...p.d.inputs].map(s=>[s,'29px Arial','#12392e',39]):[]),
      [(p.d.note||'')+' Illustrative estimate; not personalised financial advice.','25px Arial','#58675e',34],
      ['Money decisions? Ask SEH.','bold 31px Arial','#12392e',43],
      ['sehfinance.github.io','bold 29px Arial','#12392e',40]
    ].map(([s,f,color,line])=>({lines:wrap(s,f),font:f,color,line}));
    c.width=W;c.height=Math.max(1080,144+blocks.reduce((h,b)=>h+b.lines.length*b.line+22,0));
    ctx.fillStyle='#f4f0e5';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#12392e';ctx.fillRect(0,0,W,14);ctx.fillStyle='#f4bf42';ctx.fillRect(0,14,W,7);
    let y=margin;ctx.textBaseline='top';
    for(const b of blocks){ctx.font=b.font;ctx.fillStyle=b.color;for(const line of b.lines){ctx.fillText(line,margin,y,width);y+=b.line}y+=22}
    return c;
  }
  function saveImage(c){const a=create('a');a.href=c.toDataURL('image/png');a.download='Ask-SEH-result.png';document.body.append(a);a.click();a.remove();status.textContent='Image saved or opened. Attach it in Instagram or WhatsApp.';}
  buttons.image.onclick=async()=>{
    const p=payload();if(!p.show)return;const c=makeImage(p);
    try {
      const uri=c.toDataURL('image/png');const binary=atob(uri.split(',')[1]);const bytes=Uint8Array.from(binary,ch=>ch.charCodeAt(0));const file=new File([bytes],'Ask-SEH-result.png',{type:'image/png'});
      if(navigator.canShare?.({files:[file]})&&navigator.share){try{await navigator.share({files:[file],title:'Ask SEH | '+p.d.title});status.textContent='Image share menu completed.';return}catch(e){if(e.name==='AbortError')return;}}
      saveImage(c);
    }catch{status.textContent='Unable to share image in this browser. Try copying the message instead.'}
  };
  refresh();
})();
