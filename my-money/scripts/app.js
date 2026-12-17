var APP={raw:null,tab:'today',sub:{},M:null,dirty:true,pending:0,rev:0,lastFetch:0};
var V=document.getElementById('view');
/* Shared card styles live in <head> once. They used to be re-inserted with every redraw, which
 * forced a full style recalculation each time and made the screen flash. */
if(document.head&&typeof MM_CSS==='string')document.head.insertAdjacentHTML('beforeend',MM_CSS.replace('<style>','<style id="mm-core-css">'));
function gs(){return typeof google!=='undefined'&&google.script;}
function toast(t,ms){var e=document.getElementById('toast');e.textContent=t;e.style.display=t?'block':'none';clearTimeout(toast.h);if(ms)toast.h=setTimeout(function(){e.style.display='none';},ms);}
/* The offline snapshot can be hundreds of KB. Writing it on every tap blocked the main thread, so it is
 * written once things go quiet instead. */
function snapSave(){clearTimeout(snapSave.t);snapSave.t=setTimeout(function(){var go=function(){try{localStorage.setItem('mm_snap',JSON.stringify(APP.raw));}catch(e){}};if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2000});else go();},600);}
function snapLoad(){try{var x=localStorage.getItem('mm_snap');return x?JSON.parse(x):null;}catch(e){return null;}}
/* Saves are fire-and-forget: the screen is already updated. Each one bumps APP.rev.
 * A server refresh is only applied when no save happened while it was on its way. Otherwise it carries
 * data from before the save, which made removed items come back and the screen flicker. */
function settingsSig(s){return (s&&s.weeklyLimits||'')+'|'+(s&&s.emergencyMode||'');}
function saveDone(r){APP.pending=Math.max(0,APP.pending-1);
  if(r&&r.settings&&APP.pending===0){var before=settingsSig(APP.raw.settings);APP.raw.settings=r.settings;applyMoney();if(settingsSig(r.settings)!==before){APP.dirty=true;draw(true,true);}}
  if(r&&r.triggers!=null)APP.raw.triggers=r.triggers;snapSave();
  if(APP.pending===0&&APP.refreshAfter){APP.refreshAfter=false;setTimeout(function(){refresh(true);},400);}}
function send(fn,args,after){APP.pending++;APP.rev++;
  if(gs()){var g=google.script.run.withSuccessHandler(function(r){saveDone(r);if(after)after(r);}).withFailureHandler(function(e){APP.pending=Math.max(0,APP.pending-1);toast('\u26a0\ufe0f Not saved: '+(e&&e.message||e),4000);if(APP.pending)APP.refreshAfter=true;else refresh(true);});g[fn].apply(g,args||[]);}
  else if(window.__MOCK__){var r=window.__MOCK__(fn,args);saveDone(r);if(after)after(r);}else APP.pending--;}
function changed(msg){APP.dirty=true;snapSave();draw(true);if(msg)toast(msg,1400);}
function meta(){var r=APP.raw;return {columns:r.columns.map(function(n,i){return {columnname:n,dataindex:i,dropBoxName:r.drop[i]};}).filter(function(c){return c.dropBoxName;}),customSettings:r.settings};}
/* What the screen depends on. Volatile server fields (alert bookkeeping, trigger count) and the
 * seconds of a row's timestamp are left out, so they never cause a redraw on their own. */
function dataSig(r){var a={};for(var k in (r.app||{}))if(k!=='sent')a[k]=r.app[k];var ti=r.drop?r.drop.indexOf('Timestamp'):-1;
  return JSON.stringify([r.rows.map(function(x){return ti<0?x:x.map(function(v,i){return i===ti?String(v).slice(0,16):v;});}),a]);}
function loaded(r,fromCache,rev){document.getElementById('load').style.display='none';document.getElementById('bar').style.display='flex';
  if(r.error){V.innerHTML='<div style="padding:30px 16px">'+zaEsc(r.error)+'</div>';return;}
  if(!fromCache&&(APP.pending>0||rev!==APP.rev)){APP.refreshAfter=true;if(!APP.pending){APP.refreshAfter=false;refresh(true);}return;}  // stale: a save happened meanwhile
  var sig=dataSig(r);
  if(APP.raw&&sig===APP.sig){if(!fromCache){APP.raw.triggers=r.triggers;snapSave();}return;}            // nothing that matters changed: leave the screen alone
  APP.sig=sig;APP.raw=r;applyMoney();APP.dirty=true;if(!fromCache)snapSave();draw(!!APP.drawn,true);}
/* The refresh button keeps its size; a spinning icon shows a refresh in progress (no text swap = no jump). */
function setUpd(on){var b=document.getElementById('upd');if(b)b.classList.toggle('busy',!!on);}
function refresh(quiet){if(APP.fetching){APP.refetch=true;return;}
  if(!quiet&&!APP.raw)document.getElementById('load').style.display='flex';
  var rev=APP.rev;APP.fetching=true;APP.lastFetch=Date.now();setUpd(true);
  var done=function(){APP.fetching=false;setUpd(false);if(APP.refetch){APP.refetch=false;refresh(true);}};
  if(gs())google.script.run.withSuccessHandler(function(r){done();loaded(r,false,rev);}).withFailureHandler(function(e){done();toast(String(e&&e.message||e),4000);}).getData();
  else if(window.__TEST__)setTimeout(function(){done();loaded(JSON.parse(JSON.stringify(window.__TEST__)),false,rev);},30);
  else done();}
function localRow(o){var r=APP.raw,row=r.columns.map(function(){return '';}),now=new Date(),p=function(n){return ('0'+n).slice(-2);};
  function put(n,v){var i=r.drop.indexOf(n);if(i>=0)row[i]=v;}
  put('Timestamp',now.getFullYear()+'-'+p(now.getMonth()+1)+'-'+p(now.getDate())+' '+p(now.getHours())+':'+p(now.getMinutes())+':'+p(now.getSeconds()));
  var ref=o.ref||('APP-'+now.getTime()+'-'+Math.random().toString(36).slice(2,7));o.ref=ref;
  put('Amount',String(o.amount));put('Payee',o.payee||'');put('Bank',o.bank||'');put('Category',o.category||'');put('Note',o.note||'');put('UPI Ref',ref);put('Raw SMS','Added in app \u00b7 '+ref);
  r.rows.push(row);r.nums.push(-1);return ref;}
/* app entries carry a ref (APP-…) in UPI Ref and Raw SMS, so one exact row can be removed */
function rowRef(row){var r=APP.raw;for(var i=0;i<row.length;i++){if(/UPI Ref|Raw SMS|Note/.test(r.drop[i]||'')){var m=String(row[i]||'').match(/APP-[\w.\-]+/);if(m)return m[0];}}return '';}
function removeEntry(ref,msg){var r=APP.raw;for(var k=r.rows.length-1;k>=0;k--){if(rowRef(r.rows[k])===ref){r.rows.splice(k,1);r.nums.splice(k,1);break;}}changed(msg||'\u21b6 Removed');send('deleteEntry',[ref]);}
function addPayment(o,msg){var ref=localRow(o);if(o.reimbursable){APP.raw.app.reimb.push({id:Date.now(),amt:+o.amount,what:o.payee||o.note||'Work expense',date:new Date().toISOString().slice(0,10),received:false});}
  changed();send('addRow',[o]);
  if(window.UX)UX.undoable(msg||('\u2713 Saved '+inr(+o.amount)),function(){removeEntry(ref,'\u21b6 Undone');});else toast(msg||'\u2713 Saved',1400);}
function setApp(patch,msg){for(var k in patch)APP.raw.app[k]=patch[k];if(patch.plans)APP.raw.settings.plansJSON=JSON.stringify(patch.plans);if(patch.goals)APP.raw.settings.goalsJSON=JSON.stringify(patch.goals);if(patch.emergency!==undefined){APP.raw.settings.emergencyMode=patch.emergency?'on':'off';applyMoney();}changed(msg);send('saveAppData',[patch]);}
/* ---------- salary per month + commitments (mirrors MyMoney_Code.gs so the screen updates instantly) ---------- */
function mk(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);}
function mkLabel(k){if(!k)return '';var p=k.split('-');return MN[+p[1]-1]+' '+p[0];}
function mkAdd(k,n){var p=k.split('-'),d=new Date(+p[0],+p[1]-1+n,1);return mk(d);}
function activeIn(c,k){return (!c.start||c.start<=k)&&(!c.end||c.end>=k);}
function salaryFor(app,k){var s=app.salaries||{};if(s[k]!=null)return +s[k];var prev=Object.keys(s).filter(function(x){return x<k;}).sort().pop();return prev?+s[prev]:+(APP.raw.settings.baseSalary||APP.raw.settings.salary);}
function cleanName(t){return String(t||'').replace(/[,;:]/g,' ').trim();}
function commitStr(list){return list.map(function(c){return cleanName(c.name)+':'+(+c.amt||0)+':'+(parseInt(c.day,10)||1);}).join(', ');}
/* ---------- settings you can change in the app (You → Settings) ----------
 * Mirrors effectiveSettings_() in MyMoney_Code.gs: app.cfg wins over the defaults, so a change shows at once. */
var CFG_KEYS=['salary','weeklyLimits','bulkCategories','creditCards','debitAccounts','upiApps','cycleDay','dueDay','sipStart','potCategory','saveMin',
  'sinkingFunds','emergencyFund','mustHaves','emiMonthsLeft','sipStartValue','potStart','emergencyCut','alertEmail'];
function filled(v){return v!=null&&String(v)!=='';}
function applyCfg(app,s){var def={},has=!!s.defaultsJSON,cfg=app.cfg||{};try{def=JSON.parse(s.defaultsJSON||'{}');}catch(e){has=false;}
  CFG_KEYS.forEach(function(k){if(k==='salary'||k==='weeklyLimits')return;if(filled(cfg[k]))s[k]=String(cfg[k]);else if(has&&filled(def[k]))s[k]=String(def[k]);else if(has)delete s[k];});   /* no default either → the core's built-in value */
  var bs=filled(cfg.salary)?String(cfg.salary):has&&filled(def.salary)?String(def.salary):s.baseSalary;if(bs)s.baseSalary=bs;
  var wb=filled(cfg.weeklyLimits)?String(cfg.weeklyLimits):has&&filled(def.weeklyLimits)?String(def.weeklyLimits):null;
  if(wb!=null){var caps=app.caps||{};s.weeklyBase=wb;s.weeklyLimits=wb.split(',').map(function(x){var p=x.split(':'),n=p[0].trim(),v=+(caps[n]||p[1]);if(app.emergency)v=Math.round(v*0.8/50)*50;return n+':'+v;}).join(', ');}
  ['saveMonthly','spendFloor','bankBuffer'].forEach(function(k){if(filled(app[k]))s[k]=String(app[k]);else if(has&&filled(def[k]))s[k]=String(def[k]);});
  s.emergencyMode=app.emergency?'on':'off';CATS=null;}
function applyMoney(){var app=APP.raw.app,s=APP.raw.settings,k=mk();if(!s.baseSalary)s.baseSalary=s.salary;applyCfg(app,s);if(!app.commitments)return;
  var act=app.commitments.filter(function(c){return activeIn(c,k);});
  s.salary=String(salaryFor(app,k));s.commitments=commitStr(act.filter(function(c){return c.kind!=='sub';}));s.subscriptions=commitStr(act.filter(function(c){return c.kind==='sub';}));
  s.salaryConfirmed=(app.salaries||{})[k]!=null?'yes':'no';
  s.commitmentsJSON=JSON.stringify(act);s.payeeRulesJSON=JSON.stringify(app.rules||{});
  if(app.saveMonthly!=null&&app.saveMonthly!=='')s.saveMonthly=String(app.saveMonthly);if(app.spendFloor!=null&&app.spendFloor!=='')s.spendFloor=String(app.spendFloor);s.catCapsJSON=JSON.stringify(app.catCaps||{});s.walletJSON=JSON.stringify(app.wallet||{});s.cardLimitsJSON=JSON.stringify(app.cardLimits||{});s.fundCfgJSON=JSON.stringify(app.fundCfg||{});
  s.balanceJSON=JSON.stringify(app.balance||{});if(app.bankBuffer!=null&&app.bankBuffer!=='')s.bankBuffer=String(app.bankBuffer);if(app.horizon)s.horizon=String(app.horizon);}
/* salary for a month is credited on the last working day (Mon-Fri) of the month before */
function lastWorkingDay(y,m){var d=new Date(y,m+1,0);while(d.getDay()===0||d.getDay()===6)d.setDate(d.getDate()-1);return d;}
function monthsLeft(c){if(!c.end)return 0;var cur=mk();return Math.max(0,(+c.end.slice(0,4)-+cur.slice(0,4))*12+(+c.end.slice(5)-+cur.slice(5))+1);}
function setMoney(patch,msg){for(var k in patch)APP.raw.app[k]=patch[k];applyMoney();changed(msg);send('saveAppData',[patch]);}
function di(name){return APP.raw.drop.indexOf(name);}
function card(inner,extra){return '<div class="m3c" style="'+(extra||'')+'">'+inner+'</div>';}
function hd(t,r){return '<div class="m3h"><span>'+t+'</span>'+(r?'<span>'+r+'</span>':'')+'</div>';}
function chip(label,attrs,on){return '<button '+attrs+' class="ch'+(on?' on':'')+'">'+label+'</button>';}
/* draw(false) = a tab was opened: build it fresh (with the entrance animation) and scroll to the top.
 * draw(true)  = same tab, new numbers: morph the existing screen in place. No flash, no scroll jump,
 *               the keyboard stays open. `bg` = background refresh, so anything half-typed is kept;
 *               otherwise (after a tap) fields follow the new screen, so a saved form clears. */
function draw(keep,bg){if(!APP.raw)return;if(APP.dirty||!APP.M){APP.M=mmModel(APP.raw.rows,meta());APP.M._ins=null;APP.dirty=false;}
  var M=APP.M,f=TABS[APP.tab]||tToday,cur=V.firstElementChild;
  var html='<div class="mm3'+(keep?'':' enter')+'" data-tab="'+APP.tab+'">'+f(M)+'</div>';
  if(keep&&cur&&cur.getAttribute('data-tab')===APP.tab&&window.morph)morph(cur,html,{reset:!bg});
  else{V.innerHTML=html;if(!keep)window.scrollTo(0,0);}
  bind(M);APP.drawn=true;}
/* Screen handlers are tracked so each redraw removes the previous set before binding again. Morphing
 * reuses elements, so without this a button could keep an old handler (double saves, or a ✕ acting on
 * the wrong row after the list shifted). */
var BOUND=[];
function unbindAll(){for(var i=0;i<BOUND.length;i++)BOUND[i][0].removeEventListener(BOUND[i][1],BOUND[i][2]);BOUND=[];}
function on(el,type,id,fn){el.addEventListener(type,fn);BOUND.push([el,type,fn]);}
function insightsOf(M){return M._ins||(M._ins=mmInsights(M));}
var CATS=null;function cats(M){if(CATS)return CATS;var c=M.weekly.map(function(w){return w.name;});['Groceries','Travel','Health','Bills','Shopping','Other'].forEach(function(x){if(c.indexOf(x)<0)c.push(x);});return CATS=c;}


/* ---------- shared bits used by the tab files (scripts/tabs/*.js) ---------- */
var TABS={};   /* filled in after the tab files load (see the end of this file) */
var PRIS=['Crucial','Normal','On hold'],PRI_TAG={Crucial:'r',Normal:'b','On hold':'n'};
/* small segmented switch for views inside a tab (Month: Budget/Spending/Ahead, You: Setup/Worth) */
function subOf(tab,def){return APP.sub[tab]||def;}
function subSeg(tab,items,v){return '<div class="seg full subseg">'+items.map(function(x){return '<button type="button" data-sub="'+tab+'" data-v="'+x[0]+'" class="'+(v===x[0]?'on':'')+'">'+x[1]+'</button>';}).join('')+'</div>';}
/* index of a computed plan in APP.raw.app.plans (-1 for yearly funds) */
function planIndex(p){var plans=APP.raw.app.plans||[];for(var k=0;k<plans.length;k++)if(!plans[k].bought&&plans[k].name===p.name&&!p.fund)return k;return -1;}
/* a plan name as written into a sheet note (₹ · : , ; separate the parts of a note) */
function noteName(n){return String(n||'').replace(/[\u20b9\u00b7:,;]/g,' ').replace(/\s+/g,' ').trim();}
/* moving pot money into a plan logs a "Pot to plan" row: nothing leaves the bank, part of the one pot is labelled for the plan */
function potMoveRow(name,amt){return {amount:amt,payee:'Plan: '+noteName(name),bank:'',category:'Pot to plan',note:'Plan: '+noteName(name)+' \u00b7 from pot'};}
/* today's send is ONE row into the pot; the plans' share is written in the note: "Pot ₹10 · Plan: Pondi trip ₹170" */
function sendRow(M){var parts=[];if(M.potLeftToday>0)parts.push('Pot '+inr(M.potLeftToday));
  M.plansCalc.forEach(function(p){if(p.toSave>0)parts.push('Plan: '+noteName(p.name)+' '+inr(p.toSave));});
  return {amount:M.pushToday,payee:'Daily Save Pot',bank:M.debit[0]||'',category:APP.raw.settings.potCategory||'Daily Save',note:parts.join(' \u00b7 ')||'Pushed from app'};}
/* how the free pot would be split to finish plans: Crucial, then Normal, nearest date first (On hold last) */
function potFillPlan(M){var free=Math.floor(potFree(M)),R={Crucial:0,Normal:1,'On hold':2},out=[];
  M.plansCalc.filter(function(p){return !p.paused&&p.left>0&&planIndex(p)>=0;}).sort(function(a,b){return R[a.priority]-R[b.priority]||((a.due||8e15)-(b.due||8e15));})
    .forEach(function(p){if(free<=0)return;var g=Math.min(free,Math.ceil(p.left));if(g>0){out.push({name:p.name,amt:g,done:g>=p.left});free-=g;}});return out;}
/* the part of the one pot that no plan is using (worked out in the core: balance − set aside for plans) */
function potFree(M){return M.potFree||0;}

