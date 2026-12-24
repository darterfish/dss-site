/* Gilfoyle 2.3.0 — guest chat and native, in-widget authentication. No iframe or JS-readable session secret. */
(()=>{
 if(document.getElementById('dss-gf-launcher'))return;
 const origin='https://gilfoyle.datasalesscience.com',asset='/gilfoyle/gilfoyle-head.png?v=2.3.0',greeting="I am Gilfoyle, Mark's AI virtual assistant. If you have an account, sign in and I can retain our conversations. Guest chat expires on screen after three minutes. Please enter your name and email if you would like Mark to follow up (optional).";
 const el=(tag,text='',id='')=>{const x=document.createElement(tag);if(id)x.id=id;if(text)x.textContent=text;return x;};
 const button=(text,fn)=>{const x=el('button',text);x.type='button';x.onclick=fn;return x;};
 const launcher=button('Gilfoyle',()=>toggle(panel.hidden));launcher.id='dss-gf-launcher';launcher.hidden=true;launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','dss-gf-panel');
 const panel=el('section','','dss-gf-panel');panel.hidden=true;panel.setAttribute('aria-label','Gilfoyle assistant');
 const bar=el('header'),title=el('strong','GILFOYLE · DSS'),signin=button('Sign in',()=>account?signout():showLogin());
 const expand=button('Expand',()=>{const b=panel.classList.toggle('dss-gf-expanded');expand.textContent=b?'Minimize':'Expand';});const close=button('×',()=>toggle(false));close.setAttribute('aria-label','Close Gilfoyle');bar.append(title,signin,expand,close);
 const guest=el('div','','dss-gf-guest'),accountLabel=el('p','','dss-gf-account'),messages=el('div','','dss-gf-messages');messages.setAttribute('aria-live','polite');const notice=el('p','','dss-gf-status');notice.setAttribute('role','status');
 const history=el('div','','dss-gf-history');history.hidden=true;const chats=el('select');chats.setAttribute('aria-label','Previous conversations');const newChat=button('+ New Chat',()=>choose(newId()));history.append(newChat,chats);
 const adminLink=el('a','Administrator');adminLink.href=origin+'/administrator';adminLink.target='_blank';adminLink.rel='noopener noreferrer';adminLink.hidden=true;history.append(adminLink);
 const form=el('form','','dss-gf-chat'),input=el('textarea');input.maxLength=1500;input.required=true;input.placeholder='Ask Gilfoyle anything…';input.rows=2;input.setAttribute('aria-label','Your message');
 const actions=el('div','','dss-gf-actions'),menu=el('div','','dss-gf-menu');menu.hidden=true;const plus=button('+',()=>{menu.hidden=!menu.hidden;plus.setAttribute('aria-expanded',String(!menu.hidden));});plus.setAttribute('aria-label','More actions');plus.setAttribute('aria-expanded','false');
 const fileInput=el('input');fileInput.type='file';fileInput.multiple=true;fileInput.hidden=true;fileInput.accept='.txt,.md,.csv,.tsv,.json,.log,.pdf,.docx,.xlsx,.pptx,.png,.jpg,.jpeg,.webp,.zip';
 const add=button('Add files',()=>account?fileInput.click():showLogin());const download=button('Download latest answer',()=>{if(!latest){notice.textContent='No answer to download.';return}saveBlob(new Blob([latest],{type:'text/markdown;charset=utf-8'}),'gilfoyle-answer.md');hideMenu();});
 const fileList=el('div','','dss-gf-file-list');fileList.hidden=true;menu.append(add,download,fileInput,fileList);
 const send=el('button','Send');send.type='submit';send.setAttribute('aria-label','Send message');const deepLabel=el('label'),deep=el('input');deep.type='checkbox';deepLabel.append(deep,document.createTextNode(' Deep'));deepLabel.hidden=true;actions.append(plus,deepLabel,send);form.append(input,menu,actions);
 const privacy=el('p','Guest messages, optional name/email, network address and referral may be emailed to Mark. Do not share sensitive information. On-screen chat expires after three minutes; emailed reports may be retained. Sending a guest message acknowledges this notice.');privacy.className='dss-gf-privacy';
 const loginForm=el('form','','dss-gf-login');loginForm.hidden=true;const email=el('input');email.type='email';email.required=true;email.maxLength=254;email.placeholder='Email address';email.autocomplete='username';email.setAttribute('aria-label','Email address');const password=el('input');password.type='password';password.required=true;password.maxLength=200;password.autocomplete='current-password';password.placeholder='Gilfoyle password';password.setAttribute('aria-label','Gilfoyle password');const loginSend=el('button','Sign in');loginSend.type='submit';const cancel=button('Continue as guest',()=>{if(loginBusy)return;password.value='';loginForm.hidden=true;form.hidden=false;signedUI();input.focus();});loginForm.append(el('p','Use your assigned Gilfoyle email and password. No Cloudflare account required.'),email,password,loginSend,cancel);
 const contact=el('div','','dss-gf-contact'),visitorName=el('input'),visitorEmail=el('input');visitorName.placeholder='Your name (optional)';visitorName.maxLength=100;visitorName.setAttribute('aria-label','Visitor name');visitorEmail.type='email';visitorEmail.placeholder='Your email (optional)';visitorEmail.maxLength=254;visitorEmail.setAttribute('aria-label','Visitor email');contact.append(visitorName,visitorEmail);guest.append(accountLabel,history,messages,notice,loginForm,contact,privacy,form);panel.append(bar,guest);document.body.append(launcher,panel);
 let token='',latest='',generation=0,timer=null,pending=false,account=null,name='',canAdmin=false,conversation='legacy',chosen=new Set(),historySerial=0,profileSerial=0,loginBusy=false,checking=false;
 const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
 function hideMenu(){menu.hidden=true;plus.setAttribute('aria-expanded','false');}
 function saveBlob(blob,filename){const a=el('a'),u=URL.createObjectURL(blob);a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 function bubble(role,text){const article=el('article');article.className=role;if(role==='assistant'){const img=el('img');img.src=asset;img.alt='Gilfoyle';img.width=28;img.height=28;article.append(img)}const body=el('div',text);article.append(body);messages.append(article);messages.scrollTop=messages.scrollHeight;return body;}
 function fresh(){messages.replaceChildren();latest='';bubble('assistant',greeting);}
 function closeGuestToken(old){if(old)fetch(origin+'/guest-api/close',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',keepalive:true,body:JSON.stringify({session:old})}).catch(()=>{});}
 function clearGuest(){generation++;clearTimeout(timer);const old=token;token='';visitorName.value='';visitorEmail.value='';pending=false;send.disabled=false;input.value='';hideMenu();messages.replaceChildren();latest='';closeGuestToken(old);}
 function expiry(){clearTimeout(timer);const g=generation;timer=setTimeout(()=>{if(g!==generation||account)return;clearGuest();if(!panel.hidden){fresh();signedUI();notice.textContent='Previous guest conversation expired.';}},180000);}
 async function api(path,body){const r=await fetch(origin+'/guest-api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',redirect:'error',body:JSON.stringify(body)});return response(r,'Guest chat unavailable.');}
 async function native(action,extra={}){const r=await fetch(origin+'/native-api/widget',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',cache:'no-store',redirect:'error',body:JSON.stringify({action,...extra})});return response(r,'Gilfoyle sign-in or workspace unavailable.');}
 async function response(r,fallback){let j;try{j=await r.json()}catch{throw Error(fallback)}if(!r.ok){const e=Error(j.error||fallback);e.status=r.status;throw e}return j;}
 function signedUI(){signin.textContent=account?'Sign out':'Sign in';signin.disabled=loginBusy||checking;accountLabel.textContent=account?name+' · Signed in':'Guest session';history.hidden=!account;adminLink.hidden=!account||!canAdmin;fileList.hidden=!account;deepLabel.hidden=!account;privacy.hidden=!!account||!loginForm.hidden;contact.hidden=!!account||!!token||!loginForm.hidden;input.maxLength=account?4000:1500;send.disabled=pending||checking||loginBusy;}
 function showLogin(){if(pending||loginBusy||checking)return;profileSerial++;loginForm.hidden=false;form.hidden=true;contact.hidden=true;privacy.hidden=true;notice.textContent='';hideMenu();email.focus();}
 function resetSigned(){account=null;name='';canAdmin=false;conversation='legacy';chosen.clear();historySerial++;chats.replaceChildren();fileList.replaceChildren();generation++;pending=false;checking=false;input.value='';deep.checked=false;password.value='';email.value='';loginForm.hidden=true;form.hidden=false;hideMenu();fresh();signedUI();notice.textContent='';}
 function authError(e){if(e.status===401&&account){profileSerial++;resetSigned();notice.textContent='Your session expired or the account changed. Sign in again.';}else notice.textContent=e.message||'Workspace unavailable.';}
 async function activate(profile,reload=false){
    if(!profile.signed_in){if(account)resetSigned();return;}
    if(typeof profile.user_id!=='number'||typeof profile.name!=='string')throw Error('Invalid account response.');
    const switched=account!==profile.user_id;
    if(switched){clearGuest();historySerial++;chosen.clear();fileList.replaceChildren();chats.replaceChildren();conversation='legacy';}
    account=profile.user_id;name=profile.name;canAdmin=profile.administrator_available===true;loginForm.hidden=true;form.hidden=false;signedUI();
    if(switched||reload){const rows=await listChats(switched);if(account!==profile.user_id)return;await Promise.all([loadHistory(),loadFiles()]);}
 }
 async function checkAccount(){
    if(pending||loginBusy||loginForm.hidden===false)return;
    const serial=++profileSerial,wasSigned=!!account;
    if(wasSigned){checking=true;messages.replaceChildren();latest='';notice.textContent='Checking your account…';signedUI();}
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
 async function choose(id){if(pending||checking||!account){chats.value=conversation;return}conversation=id;chosen.clear();try{await Promise.all([loadHistory(),listChats(),loadFiles()]);}catch(e){authError(e);}}
 chats.onchange=()=>choose(chats.value);
 async function loadFiles(){const a=account;const rows=await native('files',{account:a});if(a!==account)return;fileList.replaceChildren();for(const f of rows){const row=el('div'),label=el('label'),check=el('input');check.type='checkbox';check.checked=chosen.has(f.id);check.disabled=!f.analyzable;check.onchange=()=>{if(check.checked&&chosen.size>=4){check.checked=false;notice.textContent='Select up to four files.';return}check.checked?chosen.add(f.id):chosen.delete(f.id)};label.append(check,document.createTextNode(' '+f.name+(f.analyzable?'':' (storage only)')));const dl=button('Download',async()=>{try{const r=await native('download',{account:a,id:f.id});if(a!==account)return;saveBlob(new Blob([Uint8Array.from(atob(r.data),c=>c.charCodeAt(0))]),r.name)}catch(e){authError(e);}});row.append(label,dl);fileList.append(row)}}
 fileInput.onchange=async()=>{const a=account;fileInput.disabled=true;try{for(const f of fileInput.files){if(f.size>12*1024*1024)throw Error('File exceeds 12 MiB.');notice.textContent='Uploading '+f.name;const bytes=new Uint8Array(await f.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));if(a!==account)return;const d=await native('upload',{account:a,name:f.name,data:btoa(binary)});if(a!==account)return;if(d.analyzable&&chosen.size<4)chosen.add(d.id)}await loadFiles();notice.textContent='Files uploaded.'}catch(e){authError(e);}finally{fileInput.value='';fileInput.disabled=false}};
 async function submit(e){
    e.preventDefault();if(pending||checking||loginBusy||!loginForm.hidden)return;const text=input.value.trim();if(!text)return;if(!account&&!token&&!visitorEmail.checkValidity()){visitorEmail.reportValidity();return;}pending=true;signedUI();input.value='';const g=generation;clearTimeout(timer);bubble('user',text);const answer=bubble('assistant','');notice.textContent='Thinking…';
    try{
        if(account){const a=account,c=conversation;const d=await native('chat',{account:a,conversation:c,message:text,attachments:[...chosen],deep:deep.checked});if(g!==generation||a!==account||c!==conversation)return;answer.textContent=d.answer;latest=d.answer;notice.textContent='';messages.scrollTop=messages.scrollHeight;await listChats();return;}
        if(!token){const s=await api('start',{report:true,name:visitorName.value.trim(),email:visitorEmail.value.trim(),referrer:document.referrer.slice(0,500)});if(g!==generation){closeGuestToken(s.session);return;}token=s.session;signedUI();}
        const d=await api('chat',{session:token,message:text});if(g!==generation)return;answer.textContent=d.answer;latest=d.answer;notice.textContent='';messages.scrollTop=messages.scrollHeight;expiry();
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
 async function availability(){if(probing)return;probing=true;const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),5000);let available=false;try{const r=await fetch(origin+'/guest-api/start',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal,body:JSON.stringify({health:true})});const j=await response(r,'Unavailable');available=j.available===true&&j.version==='2.3.0';}catch{}finally{clearTimeout(timeout);probing=false;}if(!available&&!panel.hidden)toggle(false);launcher.hidden=!available;}
 signedUI();availability();setInterval(availability,15000);window.addEventListener('online',availability);window.addEventListener('offline',()=>{launcher.hidden=true;if(!panel.hidden)toggle(false);});document.addEventListener('visibilitychange',()=>{if(!document.hidden)availability();});
})();
