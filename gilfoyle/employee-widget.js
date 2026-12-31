/* AIVA 2.4.3-preview7 — guest chat and native, in-widget authentication. No iframe or JS-readable session secret. */
(()=>{
 if(document.getElementById('dss-gf-launcher'))return;
 const origin='https://gilfoyle.datasalesscience.com',asset='/gilfoyle/gilfoyle-head.png?v=2.4.0',greeting="I am AIVA, Mark's AI virtual assistant. If you have an account, sign in and I can retain our conversations. Do not share sensitive information. Guest chat expires on screen after three minutes. Please enter your name and email if you would like Mark to follow up (optional).";
 const el=(tag,text='',id='')=>{const x=document.createElement(tag);if(id)x.id=id;if(text)x.textContent=text;return x;};
// AIVA safe presentation subset: DOM nodes only; no raw HTML, remote images,
// arbitrary links, script execution, or external dependencies.
function renderAivaAnswer(target,raw){
 const text=String(raw??'');target.aivaRaw=text;target.classList.add('aiva-answer');target.replaceChildren();
 const make=(tag,parent)=>{const node=document.createElement(tag);parent.append(node);return node};
 const inline=(parent,value)=>{const pattern=/\*\*([^*\n]+)\*\*|`([^`\n]+)`/g;let pos=0,m;while((m=pattern.exec(value))){parent.append(document.createTextNode(value.slice(pos,m.index)));make(m[1]!==undefined?'strong':'code',parent).textContent=m[1]??m[2];pos=pattern.lastIndex;}parent.append(document.createTextNode(value.slice(pos)));};
 const rows=text.replace(/\r\n?/g,'\n').split('\n');let i=0;
 const cells=line=>line.trim().startsWith('|')&&line.trim().endsWith('|')?line.trim().slice(1,-1).split('|').map(x=>x.trim()):null;
 const tableAt=k=>{if(k+1>=rows.length)return null;const head=cells(rows[k]),rule=cells(rows[k+1]);return head&&rule&&head.length>=2&&head.length===rule.length&&rule.every(x=>/^:?-{3,}:?$/.test(x))?head:null;};
 const bullet=line=>line.match(/^\s*(?:([-*])|(\d+)\.)\s+(.+)$/);
 const heading=line=>line.match(/^#{1,4}\s+(.+)$/);
 while(i<rows.length){const line=rows[i];if(!line.trim()){i++;continue;}
  const h=heading(line);if(h){inline(make('h3',target),h[1]);i++;continue;}
  if(/^\s*```/.test(line)){let j=i+1;while(j<rows.length&&!/^\s*```\s*$/.test(rows[j]))j++;if(j<rows.length){make('code',make('pre',target)).textContent=rows.slice(i+1,j).join('\n');i=j+1;continue;}}
  const head=tableAt(i);if(head){let j=i+2,body=[];while(j<rows.length){const r=cells(rows[j]);if(!r||r.length!==head.length)break;body.push(r);j++;}if(body.length){const wrap=make('div',target);wrap.className='aiva-table-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Answer table');const table=make('table',wrap),tr=make('tr',make('thead',table));for(const cell of head){const th=make('th',tr);th.scope='col';inline(th,cell);}const tb=make('tbody',table);for(const row of body){const r=make('tr',tb);for(const cell of row)inline(make('td',r),cell);}i=j;continue;}}
  const b=bullet(line);if(b){const ordered=Boolean(b[2]),list=make(ordered?'ol':'ul',target);if(ordered)list.start=Number(b[2]);while(i<rows.length){const m=bullet(rows[i]);if(!m||Boolean(m[2])!==ordered)break;inline(make('li',list),m[3]);i++;}continue;}
  const p=make('p',target);inline(p,line);i++;while(i<rows.length&&rows[i].trim()&&!heading(rows[i])&&!tableAt(i)&&!bullet(rows[i])&&!/^\s*```/.test(rows[i])){make('br',p);inline(p,rows[i++]);}
 }
}

 const button=(text,fn)=>{const x=el('button',text);x.type='button';x.onclick=fn;return x;};
 const launcher=button("Talk with AIVA",()=>toggle(panel.hidden));launcher.id='dss-gf-launcher';launcher.hidden=true;launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','dss-gf-panel');
 const panel=el('section','','dss-gf-panel');panel.hidden=true;panel.setAttribute('aria-label','AIVA assistant');
 const bar=el('header'),title=el('strong',"AIVA · Mark's AI assistant"),signin=button('Sign in',()=>account?signout():showLogin());
 const expand=button('Expand',()=>{const b=panel.classList.toggle('dss-gf-expanded');expand.textContent=b?'Minimize':'Expand';});const close=button('×',()=>toggle(false));close.setAttribute('aria-label','Close AIVA');const privacyLink=el('a','Privacy');privacyLink.href='/gilfoyle/privacy.html';privacyLink.target='_blank';privacyLink.rel='noopener noreferrer';bar.append(title,signin,expand,privacyLink,close);
 const guest=el('div','','dss-gf-guest'),accountLabel=el('p','','dss-gf-account'),messages=el('div','','dss-gf-messages');messages.setAttribute('aria-live','polite');const notice=el('p','','dss-gf-status');notice.setAttribute('role','status');
 const history=el('div','','dss-gf-history');history.hidden=true;const chats=el('select');chats.setAttribute('aria-label','Previous conversations');const newChat=button('+ New Chat',()=>choose(newId()));history.append(newChat,chats);
 const adminLink=el('a','Administrator');adminLink.href=origin+'/administrator';adminLink.target='_blank';adminLink.rel='noopener noreferrer';adminLink.hidden=true;history.append(adminLink);
 const form=el('form','','dss-gf-chat'),input=el('textarea');input.maxLength=1500;input.required=true;input.placeholder='Ask AIVA anything…';input.rows=2;input.setAttribute('aria-label','Your message');
 const actions=el('div','','dss-gf-actions'),menu=el('div','','dss-gf-menu');menu.hidden=true;const plus=button('+',()=>{menu.hidden=!menu.hidden;plus.setAttribute('aria-expanded',String(!menu.hidden));});plus.setAttribute('aria-label','More actions');plus.setAttribute('aria-expanded','false');
 const fileInput=el('input');fileInput.type='file';fileInput.multiple=true;fileInput.hidden=true;fileInput.accept='.txt,.md,.csv,.tsv,.json,.log,.pdf,.docx,.xlsx,.pptx,.png,.jpg,.jpeg,.webp,.zip';
 const add=button('Add files',()=>account?fileInput.click():showLogin());const download=button('Download latest answer',()=>{if(!latest){notice.textContent='No answer to download.';return}saveBlob(new Blob([latest],{type:'text/markdown;charset=utf-8'}),'aiva-answer.md');hideMenu();});
 const fileList=el('div','','dss-gf-file-list');fileList.hidden=true;menu.append(add,download,fileInput,fileList);
 const send=el('button','Send');send.type='submit';send.setAttribute('aria-label','Send message');const deepLabel=el('label'),deep=el('input');deep.type='checkbox';deepLabel.append(deep,document.createTextNode(' Deep'));deepLabel.hidden=true;actions.append(plus,deepLabel,send);form.append(input,menu,actions);
 const loginForm=el('form','','dss-gf-login');loginForm.hidden=true;const email=el('input');email.type='email';email.required=true;email.maxLength=254;email.placeholder='Email address';email.autocomplete='username';email.setAttribute('aria-label','Email address');const password=el('input');password.type='password';password.required=true;password.maxLength=200;password.autocomplete='current-password';password.placeholder='Gilfoyle password';password.setAttribute('aria-label','Gilfoyle password');const loginSend=el('button','Sign in');loginSend.type='submit';const cancel=button('Continue as guest',()=>{if(loginBusy)return;password.value='';loginForm.hidden=true;form.hidden=false;signedUI();input.focus();});loginForm.append(el('p','Use your assigned Gilfoyle email and password. No Cloudflare account required.'),email,password,loginSend,cancel);
 const contact=el('div','','dss-gf-contact'),visitorName=el('input'),visitorEmail=el('input');visitorName.placeholder='Your name (optional)';visitorName.maxLength=100;visitorName.setAttribute('aria-label','Visitor name');visitorEmail.type='email';visitorEmail.placeholder='Your email (optional)';visitorEmail.maxLength=254;visitorEmail.setAttribute('aria-label','Visitor email');contact.append(visitorName,visitorEmail);guest.append(accountLabel,history,messages,notice,loginForm,contact,form);panel.append(bar,guest);document.body.append(launcher,panel);
 let token='',latest='',generation=0,timer=null,pending=false,account=null,name='',canAdmin=false,tlcAccess=false,conversation='legacy',chosen=new Set(),historySerial=0,profileSerial=0,loginBusy=false,checking=false;
 const jobPanel=el('details','','dss-gf-tlc');jobPanel.hidden=true;const jobSummary=el('summary','TLC jobs');const jobBody=el('div');jobPanel.append(jobSummary,jobBody);guest.insertBefore(jobPanel,form);
 const mappingFields={ignore:'Ignore',contact_url:'Contact URL',email:'Email',first_name:'First name',last_name:'Last name',firm_name:'Firm',city:'City',state:'State',phone_1:'Phone 1',phone_2:'Phone 2',linkedin_url:'LinkedIn URL'};
 let jobSerial=0;
 function clearJobs(){jobSerial++;jobBody.replaceChildren();jobPanel.open=false;jobPanel.hidden=true;}
 function context(){return {a:account,c:conversation,s:jobSerial};}
 function valid(k){return k.a===account&&k.c===conversation&&k.s===jobSerial&&!!account;}
 async function jobCall(k,command,args={}){if(!valid(k))throw Error('Conversation changed.');const d=await native('tlc',{account:k.a,conversation:k.c,command,args});if(!valid(k))throw Error('Conversation changed.');return d;}
 function jobButton(target,k,label,fn){const b=button(label,async()=>{if(!valid(k)||b.disabled)return;b.disabled=true;try{await fn()}catch(e){if(valid(k))authError(e)}finally{b.disabled=false}});target.append(b);return b;}
 async function refreshJobs(){if(!account||!tlcAccess)return;const k=context();try{const jobs=await jobCall(k,'list');if(!valid(k))return;jobBody.replaceChildren();if(!jobs.length)jobBody.append(el('p','No TLC jobs in this conversation.'));for(const j of jobs)renderJob(j,k);}catch(e){if(valid(k))authError(e);}}
 function renderJob(j,k){if(!valid(k))return;const box=el('section');box.className='dss-gf-tlc-job';jobBody.append(box);box.append(el('strong',j.filename+' · '+j.stage),el('p','Operation: '+(j.intent||'comparison')));if(j.error)box.append(el('p',j.error));const act=(command,args={})=>jobCall(k,command,{job:j.id,...args});const reload=()=>refreshJobs();
  if(j.stage==='mapping'||j.stage==='interrupted'){
   const controls=new Map();box.append(el('p','Confirm every column. Comparison uses local CRM records, not live PhoneBurner membership.'));
   for(const h of j.preview.headers){const row=el('label');row.className='dss-gf-map';row.append(el('span',h));const sel=el('select');for(const [key,val] of Object.entries(mappingFields)){const option=el('option',val);option.value=key;sel.append(option)}const suggested=Object.entries(j.preview.mapping||{}).find(([key,val])=>val===h);sel.value=suggested&&Object.hasOwn(mappingFields,suggested[0])?suggested[0]:'ignore';row.append(sel);box.append(row);controls.set(h,sel);}
   jobButton(box,k,'Confirm mappings & run local comparison',async()=>{if(!confirm('Confirm all column mappings, including ignored columns?'))return;const mapping=Object.fromEntries([...controls].map(([h,s])=>[h,s.value]));await act('run',{mapping,confirmed:true});await reload();});
  }else if(j.stage==='running'){box.append(el('p','Comparison is queued or running; exact row progress is not provided by this bridge.'));}
  else if(j.stage==='error'&&!j.preview){jobButton(box,k,'Retry preview',async()=>{await act('retry');await reload();});}
  else if(j.stage==='complete'){
   const results=el('div');box.append(results);jobButton(box,k,'Show local match counts',async()=>{const d=await act('results');results.replaceChildren(el('p','Local CRM identity matches only.'));for(const [label,value] of Object.entries(d.counts))results.append(el('p',label+': '+value));});
   const exportFile=async(command)=>{const r=await act(command);saveBlob(new Blob([Uint8Array.from(atob(r.data),c=>c.charCodeAt(0))]),r.name);};jobButton(box,k,'Download comparison CSV',()=>exportFile('export'));
   if(j.capabilities?.live_read){const l=el('div');box.append(l);jobButton(box,k,'Check live PhoneBurner status',async()=>{const d=await act('live-status');l.replaceChildren(el('p',d.state+' · '+(d.completed||0)+'/'+(d.total||0)));for(const [label,value] of Object.entries(d.counts||{}))l.append(el('p',label+': '+value));});jobButton(box,k,'Start live PhoneBurner verification',async()=>{if(confirm('Read-only verification with your connected PhoneBurner account?')){await act('live-start',{confirmed:true});await reload()}});jobButton(box,k,'Download live verification CSV',()=>exportFile('live-export'));}
   if(j.intent!=='compare'&&j.capabilities?.processing){const area=el('div');box.append(area);if(j.processing){jobButton(box,k,'Show processing progress',async()=>{const p=await act('processing-status');area.replaceChildren(el('pre',JSON.stringify(p,null,2)));});}else jobButton(box,k,'Review local processing plan',async()=>{const p=await act('plan');area.replaceChildren(el('p',p.eligible+' eligible; '+p.unmatched+' unmatched; '+p.review+' need review.'),el('p',p.notice||''));if(p.eligible)jobButton(area,k,'Approve and queue local processing',async()=>{if(confirm('Approve these local CRM updates? No PhoneBurner push.')){await act('process',{fingerprint:p.fingerprint,confirmed:true});await reload();}});});}
  }
  jobButton(box,k,'Remember another phrase for this operation',async()=>{const phrase=prompt('Enter the exact phrase you want to associate with '+j.intent);if(!phrase||!confirm('Save this phrase to your private workflow memory?'))return;const r=await act('remember',{phrase,confirmed:true});notice.textContent=r.remembered?'Workflow phrase saved.':'Phrase not saved (already recognized or unsupported).';});
 }
 jobSummary.append(button('Refresh',e=>refreshJobs()));
 jobPanel.addEventListener('toggle',()=>{if(jobPanel.open)refreshJobs()});


 const memoryPanel=el('details','','dss-gf-memory');memoryPanel.hidden=true;const memorySummary=el('summary','Private memory & training'),memoryBody=el('div');memoryPanel.append(memorySummary,memoryBody);guest.insertBefore(memoryPanel,jobPanel);
 function clearMemory(){memoryPanel.open=false;memoryPanel.hidden=true;memoryBody.replaceChildren();}
 async function renderMemory(){if(!account)return;const a=account,g=generation;const ok=()=>account===a&&generation===g&&!checking;const act=async(command,args={})=>{if(account!==a||generation!==g)throw Error('Account changed.');const d=await native('memory',{account:a,command,args});if(account!==a||generation!==g)throw Error('Account changed.');return d;};try{const records=await act('list');if(!ok())return;memoryBody.replaceChildren();const statement=el('textarea');statement.rows=2;statement.maxLength=1800;statement.placeholder='Enter a verified fact or preference';memoryBody.append(el('p','Only your private memory. Save verified facts, not passwords or API keys.'),statement);const guarded=(label,fn)=>{const b=button(label,async()=>{if(!ok()||b.disabled)return;b.disabled=true;try{await fn()}catch(e){if(ok())authError(e)}finally{b.disabled=false}});return b;};memoryBody.append(guarded('Save verified fact',async()=>{if(!statement.value.trim()||!confirm('Save to your private memory?'))return;await act('remember',{statement:statement.value.trim(),confirmed:true});await renderMemory();}));if(!records.length)memoryBody.append(el('p','No private memory records.'));for(const r of records){const entry=el('section');entry.className='dss-gf-tlc-job';entry.append(el('strong',r.title),el('p',r.body),el('small',r.status));entry.append(guarded('Correct',async()=>{const next=prompt('Correct this memory:',r.body);if(!next||!confirm('Save correction and supersede the previous version?'))return;await act('correct',{id:r.id,statement:next,confirmed:true});await renderMemory();}));memoryBody.append(entry);}}catch(e){if(ok())authError(e)}}
 memoryPanel.addEventListener('toggle',()=>{if(memoryPanel.open)renderMemory()});

 const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
 function hideMenu(){menu.hidden=true;plus.setAttribute('aria-expanded','false');}
 function saveBlob(blob,filename){const a=el('a'),u=URL.createObjectURL(blob);a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 function bubble(role,text){const article=el('article');article.className=role;if(role==='assistant'){const img=el('img');img.src=asset;img.alt='AIVA';img.width=28;img.height=28;article.append(img)}const body=el('div');if(role==='assistant')renderAivaAnswer(body,text);else body.textContent=text;article.append(body);messages.append(article);messages.scrollTop=messages.scrollHeight;return body;}
 function fresh(){messages.replaceChildren();latest='';bubble('assistant',greeting);}
 function closeGuestToken(old){if(old)fetch(origin+'/guest-api/close',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',keepalive:true,body:JSON.stringify({session:old})}).catch(()=>{});}
 function clearGuest(){generation++;clearTimeout(timer);const old=token;token='';visitorName.value='';visitorEmail.value='';pending=false;send.disabled=false;input.value='';hideMenu();messages.replaceChildren();latest='';closeGuestToken(old);}
 function expiry(){clearTimeout(timer);const g=generation;timer=setTimeout(()=>{if(g!==generation||account)return;clearGuest();if(!panel.hidden){fresh();signedUI();notice.textContent='Previous guest conversation expired.';}},180000);}
 async function api(path,body){const r=await fetch(origin+'/guest-api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',redirect:'error',body:JSON.stringify(body)});return response(r,'Guest chat unavailable.');}
 async function native(action,extra={}){const r=await fetch(origin+'/native-api/widget',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',cache:'no-store',redirect:'error',body:JSON.stringify({action,...extra})});return response(r,'Gilfoyle sign-in or workspace unavailable.');}
 async function response(r,fallback){let j;try{j=await r.json()}catch{throw Error(fallback)}if(!r.ok){const e=Error(j.error||fallback);e.status=r.status;throw e}return j;}
 function signedUI(){signin.textContent=account?'Sign out':'Sign in';signin.disabled=loginBusy||checking;accountLabel.textContent=account?name+' · Signed in':'Guest session';history.hidden=!account;adminLink.hidden=!account||!canAdmin;fileList.hidden=!account;deepLabel.hidden=!account;contact.hidden=!!account||!!token||!loginForm.hidden;input.maxLength=account?4000:1500;send.disabled=pending||checking||loginBusy;}
 function showLogin(){if(pending||loginBusy||checking)return;profileSerial++;loginForm.hidden=false;form.hidden=true;contact.hidden=true;notice.textContent='';hideMenu();email.focus();}
 function resetSigned(){clearMemory();clearJobs();tlcAccess=false;account=null;name='';canAdmin=false;conversation='legacy';chosen.clear();historySerial++;chats.replaceChildren();fileList.replaceChildren();generation++;pending=false;checking=false;input.value='';deep.checked=false;password.value='';email.value='';loginForm.hidden=true;form.hidden=false;hideMenu();fresh();signedUI();notice.textContent='';}
 function authError(e){if(e.status===401&&account){profileSerial++;resetSigned();notice.textContent='Your session expired or the account changed. Sign in again.';}else notice.textContent=e.message||'Workspace unavailable.';}
 async function activate(profile,reload=false){
    if(!profile.signed_in){if(account)resetSigned();return;}
    if(typeof profile.user_id!=='number'||typeof profile.name!=='string')throw Error('Invalid account response.');
    const switched=account!==profile.user_id;
    if(switched){clearMemory();clearJobs();clearGuest();historySerial++;chosen.clear();fileList.replaceChildren();chats.replaceChildren();conversation='legacy';}
    account=profile.user_id;name=profile.name;canAdmin=profile.administrator_available===true;tlcAccess=profile.tlc_available===true;if(!tlcAccess)clearJobs();jobPanel.hidden=!tlcAccess;memoryPanel.hidden=false;loginForm.hidden=true;form.hidden=false;signedUI();
    if(switched||reload){const rows=await listChats(switched);if(account!==profile.user_id)return;await Promise.all([loadHistory(),loadFiles()]);}
 }
 async function checkAccount(){
    if(pending||loginBusy||loginForm.hidden===false)return;
    const serial=++profileSerial,wasSigned=!!account;
    if(wasSigned){clearMemory();clearJobs();checking=true;messages.replaceChildren();latest='';notice.textContent='Checking your account…';signedUI();}
    try{const profile=await native('status');if(serial!==profileSerial||panel.hidden)return;await activate(profile,wasSigned);if(serial===profileSerial&&wasSigned)notice.textContent='';}
    catch(e){if(serial===profileSerial&&wasSigned){resetSigned();notice.textContent='Account could not be verified. Sign in again.';}}
    finally{if(serial===profileSerial){checking=false;signedUI();}}
 }
 loginForm.onsubmit=async e=>{
    e.preventDefault();if(loginBusy||pending)return;profileSerial++;loginBusy=true;loginSend.disabled=true;notice.textContent='Signing in…';signedUI();
    try{const profile=await native('login',{email:email.value,password:password.value});await activate(profile,true);notice.textContent='Signed in.';input.focus();}
    catch(err){authError(err);}
    finally{password.value='';loginBusy=false;loginSend.disabled=false;signedUI();}
 };
 async function signout(){if(!account||pending||checking||loginBusy)return;const a=account;profileSerial++;checking=true;signedUI();try{await native('logout',{account:a});resetSigned();notice.textContent='Signed out.';}catch(e){authError(e);}finally{checking=false;signedUI();}}
 async function listChats(selectLatest=false){const a=account,c=conversation;const rows=await native('conversations',{account:a});if(a!==account||c!==conversation)return rows;if(selectLatest&&rows.length)conversation=rows[0].id;chats.replaceChildren();if(!rows.some(x=>x.id===conversation))rows.unshift({id:conversation,title:conversation==='legacy'?'Previous conversation':'New conversation'});for(const x of rows){const o=el('option',x.title);o.value=x.id;chats.append(o)}chats.value=conversation;return rows;}
 async function loadHistory(){const a=account,c=conversation,seq=++historySerial;const rows=await native('history',{account:a,conversation:c});if(a!==account||seq!==historySerial)return;messages.replaceChildren();latest='';for(const r of rows){bubble(r.role==='assistant'?'assistant':'user',r.body);if(r.role==='assistant')latest=r.body;}}
 async function choose(id){if(pending||checking||!account){chats.value=conversation;return}clearJobs();jobPanel.hidden=!tlcAccess;conversation=id;chosen.clear();try{await Promise.all([loadHistory(),listChats(),loadFiles()]);}catch(e){authError(e);}}
 chats.onchange=()=>choose(chats.value);
 async function loadFiles(){const a=account;const rows=await native('files',{account:a});if(a!==account)return;fileList.replaceChildren();for(const f of rows){const row=el('div'),label=el('label'),check=el('input');check.type='checkbox';check.checked=chosen.has(f.id);check.disabled=!f.analyzable;check.onchange=()=>{if(check.checked&&chosen.size>=4){check.checked=false;notice.textContent='Select up to four files.';return}check.checked?chosen.add(f.id):chosen.delete(f.id)};label.append(check,document.createTextNode(' '+f.name+(f.analyzable?'':' (storage only)')));const dl=button('Download',async()=>{try{const r=await native('download',{account:a,id:f.id});if(a!==account)return;saveBlob(new Blob([Uint8Array.from(atob(r.data),c=>c.charCodeAt(0))]),r.name)}catch(e){authError(e);}});row.append(label,dl);fileList.append(row)}}
 fileInput.onchange=async()=>{const a=account;fileInput.disabled=true;try{for(const f of fileInput.files){if(f.size>12*1024*1024)throw Error('File exceeds 12 MiB.');notice.textContent='Uploading '+f.name;const bytes=new Uint8Array(await f.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));if(a!==account)return;const d=await native('upload',{account:a,name:f.name,data:btoa(binary)});if(a!==account)return;if(d.analyzable&&chosen.size<4)chosen.add(d.id)}await loadFiles();notice.textContent='Files uploaded.'}catch(e){authError(e);}finally{fileInput.value='';fileInput.disabled=false}};
 async function submit(e){
    e.preventDefault();if(pending||checking||loginBusy||!loginForm.hidden)return;const text=input.value.trim();if(!text)return;if(!account&&!token&&!visitorEmail.checkValidity()){visitorEmail.reportValidity();return;}pending=true;signedUI();input.value='';const g=generation;clearTimeout(timer);bubble('user',text);const answer=bubble('assistant','');notice.textContent='Thinking…';
    try{
        if(account){const a=account,c=conversation;const d=await native('chat',{account:a,conversation:c,message:text,attachments:[...chosen],deep:deep.checked});if(g!==generation||a!==account||c!==conversation)return;renderAivaAnswer(answer,d.answer);latest=d.answer;notice.textContent='';messages.scrollTop=messages.scrollHeight;await listChats();if(d.tlc_job&&tlcAccess){jobPanel.open=true;await refreshJobs();}return;}
        if(!token){const s=await api('start',{report:true,name:visitorName.value.trim(),email:visitorEmail.value.trim(),referrer:document.referrer.slice(0,500)});if(g!==generation){closeGuestToken(s.session);return;}token=s.session;signedUI();}
        const d=await api('chat',{session:token,message:text});if(g!==generation)return;renderAivaAnswer(answer,d.answer);latest=d.answer;notice.textContent='';messages.scrollTop=messages.scrollHeight;expiry();
    }catch(err){if(g!==generation)return;answer.textContent='';if(err.status===410&&!account){clearGuest();fresh();notice.textContent='Guest session expired. Please ask again.';}else{authError(err);if(!account)expiry();}}
    finally{if(g===generation){pending=false;signedUI();input.focus();}}
 }
 form.onsubmit=submit;input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit();}});
 function toggle(open){panel.hidden=!open;launcher.setAttribute('aria-expanded',String(open));if(open){loginForm.hidden=true;form.hidden=false;if(!account&&!pending&&!loginBusy){fresh();notice.textContent='';}signedUI();input.focus();checkAccount();}else{profileSerial++;password.value='';if(!account&&!loginBusy)clearGuest();checking=false;loginForm.hidden=true;form.hidden=false;signedUI();launcher.focus();}}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)toggle(false)});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!panel.hidden&&account&&!pending)checkAccount();});
 window.addEventListener('pagehide',()=>{if(!account)clearGuest();});
 window.addEventListener('pageshow',e=>{if(e.persisted&&!panel.hidden)checkAccount();});
 let probing=false;
 async function availability(){if(probing)return;probing=true;const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),5000);let available=false;try{const r=await fetch(origin+'/guest-api/start',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal,body:JSON.stringify({health:true})});const j=await response(r,'Unavailable');available=j.available===true&&(j.widget_api===1||(!('widget_api' in j)&&['2.3.1','2.3.3'].includes(j.version)));}catch{}finally{clearTimeout(timeout);probing=false;}if(!available&&!panel.hidden)toggle(false);launcher.hidden=!available;}
 signedUI();availability();setInterval(availability,15000);window.addEventListener('online',availability);window.addEventListener('offline',()=>{launcher.hidden=true;if(!panel.hidden)toggle(false);});document.addEventListener('visibilitychange',()=>{if(!document.hidden)availability();});
})();
