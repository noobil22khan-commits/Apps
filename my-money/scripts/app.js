var APP={raw:null,tab:'today',M:null,dirty:true,pending:0,rev:0,lastFetch:0};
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
function setApp(patch,msg){for(var k in patch)APP.raw.app[k]=patch[k];if(patch.plans)APP.raw.settings.plansJSON=JSON.stringify(patch.plans);if(patch.goals)APP.raw.settings.goalsJSON=JSON.stringify(patch.goals);if(patch.emergency!==undefined)APP.raw.settings.emergencyMode=patch.emergency?'on':'off';changed(msg);send('saveAppData',[patch]);}
/* ---------- salary per month + commitments (mirrors MyMoney_Code.gs so the screen updates instantly) ---------- */
function mk(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);}
function mkLabel(k){if(!k)return '';var p=k.split('-');return MN[+p[1]-1]+' '+p[0];}
function mkAdd(k,n){var p=k.split('-'),d=new Date(+p[0],+p[1]-1+n,1);return mk(d);}
function activeIn(c,k){return (!c.start||c.start<=k)&&(!c.end||c.end>=k);}
function salaryFor(app,k){var s=app.salaries||{};if(s[k]!=null)return +s[k];var prev=Object.keys(s).filter(function(x){return x<k;}).sort().pop();return prev?+s[prev]:+(APP.raw.settings.baseSalary||APP.raw.settings.salary);}
function cleanName(t){return String(t||'').replace(/[,;:]/g,' ').trim();}
function commitStr(list){return list.map(function(c){return cleanName(c.name)+':'+(+c.amt||0)+':'+(parseInt(c.day,10)||1);}).join(', ');}
function applyMoney(){var app=APP.raw.app,s=APP.raw.settings,k=mk();if(!s.baseSalary)s.baseSalary=s.salary;if(!app.commitments)return;
  var act=app.commitments.filter(function(c){return activeIn(c,k);});
  s.salary=String(salaryFor(app,k));s.commitments=commitStr(act.filter(function(c){return c.kind!=='sub';}));s.subscriptions=commitStr(act.filter(function(c){return c.kind==='sub';}));
  s.salaryConfirmed=(app.salaries||{})[k]!=null?'yes':'no';
  s.commitmentsJSON=JSON.stringify(act);s.payeeRulesJSON=JSON.stringify(app.rules||{});
  s.catCapsJSON=JSON.stringify(app.catCaps||{});s.walletJSON=JSON.stringify(app.wallet||{});s.cardLimitsJSON=JSON.stringify(app.cardLimits||{});s.fundCfgJSON=JSON.stringify(app.fundCfg||{});}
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
  var M=APP.M,f={today:tToday,add:tAdd,plan:tPlan,habits:tHabits,advisor:tAdvisor}[APP.tab],cur=V.firstElementChild;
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

/* ---------------- TODAY ---------------- */
function tToday(M){var G=C.G,R=C.R,A=C.A,lim=M.limitToday,sp=M.spentToday,over=sp>lim+0.5,tc=over?R:G,h='';
  h+='<div class="m3z">Today \u00b7 '+WD[M.today.getDay()]+' '+dl(M.today)+(M.emerg?' \u00b7 <span style="color:#E2A23B">EMERGENCY MODE</span>':'')+'</div>';
  h+='<div class="m3row" style="grid-template-columns:1fr 1fr">';
  h+=card('<div style="text-align:center">'+ring(lim?sp/lim:1,tc,inr(sp),'of '+inr(lim),120)+'<div style="color:'+tc+';font-weight:600">'+(over?'\u25b2 '+inr(sp-lim)+' over today':'\u2713 '+inr(lim-sp)+' left today')+'</div>'+'<div class="m3l" style="margin-top:4px">'+inr(M.limitBase)+' plan \u2212 '+inr(M.minPot)+' savings'+(M.planDaily?' \u2212 '+inr(M.planDaily)+' plans':'')+'</div>'+
    (M.bulkToday&&M.bulkToday.length?'<div class="m3l" style="margin-top:4px">'+M.bulkToday.map(function(b){return icon(b.t.cat)+' '+zaEsc(b.t.cat)+' '+inr(b.t.amt)+(b.env?' paid from envelope'+(b.env.over?' \u00b7 '+inr(b.env.over)+' over it this month':''):'');}).join(' \u00b7 ')+'</div>':'')+'</div>','background:linear-gradient(135deg,'+(over?'rgba(240,96,94,.16)':'rgba(52,192,143,.16)')+',#131A28 60%)');
  var potT=Math.max(1,M.lockedM);
  h+=card('<div style="text-align:center">'+hd('\ud83d\udcb0 Money pot')+jar(M.potM/potT,inr(M.potM),110)+'<div class="m3l">'+inr(M.potM)+' of '+inr(potT)+' this month \u00b7 total '+inr(M.potAll)+'</div>'+
    (M.pushToday<=0?'<div style="color:'+G+';font-weight:600;margin-top:6px">\u2713 '+inr(M.potToday)+' pushed today</div>':
      '<div style="margin-top:6px"><b style="color:'+G+';font-size:18px">Push '+inr(M.pushToday)+'</b>'+
      '<div style="text-align:left;margin-top:4px">'+(M.potLeftToday>0?'<div class="m3kv"><span>Minimum'+(M.potFactor<1?' (cut: month '+Math.round((M.overRatio-1)*100)+'% over plan)':'')+'</span><b>'+inr(Math.min(M.potLeftToday,M.minPot))+'</b></div>':'')+
      (M.potLeftToday>M.minPot?'<div class="m3kv"><span>Unspent yesterday'+(M.pushRoom?' + room':'')+'</span><b>'+inr(M.potLeftToday-M.minPot)+'</b></div>':'')+
      M.plansCalc.filter(function(p){return p.toSave>0;}).map(function(p){return '<div class="m3kv"><span>'+zaEsc(p.name)+' \u00b7 '+zaEsc(p.priority)+'</span><b>'+inr(p.toSave)+'</b></div>';}).join('')+
      M.plansCalc.filter(function(p){return p.postponed;}).map(function(p){return '<div class="m3kv"><span style="color:#E2A23B">'+zaEsc(p.name)+' \u00b7 postponed today</span><b>\u2014</b></div>';}).join('')+
      '</div><button class="big" data-act="pushed">\u2713 I\'ve sent '+inr(M.pushToday)+'</button></div>')+'</div>');
  h+='</div>';
  h+=tSavingsSimple(M)+tEnvelopes(M)+tCaps(M);
  /* commitments: auto-debits, counted as gone on their day; nothing to log */
  h+=card(hd('\ud83d\udccc Auto-debits this month',inr(M.committed))+M.commitStatus.map(function(s){var c=s.c,dd=Math.round((s.due-M.today)/DAY),left=c.end?monthsLeft(c):0;
    return '<div class="m3kv"><span>'+zaEsc(c.name)+(left?' <span class="m3l">\u00b7 '+left+' left</span>':'')+'</span><b style="color:'+(s.paid?G:'rgba(230,234,242,.7)')+'">'+(s.paid?'\u2713 debited':dd===0?'today':'in '+dd+'d')+' \u00b7 '+inr(c.amt)+'</b></div>';}).join('')+
    '<div class="m3l" style="margin-top:4px">These go automatically every month. They\u2019re already taken out of your budget \u2014 you never need to log them.</div>','margin-bottom:12px');
  /* A5 category fix */
  var ci=di('Category'),ai=di('Amount'),pi=di('Payee'),si=di('Raw SMS'),ti=di('Timestamp'),fix=[],rules=APP.raw.app.rules||{};
  if(ci>=0)APP.raw.rows.forEach(function(r,k){var d=zaParseDate(r[ti]);if(!d||d<M.mStart)return;var sms=si>=0?r[si]:'';if(rules[String(r[pi]||'').toLowerCase()]||M.tx.some(function(t){return t.commit&&t.payee===(r[pi]||'')&&+t.d===+d;}))return;if(r[ci]||/units at NAV/i.test(sms)||(/\b(credited|received)\b/i.test(sms)&&!/\b(debited|deducted|spent|paid)\b/i.test(sms))||/indian clearing|nach/i.test((r[pi]||'')+' '+sms))return;fix.push({k:k,num:APP.raw.nums[k],payee:r[pi]||'Payment',amt:r[ai],d:d});});
  if(fix.length)h+=card(hd('\u26a0\ufe0f '+fix.length+' payment'+(fix.length>1?'s need':' needs')+' a category')+fix.slice(0,3).map(function(f){return '<div style="padding:6px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0"><span>'+zaEsc(f.payee)+' \u00b7 '+dl(f.d)+'</span><b>'+inr(+f.amt)+'</b></div><div>'+cats(M).slice(0,6).map(function(c){return chip(icon(c)+' '+c,'data-fix="'+f.num+'" data-cat="'+zaEsc(c)+'" data-payee="'+zaEsc(f.payee)+'"');}).join('')+'</div></div>';}).join('')+'<div class="m3l">The app remembers your choice for this payee next time.</div>','border-color:rgba(226,162,59,.5);margin-bottom:12px');
  /* where the money came from */
  var per=APP.srcPer||'today',from=per==='today'?M.today:per==='week'?M.wStart:M.mStart,src={};
  M.tx.forEach(function(t){if(t.spend&&t.d>=from&&t.d<new Date(+M.today+DAY)){var k=t.acc||'Other';src[k]=(src[k]||0)+t.amt;}});
  var order=M.credit.concat(M.debit).concat(['Cash']).concat(Object.keys(src).filter(function(k){return M.credit.concat(M.debit).concat(['Cash']).indexOf(k)<0;})),stot=Object.keys(src).reduce(function(a,k){return a+src[k];},0),smx=Math.max.apply(null,Object.keys(src).map(function(k){return src[k];}).concat([1]));
  var shown=order.filter(function(k){return src[k]||M.credit.indexOf(k)>=0||M.debit.indexOf(k)>=0;});
  h+=card('<div class="m3h"><span>\ud83d\udcb3 Where it came from</span></div>'+
    '<div class="seg full" style="margin-bottom:10px">'+['today','week','month'].map(function(p){return '<button type="button" data-src="'+p+'" class="'+(per===p?'on':'')+'">'+(p==='today'?'Today':p==='week'?'This week':'This month')+'</button>';}).join('')+'</div>'+
    shown.map(function(k){var v=src[k]||0,lk=bankLook(k),isC=M.credit.indexOf(k)>=0;if(k==='Cash')lk=['#444441','#888780'];
      return '<div class="srcrow"><span class="srcchip" style="background:linear-gradient(135deg,'+lk[0]+','+lk[1]+')"></span><div class="srcmid"><div class="srcname">'+zaEsc(k)+(isC?' <span class="m3l">card</span>':'')+'</div><div class="srcbar"><i style="width:'+(v/smx*100).toFixed(0)+'%;background:'+lk[1]+'"></i></div></div><b class="srcamt'+(v?'':' zero')+'">'+inr(v)+'</b></div>';}).join('')+
    '<div class="srcrow tot"><span></span><span class="m3l">Total \u00b7 '+Math.round(M.credit.reduce(function(a,k){return a+(src[k]||0);},0)/Math.max(1,stot)*100)+'% on credit</span><b class="srcamt">'+inr(stot)+'</b></div>','margin-bottom:12px');
  /* A2 before you buy */
  h+=card(hd('\ud83d\uded2 Before you buy','instant check')+'<div style="display:flex;gap:8px"><input id="bb" inputmode="numeric" placeholder="\u20b9 amount" class="inp" style="flex:1"/><select id="bbc" class="inp">'+cats(M).map(function(c){return '<option>'+c+'</option>';}).join('')+'</select></div><div id="bbo" class="m3l" style="margin-top:8px">Type an amount to check it against today, this week and your pot room.</div><input id="bbn" placeholder="What is it? (for the wishlist)" class="inp" style="width:100%;margin-top:8px"/><button class="ghost" data-act="wish">\u23f3 Not now \u2014 put it on the 48-hour wishlist</button>','margin-bottom:12px');
  /* week bars + categories */
  var mx=Math.max.apply(null,M.week.map(function(x){return Math.max(x.sp||0,x.lim);}).concat([1])),bars='<svg width="100%" viewBox="0 0 330 110"><line x1="0" y1="'+(92-M.base/mx*80).toFixed(1)+'" x2="330" y2="'+(92-M.base/mx*80).toFixed(1)+'" stroke="#E6EAF2" stroke-dasharray="4 4" stroke-width=".8"/>';
  M.week.forEach(function(x,i){var X=8+i*46,w=34;if(x.future)bars+='<rect x="'+X+'" y="'+(92-x.lim/mx*80).toFixed(1)+'" width="'+w+'" height="'+(x.lim/mx*80).toFixed(1)+'" rx="6" fill="rgba(230,234,242,.06)"/>';else{var hh=Math.max(3,(x.sp||0)/mx*80);bars+='<rect x="'+X+'" y="'+(92-hh).toFixed(1)+'" width="'+w+'" height="'+hh.toFixed(1)+'" rx="6" fill="'+(x.isToday?C.B:x.sp>x.lim+0.5?R:G)+'"/>'+(x.pot?'<text x="'+(X+w/2)+'" y="'+(87-hh).toFixed(1)+'" font-size="9" text-anchor="middle" fill="#34C08F">\ud83d\udcb0'+Math.round(x.pot)+'</text>':'');}
    bars+='<text x="'+(X+w/2)+'" y="106" font-size="10" text-anchor="middle" fill="'+(x.isToday?'#E6EAF2':'rgba(230,234,242,.55)')+'">'+WD[x.d.getDay()]+'</text>';});bars+='</svg>';
  h+=card(hd('This week','\u20b9'+Math.round(M.wSpent).toLocaleString('en-IN')+' of '+inr(M.wBudget))+bars+'<div class="m3l">Green = within that day\u2019s limit \u00b7 red = over \u00b7 dashed = daily base. Category limits are in Category caps above.</div>','margin-bottom:12px');
  h+=tSalaryNudge(M);
  return h;}
/* small, last-on-the-page salary check: only from the payday (last working day) for next month's salary */
function tSalaryNudge(M){var t=M.today,pay=lastWorkingDay(t.getFullYear(),t.getMonth());if(t<new Date(pay.getFullYear(),pay.getMonth(),pay.getDate()))return '';
  var nk=mk(new Date(t.getFullYear(),t.getMonth()+1,1)),sal=APP.raw.app.salaries||{};if(sal[nk]!=null)return '';
  return card('<div class="m3l" style="margin-bottom:6px">\ud83d\udcb5 Payday ('+WD[pay.getDay()]+' '+pay.getDate()+' '+MN[pay.getMonth()]+') \u00b7 salary for <b>'+mkLabel(nk)+'</b>. Skip if it\u2019s the same \u2014 last amount carries forward.</div><div style="display:flex;gap:8px"><input id="salIn" inputmode="numeric" class="inp" style="flex:1" value="'+Math.round(M.salary)+'"/><button class="mini" data-act="salok" data-mk="'+nk+'" style="padding:8px 14px;font-size:13px">Save</button></div>','margin-top:12px');}

/* ---------- savings in one picture: 3 buckets, where every rupee of salary goes ---------- */
var BUCK={home:'#5AA2EE',loan:'#9C95F0',sip:'#1D9E75',sub:'#888780',pot:'#34C08F',plan:'#5DCAA5',spend:'#E2A23B'};
function salarySplit(M){var parts=[];M.commits.forEach(function(c){parts.push({n:c.name,v:c.amt,c:c.isSip?BUCK.sip:c.isLoan?BUCK.loan:BUCK.home,k:'fixed'});});
  if(M.subTot)parts.push({n:'Subscriptions',v:M.subTot,c:BUCK.sub,k:'fixed'});
  (M.envelopes||[]).forEach(function(e){parts.push({n:e.name+' envelope',v:e.monthly,c:catCol(e.name),k:'env'});});
  parts.push({n:'Pot (daily savings)',v:M.potMonthly,c:BUCK.pot,k:'save'});if(M.plansMonthly)parts.push({n:'Plans & yearly funds',v:M.plansMonthly,c:BUCK.plan,k:'save'});
  parts.push({n:'Yours to spend',v:M.spendableM,c:BUCK.spend,k:'spend'});return parts;}
function tSavingsSimple(M){var parts=salarySplit(M),tot=parts.reduce(function(a,p){return a+p.v;},0)||1,saved=parts.filter(function(p){return p.k==='save';}).reduce(function(a,p){return a+p.v;},0);
  return card(hd('\ud83e\udde9 Where your salary goes',inr(M.salary))+
    '<div class="pillbar">'+parts.map(function(p){return '<span title="'+zaEsc(p.n)+'" style="width:'+(p.v/tot*100).toFixed(1)+'%;background:'+p.c+'"></span>';}).join('')+'</div>'+
    '<div class="lg">'+parts.map(function(p){return '<i style="background:'+p.c+'"></i><span>'+zaEsc(p.n)+'</span><b>'+inr(p.v)+'</b>';}).join('')+'</div>'+
    '<div style="margin-top:12px;padding:12px;border-radius:14px;background:rgba(52,192,143,.08)"><b style="color:#34C08F">You save '+inr(saved)+'/month ('+Math.round(saved/Math.max(1,M.salary)*100)+'%)</b>'+
    '<div class="m3l" style="margin-top:6px;line-height:1.6"><b style="color:#E6EAF2">Pot</b> \u2014 you save '+inr(M.lockedM)+'/month = '+inr(M.minPot)+' a day (plus whatever you didn\u2019t spend). Change it in Plan \u2192 Savings.<br>'+
    (M.sipMonthly?'<b style="color:#E6EAF2">SIP</b> \u2014 '+inr(M.sipMonthly)+' auto-debit on the '+M.sipDay+'th, like rent. Not counted above. Running since '+mkLabel(M.sipStart)+' \u00b7 ~'+inr(M.sipInvested)+' invested.<br>':'')+
    (M.plansMonthly?'<b style="color:#E6EAF2">Plans</b> \u2014 '+inr(M.planDaily)+'/day put aside for things you\u2019ve decided to buy, so buying them later is not overspending.<br>':'')+
    ((M.envelopes||[]).length?'<b style="color:#E6EAF2">Envelopes</b> \u2014 '+M.envelopes.map(function(e){return zaEsc(e.name)+' '+inr(e.monthly);}).join(', ')+' kept aside for bulk buys you can\u2019t split. A fill-up comes out of the envelope, not today\u2019s limit.<br>':'')+'Everything else (<b style="color:#E2A23B">'+inr(M.spendableM)+'</b>) is your spending money, shared out per day.</div></div>','margin-bottom:12px');}


/* ---------- envelopes: bulk buys (fuel) paid from a monthly pot, never from the daily limit ---------- */
function tEnvelopes(M){if(!(M.envelopes||[]).length)return '';
  return card(hd('\u2709\ufe0f Envelopes \u00b7 '+MN[M.today.getMonth()])+M.envelopes.map(function(e){var f=e.monthly?Math.min(1,e.spent/e.monthly):0,col=e.over?'#F0605E':f>=0.8?'#E2A23B':catCol(e.name);
    var dl=M.dim-M.dayNo+1,pace=e.spent/Math.max(1,M.dayNo)*M.dim;
    var msg=e.over?inr(e.over)+' over \u2014 the extra came out of your daily limit':e.left<1?'Used up \u2014 next fill-up will cut your daily limit':inr(e.left)+' left for '+dl+' days'+(pace>e.monthly*1.1&&M.dayNo>=7?' \u00b7 pace ends near '+inr(pace):'');
    return '<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:14px"><span>'+icon(e.name)+' '+zaEsc(e.name)+'</span><b>'+inr(e.spent)+' <span class="m3l">/ '+inr(e.monthly)+'</span></b></div>'+
      '<div style="height:10px;border-radius:6px;background:rgba(230,234,242,.08);margin:6px 0;overflow:hidden"><div style="height:100%;width:'+(f*100).toFixed(1)+'%;background:'+col+';border-radius:6px;transition:width .5s"></div></div>'+
      '<div class="m3l" style="color:'+(e.over?'#F0605E':'')+'">'+msg+(e.last?' \u00b7 last '+e.last.d.getDate()+' '+MN[e.last.d.getMonth()]:'')+'</div></div>';}).join('')+
    '<div class="m3l" style="margin-top:6px">Set aside every month, like an auto-debit. Change the amount in Category caps.</div>','margin-bottom:12px');}

/* ---------- category caps: monthly hard stops ---------- */
function tCaps(M){if(!M.capList.length)return '';
  return card(hd('\ud83d\udea7 Category caps \u00b7 '+MN[M.today.getMonth()],'<button class="mini" data-act="capedit">'+(APP.capEdit?'Done':'Edit')+'</button>')+M.capList.map(function(c){
    var col=c.state==='stop'?'#F0605E':c.state==='warn'?'#E2A23B':'#34C08F',lab=c.state==='stop'?'\u26d4 STOP \u00b7 '+inr(-c.left)+' over':inr(c.left)+' left \u00b7 '+inr(c.perDay)+'/day';
    return APP.capEdit?'<div class="m3kv"><span>'+icon(c.name)+' '+zaEsc(c.name)+'</span><input data-capin="'+zaEsc(c.name)+'" inputmode="numeric" class="inp" style="width:110px;padding:6px 8px" value="'+c.cap+'"/></div>':bulletRow(c.name,c.spent,c.cap,c.pace,'<span style="color:'+col+'">'+lab+'</span>');}).join('')+
    (APP.capEdit?'<div style="display:flex;gap:6px;margin-top:8px"><input id="capN" placeholder="New category" class="inp" style="flex:1;min-width:0"/><input id="capA" inputmode="numeric" placeholder="\u20b9/month" class="inp" style="width:110px"/></div><button class="big" data-act="capsave">Save caps</button>':
    '<div class="m3l" style="margin-top:6px">White tick = where you should be today. Amber at 80%, red when the cap is gone \u2014 then that category is closed till the 1st.</div>'),'margin-bottom:12px');}

/* ---------- next 30 days ---------- */
function tCalendar(M){var KC={fixed:'#5AA2EE',loan:'#9C95F0',sip:'#1D9E75',sub:'#888780',card:'#F0605E',plan:'#5DCAA5'},tot=M.cal30.reduce(function(a,e){return a+e.amt;},0);
  return card(hd('\ud83d\udcc6 Next 30 days',inr(tot)+' going out')+(M.cal30.length?M.cal30.map(function(e){var dd=Math.round((e.d-M.today)/DAY);
    return '<div class="calrow"><div class="calday">'+WD[e.d.getDay()]+'<b>'+e.d.getDate()+'</b></div><div><div style="font-size:13.5px">'+zaEsc(e.name)+'</div><div class="m3l"><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:'+KC[e.kind]+';margin-right:5px"></i>'+({fixed:'auto-debit',loan:'loan EMI',sip:'SIP',sub:'subscription',card:'pay in full',plan:'plan \u00b7 '+inr(e.saved||0)+' saved'})[e.kind]+' \u00b7 '+(dd===0?'today':'in '+dd+' days')+'</div></div><b>'+inr(e.amt)+'</b></div>';}).join(''):'<div class="m3l">Nothing due.</div>'),'margin-bottom:12px');}

/* ---------- what if ---------- */
function tWhatIf(M){var w=APP.wi||{amt:'',kind:'emi'};
  return card(hd('\ud83e\uddee What if\u2026')+'<div class="seg" style="margin-bottom:8px">'+[['emi','New EMI / commitment'],['raise','Salary change'],['buy','One-off buy']].map(function(x){return '<button data-wik="'+x[0]+'" class="'+(w.kind===x[0]?'on':'')+'">'+x[1]+'</button>';}).join('')+'</div>'+
    '<input id="wiA" inputmode="numeric" class="inp" style="width:100%" placeholder="'+(w.kind==='emi'?'\u20b9 per month':w.kind==='raise'?'new monthly salary':'\u20b9 total')+'" value="'+zaEsc(w.amt)+'"/><div id="wiO" style="margin-top:10px"></div>','margin-bottom:12px');}
function whatIfOut(M){var w=APP.wi||{},x=+String(w.amt||'').replace(/[^0-9.]/g,''),o=document.getElementById('wiO');if(!o)return;if(!x){o.innerHTML='<div class="m3l">See how a decision changes your daily money before you commit.</div>';return;}
  var nowD=M.spendableM/M.dim,r;
  if(w.kind==='emi'){var nd=(M.spendableM-x)/M.dim;r=['Daily spending goes from <b>'+inr(nowD)+'</b> to <b style="color:'+(nd<nowD*0.8?'#F0605E':'#E2A23B')+'">'+inr(nd)+'</b>.',(x/M.salary*100).toFixed(0)+'% of salary. Total commitments would be '+Math.round((M.committed+x)/M.salary*100)+'% of salary (keep under 50%).'];}
  else if(w.kind==='raise'){var diff=x-M.salary,keep=Math.round(diff*0.5);r=['If you keep today\u2019s lifestyle and save half the raise: <b style="color:#34C08F">+'+inr(keep).slice(1)+'/month saved</b>, +'+inr(keep*12).slice(1)+' a year.','Daily spending would rise by only '+inr(Math.max(0,diff-keep)/M.dim)+'.'];}
  else{var days=x/Math.max(1,nowD),months=x/Math.max(1,M.potMonthly);r=['That\u2019s <b>'+days.toFixed(1)+' days</b> of spending money, or <b>'+months.toFixed(1)+' months</b> of pot savings.','Saving for it as a plan over 3 months costs '+inr(x/90)+'/day instead.'];}
  o.innerHTML='<div style="font-size:14px">'+r[0]+'</div><div class="m3l" style="margin-top:4px">'+r[1]+'</div>';}

/* ---------- cash wallet ---------- */
function tWallet(M){var W=M.wallet;
  return card(hd('\ud83d\udcb5 Cash wallet',W.set?'<b style="font-size:15px;color:#E6EAF2">'+inr(W.bal)+'</b>':'')+
    (W.set?'<div class="m3kv"><span>Counted on '+dl(W.since)+'</span><b>'+inr(W.base)+'</b></div><div class="m3kv"><span>+ ATM withdrawals</span><b>'+inr(W.atmIn)+'</b></div><div class="m3kv"><span>\u2212 Cash spends logged</span><b>'+inr(W.cashOut)+'</b></div>':'<div class="m3l">SMS can\u2019t see cash. Count what\u2019s in your wallet once; ATM withdrawals add to it and spends you log as \u201cPaid with: Cash\u201d come out.</div>')+
    (W.unlogged>300?'<div class="m3l" style="margin-top:6px;color:#E2A23B">'+inr(W.unlogged)+' withdrawn in 30 days with no cash spends logged \u2014 that money is invisible to your limits.</div>':'')+
    '<div style="display:flex;gap:6px;margin-top:8px"><input id="walA" inputmode="numeric" placeholder="Cash in hand now" class="inp" style="flex:1;min-width:0"/><button class="mini" data-act="walset">Set</button></div>','margin-bottom:12px');}

/* ---------- credit card guard ---------- */
function tCards(M){var cl=APP.raw.app.cardLimits||{},cs=M.accts.filter(function(a){return a.credit;});if(!cs.length)return '';var dd=Math.round((M.dueDate-M.today)/DAY);
  return card(hd('\ud83d\udcb3 Card guard','bill due '+dl(M.dueDate))+cs.map(function(a){var u=a.util,col=u==null?'#5AA2EE':u>0.3?'#F0605E':u>0.2?'#E2A23B':'#34C08F';
    return '<div style="padding:8px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0;padding:0"><span style="color:#E6EAF2">'+zaEsc(a.name)+'</span><b>'+(a.due>0?'<span style="color:#F0605E">'+inr(a.due)+' due in '+dd+'d</span>':'\u2713 nothing due')+'</b></div>'+
      '<div class="m3l">Running (next bill): '+inr(a.running)+(u!=null?' \u00b7 '+Math.round(u*100)+'% of limit':'')+'</div>'+
      (u!=null?'<div style="height:6px;border-radius:3px;background:rgba(230,234,242,.07);margin-top:5px"><i style="display:block;height:100%;width:'+Math.min(100,u*100).toFixed(0)+'%;border-radius:3px;background:'+col+'"></i></div>':'')+
      '<div style="display:flex;gap:6px;margin-top:6px;align-items:center"><span class="m3l">Limit</span><input data-climit="'+zaEsc(a.name)+'" inputmode="numeric" class="inp" style="width:110px;padding:5px 8px" value="'+(cl[a.name]||'')+'" placeholder="\u20b9"/></div></div>';}).join('')+
    '<div class="m3l" style="margin-top:6px">Always pay the full bill. Keep usage under 30% of the limit for a healthy credit score.</div>','margin-bottom:12px');}

/* ---------- money lent to friends ---------- */
function tLent(M){var L=APP.raw.app.lent||[],open=L.filter(function(x){return !x.back;}),tot=open.reduce(function(a,x){return a+x.amt;},0);
  return card(hd('\ud83e\udd1d Lent to friends',tot?'<b style="color:#5AA2EE">'+inr(tot)+'</b>':'')+open.map(function(x){var i=L.indexOf(x),days=Math.round((Date.now()-new Date(x.date))/DAY);
    return '<div class="m3kv"><span>'+zaEsc(x.who)+' <span class="m3l">\u00b7 '+days+' days ago</span></span><b'+(days>30?' style="color:#E2A23B"':'')+'>'+inr(x.amt)+' <button class="mini" data-lback="'+i+'">Got it back</button></b></div>';}).join('')+
    '<div style="display:flex;gap:6px;margin-top:8px"><input id="lnW" placeholder="Who" class="inp" style="flex:1;min-width:0"/><input id="lnA" inputmode="numeric" placeholder="\u20b9" class="inp" style="width:90px"/><button class="mini" data-act="lend">Add</button></div>','margin-bottom:12px');}

/* ---------- net worth with monthly trend (area chart) ---------- */
function netWorth(M){var x=APP.raw.app.extraAssets||{},sipAll=M.tx.filter(function(t){return t.sip;}).reduce(function(a,t){return a+t.amt;},0)+(+APP.raw.settings.sipStartValue||0);
  var loan=M.commits.filter(function(c){return c.isLoan;}).reduce(function(a,c){return a+c.amt*(c.end?monthsLeft(c):(+APP.raw.settings.emiMonthsLeft||0));},0);
  var lent=(APP.raw.app.lent||[]).filter(function(l){return !l.back;}).reduce(function(a,l){return a+l.amt;},0),cards=M.accts.filter(function(a){return a.credit;}).reduce(function(a,c){return a+c.due+c.running;},0);
  var assets=[{n:'Emergency fund',v:M.efund,c:'#378ADD'},{n:'Money pot',v:M.potAll,c:'#34C08F'},{n:'SIPs invested',v:sipAll,c:'#1D9E75'},{n:'Bank balance',v:+x.bank||0,c:'#5AA2EE'},{n:'Cash',v:M.wallet.set?Math.max(0,M.wallet.bal):0,c:'#BA7517'},{n:'Lent out',v:lent,c:'#9C95F0'}].filter(function(a){return a.v>0;});
  var a=assets.reduce(function(s,p){return s+p.v;},0);return {assets:assets,loan:loan,cards:cards,total:a-loan-cards};}
function areaChart(pts,col){if(pts.length<2)return '';var mn=Math.min.apply(null,pts.map(function(p){return p.v;})),mx=Math.max.apply(null,pts.map(function(p){return p.v;})),rg=(mx-mn)||1;
  var X=function(i){return 10+i*280/(pts.length-1);},Y=function(v){return 70-(v-mn)/rg*56;},line=pts.map(function(p,i){return X(i).toFixed(1)+','+Y(p.v).toFixed(1);}).join(' ');
  return '<svg width="100%" viewBox="0 0 300 92"><defs><linearGradient id="ag" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="'+col+'" stop-opacity=".45"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></linearGradient></defs><polygon points="10,76 '+line+' 290,76" fill="url(#ag)"/><polyline points="'+line+'" fill="none" stroke="'+col+'" stroke-width="2.5" stroke-linejoin="round"/>'+
    pts.map(function(p,i){return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="3" fill="'+col+'"/><text x="'+X(i).toFixed(1)+'" y="89" font-size="9" text-anchor="middle" fill="rgba(230,234,242,.55)">'+zaEsc(p.l)+'</text>';}).join('')+'</svg>';}
function tNetWorth(M){var N=netWorth(M),hist=Object.assign({},APP.raw.app.nw||{}),k=mk();hist[k]=Math.round(N.total);
  if(!APP.nwSent&&((APP.raw.app.nw||{})[k]==null||Math.abs((APP.raw.app.nw||{})[k]-N.total)>1)){APP.nwSent=true;APP.raw.app.nw=hist;send('saveAppData',[{nw:hist}]);}
  var keys=Object.keys(hist).sort().slice(-12),pts=keys.map(function(x){return {l:MN[+x.slice(5)-1],v:hist[x]};}),first=pts[0].v,ch=N.total-first;
  return card(hd('\ud83d\udcca Net worth','<b style="font-size:17px;color:#E6EAF2">'+inr(N.total)+'</b>')+(pts.length>1?areaChart(pts,ch>=0?'#34C08F':'#F0605E')+'<div class="m3l" style="margin-bottom:6px">'+(ch>=0?'\u25b2 ':'\u25bc ')+inr(Math.abs(ch))+' since '+pts[0].l+'</div>':'<div class="m3l" style="margin-bottom:6px">The trend line appears from next month (one point is saved each month).</div>')+
    '<div class="pillbar">'+N.assets.map(function(p){return '<span style="width:'+(p.v/Math.max(1,N.assets.reduce(function(s,q){return s+q.v;},0))*100).toFixed(1)+'%;background:'+p.c+'"></span>';}).join('')+'</div>'+
    '<div class="lg">'+N.assets.map(function(p){return '<i style="background:'+p.c+'"></i><span>'+p.n+'</span><b>'+inr(p.v)+'</b>';}).join('')+'<i style="background:#F0605E"></i><span>Loans + card dues</span><b style="color:#F0605E">\u2212'+inr(N.loan+N.cards).slice(1)+'</b></div>'+
    '<div style="display:flex;gap:6px;margin-top:10px;align-items:center"><span class="m3l" style="flex:1">Savings-account balance</span><input id="nwB" inputmode="numeric" class="inp" style="width:120px;padding:6px 8px" value="'+((APP.raw.app.extraAssets||{}).bank||'')+'" placeholder="\u20b9"/><button class="mini" data-act="nwsave">Save</button></div>','margin-bottom:12px');}

/* ---------------- ADD ---------------- */
var FORM={cat:null,bank:null,reimb:false};
function tAdd(M){var h='<div class="m3z">Add a payment<small>Amount \u2192 category \u2192 save. That\u2019s it.</small></div>';FORM.cat=FORM.cat||cats(M)[0];FORM.bank=FORM.bank||'Cash';
  var accts=M.credit.concat(M.debit).concat(['Cash']),left=Math.max(0,M.limitToday-M.spentToday);
  h+=card('<div class="addamt"><span>\u20b9</span><input id="fa" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="0" aria-label="Amount"/></div>'+
    '<div id="faHint" class="addhint">'+inr(left)+' left today</div>'+
    '<div class="quick">'+[50,100,200,500].map(function(v){return '<button type="button" data-qa="'+v+'">+'+v+'</button>';}).join('')+'</div>'+
    '<div class="addlab">Category</div><div class="catgrid">'+cats(M).map(function(c){return '<button type="button" data-fc="'+zaEsc(c)+'" class="catb'+(FORM.cat===c?' on':'')+'"><span>'+icon(c)+'</span>'+zaEsc(c)+'</button>';}).join('')+'</div>'+
    '<div class="addlab">Paid with</div><div class="hscroll" data-scroll-x>'+accts.map(function(a){return chip(zaEsc(a),'data-fb="'+zaEsc(a)+'"',FORM.bank===a);}).join('')+'</div>'+
    '<input id="fp" placeholder="Note (optional) \u00b7 e.g. Chai with team" class="inp" style="width:100%;margin:10px 0"/>'+
    '<label class="addchk"><input type="checkbox" id="fr"'+(FORM.reimb?' checked':'')+' class="sw"/><span>Work expense<small>Money comes back \u2014 tracked under \u201cowed to you\u201d</small></span></label>'+
    '<button class="big" data-act="save" id="faSave" disabled>Save</button>','margin-bottom:12px');
  /* B2 repeat recent */
  var seen={},rec=[];M.tx.slice().reverse().forEach(function(t){if(!t.spend||!t.payee)return;var k=t.payee+'|'+Math.round(t.amt);if(seen[k])return;seen[k]=1;rec.push(t);});
  var freq={};M.tx.forEach(function(t){if(t.spend&&t.payee){var k=t.payee+'|'+Math.round(t.amt);freq[k]=(freq[k]||0)+1;}});
  rec.sort(function(a,b){return (freq[b.payee+'|'+Math.round(b.amt)]||0)-(freq[a.payee+'|'+Math.round(a.amt)]||0);});
  h+=card(hd('\u21bb Repeat a recent payment','one tap')+'<div>'+rec.slice(0,8).map(function(t,i){return chip(icon(t.cat)+' '+zaEsc(t.payee)+' '+inr(t.amt),'data-rep="'+i+'"');}).join('')+'</div>','margin-bottom:12px');APP.rec=rec;
  /* today's added */
  var td=M.tx.filter(function(t){return M.inDay(t,M.today)&&t.spend;}),tp=Object.keys(td.reduce(function(o,t){o[t.cat]=(o[t.cat]||0)+t.amt;return o;},{}));
  var parts=tp.map(function(c){return {n:c,v:td.filter(function(t){return t.cat===c;}).reduce(function(a,t){return a+t.amt;},0),c:catCol(c)};});
  /* today's entries: anything added in the app has its own ✕ (exact row, not "the last one") */
  var refAt=function(t){var best='';APP.raw.rows.forEach(function(r){var ref=rowRef(r);if(!ref)return;var d=zaParseDate(r[di('Timestamp')]);if(d&&Math.abs(d-t.d)<61000&&Math.abs(+r[di('Amount')]-t.amt)<0.01&&String(r[di('Payee')]||'')===String(t.payee||''))best=ref;});return best;};
  h+=card(hd('Added today',inr(M.spentToday))+'<div style="display:flex;gap:12px;align-items:center">'+(parts.length?donut(parts,'',90):'')+'<div style="flex:1;min-width:0">'+(td.length?td.slice(-6).reverse().map(function(t){var ref=refAt(t);return '<div class="m3kv" style="align-items:center"><span>'+hm(t.d)+' '+icon(t.cat)+' '+zaEsc(t.payee||t.cat)+'</span><b>'+inr(t.amt)+(ref?' <button type="button" class="xbtn" data-delref="'+zaEsc(ref)+'" aria-label="Remove">\u2715</button>':'')+'</b></div>';}).join(''):'<div class="m3l">Nothing yet today.</div>')+'</div></div><div class="m3l" style="margin-top:6px">\u2715 removes an entry you added here. Bank SMS entries are edited in the sheet.</div>');
  return h;}

/* ---------------- PLAN ---------------- */
function tPlan(M){var G=C.G,R=C.R,A=C.A,app=APP.raw.app,h='<div class="m3z">'+MN[M.today.getMonth()]+' plan</div>';
  h+=card('<div style="display:flex;justify-content:space-between;align-items:center"><div><b>\ud83d\udea8 Emergency mode</b><div class="m3l">Tightens limits 15\u201320% and pauses the pot for a tough month</div></div><button class="tgl'+(app.emergency?' on':'')+'" data-act="emerg">'+(app.emergency?'ON':'OFF')+'</button></div>',app.emergency?'border-color:rgba(226,162,59,.6);margin-bottom:12px':'margin-bottom:12px');
  h+=tMoneyFlow(M)+tCalendar(M)+tWhatIf(M)+'<div class="sec">Settings</div>'+tSalary(M)+tCommitments(M)+'<div class="sec">Money outside the sheet</div>'+tWallet(M)+tCards(M)+tLent(M)+'<div class="sec">This month</div>';
  /* can I spend + pace */
  var planBy=M.budget*M.dayNo/M.dim,ahead=M.spentM-planBy,avgD=M.dayNo?M.spentM/M.dayNo:0,fc=M.spentM+avgD*(M.dim-M.dayNo);
  var cum=0,pts=[];M.hist.forEach(function(x,i){if(x.sp!=null){cum+=x.sp;pts.push([i,cum]);}});var mxv=M.budget*1.1||1,X=function(i){return 8+i*284/(M.dim-1);},Y=function(v){return 82-v/mxv*74;};
  var pace='<svg width="100%" viewBox="0 0 300 90"><line x1="'+X(0)+'" y1="'+Y(0)+'" x2="'+X(M.dim-1)+'" y2="'+Y(M.budget)+'" stroke="rgba(230,234,242,.4)" stroke-dasharray="4 4"/><polyline points="'+pts.map(function(p){return X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1);}).join(' ')+'" fill="none" stroke="'+(ahead>0?R:G)+'" stroke-width="2.6"/>'+(pts.length?'<line x1="'+X(pts[pts.length-1][0])+'" y1="'+Y(cum)+'" x2="'+X(M.dim-1)+'" y2="'+Y(fc)+'" stroke="'+(fc>M.budget?R:G)+'" stroke-dasharray="3 3"/>':'')+'</svg>';
  h+=card(hd('Can I spend?','<b style="color:'+(ahead>0?R:G)+'">'+(ahead>0?inr(ahead)+' over plan':inr(-ahead)+' under plan')+'</b>')+pace+'<div class="m3l">Month ends about '+inr(fc)+' of '+inr(M.budget)+' \u00b7 '+(fc>M.budget?inr(fc-M.budget)+' short':inr(M.budget-fc)+' left')+'</div>','margin-bottom:12px');
  /* C1 planned spends: saved daily until the date, by priority */
  var plans=app.plans||[],pc=M.plansCalc,PR=['Crucial','Mandatory','Optional','Can be delayed'],prc={Crucial:'r',Mandatory:'a',Optional:'b','Can be delayed':'n'};
  h+=card(hd('\ud83d\uddd2 Can I afford it?',M.planDaily?inr(M.planDaily)+'/day':'')+'<div class="m3l" style="margin-bottom:6px">Each planned spend is saved into your pot a little every day until its date. <b>Crucial / Mandatory</b> are always saved; <b>Optional / Can be delayed</b> can be postponed for a day (you still save the minimum).</div>'+
    pc.map(function(p){var i=-1;plans.forEach(function(x,k){if(!x.bought&&x.name===p.name&&i<0)i=k;});var pr=p.amt?Math.min(1,p.saved/p.amt):0;
      return '<div style="padding:8px 0;border-top:1px solid rgba(230,234,242,.07)"><div style="display:flex;justify-content:space-between;align-items:center"><span><b>'+zaEsc(p.name)+'</b> <span class="m3tg" style="'+tgS(prc[p.priority]||'n')+'">'+zaEsc(p.priority)+'</span></span><b>'+inr(p.amt)+'</b></div>'+
        '<div style="height:7px;border-radius:4px;background:rgba(230,234,242,.07);margin:6px 0"><i style="display:block;height:100%;border-radius:4px;width:'+(pr*100).toFixed(0)+'%;background:#5DCAA5"></i></div>'+
        '<div class="m3l">'+inr(p.saved)+' saved \u00b7 '+(p.left?inr(p.daily)+'/day for '+p.days+' days'+(p.date?' (by '+zaEsc(p.date)+')':''):'\u2713 fully saved')+'</div>'+
        '<div style="margin-top:6px">'+(p.flex&&p.left?chip(p.postponed?'\u21bb Resume today':'\u23f8 Postpone today','data-postpone="'+i+'"',p.postponed):'')+(p.paused?'<span class="m3l" style="color:#E2A23B">\u23f8 Paused \u00b7 not reducing your daily limit</span><br>':'')+
          (i<0?(p.key?chip(p.paused?'\u25b6 Resume':'\u23f8 Pause','data-act="fundpause" data-fk="'+zaEsc(p.key)+'"',p.paused)+' <button class="mini" data-act="fundedit" data-fk="'+zaEsc(p.key)+'">Edit \u20b9</button> <button class="mini" data-act="fundoff" data-fk="'+zaEsc(p.key)+'">Remove</button>':'<span class="m3l">Yearly fund</span>')
            :chip(p.paused?'\u25b6 Resume':'\u23f8 Pause','data-planpause="'+i+'"',p.paused)+' <button class="mini" data-planedit="'+i+'">Edit</button> <button class="mini" data-bought="'+i+'">Bought \u2713</button> <span data-delplan="'+i+'" style="color:rgba(230,234,242,.45);padding-left:6px">\u2715</span>')+'</div></div>';}).join('')+
    (function(){var off=Object.keys(app.fundCfg||{}).filter(function(k){return app.fundCfg[k].off;});return off.length?'<div class="m3l" style="margin-top:6px">Removed yearly funds: '+off.map(function(k){return zaEsc(k)+' <span data-act="fundoff" data-fk="'+zaEsc(k)+'" style="color:#5AA2EE;cursor:pointer">restore</span>';}).join(' \u00b7 ')+'</div>':'';})()+
    (pc.length?'<div class="m3kv"><span>Today\'s limit after pot + plans</span><b>'+inr(M.limitToday)+' <span class="m3l">(plan '+inr(M.limitBase)+')</span></b></div>':'<div class="m3l">Nothing planned yet.</div>')+
    '<div style="display:flex;gap:6px;margin-top:10px"><input id="pn" placeholder="What?" class="inp" style="flex:1;min-width:0"/><input id="pa" inputmode="numeric" placeholder="\u20b9" class="inp" style="width:84px"/><input id="pd" type="date" class="inp" style="width:120px"/></div>'+
    '<div style="margin-top:6px">'+PR.map(function(x){return chip(x,'data-pri="'+x+'"',(APP.pri||'Mandatory')===x);}).join('')+'</div><button class="ghost" data-act="addplan">+ Add planned spend</button>','margin-bottom:12px');
  /* B5 reimbursements */
  var rb=(app.reimb||[]),owed=rb.filter(function(x){return !x.received;}),owedT=owed.reduce(function(a,x){return a+x.amt;},0);
  h+=card(hd('\u21a9 Money owed to you (work)',owedT?'<b style="color:#5AA2EE">'+inr(owedT)+'</b>':'')+(owed.length?owed.map(function(x){var i=rb.indexOf(x);return '<div class="m3kv"><span>'+zaEsc(x.what)+' \u00b7 '+zaEsc(x.date)+'</span><b>'+inr(x.amt)+' <button class="mini" data-rcv="'+i+'">Received</button></b></div>';}).join(''):'<div class="m3l">Tick \u201cReimbursable\u201d when adding a work expense.</div>')+(rb.length-owed.length?'<div class="m3l" style="margin-top:4px">'+(rb.length-owed.length)+' received earlier</div>':''),'margin-bottom:12px');
  /* F1 F2 F3 big picture */
  var safety=(M.efund+M.potAll)/M.mustHaves;
  var sipAll=M.tx.filter(function(t){return t.sip;}).reduce(function(a,t){return a+t.amt;},0)+(+APP.raw.settings.sipStartValue||0);
  var emiLeft=M.commits.filter(function(c){return c.isLoan;}).reduce(function(a,c){return a+c.amt*(c.end?monthsLeft(c):(+APP.raw.settings.emiMonthsLeft||0));},0);
  var nw=M.efund+M.potAll+sipAll-emiLeft;
  var mTx=M.tx.filter(function(t){return t.d>=M.mStart;}),out=mTx.filter(function(t){return !t.card&&!t.bonus;}).reduce(function(a,t){return a+t.amt;},0),bonus=mTx.filter(function(t){return t.bonus;}).reduce(function(a,t){return a+t.amt;},0);
  var missed=M.commitStatus.filter(function(s){return s.auto;}).reduce(function(a,s){return a+s.c.amt;},0);
  var cardDue=M.accts.filter(function(a){return a.credit;}).reduce(function(a,x){return a+x.due;},0),cash=M.salary-out-missed+bonus;
  h+='<div class="m3z">Big picture</div><div class="m3row" style="grid-template-columns:1fr 1fr">';
  h+=card('<div style="text-align:center">'+hd('\ud83d\udee1 Safety net')+halfGauge(Math.min(1,safety/6),safety>=6?G:safety>=3?A:R,safety.toFixed(1)+' mo',150)+'<div class="m3l">'+kk(M.efund)+' + pot '+kk(M.potAll)+' \u00f7 '+kk(M.mustHaves)+'/mo \u00b7 aim 6</div></div>');
  h+=card(hd('\ud83d\udcb5 Cash in hand (estimate)')+'<div class="m3v" style="font-size:24px">'+inr(cash)+'</div><div class="m3kv"><span>Salary</span><b>'+inr(M.salary)+'</b></div><div class="m3kv"><span>Paid out this month</span><b>\u2212'+inr(out+missed).slice(1)+'</b></div><div class="m3kv"><span>Card bills still to pay</span><b style="color:#E2A23B">'+inr(cardDue)+'</b></div><div class="m3l">After card bills: '+inr(cash-cardDue)+'</div>');
  h+='</div>';
  h+=tNetWorth(M);
  if(window.UX&&UX.feelCard)h+=UX.feelCard();
  return h;}

/* ---------- how this month's money flows (plain-language breakdown) ---------- */
function tMoneyFlow(M){var row=function(l,v,sub,col){return '<div class="m3kv"><span>'+l+(sub?'<div class="m3l">'+sub+'</div>':'')+'</span><b'+(col?' style="color:'+col+'"':'')+'>'+v+'</b></div>';};
  var spendable=M.budget,emergCut=M.emerg?Math.max(0,M.salary-M.committed-M.subTot)-M.budget:0;
  var h=row('\ud83d\udcb5 Salary',inr(M.salary),APP.raw.settings.salaryConfirmed==='yes'?'confirmed for '+MN[M.today.getMonth()]:'not confirmed yet \u00b7 using last known')+
    row('\ud83c\udfe0 Commitments','\u2212'+inr(M.committed).slice(1),M.commits.length+' active this month')+
    row('\ud83d\udd01 Subscriptions','\u2212'+inr(M.subTot).slice(1),M.subs.length+' active')+
    (M.emerg?row('\ud83d\udea8 Emergency cut (15%)','\u2212'+inr(emergCut).slice(1)):'')+
    row('= Monthly budget',inr(spendable),inr(M.base)+'/day over '+M.dim+' days','#34C08F')+
    '<div class="m3l" style="margin:8px 0 2px">Each day, from that day\'s share:</div>'+
    row('Daily limit',inr(M.limitBase),'smaller of '+inr(M.base)+' or budget left \u00f7 '+M.dLeftM+' days left')+
    row('\u2212 Savings to pot','\u2212'+inr(M.minPot).slice(1),inr(M.lockedM)+'/month \u00f7 '+M.dim+' days'+(M.emerg?' (halved: emergency)':''))+
    (M.planDaily?row('\u2212 Planned spends','\u2212'+inr(M.planDaily).slice(1),M.plansCalc.length+' plan(s), saved daily until their date'):'')+
    row('= Spend today',inr(M.limitToday),'','#34C08F');
  return tSaveSetting(M)+card(hd('\ud83e\udded How your money flows')+h+
    '<details style="margin-top:8px"><summary class="m3l" style="cursor:pointer">What are the pot and plans?</summary><div class="m3l" style="margin-top:6px;line-height:1.55">'+
    '<b>Pot</b> = money you physically move to savings. Every day you push '+inr(M.minPot)+' plus anything you under-spent so far this month. Pot pushes are logged as category \u201c'+zaEsc(APP.raw.settings.potCategory||'Daily Save')+'\u201d. Total so far: '+inr(M.potAll)+'.<br>'+
    '<b>Plans</b> = things you will buy. Each plan gets \u201camount left \u00f7 days until its date\u201d added to your daily push, tagged \u201cPlan: name\u201d. When you tap Bought, it is logged as \u201cPlanned\u201d and does not count against your daily limit.<br>'+
    '<b>Over-spending</b> lowers the next days\u2019 limits (budget left is re-shared over the days left). <b>Under-spending</b> never raises them \u2014 it goes to the pot instead.</div></details>','margin-bottom:12px');}

/* ---------- one savings setting with a live preview of the daily limit ---------- */
function saveCalc(M,v){var d=Math.ceil(v*(M.emerg?0.5:1)/M.dim/10)*10;return {daily:d,limit:Math.max(0,M.limitBase-d-M.planDaily)};}
function tSaveSetting(M){var mx=Math.max(1000,Math.round(M.budget*0.5/500)*500),v=M.saveMonthly,c=saveCalc(M,v);
  return card(hd('\ud83d\udcb0 Savings','pot only \u00b7 SIP separate')+
    '<div style="text-align:center;margin:4px 0"><b id="svV" style="font-size:24px;color:#34C08F">'+inr(v)+'</b><span class="m3l">/month</span></div>'+
    '<input id="svR" type="range" min="0" max="'+mx+'" step="100" value="'+v+'" style="width:100%"/>'+
    '<div id="svO" class="m3l" style="text-align:center;margin-top:4px">'+saveOutTxt(M,v,c)+'</div>'+
    '<button class="big" data-act="savesave" style="margin-top:8px">Save</button>','margin-bottom:12px');}
function saveOutTxt(M,v,c){return inr(c.daily)+'/day to pot \u00b7 '+Math.round(v/Math.max(1,M.salary)*100)+'% of salary \u2192 you can spend <b style="color:#E6EAF2">'+inr(c.limit)+'</b> today';}

/* ---------- salary history ---------- */
function tSalary(M){var app=APP.raw.app,s=app.salaries||{},keys=Object.keys(s).sort().reverse().slice(0,6),cur=mk();
  return card(hd('\ud83d\udcb5 Salary by month',inr(M.salary)+' now')+
    (keys.length?keys.map(function(k){return '<div class="m3kv"><span>'+mkLabel(k)+(k===cur?' \u00b7 this month':'')+'</span><b>'+inr(s[k])+' <span data-saldel="'+k+'" style="color:rgba(230,234,242,.45);padding-left:6px;cursor:pointer">\u2715</span></b></div>';}).join(''):'<div class="m3l">No months confirmed yet. Until you add one, '+inr(+APP.raw.settings.baseSalary||M.salary)+' from settings is used.</div>')+
    '<div style="display:flex;gap:6px;margin-top:10px"><input id="salM" type="month" class="inp" style="flex:1;min-width:0" value="'+cur+'"/><input id="salA" inputmode="numeric" placeholder="\u20b9 salary" class="inp" style="width:110px"/></div>'+
    '<button class="ghost" data-act="saladd">Save salary for that month</button><div class="m3l" style="margin-top:6px">A month without an entry uses the latest earlier month. Bonuses: add a payment with category \u201cBonus\u201d.</div>','margin-bottom:12px');}

/* ---------- commitments: ongoing keep going, new ones start from a month ---------- */
function tCommitments(M){var app=APP.raw.app,list=app.commitments||[],cur=mk(),ed=APP.cEdit;
  var act=list.filter(function(c){return activeIn(c,cur);}),up=list.filter(function(c){return c.start&&c.start>cur;}),ended=list.filter(function(c){return c.end&&c.end<cur;});
  var nextFree=act.filter(function(c){return c.end===cur;}).reduce(function(a,c){return a+c.amt;},0);
  function line(c){var i=list.indexOf(c),left=c.end?((+c.end.slice(0,4)-+cur.slice(0,4))*12+(+c.end.slice(5)-+cur.slice(5))+1):0;
    var sub=(c.kind==='sub'?'subscription':'commitment')+' \u00b7 day '+c.day+(c.end?(c.end<cur?' \u00b7 ended '+mkLabel(c.end):' \u00b7 '+Math.max(0,left)+' left \u00b7 ends '+mkLabel(c.end)):' \u00b7 ongoing')+(c.start>cur?' \u00b7 starts '+mkLabel(c.start):'');
    var row='<div style="padding:7px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0;padding:0"><span style="color:#E6EAF2">'+zaEsc(c.name)+'<div class="m3l">'+sub+'</div></span><b>'+inr(c.amt)+'</b></div>';
    if(ed===i)row+='<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><input id="ceA" inputmode="numeric" class="inp" style="width:100px" value="'+c.amt+'"/><input id="ceE" type="month" class="inp" style="flex:1;min-width:120px" value="'+(c.end||'')+'" title="Last month (blank = ongoing)"/></div><div class="m3l" style="margin-top:4px">New amount applies from '+mkLabel(cur)+'; earlier months keep the old amount. End month blank = ongoing.</div><div style="margin-top:6px"><button class="mini" data-csave="'+i+'">Save</button><button class="mini" data-cstop="'+i+'" style="background:#E2A23B">Stop after last month</button><button class="mini" data-cdel="'+i+'" style="background:#F0605E">Delete</button><button class="mini" data-cedit="-1" style="background:#444">Cancel</button></div>';
    else if(!(c.end&&c.end<cur))row+='<div style="margin-top:4px"><button class="mini" data-cedit="'+i+'" style="margin-left:0">Edit</button></div>';
    return row+'</div>';}
  var tot=act.reduce(function(a,c){return a+c.amt;},0);
  return card(hd('\ud83d\udccc Commitments &amp; subscriptions',inr(tot)+'/mo')+
    act.map(line).join('')+(nextFree?'<div class="m3l" style="margin-top:6px;color:#34C08F">Next month you\u2019ll have '+inr(nextFree)+' more \u2014 something ends this month.</div>':'')+
    (up.length?'<div class="m3l" style="margin-top:10px">Starting later</div>'+up.map(line).join(''):'')+
    (ended.length?'<details style="margin-top:8px"><summary class="m3l" style="cursor:pointer">Ended ('+ended.length+')</summary>'+ended.map(line).join('')+'</details>':'')+
    '<div class="m3l" style="margin-top:12px">Add a new one</div><div style="display:flex;gap:6px;margin-top:4px"><input id="cnN" placeholder="Name (e.g. Phone EMI)" class="inp" style="flex:1;min-width:0"/><input id="cnA" inputmode="numeric" placeholder="\u20b9" class="inp" style="width:84px"/></div>'+
    '<div style="display:flex;gap:6px;margin-top:6px"><input id="cnD" inputmode="numeric" placeholder="Due day" class="inp" style="width:80px"/><input id="cnS" type="month" class="inp" style="flex:1;min-width:0" value="'+cur+'" title="First month"/><input id="cnK" inputmode="numeric" placeholder="# months" class="inp" style="width:90px" title="Blank = ongoing"/></div>'+
    '<div style="margin-top:6px">'+chip('Commitment','data-ckind="fixed"',(APP.cKind||'fixed')==='fixed')+chip('Subscription','data-ckind="sub"',APP.cKind==='sub')+'</div>'+
    '<button class="ghost" data-act="cadd">+ Add</button><div class="m3l" style="margin-top:6px">Tip: name it exactly like the Category you use in the sheet so its payment isn\u2019t counted as daily spending.</div>','margin-bottom:12px');}

/* ---------------- HABITS & ALERTS ---------------- */
function tHabits(M){var G=C.G,R=C.R,A=C.A,app=APP.raw.app,h='<div class="m3z">Habits</div>';
  /* E1 streak calendar */
  var first=(M.mStart.getDay()+6)%7,cal='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;text-align:center">'+['M','T','W','T','F','S','S'].map(function(x){return '<span class="m3l">'+x+'</span>';}).join('');for(var e=0;e<first;e++)cal+='<span></span>';
  M.hist.forEach(function(x){var st=x.sp==null||+x.d===+M.today?null:x.sp===0?'nospend':x.sp<=x.lim+0.5?'in':'over',bg=st==='in'?'#1D9E75':st==='nospend'?'#0F6E56':st==='over'?'rgba(240,96,94,.75)':'rgba(230,234,242,.05)';
    cal+='<span style="aspect-ratio:1;border-radius:8px;background:'+bg+';display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11px;'+(+x.d===+M.today?'outline:2px solid #E6EAF2;':'')+'">'+x.d.getDate()+'<span style="font-size:9px;line-height:1">'+(x.pot?'\ud83d\udcb0':st==='nospend'?'\ud83d\udeab':'')+'</span></span>';});cal+='</div>';
  h+=card(hd('\ud83d\udd25 Streaks \u00b7 '+MN[M.today.getMonth()])+'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;text-align:center">'+[['In limit',M.streakIn+' d'],['Pot pushes',M.streakPot+' d'],['No-spend',M.noSpendDays+' d']].map(function(s){return '<div style="background:rgba(230,234,242,.05);border-radius:10px;padding:8px"><div class="m3l">'+s[0]+'</div><b style="font-size:17px">'+s[1]+'</b></div>';}).join('')+'</div>'+cal+'<div class="m3l" style="margin-top:8px"><span style="color:#1D9E75">\u25a0</span> in limit \u00b7 <span style="color:#0F6E56">\u25a0</span> no-spend \u00b7 <span style="color:#F0605E">\u25a0</span> over \u00b7 \ud83d\udcb0 pushed</div>','margin-bottom:12px');
  h+=tWhenSpend(M);
  /* impulse wishlist: 48-hour cool-off */
  var wl=app.wish||[];
  h+=card(hd('\u23f3 Wishlist \u00b7 48-hour cool-off',wl.length?inr(wl.reduce(function(a,w){return a+w.amt;},0)):'')+(wl.length?wl.map(function(w,i){var hrs=Math.max(0,48-(Date.now()-w.added)/36e5),days=M.base?(w.amt/M.base).toFixed(1):'?';
    return '<div style="padding:7px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0;padding:0"><span style="color:#E6EAF2">'+zaEsc(w.name)+'<div class="m3l">= '+days+' days of your allowance</div></span><b>'+inr(w.amt)+'</b></div><div style="margin-top:4px">'+(hrs>0?'<span class="m3l">Wait '+Math.ceil(hrs)+' more hours</span>':'<span class="m3l" style="color:#E6EAF2">Still want it? </span><button class="mini" data-wbuy="'+i+'" data-plan="1">Yes \u2192 save for it</button>')+'<button class="mini" data-wbuy="'+i+'" style="background:#1D9E75">Don\'t need it \u2713</button></div></div>';}).join(''):'<div class="m3l">Use \u201cBefore you buy\u201d on Today to park an impulse buy here.</div>'),'margin-bottom:12px');
  /* leaks live in Advisor now; here only the yearly cost of subscriptions */
  if(M.subs.length)h+=card(hd('\ud83d\udd01 Subscriptions','<b style="color:#E2A23B">'+inr(M.subTot*12)+'/yr</b>')+M.subs.map(function(s){return '<div class="m3kv"><span>'+zaEsc(s.name)+'</span><b>'+inr(s.amt)+'<span class="m3l"> /mo \u00b7 '+inr(s.amt*12)+'/yr</span></b></div>';}).join('')+'<div class="m3l" style="margin-top:6px">Daily leaks and what to do about them are in the Advisor tab.</div>','margin-bottom:12px');
  /* savings rate per month: stacked SIP + pot bars with the goal line */
  var ms=M.months.filter(function(m){return m.hasData||m===M.cur;}),smx=Math.max.apply(null,ms.map(function(m){return m.saved;}).concat([M.salary*M.goalPct/100*1.2,1])),goalY=100-M.salary*M.goalPct/100/smx*84;
  var sv='<svg width="100%" viewBox="0 0 320 124"><line x1="0" x2="320" y1="'+goalY.toFixed(1)+'" y2="'+goalY.toFixed(1)+'" stroke="#E2A23B" stroke-dasharray="4 4" stroke-width=".9"/>';
  ms.forEach(function(m,i){var bw=Math.min(36,280/ms.length-8),x=10+i*(300/ms.length),hs=0,hp=m.pot/smx*84;sv+='<rect x="'+x.toFixed(1)+'" y="'+(100-hs).toFixed(1)+'" width="'+bw+'" height="'+hs.toFixed(1)+'" rx="4" fill="#1D9E75"/><rect x="'+x.toFixed(1)+'" y="'+(100-hs-hp).toFixed(1)+'" width="'+bw+'" height="'+hp.toFixed(1)+'" rx="4" fill="#5DCAA5"/><text x="'+(x+bw/2).toFixed(1)+'" y="'+(95-hs-hp).toFixed(1)+'" font-size="9" text-anchor="middle" fill="rgba(230,234,242,.7)">'+Math.round(m.saved/Math.max(1,M.salary)*100)+'%</text><text x="'+(x+bw/2).toFixed(1)+'" y="116" font-size="10" text-anchor="middle" fill="rgba(230,234,242,.6)">'+MN[m.d.getMonth()]+'</text>';});sv+='</svg>';
  h+=card(hd('\ud83d\udcc8 Savings rate','goal '+M.goalPct+'%')+sv+'<div class="m3l"><span style="color:#5DCAA5">\u25a0</span> pot (SIP not counted) \u00b7 <span style="color:#E2A23B">- -</span> goal</div>','margin-bottom:12px');
  /* month-end report: last full month */
  if(M.last){var L=M.last,lc=Object.keys(L.cats).sort(function(a,b){return L.cats[b]-L.cats[a];}).slice(0,3),prev=M.past.length>1?M.past[M.past.length-2]:null;
    h+=card(hd('\ud83d\udcc4 '+MN[L.d.getMonth()]+' report')+'<div class="m3kv"><span>Salary</span><b>'+inr(M.salary)+'</b></div><div class="m3kv"><span>Commitments + subs</span><b>\u2212'+inr(M.committed+M.subTot).slice(1)+'</b></div><div class="m3kv"><span>Spent</span><b>\u2212'+inr(L.spent).slice(1)+(prev?' <span class="m3l">('+(L.spent>prev.spent?'\u25b2 ':'\u25bc ')+inr(Math.abs(L.spent-prev.spent))+' vs '+MN[prev.d.getMonth()]+')</span>':'')+'</b></div><div class="m3kv"><span>Saved (pot)</span><b style="color:#34C08F">'+inr(L.saved)+' \u00b7 '+Math.round(L.rate)+'%</b></div><div class="m3kv"><span>Days within limit</span><b>'+L.daysIn+' / '+L.days+'</b></div>'+
      '<div class="m3l" style="margin-top:4px">Biggest: '+lc.map(function(k){return zaEsc(k)+' '+inr(L.cats[k]);}).join(' \u00b7 ')+'</div>','margin-bottom:12px');}
  return h;}

/* ---------- when you spend: time of day + weekday, last 8 weeks ---------- */
function tWhenSpend(M){var since=new Date(+M.today-56*DAY),view=APP.whenView||'time';
  var bands=[['Morning','6\u201312',6,12,'\ud83c\udf05'],['Afternoon','12\u20135',12,17,'\u2600\ufe0f'],['Evening','5\u20139',17,21,'\ud83c\udf06'],['Late night','9 PM\u20136',21,30,'\ud83c\udf19']];
  var byB=[0,0,0,0],cntB=[0,0,0,0],byD=[0,0,0,0,0,0,0],tot=0;
  M.tx.forEach(function(t){if(!t.spend||t.d<since||t.bulk)return;var hr=t.d.getHours();if(hr<6)hr+=24;var bi=bands.findIndex(function(b){return hr>=b[2]&&hr<b[3];});if(bi<0)bi=0;byB[bi]+=t.amt;cntB[bi]++;byD[(t.d.getDay()+6)%7]+=t.amt;tot+=t.amt;});
  if(!tot)return '';
  var rows,top;view='time';   /* weekday view lives in Advisor ("Where you leak, day by day") */
  if(view==='time'){var mx=Math.max.apply(null,byB);top=byB.indexOf(mx);
    rows=bands.map(function(b,i){var pc=byB[i]/tot*100;return '<div class="wsrow"><span class="wsic">'+b[4]+'</span><div class="wsmid"><div class="wsname">'+b[0]+' <span class="m3l">'+b[1]+'</span></div><div class="wsbar"><i style="width:'+(byB[i]/mx*100).toFixed(0)+'%;background:'+(i===top?'#F0605E':'#5AA2EE')+'"></i></div></div><div class="wsamt"><b>'+inr(byB[i]/8)+'</b><span class="m3l">/wk \u00b7 '+Math.round(pc)+'%</span></div></div>';}).join('');
    top='<b style="color:#E6EAF2">'+bands[top][0]+'</b> is when most money goes \u2014 '+inr(byB[top]/8)+' a week over '+cntB[top]+' payments in 8 weeks.';}
  else{var N=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],avg=byD.map(function(v){return v/8;}),mx2=Math.max.apply(null,avg.concat([M.base,1])),bi2=avg.indexOf(Math.max.apply(null,avg));
    rows='<div class="wscols">'+avg.map(function(v,i){var over=v>M.base;return '<div class="wscol"><span class="m3l">'+kk(v)+'</span><div class="wstrack"><i style="height:'+(v/mx2*100).toFixed(0)+'%;background:'+(over?'#F0605E':'#34C08F')+'"></i><u style="bottom:'+(M.base/mx2*100).toFixed(0)+'%"></u></div><span class="m3l">'+N[i].slice(0,2)+'</span></div>';}).join('')+'</div>';
    top='<b style="color:#E6EAF2">'+N[bi2]+'</b> is your most expensive day ('+inr(avg[bi2])+' on average). White line = daily base '+inr(M.base)+'.';}
  return card(hd('\u23f0 When you spend','last 8 weeks \u00b7 time of day')+rows+'<div class="m3l" style="margin-top:10px">'+top+' Fuel fill-ups are left out.</div>','margin-bottom:12px');}

/* ---------------- ADVISOR (Gemini with live Google Search, runs in Apps Script) ---------------- */
var ADV={chat:[],busy:false};
function mdLite(t){return zaEsc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^\s*[\*\-] /gm,'\u2022 ').replace(/\n/g,'<br>');}
function tAdvisor(M){var h='<div class="m3z">Advisor<small>Patterns you can\u2019t see while spending</small></div>',ins=insightsOf(M),free=ins.reduce(function(a,i){return a+i.save;},0);
  /* daily leak chart: average spend per weekday (last 8 weeks) vs your daily base */
  var since=new Date(+M.today-56*DAY),byD=[0,0,0,0,0,0,0];M.tx.forEach(function(t){if(t.spend&&t.d>=since&&t.d<M.today)byD[(t.d.getDay()+6)%7]+=t.amt;});byD=byD.map(function(v){return v/8;});
  var mx=Math.max.apply(null,byD.concat([M.base*1.2,1])),bl=M.base,svg='<svg width="100%" viewBox="0 0 320 130"><line x1="0" x2="320" y1="'+(104-bl/mx*90).toFixed(1)+'" y2="'+(104-bl/mx*90).toFixed(1)+'" stroke="#E6EAF2" stroke-dasharray="4 4" stroke-width=".8"/>';
  byD.forEach(function(v,i){var x=10+i*44,hh=Math.max(3,v/mx*90),over=v>bl;svg+='<rect x="'+x+'" y="'+(104-hh).toFixed(1)+'" width="32" height="'+hh.toFixed(1)+'" rx="8" fill="'+(over?'#F0605E':'#34C08F')+'" opacity="'+(over?1:.8)+'"/><text x="'+(x+16)+'" y="'+(98-hh).toFixed(1)+'" font-size="9" text-anchor="middle" fill="rgba(230,234,242,.7)">'+kk(v)+'</text><text x="'+(x+16)+'" y="121" font-size="10" text-anchor="middle" fill="rgba(230,234,242,.6)">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+'</text>';});svg+='</svg>';
  var overDays=byD.map(function(v,i){return v>bl?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:null;}).filter(Boolean);
  h+=card(hd('\ud83d\udca7 Where you leak, day by day','avg of 8 weeks')+svg+'<div class="m3l">Dashed line = your daily base ('+inr(bl)+'). '+(overDays.length?'<b style="color:#F0605E">'+overDays.join(', ')+'</b> regularly go over \u2014 those are the days to plan ahead for.':'No weekday regularly goes over. Nice.')+'</div>','margin-bottom:12px');
  /* headline */
  h+=card('<div class="m3l">Fixing what the advisor found could free</div><div class="hero" style="color:#34C08F;margin:6px 0">'+inr(free)+'<span style="font-size:16px;font-weight:600;color:rgba(230,234,242,.6)">/month</span></div><div class="m3l">'+ins.length+' things noticed from your last 90 days. Each comes with a rule you can follow, not just a number.</div>','margin-bottom:12px;background:linear-gradient(135deg,rgba(52,192,143,.18),rgba(18,25,40,1) 70%)');
  h+=card(hd('\ud83d\udd0d What I noticed')+(ins.length?ins.map(function(i){return '<div class="insight sev'+i.sev+'"><div class="ih"><span class="ic">'+i.icon+'</span><div style="flex:1"><b class="t">'+i.title+'</b><div class="m3l" style="margin-top:4px;line-height:1.5">'+zaEsc(i.see)+'</div></div>'+(i.save?'<span class="m3tg" style="'+tgS('g')+'">+'+kk(i.save)+'/mo</span>':'')+'</div><div class="act">\u2192 '+zaEsc(i.act)+'</div></div>';}).join(''):'<div class="m3l">Not enough history yet \u2014 the advisor needs about 2 weeks of transactions.</div>'),'margin-bottom:12px');
  h+=tAsk(M);
  return h;}
/* ---------- AI chat: key setup in-app, clear errors, short focused questions ---------- */
function tAsk(M){var st=ADV.status;
  if(gs()&&!st&&!ADV.checking){ADV.checking=true;google.script.run.withSuccessHandler(function(r){ADV.checking=false;ADV.status=r||{ready:false};if(APP.tab==='advisor')draw(true,true);}).withFailureHandler(function(){ADV.checking=false;ADV.status={ready:true,unknown:true};if(APP.tab==='advisor')draw(true,true);}).advisorStatus();}
  if(st&&!st.ready)return card(hd('\ud83e\udde0 Ask about your money','needs a key')+
    '<div class="m3l" style="line-height:1.6;margin-bottom:10px">The server can\u2019t find your Gemini key. Paste it here and it\u2019s saved in your Apps Script (never on this phone).<br>1. Open <b style="color:#E6EAF2">aistudio.google.com/apikey</b> \u2192 Create API key<br>2. Copy the key (starts with <b style="color:#E6EAF2">AIza</b>) and paste below</div>'+
    '<div class="inrow"><input id="advKey" class="inp" placeholder="AIza\u2026" autocomplete="off" autocapitalize="off" spellcheck="false"/><button class="mini" data-act="setkey" style="padding:10px 14px">Save key</button></div>');
  var Q=M.dayNo<=7?['Plan this month for me in 3 rules','What did I get wrong last month?','Where should my pot money go?']:['What am I not seeing in my spending?','One habit to fix this week \u2014 give me the rule','Am I on track this month? What changes now?','Where should my pot money go?','Prepay the bike loan or invest?','Current FD / liquid fund rates for my emergency fund'];
  var chat=ADV.chat.map(function(m){return '<div class="bub '+(m.role==='user'?'me':'ai')+(m.err?' err':'')+'">'+(m.role==='user'?zaEsc(m.text):mdLite(m.text))+(m.sources&&m.sources.length?'<div class="src">'+m.sources.map(function(s){return '<a href="'+zaEsc(s.url)+'" target="_blank" rel="noopener">'+zaEsc((s.title||'source').slice(0,40))+'</a>';}).join('')+'</div>':'')+'</div>';}).join('');
  return card(hd('\ud83e\udde0 Ask about your money',ADV.chat.length?'<button class="mini" data-act="clearchat">New chat</button>':'uses your numbers + live search')+
    (chat||'<div class="m3l" style="margin-bottom:8px">Answers use your real numbers and the patterns above. It never sees SMS text or account numbers.</div>')+
    (ADV.busy?'<div class="bub ai typing"><i></i><i></i><i></i></div>':'')+
    '<div class="hscroll" data-scroll-x style="margin:8px 0">'+Q.map(function(q){return chip(q,'data-chip-q="'+zaEsc(q)+'"');}).join('')+'</div>'+
    '<div class="inrow"><input id="advQ" placeholder="Ask anything about your money\u2026" class="inp" enterkeyhint="send"/><button class="mini" data-act="ask" style="padding:10px 14px"'+(ADV.busy?' disabled':'')+'>Ask</button></div>'+
    (st&&st.hint?'<div class="m3l" style="margin-top:8px">Key '+zaEsc(st.hint)+' \u00b7 <span data-act="newkey" style="color:#5AA2EE;cursor:pointer">change</span></div>':''));}
function askAdvisor(q){q=String(q||'').trim();if(!q||ADV.busy)return;if(!gs()){toast('Advisor needs the Google connection',2000);return;}
  var hist=ADV.chat.filter(function(m){return !m.err;}).map(function(m){return {role:m.role,text:m.text};});ADV.chat.push({role:'user',text:q});ADV.busy=true;var qi=document.getElementById('advQ');if(qi)qi.value='';draw(true);
  google.script.run.withSuccessHandler(function(r){ADV.busy=false;
      if(r&&r.error==='NO_KEY'){ADV.chat.pop();ADV.status={ready:false};}
      else ADV.chat.push(r&&r.error?{role:'model',err:true,text:'\u26a0\ufe0f '+r.error}:{role:'model',text:r.text,sources:r.sources});
      if(window.UX)UX.haptic(r&&r.error?'warning':'success');draw(true);})
    .withFailureHandler(function(e){ADV.busy=false;var m=String(e&&e.message||e);ADV.chat.push({role:'model',err:true,text:'\u26a0\ufe0f '+(/Unknown action/.test(m)?'Your Apps Script is running old code. Paste the new MyMoney_Code.gs, then Deploy \u2192 Manage deployments \u2192 \u270f\ufe0f \u2192 New version.':m)});draw(true);}).askAdvisor(q,hist);}

/* ---------------- interactions ---------------- */
function bind(M){unbindAll();
  V.querySelectorAll('[data-act]').forEach(function(b){on(b,'click',1,function(){var a=b.getAttribute('data-act'),app=APP.raw.app;
    if(a==='pushed'){var pc2=APP.raw.settings.potCategory||'Daily Save',bk=(M.debit[0]||''),list=[];if(M.potLeftToday>0)list.push({amount:M.potLeftToday,payee:'Daily Save Pot',bank:bk,category:pc2,note:'Pushed from app'});M.plansCalc.forEach(function(p){if(p.toSave>0)list.push({amount:p.toSave,payee:'Plan: '+p.name,bank:bk,category:pc2,note:'Plan: '+p.name});});list.forEach(localRow);changed('\u2713 Pushed '+inr(M.pushToday));send('addRows',[list]);}
    if(a==='goalsave'){var list=M.goalsCalc.filter(function(g){return g.toSaveToday>0;}).map(function(g){return {amount:g.toSaveToday,payee:'Goal: '+g.name,bank:(M.debit[0]||''),category:'Goal Save',note:g.name};});list.forEach(localRow);changed('\u2713 Saved for goals');send('addRows',[list]);}
    if(a==='save'){var amt=+String(document.getElementById('fa').value).replace(/[^0-9.]/g,'');if(!amt){toast('Enter an amount',1500);return;}var re=document.getElementById('fr').checked,wh=document.getElementById('fp').value.trim();
      FORM.reimb=false;FORM.amt='';document.getElementById('fp').value='';document.getElementById('fr').checked=false;addPayment({amount:amt,payee:wh||FORM.cat,bank:FORM.bank,category:re?'Reimbursable':FORM.cat,note:wh,reimbursable:re},'\u2713 '+inr(amt)+' \u00b7 '+(re?'work expense':FORM.cat));}
    if(a==='emerg')setApp({emergency:!app.emergency},app.emergency?'Emergency mode off':'Emergency mode on');
    if(a==='addplan'){var pa=+String(document.getElementById('pa').value).replace(/[^0-9.]/g,'');if(!pa)return;setApp({plans:app.plans.concat([{name:document.getElementById('pn').value||'Planned spend',amt:pa,date:document.getElementById('pd').value,priority:APP.pri||'Mandatory'}])},'\u2713 Added \u00b7 saving starts today');}
    if(a==='addgoal'){var ga=+String(document.getElementById('ga').value).replace(/[^0-9.]/g,'');if(!ga)return;setApp({goals:app.goals.concat([{name:document.getElementById('gn').value||'Goal',target:ga,date:document.getElementById('gd').value,base:0}])},'\u2713 Goal added');}
    if(a==='savesave'){var sv=+document.getElementById('svR').value;setMoney({saveMonthly:sv},'\u2713 Saving '+inr(sv)+'/month');}
    if(a==='salok'){var v=+String(document.getElementById('salIn').value).replace(/[^0-9.]/g,'');if(!v){toast('Enter your salary',1500);return;}var sk=b.getAttribute('data-mk')||mk(),s=Object.assign({},app.salaries||{});s[sk]=v;setMoney({salaries:s},'\u2713 Salary saved for '+mkLabel(sk));}
    if(a==='fundoff'||a==='fundpause'||a==='fundedit'){var fk=b.getAttribute('data-fk'),fc=Object.assign({},app.fundCfg||{}),cfg=Object.assign({},fc[fk]||{});
      if(a==='fundoff')cfg.off=!cfg.off;if(a==='fundpause')cfg.paused=!cfg.paused;
      var commitFund=function(){fc[fk]=cfg;app.fundCfg=fc;applyMoney();setApp({fundCfg:fc},cfg.off?'Yearly fund switched off':cfg.paused?'\u23f8 Paused \u00b7 not saving for it':'\u2713 Updated');};
      if(a==='fundedit'){UX.sheet({title:'Yearly amount',message:fk,fields:[{label:'Amount per year (\u20b9)',type:'money',value:cfg.yearly||''}],validate:function(v){return UX.money(v[0])?'':'Enter an amount';}}).then(function(v){if(!v)return;cfg.yearly=UX.money(v[0]);commitFund();});return;}
      commitFund();}
    if(a==='saladd'){var mo=document.getElementById('salM').value,v2=+String(document.getElementById('salA').value).replace(/[^0-9.]/g,'');if(!mo||!v2){toast('Pick a month and amount',1500);return;}var s2=Object.assign({},app.salaries||{});s2[mo]=v2;setMoney({salaries:s2},'\u2713 Salary saved for '+mkLabel(mo));}
    if(a==='cadd'){var nm=cleanName(document.getElementById('cnN').value),am=+String(document.getElementById('cnA').value).replace(/[^0-9.]/g,''),dy=Math.min(31,Math.max(1,parseInt(document.getElementById('cnD').value,10)||1)),st=document.getElementById('cnS').value||mk(),n=parseInt(document.getElementById('cnK').value,10);
      if(!nm||!am){toast('Enter a name and amount',1500);return;}
      var item={id:'c'+Date.now(),name:nm,amt:am,day:dy,kind:APP.cKind||'fixed',start:st,end:n>0?mkAdd(st,n-1):''};APP.cEdit=null;setMoney({commitments:(app.commitments||[]).concat([item])},'\u2713 Added \u00b7 counts from '+mkLabel(st));}
    if(a==='wish'){var wa=+String(document.getElementById('bb').value).replace(/[^0-9.]/g,'');if(!wa){toast('Enter an amount first',1500);return;}setApp({wish:(app.wish||[]).concat([{name:document.getElementById('bbn').value||'Something',amt:wa,added:Date.now()}])},'\u23f3 On the wishlist \u00b7 decide in 48 hours');}
    if(a==='ask'){askAdvisor(document.getElementById('advQ').value);}
    if(a==='capedit'){APP.capEdit=!APP.capEdit;draw(true);}
    if(a==='capsave'){var cc=Object.assign({},app.catCaps||{});V.querySelectorAll('[data-capin]').forEach(function(x){var v=+String(x.value).replace(/[^0-9.]/g,'');cc[x.getAttribute('data-capin')]=v;});
      var nn=(document.getElementById('capN').value||'').trim(),na=+String(document.getElementById('capA').value).replace(/[^0-9.]/g,'');if(nn&&na)cc[nn]=na;APP.capEdit=false;setMoney({catCaps:cc},'\u2713 Caps saved');}
    if(a==='walset'){var wv=+String(document.getElementById('walA').value).replace(/[^0-9.]/g,'');if(isNaN(wv)||document.getElementById('walA').value===''){toast('Enter the cash you have',1500);return;}setMoney({wallet:{base:wv,start:new Date().toISOString()}},'\u2713 Wallet set to '+inr(wv));}
    if(a==='lend'){var lw=(document.getElementById('lnW').value||'').trim(),la=+String(document.getElementById('lnA').value).replace(/[^0-9.]/g,'');if(!lw||!la){toast('Enter who and how much',1500);return;}setApp({lent:(app.lent||[]).concat([{id:Date.now(),who:lw,amt:la,date:new Date().toISOString(),back:false}])},'\u2713 Noted');}
    if(a==='nwsave'){var nb=+String(document.getElementById('nwB').value).replace(/[^0-9.]/g,'')||0;setApp({extraAssets:Object.assign({},app.extraAssets||{},{bank:nb})},'\u2713 Saved');}
    if(a==='setkey'){var kv=(document.getElementById('advKey').value||'').trim();if(!/^AIza/.test(kv)){toast('\u26a0\ufe0f Paste the key that starts with AIza',2200);return;}
      b.disabled=true;b.textContent='Checking\u2026';google.script.run.withSuccessHandler(function(r){ADV.status=r;ADV.chat=[];toast('\u2713 Advisor ready',1600);draw(true);}).withFailureHandler(function(e){b.disabled=false;b.textContent='Save key';toast('\u26a0\ufe0f '+(e&&e.message||e),3500);}).setGeminiKey(kv);}
    if(a==='newkey'){ADV.status={ready:false};draw(true);}
    if(a==='clearchat'){ADV.chat=[];draw(true);}
  });});
  V.querySelectorAll('[data-fix]').forEach(function(b){on(b,'click',2,function(){var num=+b.getAttribute('data-fix'),cat=b.getAttribute('data-cat'),py=b.getAttribute('data-payee')||'',r=APP.raw,k=r.nums.indexOf(num);if(k>=0)r.rows[k][r.drop.indexOf('Category')]=cat;
    if(py&&py!=='Payment'){r.app.rules=Object.assign({},r.app.rules||{});r.app.rules[py.toLowerCase()]=cat;applyMoney();}changed('\u2713 '+cat+(py?' \u00b7 remembered for '+py:''));send('setCategory',[num,cat,py&&py!=='Payment'?py:'']);});});
  V.querySelectorAll('[data-wbuy]').forEach(function(b){on(b,'click',3,function(){var w=(APP.raw.app.wish||[]).slice(),i=+b.getAttribute('data-wbuy'),it=w[i];w.splice(i,1);setApp({wish:w},'Removed from wishlist');if(b.getAttribute('data-plan')==='1')setApp({plans:APP.raw.app.plans.concat([{name:it.name,amt:it.amt,date:'',priority:'Optional'}])},'\u2713 Moved to plans \u00b7 saving starts today');});});
  V.querySelectorAll('[data-chip-q]').forEach(function(b){on(b,'click',4,function(){askAdvisor(b.getAttribute('data-chip-q'));});});
  var aq=document.getElementById('advQ');if(aq)on(aq,'keydown',5,function(e){if(e.key==='Enter'){askAdvisor(aq.value);}});
  V.querySelectorAll('[data-fc]').forEach(function(b){on(b,'click',6,function(){FORM.cat=b.getAttribute('data-fc');V.querySelectorAll('[data-fc]').forEach(function(x){x.classList.toggle('on',x===b);});addHint();});});
  /* Add tab: live hint against today's limit + quick amounts + Enter to save */
  var fa=document.getElementById('fa');
  function addHint(){var x=+String(fa.value).replace(/[^0-9.]/g,''),h=document.getElementById('faHint'),sv=document.getElementById('faSave'),left=M.limitToday-M.spentToday,env=(M.envelopes||[]).filter(function(e){return e.name===FORM.cat;})[0];
    sv.disabled=!x;sv.textContent=x?'Save '+inr(x):'Save';
    if(!x){h.className='addhint';h.textContent=inr(Math.max(0,left))+' left today';return;}
    if(env){h.className='addhint '+(x<=env.left?'ok':'warn');h.textContent=x<=env.left?'From the '+env.name+' envelope \u00b7 today\u2019s limit untouched':inr(x-Math.max(0,env.left))+' more than the envelope has \u2014 that part hits today';return;}
    h.className='addhint '+(x<=left?'ok':'bad');h.textContent=x<=left?inr(left-x)+' left today after this':inr(x-Math.max(0,left))+' over today\u2019s limit';}
  if(fa){fa.value=FORM.amt||'';on(fa,'input',7,function(){FORM.amt=fa.value;addHint();});on(fa,'keydown',8,function(e){if(e.key==='Enter'&&+fa.value){e.preventDefault();document.getElementById('faSave').click();}});addHint();
    V.querySelectorAll('[data-qa]').forEach(function(b){on(b,'click',9,function(){fa.value=String((+String(fa.value).replace(/[^0-9.]/g,'')||0)+(+b.getAttribute('data-qa')));FORM.amt=fa.value;addHint();});});}
  V.querySelectorAll('[data-delref]').forEach(function(b){on(b,'click',10,function(){var ref=b.getAttribute('data-delref'),row=APP.raw.rows.filter(function(r){return rowRef(r)===ref;})[0];if(!row)return;
    var o={amount:+row[di('Amount')],payee:row[di('Payee')]||'',bank:row[di('Bank')]||'',category:di('Category')>=0?row[di('Category')]:'',note:di('Note')>=0?row[di('Note')]:''};
    removeEntry(ref);UX.undoable('Removed '+inr(o.amount),function(){addPayment(o,'\u2713 Restored');});});});
  V.querySelectorAll('[data-when]').forEach(function(b){on(b,'click',11,function(){APP.whenView=b.getAttribute('data-when');draw(true);});});
  V.querySelectorAll('[data-fb]').forEach(function(b){on(b,'click',12,function(){FORM.bank=b.getAttribute('data-fb');V.querySelectorAll('[data-fb]').forEach(function(x){x.classList.toggle('on',x===b);});});});
  V.querySelectorAll('[data-rep]').forEach(function(b){on(b,'click',13,function(){var t=APP.rec[+b.getAttribute('data-rep')];addPayment({amount:t.amt,payee:t.payee,bank:t.bank,category:t.cat,note:'Repeated in app'},'\u2713 Added '+t.payee);});});
  V.querySelectorAll('[data-pri]').forEach(function(b){on(b,'click',14,function(){APP.pri=b.getAttribute('data-pri');V.querySelectorAll('[data-pri]').forEach(function(x){x.classList.toggle('on',x===b);});});});
  V.querySelectorAll('[data-src]').forEach(function(b){on(b,'click',15,function(){APP.srcPer=b.getAttribute('data-src');draw(true);});});
  V.querySelectorAll('[data-postpone]').forEach(function(b){on(b,'click',16,function(){var p=APP.raw.app.plans.slice(),i=+b.getAttribute('data-postpone');p[i]=Object.assign({},p[i],{postpone:p[i].postpone===M.todayKey?'':M.todayKey});setApp({plans:p},p[i].postpone?'\u23f8 Postponed today \u00b7 minimum still saved':'\u21bb Resumed');});});
  V.querySelectorAll('[data-planpause]').forEach(function(b){on(b,'click',17,function(){var p=APP.raw.app.plans.slice(),i=+b.getAttribute('data-planpause');p[i]=Object.assign({},p[i],{paused:!p[i].paused});setApp({plans:p},p[i].paused?'\u23f8 Paused \u00b7 your daily limit goes back up':'\u25b6 Resumed');});});
  V.querySelectorAll('[data-planedit]').forEach(function(b){on(b,'click',18,function(){var p=APP.raw.app.plans.slice(),i=+b.getAttribute('data-planedit'),pl=p[i];
    UX.sheet({title:'Edit plan',message:pl.name+' \u00b7 a later date means a smaller daily amount',fields:[{label:'Amount (\u20b9)',type:'money',value:pl.amt},{label:'Buy by (leave blank for end of month)',type:'date',value:pl.date||''}],validate:function(v){return UX.money(v[0])?'':'Enter an amount';}})
      .then(function(v){if(!v)return;p[i]=Object.assign({},pl,{amt:UX.money(v[0]),date:v[1]});setApp({plans:p},'\u2713 Plan updated');});});});
  V.querySelectorAll('[data-delplan]').forEach(function(b){on(b,'click',19,function(){var old=APP.raw.app.plans.slice(),p=old.slice(),gone=p.splice(+b.getAttribute('data-delplan'),1)[0];setApp({plans:p});UX.undoable('Removed '+(gone&&gone.name||'plan'),function(){setApp({plans:old},'\u2713 Restored');});});});
  V.querySelectorAll('[data-bought]').forEach(function(b){on(b,'click',20,function(){var p=APP.raw.app.plans.slice(),i=+b.getAttribute('data-bought'),pl=p[i];p[i]=Object.assign({},pl,{bought:true});localRow({amount:pl.amt,payee:pl.name,bank:'',category:'Planned',note:'Paid from pot'});setApp({plans:p},'\u2713 Bought \u00b7 paid from what you saved');send('addRow',[{amount:pl.amt,payee:pl.name,bank:'',category:'Planned',note:'Paid from pot'}]);});});
  V.querySelectorAll('[data-goalx]').forEach(function(b){on(b,'click',21,function(){var g=M.goalsCalc[+b.getAttribute('data-goalx')];addPayment({amount:500,payee:'Goal: '+g.name,bank:(M.debit[0]||''),category:'Goal Save',note:g.name},'\u2713 \u20b9500 to '+g.name);});});
  V.querySelectorAll('[data-goaldel]').forEach(function(b){on(b,'click',22,function(){var g=APP.raw.app.goals.slice();g.splice(+b.getAttribute('data-goaldel'),1);setApp({goals:g},'Goal removed');});});
  V.querySelectorAll('[data-saldel]').forEach(function(b){on(b,'click',23,function(){var s=Object.assign({},APP.raw.app.salaries||{});delete s[b.getAttribute('data-saldel')];setMoney({salaries:s},'Removed');});});
  V.querySelectorAll('[data-ckind]').forEach(function(b){on(b,'click',24,function(){APP.cKind=b.getAttribute('data-ckind');V.querySelectorAll('[data-ckind]').forEach(function(x){x.classList.toggle('on',x===b);});});});
  V.querySelectorAll('[data-cedit]').forEach(function(b){on(b,'click',25,function(){var i=+b.getAttribute('data-cedit');APP.cEdit=i<0?null:i;draw(true);});});
  V.querySelectorAll('[data-csave]').forEach(function(b){on(b,'click',26,function(){var list=APP.raw.app.commitments.slice(),i=+b.getAttribute('data-csave'),c=list[i],cur=mk();
    var am=+String(document.getElementById('ceA').value).replace(/[^0-9.]/g,''),en=document.getElementById('ceE').value||'';if(!am){toast('Enter an amount',1500);return;}
    if(am!==c.amt&&c.start&&c.start<cur){/* keep history: old amount ends last month, new amount starts this month */
      list[i]=Object.assign({},c,{end:mkAdd(cur,-1)});list.push(Object.assign({},c,{id:'c'+Date.now(),amt:am,start:cur,end:en}));}
    else list[i]=Object.assign({},c,{amt:am,end:en});
    APP.cEdit=null;setMoney({commitments:list},'\u2713 Updated');});});
  V.querySelectorAll('[data-cstop]').forEach(function(b){on(b,'click',27,function(){var list=APP.raw.app.commitments.slice(),i=+b.getAttribute('data-cstop');list[i]=Object.assign({},list[i],{end:mkAdd(mk(),-1)});APP.cEdit=null;setMoney({commitments:list},'\u2713 Stopped \u00b7 no longer counted from '+mkLabel(mk()));});});
  V.querySelectorAll('[data-cdel]').forEach(function(b){on(b,'click',28,function(){var i=+b.getAttribute('data-cdel'),old=APP.raw.app.commitments.slice(),it=old[i];
    UX.sheet({title:'Delete '+(it&&it.name||'this')+'?',message:'Past months will stop counting it too. Use \u201cStop\u201d instead if it has just finished.',ok:'Delete',danger:true}).then(function(yes){if(!yes)return;var list=old.slice();list.splice(i,1);APP.cEdit=null;setMoney({commitments:list});UX.undoable('Deleted '+(it&&it.name||''),function(){setMoney({commitments:old},'\u2713 Restored');});});});});
  V.querySelectorAll('[data-lback]').forEach(function(b){on(b,'click',29,function(){var l=(APP.raw.app.lent||[]).slice(),i=+b.getAttribute('data-lback');l[i]=Object.assign({},l[i],{back:true});setApp({lent:l},'\u2713 Marked returned');});});
  V.querySelectorAll('[data-climit]').forEach(function(x){on(x,'change',30,function(){var cl=Object.assign({},APP.raw.app.cardLimits||{});cl[x.getAttribute('data-climit')]=+String(x.value).replace(/[^0-9.]/g,'')||0;setMoney({cardLimits:cl},'\u2713 Limit saved');});});
  V.querySelectorAll('[data-wik]').forEach(function(b){on(b,'click',31,function(){APP.wi={kind:b.getAttribute('data-wik'),amt:''};draw(true);});});
  var svR=document.getElementById('svR');if(svR)on(svR,'input',32,function(){var v=+svR.value;document.getElementById('svV').textContent=inr(v);document.getElementById('svO').innerHTML=saveOutTxt(M,v,saveCalc(M,v));});
  var wiA=document.getElementById('wiA');if(wiA){on(wiA,'input',33,function(){APP.wi=Object.assign({kind:'emi'},APP.wi||{},{amt:wiA.value});whatIfOut(M);});whatIfOut(M);}
  V.querySelectorAll('[data-rcv]').forEach(function(b){on(b,'click',34,function(){var r=APP.raw.app.reimb.slice(),i=+b.getAttribute('data-rcv');r[i]=Object.assign({},r[i],{received:true});setApp({reimb:r},'\u2713 Marked received');});});
  var bb=document.getElementById('bb');if(bb){var bbc=document.getElementById('bbc');function chk(){var x=+String(bb.value).replace(/[^0-9.]/g,''),o=document.getElementById('bbo');if(!x){o.innerHTML='Type an amount to check it against today, this week and your pot room.';return;}
    var leftT=M.limitToday-M.spentToday,w=M.weekly.filter(function(w){return w.name===bbc.value;})[0],wl=w?w.left:null,room=M.pushToday;
    var v=x<=leftT&&(wl==null||x<=wl)?['\u2713 Yes \u00b7 fits today'+(wl!=null?' and this week\'s '+w.name:''),C.G]:x<=leftT+room&&(wl==null||x<=wl+room)?['\u26a0\ufe0f Only if you skip today\'s pot push ('+inr(room)+')',C.A]:['\u2715 Not today \u00b7 it would put you '+inr(x-Math.max(0,leftT))+' over',C.R];
    o.innerHTML='<b style="color:'+v[1]+';font-size:14px">'+v[0]+'</b><div style="margin-top:4px">Today left '+inr(Math.max(0,leftT))+(wl!=null?' \u00b7 '+w.name+' left '+inr(Math.max(0,wl)):'')+' \u00b7 pot room '+inr(room)+'</div>';}
    on(bb,'input',35,chk);on(bbc,'change',36,chk);if(bb.value)chk();}   /* a redraw keeps the typed amount, so re-show its verdict */
}
/* leaving a tab clears half-typed inputs and open editors there */
function resetDrafts(){APP.wi=null;APP.capEdit=false;APP.cEdit=null;APP.srcPer='today';FORM.amt='';}
document.querySelectorAll('#bar button').forEach(function(b){b.addEventListener('click',function(){var t=b.getAttribute('data-t');if(t===APP.tab)return;resetDrafts();APP.tab=t;document.querySelectorAll('#bar button').forEach(function(x){x.classList.toggle('on',x===b);});draw(false);});});
document.getElementById('upd').addEventListener('click',function(){refresh(true);});
(function(){var sn=snapLoad();if(sn&&sn.rows){loaded(sn,true);refresh(true);}else refresh(false);})();
