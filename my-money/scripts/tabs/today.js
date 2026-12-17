/* My Money · Today tab
 * Short on purpose: the one number, yesterday's review, today's savings send, and only the things that need you.
 * Everything else lives in Month / Save / You. */
function tToday(M){var h='<div class="m3z">Today<small>'+WD[M.today.getDay()]+' '+dl(M.today)+(M.emerg?' \u00b7 <span style="color:#E2A23B">emergency mode</span>':'')+'</small></div>';
  h+=tHero(M)+tOverToday(M)+tFloorAlert(M)+tReview(M)+tPlanAlert(M)+tSendCard(M)+tCapAlert(M)+tEnvelopes(M,true)+tFixCats(M)+tSpareNudge(M)+tSalaryNudge(M);
  return h;}

/* ---------- spare money in the bank: one line, details on Save ---------- */
function tSpareNudge(M){var B=M.bank,S=M.spare;
  if(!B.set)return card('<div class="m3kv" style="border:0;padding:0"><span class="m3l">\ud83c\udfe6 Add your bank balance to see what\u2019s truly spare and where it can go</span><button class="mini" data-act="gosave">Add</button></div>','margin-bottom:12px');
  if(S.short)return card('<div class="m3kv" style="border:0;padding:0"><span>\ud83c\udfe6 Bank is <b style="color:#F0605E">'+inr(S.short)+' short</b> of what this month still needs</span><button class="mini" data-act="gosave">See why</button></div>','border-color:rgba(240,96,94,.4);margin-bottom:12px');
  if(S.amt>=1000&&S.plansFirst)return card('<div class="m3kv" style="border:0;padding:0"><span>\ud83c\udfe6 <b style="color:#34C08F">'+inr(S.amt)+'</b> spare \u2014 can finish '+zaEsc(S.livePlans[0])+(S.livePlans.length>1?' +'+(S.livePlans.length-1):'')+(B.stale?' <span class="m3l">\u00b7 recount soon</span>':'')+'</span><button class="mini" data-act="gosave">Plans</button></div>','margin-bottom:12px');
  if(S.amt>=1000)return card('<div class="m3kv" style="border:0;padding:0"><span>\ud83c\udfe6 <b style="color:#34C08F">'+inr(S.amt)+'</b> truly spare in the bank'+(B.stale?' <span class="m3l">\u00b7 recount soon</span>':'')+'</span><button class="mini" data-act="gosave">Options</button></div>','margin-bottom:12px');
  return '';}

/* ---------- the one number: what's left today, and how it was worked out ---------- */
function tHero(M){var G=C.G,R=C.R,lim=M.limitToday,sp=M.spentToday,over=sp>lim+0.5,tc=over?R:G,left=lim-sp,t0=M.tomorrowFor(0),room=M.floor?M.floor.room:null;
  var rows='<div class="m3kv"><span>Today\u2019s share</span><b>'+inr(M.limitBase)+'</b></div>'+
    '<div class="m3kv"><span>\u2212 Savings</span><b>'+inr(M.poolToday)+'</b></div>'+
    (M.planExtra>0?'<div class="m3kv"><span>\u2212 Crucial plans</span><b>'+inr(M.planExtra)+'</b></div>':'')+
    '<div class="m3kv tot"><span>= Spend today</span><b style="color:#E6EAF2">'+inr(lim)+'</b></div>';
  var tip=t0.newMonth?'Last day of the month \u2014 tomorrow starts fresh.':
    over?'Tomorrow drops to <b>'+inr(t0.allow)+'</b>. What was extra and how to fix it is just below.':
    (room!=null&&room<left-0.5)?'Spend at most <b>'+inr(room)+'</b> more and tomorrow stays at '+inr(M.spendFloor)+' or more.':
    'Tomorrow: <b>'+inr(t0.allow)+'</b> if you spend nothing more today.';
  var bulk=M.bulkToday&&M.bulkToday.length?'<div class="m3l" style="margin-top:6px">'+M.bulkToday.map(function(b){return icon(b.t.cat)+' '+zaEsc(b.t.cat)+' '+inr(b.t.amt)+(b.env?' paid from the envelope \u2014 today untouched'+(b.env.over?' \u00b7 '+inr(b.env.over)+' over the envelope':''):'');}).join(' \u00b7 ')+'</div>':'';
  return card('<div class="hero2"><div>'+ring(lim?sp/lim:1,tc,inr(sp),'of '+inr(lim),116)+'</div><div class="hero2r"><div class="hero2n" style="color:'+tc+'">'+inr(over?sp-lim:left)+'</div><div class="m3l" style="margin-bottom:4px">'+(over?'over today':'left today')+'</div>'+rows+'</div></div>'+
    '<div class="m3l tipline">'+tip+'</div>'+bulk,'background:linear-gradient(135deg,'+(over?'rgba(240,96,94,.16)':'rgba(52,192,143,.16)')+',#131A28 60%);margin-bottom:12px');}

/* ---------- already over today: what was extra, and the rule for tomorrow ---------- */
function tOverToday(M){var over=M.spentToday-M.limitToday;if(over<0.5)return '';
  var rep=M.dayReport(M.today),top=rep.filter(function(c){return c.extra>=50;}).slice(0,2),fx=M.fixFor(over,rep,M.tomorrowFor(0),'Tomorrow');
  return card(hd('\u26a0\ufe0f Over today by '+inr(over))+extraRows(top)+fixBox('Fix it tomorrow',fx),'border-color:rgba(240,96,94,.45);margin-bottom:12px');}
function extraRows(top){return top.map(function(c){return '<div class="m3kv"><span>'+icon(c.cat)+' '+zaEsc(c.cat)+' <span class="m3l">'+inr(c.amt)+' vs usual '+inr(c.usual)+(c.top&&c.top.payee?' \u00b7 biggest '+zaEsc(c.top.payee)+' '+inr(c.top.amt):'')+'</span></span><b style="color:#F0605E">+'+inr(c.extra)+'</b></div>';}).join('');}
function fixBox(title,lines,cls){if(!lines||!lines.length)return '';return '<div class="fixbox'+(cls?' '+cls:'')+'"><b>'+title+'</b>'+lines.map(function(f){return '<div>\u2192 '+zaEsc(f)+'</div>';}).join('')+'</div>';}

/* ---------- spending floor heads-up: why it dropped, and the ways back ---------- */
function tFloorAlert(M){var f=M.floor;if(!f||!f.risk)return '';
  var title=f.todayLow?'Today is below your '+inr(M.spendFloor)+' floor':'Tomorrow drops to '+inr(f.tmr.allow)+' \u2014 under your '+inr(M.spendFloor)+' floor';
  return card(hd('\u26a0\ufe0f '+title)+(f.why.length?'<div class="addlab" style="margin-top:2px">Why</div>'+f.why.map(function(w){return '<div class="m3l bl">\u2022 '+zaEsc(w)+'</div>';}).join(''):'')+fixBox('Bring it back',f.ways,'warn'),'border-color:rgba(226,162,59,.55);margin-bottom:12px');}

/* ---------- yesterday: over → what was extra + today's fix; under → it goes to savings today ---------- */
function tReview(M){var r=M.review;if(!r||(!r.spent&&!r.allow))return '';var yd=WD[r.d.getDay()]+' '+dl(r.d);
  if(r.over>=1){var top=r.rep.filter(function(c){return c.extra>=50;}).slice(0,2);
    return card(hd('Yesterday \u00b7 '+yd,'<b style="color:#F0605E">'+inr(r.over)+' over</b>')+'<div class="m3l" style="margin-bottom:6px">Spent '+inr(r.spent)+' of '+inr(r.allow)+'. Today\u2019s share is smaller to make up for it.</div>'+extraRows(top)+fixBox('Fix it today',r.fix),'border-color:rgba(240,96,94,.35);margin-bottom:12px');}
  var dest=M.plansCalc.filter(function(p){return p.sweep>0;}).map(function(p){return p.name;});
  return card('<div class="m3kv" style="border:0;padding:0"><span>\u2713 <b>Yesterday</b> <span class="m3l">\u00b7 '+yd+' \u00b7 spent '+inr(r.spent)+' of '+inr(r.allow)+'</span></span><b style="color:#34C08F">'+(r.under>=1?inr(r.under)+' unspent':'on target')+'</b></div>'+
    (M.leftover>0?'<div class="m3l" style="margin-top:6px">'+inr(M.leftover)+' you didn\u2019t spend is in today\u2019s send \u2192 '+zaEsc(dest.length?dest.join(', '):'the pot')+'.</div>':''),'margin-bottom:12px');}

/* ---------- a crucial plan that can't be ready in time ---------- */
function tPlanAlert(M){var bad=M.plansCalc.filter(function(p){return p.priority==='Crucial'&&!p.paused&&p.short>0.5;});if(!bad.length)return '';
  return card(bad.map(function(p){var i=planIndex(p);
    return '<div class="palert"><b>\ud83d\uddd3 '+zaEsc(p.name)+' will be '+inr(p.short)+' short on '+dl(p.due)+'</b>'+
      '<div class="m3l" style="margin-top:4px;line-height:1.5">'+inr(p.saved)+' of '+inr(p.amt)+' saved. '+inr(p.daily)+'/day is what fits without going under your '+inr(M.spendFloor)+' floor'+(p.finish?' \u2014 at this pace it\u2019s fully saved around '+dl(p.finish):'')+'.</div>'+
      '<div class="m3l" style="margin-top:4px">Move the date, lower the amount, or top it up from the free pot ('+inr(potFree(M))+').</div>'+
      (i>=0?'<button class="mini" data-potmove="'+i+'" style="margin:8px 6px 0 0">\ud83d\udcb0 Move from pot</button><button class="mini" data-planedit="'+i+'" style="margin:8px 0 0">Change date or amount</button>':'')+'</div>';}).join(''),'border-color:rgba(240,96,94,.45);margin-bottom:12px');}

/* ---------- today's send: one amount, split between plans and the pot ---------- */
/* ONE transfer into ONE pot. Plans don't get their own transfer \u2014 part of the pot is simply set aside for them. */
function tSendCard(M){var G=C.G,potT=Math.max(1,M.lockedM),done=M.pushToday<=0,rows='',notes=[],forPlans=M.plansCalc.filter(function(p){return p.toSave>0;});
  if(forPlans.length){rows+='<div class="m3l" style="margin:2px 0 2px">Inside the pot, set aside for</div>';
    forPlans.forEach(function(p){rows+='<div class="m3kv"><span>'+zaEsc(p.name)+' <span class="m3tg" style="'+tgS(PRI_TAG[p.priority]||'n')+'">'+p.priority+'</span></span><b>'+inr(p.toSave)+'</b></div>';});
    if(M.potLeftToday>0)rows+='<div class="m3kv"><span>Free savings</span><b>'+inr(M.potLeftToday)+'</b></div>';}
  if(M.leftover>0)notes.push('includes '+inr(M.leftover)+' you didn\u2019t spend earlier');
  if(M.poolToday<M.lockedDailyWant)notes.push('smaller than your usual '+inr(M.lockedDailyWant)+' so you keep '+inr(M.spendFloor)+' to spend');
  var right=done?(M.potToday>0?'<div class="hero2n" style="color:'+G+';font-size:26px">\u2713 '+inr(M.potToday)+'</div><div class="m3l">saved today. See you tomorrow.</div>':'<div class="m3l">Nothing to send today.</div>'):
    '<div class="hero2n" style="color:'+G+';font-size:30px">'+inr(M.pushToday)+'</div><div class="m3l" style="margin-bottom:4px">one transfer to your pot today</div>'+rows;
  return card(hd('\ud83d\udcb0 Save today',M.streakPot?'\ud83d\udd25 '+M.streakPot+' day'+(M.streakPot>1?'s':'')+' in a row':'')+
    '<div class="send"><div>'+jar(M.potM/potT,inr(M.potM),96)+'</div><div class="sendr">'+right+'</div></div>'+
    (done?'':(notes.length?'<div class="m3l" style="margin-top:8px">'+notes.join(' \u00b7 ')+'</div>':'')+'<button class="big" data-act="pushed">\u2713 I\u2019ve sent '+inr(M.pushToday)+'</button>')+
    '<div class="m3l" style="margin-top:8px">Pot '+inr(M.potBal)+' in total'+(M.potHeld>0?' ('+inr(Math.min(M.potHeld,Math.max(0,M.potBal)))+' set aside for plans)':'')+' \u00b7 '+inr(M.potM)+' added this month of your '+inr(M.lockedM)+' target. At least '+inr(M.saveMin)+' is saved every day.</div>','margin-bottom:12px');}

/* ---------- caps only when they need attention (full list is on Month) ---------- */
function tCapAlert(M){var c=M.capList.filter(function(x){return x.state!=='ok'&&M.bulkCats.indexOf(x.name.toLowerCase())<0;});if(!c.length)return '';
  return card(hd('\ud83d\udea7 Category caps')+c.map(function(x){return '<div class="m3kv"><span>'+icon(x.name)+' '+zaEsc(x.name)+'</span><b style="color:'+(x.state==='stop'?'#F0605E':'#E2A23B')+'">'+(x.state==='stop'?'\u26d4 closed \u00b7 '+inr(-x.left)+' over':inr(x.left)+' left this month')+'</b></div>';}).join(''),'margin-bottom:12px');}

/* ---------- payments that still need a category ---------- */
function tFixCats(M){var ci=di('Category'),ai=di('Amount'),pi=di('Payee'),si=di('Raw SMS'),ti=di('Timestamp'),fix=[],rules=APP.raw.app.rules||{};
  if(ci>=0)APP.raw.rows.forEach(function(r,k){var d=zaParseDate(r[ti]);if(!d||d<M.mStart)return;var sms=si>=0?r[si]:'';if(rules[String(r[pi]||'').toLowerCase()]||M.tx.some(function(t){return t.commit&&t.payee===(r[pi]||'')&&+t.d===+d;}))return;if(r[ci]||/units at NAV/i.test(sms)||(/\b(credited|received)\b/i.test(sms)&&!/\b(debited|deducted|spent|paid)\b/i.test(sms))||/indian clearing|nach/i.test((r[pi]||'')+' '+sms))return;fix.push({k:k,num:APP.raw.nums[k],payee:r[pi]||'Payment',amt:r[ai],d:d});});
  if(!fix.length)return '';
  return card(hd('\u26a0\ufe0f '+fix.length+' payment'+(fix.length>1?'s need':' needs')+' a category')+fix.slice(0,3).map(function(f){return '<div style="padding:6px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0"><span>'+zaEsc(f.payee)+' \u00b7 '+dl(f.d)+'</span><b>'+inr(+f.amt)+'</b></div><div>'+cats(M).slice(0,6).map(function(c){return chip(icon(c)+' '+c,'data-fix="'+f.num+'" data-cat="'+zaEsc(c)+'" data-payee="'+zaEsc(f.payee)+'"');}).join('')+'</div></div>';}).join('')+'<div class="m3l">The app remembers your choice for this payee next time.</div>','border-color:rgba(226,162,59,.5);margin-bottom:12px');}

/* ---------- small, last-on-the-page salary check: only from payday (last working day) for next month ---------- */
function tSalaryNudge(M){var t=M.today,pay=lastWorkingDay(t.getFullYear(),t.getMonth());if(t<new Date(pay.getFullYear(),pay.getMonth(),pay.getDate()))return '';
  var nk=mk(new Date(t.getFullYear(),t.getMonth()+1,1)),sal=APP.raw.app.salaries||{};if(sal[nk]!=null)return '';
  return card('<div class="m3l" style="margin-bottom:6px">\ud83d\udcb5 Payday ('+WD[pay.getDay()]+' '+pay.getDate()+' '+MN[pay.getMonth()]+') \u00b7 salary for <b>'+mkLabel(nk)+'</b>. Skip if it\u2019s the same \u2014 last amount carries forward.</div><div class="inrow"><input id="salIn" inputmode="numeric" class="inp" value="'+Math.round(M.salary)+'"/><button class="mini" data-act="salok" data-mk="'+nk+'" style="padding:10px 14px">Save</button></div>','margin-top:12px');}

/* ---------- envelopes: bulk buys (fuel) paid from a monthly amount, never from the daily limit ---------- */
function tEnvelopes(M,compact){if(!(M.envelopes||[]).length)return '';
  var rows=M.envelopes.map(function(e){var f=e.monthly?Math.min(1,e.spent/e.monthly):0,col=e.over?'#F0605E':f>=0.8?'#E2A23B':catCol(e.name),dLeft=M.dim-M.dayNo+1,pace=e.spent/Math.max(1,M.dayNo)*M.dim;
    var msg=e.over?inr(e.over)+' over \u2014 the extra came out of your daily limit':e.left<1?'Used up \u2014 the next fill-up cuts your daily limit':inr(e.left)+' left for '+dLeft+' days'+(pace>e.monthly*1.1&&M.dayNo>=7?' \u00b7 pace ends near '+inr(pace):'');
    return '<div style="margin:'+(compact?'6px':'10px')+' 0"><div style="display:flex;justify-content:space-between;font-size:14px"><span>'+icon(e.name)+' '+zaEsc(e.name)+'</span><b>'+inr(e.spent)+' <span class="m3l">/ '+inr(e.monthly)+'</span></b></div>'+
      '<div class="pbar"><i style="width:'+(f*100).toFixed(1)+'%;background:'+col+'"></i></div>'+
      '<div class="m3l" style="color:'+(e.over?'#F0605E':'')+'">'+msg+(e.last&&!compact?' \u00b7 last '+e.last.d.getDate()+' '+MN[e.last.d.getMonth()]:'')+'</div></div>';}).join('');
  return card(hd('\u2709\ufe0f Envelopes \u00b7 '+MN[M.today.getMonth()])+rows+(compact?'':'<div class="m3l" style="margin-top:6px">Set aside every month, like an auto-debit. A fill-up comes out of here, not today\u2019s limit. Change the amount in Category caps.</div>'),'margin-bottom:12px');}
