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
    .seh-item{margin:14px 0;border:1px solid #c9cbbf;padding:12px;background:#fbf9f2;border-radius:4px}
    .seh-item[hidden],.seh-item-photo[hidden],.seh-share-choice[hidden]{display:none!important}
    .seh-item label{display:block;font-size:14px;font-weight:700;margin-bottom:6px}
    .seh-item input[type=text]{box-sizing:border-box;width:100%;padding:10px;font:inherit;border:1px solid #aeb8aa;border-radius:3px;background:white;color:#12392e}
    .seh-item-buttons{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
    .seh-item-buttons button{padding:9px 12px;border:1px solid #12392e;background:transparent;color:#12392e;font:inherit;font-size:13px;font-weight:700;border-radius:3px;min-height:42px;cursor:pointer}
    .seh-item-photo{display:block;max-height:140px;max-width:100%;margin-top:8px;object-fit:contain}
    .seh-item-status{font-size:12px;color:#58675e;margin:7px 0 0}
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
  let itemName='', itemPhoto=null, photoTask=0;
  const itemBox=create('div',null,'seh-item');itemBox.hidden=true;
  if(!toolkit){
    const label=create('label','Item name (optional)');label.htmlFor='seh-item-name';
    const name=create('input');name.id='seh-item-name';name.type='text';name.maxLength=80;name.placeholder='e.g. Baby stroller';name.autocomplete='off';
    const photos=create('div',null,'seh-item-buttons'), img=create('img',null,'seh-item-photo');img.alt='Selected item photo';img.hidden=true;
    const itemStatus=create('p','Optional photo stays on this device until you share it.','seh-item-status');itemStatus.setAttribute('role','status');
    const remove=create('button','Remove photo');remove.type='button';remove.hidden=true;
    function picker(label,camera){
      const input=create('input');input.type='file';input.accept='image/*';input.hidden=true;if(camera)input.setAttribute('capture','environment');
      const button=create('button',label);button.type='button';button.onclick=()=>input.click();
      input.onchange=()=>{
        const file=input.files?.[0];input.value='';if(!file)return;
        const task=++photoTask;
        if(file.size>30*1024*1024){itemStatus.textContent='Choose an image under 30 MB.';return}
        const url=URL.createObjectURL(file), pic=new Image();
        pic.onload=()=>{try{
          if(task!==photoTask)return;
          const canvas=create('canvas'), scale=Math.min(1,1000/Math.max(pic.naturalWidth,pic.naturalHeight));
          canvas.width=Math.max(1,Math.round(pic.naturalWidth*scale));canvas.height=Math.max(1,Math.round(pic.naturalHeight*scale));
          canvas.getContext('2d').drawImage(pic,0,0,canvas.width,canvas.height);
          itemPhoto=canvas;img.src=canvas.toDataURL('image/jpeg',.86);img.hidden=false;remove.hidden=false;
          itemStatus.textContent='Photo ready. Choose whether to include it when sharing.';refresh();
        }catch{itemStatus.textContent='Unable to read this image. Try a JPEG or PNG.'}finally{URL.revokeObjectURL(url)}};
        pic.onerror=()=>{URL.revokeObjectURL(url);if(task===photoTask)itemStatus.textContent='Unable to read this image. Try a JPEG or PNG.'};
        pic.src=url;
      };
      photos.append(button,input);
    }
    picker('Take photo',true);picker('Choose photo',false);
    remove.onclick=()=>{photoTask++;itemPhoto=null;img.removeAttribute('src');img.hidden=true;remove.hidden=true;photoChoice.checked=false;itemStatus.textContent='Photo removed.';refresh()};
    photos.append(remove);itemBox.append(label,name,photos,img,itemStatus);
    name.addEventListener('input',()=>{itemName=name.value.trim();refresh()});
    document.getElementById('calc-fields').before(itemBox);
  }
  const include=checkbox('Include my calculated result');
  const details=checkbox('Include my entered amounts and detailed comparison');
  details.disabled=true;
  const itemChoice=checkbox('Include item name');itemChoice.parentElement.hidden=true;
  const photoChoice=checkbox('Include photo in shared image');photoChoice.parentElement.hidden=true;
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
      return label+': '+(i.value||'0')+(unit&&label!=='MYR per BND'?' '+unit:'');
    });
    const summaryRows=toolkit?[...result.querySelectorAll('.result-row')].map(row=>[...row.children].map(c=>compact(c.textContent)).join(': ')):[];
    const loanRows=toolkit&&active==='loan'?[...result.querySelectorAll('.loan-compare tbody tr')].map(row=>{
      const cells=[...row.querySelectorAll('th,td')].map(c=>c.textContent.trim());return cells[0]+': '+cells[1]+' → '+cells[2];
    }):[];
    const quick=['Emergency fund','Savings goal','Debt share'].indexOf(active);
    const url=toolkit?home+'toolkit/?tab='+encodeURIComponent(active||'salary'):active==='miri'?home+'#miri':home+'?quick='+Math.max(0,quick)+'#tools';
    return {key:active,title,url,valid:!!value&&headline!=='CHECK INPUT',headline,value,sub,note,inputs,rows:[...loanRows,...summaryRows]};
  }
  function detailRows(d){
    // Use calculated rows for salary: entered gross and deductions repeat them.
    if(d.key==='salary')return [...d.rows,...d.inputs.filter(x=>/^Contribution rate:/.test(x))];
    return [...d.rows,...d.inputs];
  }
  // Derive the verdict from the already displayed, rounded estimate.
  function miriVerdict(d){
    const numeric=s=>{const m=String(s).replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);return m?Number(m[0]):0};
    const malaysia=Math.round(numeric(d.value)*100)/100;
    const delta=Math.round(numeric(d.sub)*100)/100;
    const brunei=Math.round((malaysia+(/^Estimated saving:/i.test(d.sub)?delta:-delta))*100)/100;
    const equal=delta===0, bruneiCheaper=!equal&&brunei<malaysia;
    const headline=equal?'Same estimated cost':bruneiCheaper?'Brunei is cheaper.':'Malaysia is cheaper.';
    const higher=Math.max(brunei,malaysia);
    const pct=higher>0?100*delta/higher:0;
    const percent=equal?'No estimated price difference.':(pct>0&&pct<.1?'Under 0.1%':pct.toLocaleString('en-BN',{maximumFractionDigits:1})+'%')+' less than '+(bruneiCheaper?'buying in Malaysia':'buying in Brunei')+'.';
    const savings='BND '+delta.toLocaleString('en-BN',{minimumFractionDigits:2,maximumFractionDigits:2});
    return {headline,percent,savings,brunei,malaysia,equal,bruneiCheaper};
  }
  let previousKey;
  function payload(){
    const d=data(), show=include.checked&&d.valid, full=show&&details.checked;
    const named=d.key==='miri'&&itemChoice.checked&&itemName;
    const photo=d.key==='miri'&&photoChoice.checked&&show?itemPhoto:null;
    const lines=['Ask SEH | '+d.title];
    if(named)lines.push('Item: '+itemName);
    if(show){
      if(d.key==='miri'){
        const v=miriVerdict(d);
        lines.push(v.headline,'Estimated savings: '+v.savings,v.percent,'Estimated Malaysia cost: '+d.value);
      }else lines.push(d.headline+': '+d.value,d.sub);
      if(full)lines.push('',...detailRows(d));
      if(d.note)lines.push('',d.note);
      lines.push('Illustrative estimate; not personalised financial advice.');
    }else lines.push('Try this free Brunei money tool. No sign-up required.');
    lines.push('','What do you think? ',d.url);
    return {d,show,full,named,photo,text:lines.filter(x=>x!==undefined).join('\n')};
  }
  function refresh(){
    const d=data();
    if(previousKey!==undefined&&previousKey!==d.key){include.checked=false;details.checked=false;itemChoice.checked=false;photoChoice.checked=false;status.textContent='';}
    previousKey=d.key;
    itemBox.hidden=d.key!=='miri';
    itemChoice.parentElement.hidden=d.key!=='miri'||!itemName;
    photoChoice.parentElement.hidden=d.key!=='miri'||!itemPhoto;
    if(itemChoice.parentElement.hidden)itemChoice.checked=false;
    if(photoChoice.parentElement.hidden||!include.checked)photoChoice.checked=false;
    photoChoice.disabled=!include.checked;
    include.disabled=!d.valid;
    if(!d.valid){include.checked=false;photoChoice.checked=false;}
    photoChoice.disabled=!include.checked;
    details.disabled=!include.checked;
    if(!include.checked)details.checked=false;
    const p=payload();preview.textContent=p.text+(p.photo?'\n\nPhoto will appear in the shared image only.':'');buttons.image.disabled=!p.show;
  }
  panel.addEventListener('toggle',()=>{if(panel.open)refresh();else {include.checked=false;details.checked=false;itemChoice.checked=false;photoChoice.checked=false;refresh();}});
  include.addEventListener('change',refresh);details.addEventListener('change',refresh);itemChoice.addEventListener('change',refresh);photoChoice.addEventListener('change',refresh);
  new MutationObserver(records=>{
    if(!panel.open)return;
    if(toolkit||records.some(r=>!panel.contains(r.target)))refresh();
  }).observe(toolkit?root:$('#calc-result',root),{childList:true,subtree:true});
  if(!toolkit)new MutationObserver(()=>{refresh()}).observe($('#calc-tabs',root),{childList:true,subtree:true,attributes:true});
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
  const qrMatrices={"https://sehfinance.github.io/toolkit/?tab=salary":["111111100110100000000010001111111","100000101011111011001010001000001","101110101100010011100100101011101","101110101111100100010101101011101","101110100110000100100001001011101","100000100010001010001110001000001","111111101010101010101010101111111","000000001000000000100000100000000","100000101011111101000010111001110","111110010001101110110011000011100","100101111110000110101100110010110","100000010101001110011011000111100","001100100101011011111001101000000","100100010011101011001011001100011","010011111111110000110100011011010","111101000010110100110001110101101","110000111111010001010010110110001","101110010101110111011001011001101","100111110101000100011011111101101","111111000011110001111000110011111","101010100100010010011011010011011","110001011101000010101101000010000","101000100000011110001010000011110","101101011110001000000000011111100","110101111010100110011000111110011","000000001011100110110100100010101","111111100001011100101101101010110","100000100011000100000001100011110","101110100101010000100100111111011","101110100010010010001001110111111","101110100100101010101010110111111","100000100110001110111011000110100","111111101011111001110010101100010"],"https://sehfinance.github.io/toolkit/?tab=budget":["111111101001111011011101001111111","100000101100010010100011101000001","101110100010100101010010001011101","101110101011001010011011101011101","101110100001101001001100101011101","100000100001111000111100101000001","111111101010101010101010101111111","000000001000101001001001100000000","101101110100001011110100001001011","110010011011100000111101001101101","101000110101101011000111011111011","110011000101111100101001110101010","010111111100100000100010010011011","010100000000100010100000100101110","101101111001000110000010001101100","111011001101111010111111111011100","010101110010111100111111011011100","011110000011010101101011101011011","111110101100011111000110100110110","010111001000011000010011011010010","001000110010010100101101000101101","100011010011001100100011001100001","000101100100110011100111101110011","011111011100011010110010101101010","100110110001111101000011111111000","000000001110011111011001100011000","111111101101111010011001101010000","100000101101000010001101100011111","101110100000110101001001111110110","101110101010001000111011000101001","101110101110010001110001101100100","100000100110000111010010101111001","111111101101001111000100011010100"],"https://sehfinance.github.io/toolkit/?tab=loan":["111111100111000000000110001111111","100000101100111011001000001000001","101110101111110011100110101011101","101110101100100100010101101011101","101110100100000100100001001011101","100000100001101010001110001000001","111111101010101010101010101111111","000000001010100000100001000000000","100000101010111101000011111001110","011000000110001110110111000011100","001111100011100110101010110010110","001100011100001110011001000111100","010011100011111011111111101000000","001000001000001011001001001100011","001001111000001000110100111011010","011001001010001100110000010101101","111110110011100001010011110110001","001000000110010111011101011001101","000010110111000100011001111101101","110110000001111001111100110011111","010010110100010010011111110011011","111000010101100010101111000010000","100001110011001110001010000011110","100110000110000000000000011111101","111010100111000110011000111110000","000000001101011110110000100010101","111111100001001100101101101010110","100000100111100100000001100011110","101110100110000000100100111111011","101110100000000010001011110111101","101110100111011010101010110111111","100000100011100110111011000110100","111111101001011001110010101100010"],"https://sehfinance.github.io/toolkit/?tab=living":["111111101001111011011101001111111","100000101010010010100111101000001","101110100000100101010010001011101","101110101011001010011011001011101","101110100011101001001100101011101","100000100000111000111100101000001","111111101010101010101010101111111","000000001001001001001001000000000","101101110100001011110101001001011","010000011111100000111001001101101","111010110011101011000001011111011","000010000101111100101001110101010","100111110110000000100010110011011","000101010010100010100000100101110","100001111000100110000010001101100","111111011100111010111110011011100","010101110010111100111110011011100","111100000111010101101111101011011","001100101010010111000010100110110","000110001110001000010001011010010","011110110100010100101101000101101","101011001011100100100001001100001","001101100101110011100111101110011","010111010100011010110010101101010","100110110000111101000011111111000","000000001010011111011001100011000","111111101001111010011101101010000","100000101101011010001111100011111","101110100110011101001001111110110","101110101001000000111011000101001","101110101111110001110001101100100","100000100110000111010010101111001","111111101101001111000100011010100"],"https://sehfinance.github.io/#miri":["11111110001101001111001111111","10000010010111110100001000001","10111010001101001110101011101","10111010010011110011101011101","10111010011111101000001011101","10000010110111100011001000001","11111110101010101010101111111","00000000010110100110000000000","10010110110100011001010100000","11110000010110110100111001001","11111110000100001111001001110","11000101001000110000000100110","11000111000100011110111001011","00000001001100000001110000000","01101111001010001000010111111","10001101101111100100111111010","10011110001111101100110000010","01101101111000001100111101001","10010110011011000010001110011","00011100100111011110101000011","10110011111010111000111110100","00000000101011001001100010111","11111110000001101100101010010","10000010100011011010100011111","10111010000110111110111110001","10111010110011100001101111110","10111010000010100000000011101","10000010000001100111101010010","11111110101010000110101010010"],"https://sehfinance.github.io/?quick=0#tools":["111111100000101000011101001111111","100000100000000110101100001000001","101110101001001010000110101011101","101110101100100000110101101011101","101110101100011110001010001011101","100000101101111000010011101000001","111111101010101010101010101111111","000000001110101010111101000000000","101111100001111001010011101111100","111001000101011001111001001101101","111101111001011111001010110010110","101001000110110011111001000011110","001100100100001010001110110011001","110110010011010101100100101000111","101101101110100110101100011011010","111100000011111100100111111101100","101010111101100101000010110110001","101110001000011010011101011101101","111000110011010110100100111110110","100110000110010100011110111111110","010101101001110000110101010111010","101001000101111110001011001100001","100110100101111000010010100101010","101001001011111010011100011100111","100001111000010001010011111111001","000000001100110011110000100010111","111111100011111101001011101010110","100000101000010011101001100011110","101110101110000010001110111111000","101110101110010100100101110011001","101110101110010111101001101101100","100000100000101100100110011010100","111111101100111101100011111101010"],"https://sehfinance.github.io/?quick=1#tools":["111111101100101000011101001111111","100000101011101011000001101000001","101110100101111100110000001011101","101110101100100000110101101011101","101110100010110011100111101011101","100000100010001110100101001000001","111111101010101010101010101111111","000000001011000111010000100000000","101101110110001111100101001001011","011011000001011001111001001101101","000000110010110010100111011111011","011100010010000101001111110101000","011110101100101010001110110011001","000111000111111000001001000101010","010111101001010000011010101101100","110100000010011100100111111101100","001111110001001000101111011011100","111000011010101100101011101011011","101011110111001110100100111110110","111010001001110001110011010010011","100110111101101110000011100001100","101100010110110110001011001100001","001011111000010101111111001100111","010111001101001100101010101010001","101001101001010001010011111111001","000000001001011110011101100011010","111111101011010011111101101010000","100000101010011011101001100011110","101110100111111111100011111110101","101110101001001010010011000101111","101110101111110111101001101101100","100000100100100001001011110111001","111111101010001011010101001011100"],"https://sehfinance.github.io/?quick=2#tools":["111111101000110100000001001111111","100000100010011010110000001000001","101110100100101001100101001011101","101110101001100011010110001011101","101110101010000010010110001011101","100000101000100100001111101000001","111111101010101010101010101111111","000000001101001001011110100000000","100010111101100101001111111111001","000101011101000101100101010001110","011100111100111100101001010001010","011000000011010000011010100000010","100100111010110110010010101111010","111011010100001001111000110100100","001110110100000101001111111000110","010011000000111111000100011110000","110110100000111001011110101010010","010000010100010110000001000001110","111000110110101101000111011101010","100111000111100111111101011100010","011111111011011100101001001011001","101001011010100010010111010000010","000001110111111011110001000100110","001110000000011001111111111111011","111101100100001101001111111111010","000000001100111111101100100010100","111111101110000110101000101011010","100000100011110000001010100010010","101110101000000110010010111111011","101110100010101000111001101111010","101110100100010100001010001110000","100000100010101111000101111001000","111111101001100001111111100001001"],"https://sehfinance.github.io/":["11111110110101110010001111111","10000010100011110011101000001","10111010111001100011101011101","10111010010000110100001011101","10111010111001010101001011101","10000010000011100100101000001","11111110101010101010101111111","00000000001000100001100000000","10011111100011111100010010111","10101100111010100011000110110","10010010010110100010011100100","01110000110100110111111011001","00000111010001100011101100001","11111101100110000110001111111","10101111001010110101000010101","11101001110001101011000000101","10010111000100010001100101000","11110001110000000011000010110","11001110000011101111011011001","11000001111101011001010111100","11001111111111000101111111110","00000000101001001110100011000","11111110101011011001101011000","10000010101101001101100010011","10111010100111011011111111000","10111010100010101110010000010","10111010001000001101010110111","10000010011100110000010101101","11111110100011000111111111000"]};
  function makeImage(p){
    const c=create('canvas');c.width=1080;c.height=1350;
    const ctx=c.getContext('2d'), W=1080,H=1350,M=64,CW=W-2*M;
    const green='#12392e', muted='#58675e', gold='#f4bf42', paper='#f4f0e5', border='#d8dbcd';
    const moneyNum=s=>{const n=String(s).replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);return n?Number(n[0]):0};
    const currency=v=>'BND '+v.toLocaleString('en-BN',{minimumFractionDigits:2,maximumFractionDigits:2});
    function wrap(s,font,width){ctx.font=font;const out=[];for(const par of String(s).split('\n')){
      let line='';for(let word of par.split(/\s+/)){if(!word)continue;
        if(line&&ctx.measureText(line+' '+word).width>width){out.push(line);line=''}
        while(ctx.measureText(word).width>width&&word.length>1){let end=1;while(end<word.length&&ctx.measureText(word.slice(0,end+1)).width<=width)end++;out.push(word.slice(0,end));word=word.slice(end)}
        line+=(line?' ':'')+word;
      }if(line)out.push(line)
    }return out}
    function text(s,x,y,width,font,color,line){ctx.font=font;ctx.fillStyle=color;ctx.textBaseline='top';const rows=wrap(s,font,width);for(const r of rows){ctx.fillText(r,x,y);y+=line}return y;}
    function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
    const input=id=>Number(document.getElementById(id)?.value)||0;
    function bars(y,items){
      const max=Math.max(1,...items.map(x=>x[1]));
      for(const [label,value,color] of items){
        text(label,M,y,CW*.56,'bold 27px Arial',green,32);
        ctx.font='bold 27px Arial';ctx.textAlign='right';ctx.fillStyle=green;ctx.fillText(currency(value),W-M,y);ctx.textAlign='left';
        rect(M,y+40,CW,13,border);rect(M,y+40,CW*Math.max(0,value)/max,13,color);y+=70;
      }return y+14;
    }
    function content(){
      let y=0;
      if(p.named)y=text(itemName,M,y,CW,'bold 40px Arial',green,48)+17;
      rect(M,y,CW,3,gold);y+=24;
      if(p.d.key==='miri'){
        const v=miriVerdict(p.d), start=y;
        const heroW=p.photo?530:CW;
        y=text(v.headline,M,y,heroW,'bold '+(p.photo?46:55)+'px Arial',green,p.photo?54:65)+14;
        y=text('ESTIMATED SAVINGS',M,y,heroW,'bold 25px Arial',muted,32)+5;
        y=text(v.savings,M,y,heroW,'bold '+(p.photo?65:82)+'px Arial',green,p.photo?76:94)+6;
        y=text(v.percent,M,y,heroW,'bold 28px Arial',green,36)+14;
        if(!p.full)y=text('Estimated Malaysia cost: '+p.d.value,M,y,heroW,'26px Arial',muted,34)+10;
        if(p.photo){
          // Fit the complete photo in a near-square column, avoiding a thin letterbox.
          const x=M+heroW+24,w=CW-heroW-24,h=330;
          const scale=Math.min(w/p.photo.width,h/p.photo.height);
          const dw=p.photo.width*scale,dh=p.photo.height*scale;
          ctx.drawImage(p.photo,x+(w-dw)/2,start+(h-dh)/2,dw,dh);
          y=Math.max(y,start+h);
        }
        y+=26;
      }else{
        y=text(p.d.headline.toUpperCase(),M,y,CW,'bold 28px Arial',muted,35)+9;
        y=text(p.d.value,M,y,CW,'bold 76px Arial',green,85)+7;
        y=text(p.d.sub,M,y,CW,'bold 32px Arial',green,39)+25;
      }
      if(p.d.key==='Emergency fund'){
        const total=moneyNum(p.d.value),remaining=moneyNum(p.d.sub);
        const progress=total>0?Math.min(1,Math.max(0,(total-remaining)/total)):0;
        if(total>0){y=text(Math.round(progress*100)+'% of target covered',M,y,CW,'bold 27px Arial',green,34)+8;
        rect(M,y,CW,22,border);rect(M,y,CW*progress,22,green);y+=49;}
      }
      if(p.full&&p.d.key==='miri'){
        const v=miriVerdict(p.d);
        y=bars(y,[['Brunei price',v.brunei,v.equal||v.bruneiCheaper?green:muted],['Malaysia incl. costs',v.malaysia,v.equal||!v.bruneiCheaper?green:muted]]);
      }
      if(p.full&&p.d.key==='loan'){
        const row=[...root.querySelectorAll('.loan-compare tbody tr')].find(r=>r.cells[0]?.textContent.trim()==='Interest / profit');
        if(row)y=bars(y,[['Original interest / profit',moneyNum(row.cells[1].textContent),muted],['With extra repayment',moneyNum(row.cells[2].textContent),green]]);
      }
      if(p.full){
        const rows=detailRows(p.d).filter(r=>!(p.d.key==='loan'&&r.startsWith('Interest / profit:'))&&!(p.d.key==='miri'&&r.startsWith('Brunei price:')));
        if(rows.length){
          rect(M,y,CW,1,border);y+=15;
          const gap=24,col=(CW-gap)/2;
          for(let i=0;i<rows.length;i+=2){
            let ends=[];
            for(let j=0;j<2&&i+j<rows.length;j++){
              const row=rows[i+j], split=row.indexOf(': '), label=split<0?row:row.slice(0,split), value=split<0?'':row.slice(split+2);
              let x=M+j*(col+gap), end=text(label,x,y,col,'23px Arial',muted,28);
              if(value)end=text(value,x,end+3,col,'bold 28px Arial',green,34);
              ends.push(end);
            }y=Math.max(...ends)+16;
          }
        }
      }
      y+=8;
      const notes={
        loan:'Fixed reducing-balance estimate; extra payments reduce principal. Excludes fees, insurance, rate changes and early settlement charges. Confirm lender terms; flat-rate financing may differ.',
        miri:'Uses your entered prices, exchange rate and allocated costs. Reference FX is not a counter quote; actual fees and duties may differ.'
      };
      y=text((notes[p.d.key]||p.d.note)+' Illustrative estimate; not personalised financial advice.',M,y,CW,'24px Arial',muted,31)+10;
      return y;
    }
    // Measure using an invisible canvas pass, then fit the content into the 4:5 frame.
    ctx.save();ctx.translate(0,-10000);const height=content();ctx.restore();
    rect(0,0,W,H,paper);rect(0,0,W,14,green);rect(0,14,W,7,gold);
    text('SEH.FINANCE',M,55,CW,'bold 30px Arial',green,38);
    text('ASK SEH  /  '+p.d.title.toUpperCase(),M,104,CW,'bold 26px Arial',muted,34);
    const top=156, footer=1156, avail=footer-top-24, scale=Math.min(1,avail/height);
    ctx.save();ctx.translate(M*(1-scale),top);ctx.scale(scale,scale);content();ctx.restore();
    rect(0,footer,W,H-footer,green);
    text('Money decisions? Ask SEH.',M,footer+34,700,'bold 34px Arial','#fff',40);
    text('Free tools · No sign-up',M,footer+82,690,'25px Arial','#e1e9df',30);
    text('sehfinance.github.io',M,footer+124,690,'bold 28px Arial','#fff',34);
    const qr=qrMatrices[p.d.url]||qrMatrices[home], module=Math.floor(158/(qr.length+8)), size=(qr.length+8)*module, qx=W-M-size,qy=footer+Math.round((H-footer-size)/2);
    rect(qx,qy,size,size,'#fff');for(let r=0;r<qr.length;r++)for(let k=0;k<qr[r].length;k++)if(qr[r][k]==='1')rect(qx+(k+4)*module,qy+(r+4)*module,module,module,'#142e24');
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
