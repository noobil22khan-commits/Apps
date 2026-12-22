/* My Money · Today tab (v20)
 * One number. Under it, three one-line strips that open for detail: Yesterday · Plans · Envelopes.
 * Then today's send, and only the things that need you. Everything else lives in Month / Save / You. */
function tToday(M){var h='<div class="m3z">Today<small>'+WD[M.today.getDay()]+' '+dl(M.today)+(M.emerg?' \u00b7 <span style="color:#E2A23B">emergency mode</span>':'')+'</small></div>';
  h+=tHero(M)+tRealism(M)+tRulesToday(M)+card(tStripYesterday(M)+tStripPlans(M)+tStripEnvelopes(M)+tStripBank(M),'margin-bottom:12px;padding:4px 14px')+tSendCard(M)+tFixCats(M)+tSalaryNudge(M);
  return h;}

/* ---------- small shared pieces ---------- */
function kv(l,v,st){return '<div class="m3kv"><span>'+l+'</span><b'+(st?' style="'+st+'"':'')+'>'+v+'</b></div>';}
function strip(id,icon,title,value,body,col){return '<details class="strip" id="'+id+'"><summary><span class="sic">'+icon+'</span><span class="stt">'+title+'</span><b'+(col?' style="color:'+col+'"':'')+'>'+value+'</b></summary><div class="sbody">'+body+'</div></details>';}
function extraRows(top){return top.map(function(c){return kv(icon(c.cat)+' '+zaEsc(c.cat)+' <span class="m3l">'+inr(c.amt)+' vs usual '+inr(c.usual)+'</span>','+'+inr(c.extra),'color:#F0605E');}).join('');}
function fixBox(title,lines,cls){if(!lines||!lines.length)return '';return '<div class="fixbox'+(cls?' '+cls:'')+'"><b>'+title+'</b>'+lines.map(function(f){return '<div>\u2192 '+zaEsc(f)+'</div>';}).join('')+'</div>';}
function paybackTxt(over,M){return over>M.payCut?inr(over/M.payDays)+' a day for '+M.payDays+' days':'all of it tomorrow';}

/* ---------- the one number ---------- */
function tHero(M){var G=C.G,R=C.R,lim=M.limitToday,sp=M.spentToday,over=sp-lim,isOver=over>0.5,tc=isOver?R:G,t0=M.tomorrowFor(0);
  var line=isOver?'<b style="color:'+R+'">'+inr(over)+' over</b> \u2014 comes back '+paybackTxt(over,M)+'. Tomorrow: <b>'+inr(t0.allow)+'</b>':
    '<b>'+inr(lim-sp)+'</b> left \u00b7 whatever you don\u2019t spend goes to your pot tomorrow';
  var how=howWorked(M);
  var extra='';if(isOver){var rep=M.dayReport(M.today).filter(function(c){return c.extra>=50;}).slice(0,2);if(rep.length)extra='<div class="addlab" style="margin-top:10px">What was extra</div>'+extraRows(rep);}
  return card('<div class="hero3"><div>'+ring(lim?Math.min(1,sp/lim):(sp?1:0),tc,inr(sp),'spent',108)+'</div><div class="hero3r"><div class="m3l">Spend today</div><div class="hero2n" style="color:'+(isOver?R:'#E6EAF2')+'">'+inr(lim)+'</div></div></div>'+
    '<div class="m3l tipline">'+line+'</div><details class="more" id="heroHow"><summary>How every number is worked out</summary>'+how+extra+'</details>',
    'background:linear-gradient(135deg,'+(isOver?'rgba(240,96,94,.16)':'rgba(52,192,143,.14)')+',#131A28 60%);margin-bottom:12px');}

/* ---------- realism check: a crucial plan's daily amount is more than you've been saving ---------- */
function tRealism(M){var p=M.plansCalc.filter(function(x){return x.realism&&x.realism.ask;})[0];if(!p)return '';var i=planIndex(p);if(i<0)return '';
  return card('<div class="m3h" style="margin-bottom:4px"><span>\ud83d\uddd3 Is '+zaEsc(p.name)+' realistic?</span></div>'+
    '<div class="m3l" style="line-height:1.5">It needs <b style="color:#E6EAF2">'+inr(p.daily)+'/day</b> until '+dl(p.due)+'. You\u2019ve been saving about '+inr(p.realism.avg)+'/day.</div>'+
    '<div class="choice">'+
      '<button class="mini" data-real="'+i+'" data-v="lower">Lower the amount</button>'+
      '<button class="mini" data-real="'+i+'" data-v="push">Push the date</button>'+
      '<button class="mini" data-real="'+i+'" data-v="borrow">Borrow from the backup</button>'+
      '<button class="mini ghosty" data-real="'+i+'" data-v="keep">Keep it, I\u2019ll manage</button></div>'+
    '<div class="m3l" style="margin-top:6px">Borrowing dips into your '+inr(M.backupFloor)+' bank backup. It\u2019s refilled from your daily number afterwards, in as few days as your day can carry (14 at most).</div>',
    'border-color:rgba(226,162,59,.5);margin-bottom:12px');}

/* ---------- strip 1 · yesterday ---------- */
function tStripYesterday(M){var r=M.review;if(!r||(!r.spent&&!r.allow))return '';var yd=WD[r.d.getDay()]+' '+dl(r.d);
  if(r.over>=1){var top=r.rep.filter(function(c){return c.extra>=50;}).slice(0,2);
    return strip('stY','\u26a0\ufe0f','Yesterday',inr(r.over)+' over',
      '<div class="m3l">'+yd+' \u00b7 spent '+inr(r.spent)+' of '+inr(r.allow)+'. It comes back '+(r.spread?inr(r.per)+' a day for '+r.days+' days':'today, in full')+'.</div>'+extraRows(top)+fixBox('Today',r.fix),'#F0605E');}
  return strip('stY','\u2713','Yesterday',r.under>=1?'Saved '+inr(r.under):'On target',
    '<div class="m3l">'+yd+' \u00b7 spent '+inr(r.spent)+' of '+inr(r.allow)+'.'+(M.leftover>0?' The '+inr(M.leftover)+' you didn\u2019t spend is in today\u2019s send to the pot.':'')+'</div>','#34C08F');}

/* ---------- strip 2 · plans ---------- */
function tStripPlans(M){var live=M.plansCalc.filter(function(p){return !p.paused&&p.left>0.5;}),first=live.filter(function(p){return p.priority==='Crucial';})[0]||live[0];
  if(!M.plansCalc.length)return strip('stP','\ud83d\uddd2','Plans','None','<div class="m3l">Add one on the Save tab when something big is coming.</div>');
  var val=first?zaEsc(first.name)+' '+kk(first.saved)+' / '+kk(first.amt):'All saved \u2713';
  var body=M.plansCalc.map(function(p){var pr=p.amt?Math.min(1,p.saved/p.amt):0,col=p.overdue?'#F0605E':p.left<0.5?'#34C08F':p.priority==='Crucial'?'#5AA2EE':'#8A93A6';
    var sub=p.paused?'Paused':p.left<0.5?'Fully saved':p.overdue?'Date passed':p.priority==='Crucial'?inr(p.daily)+'/day until '+dl(p.due):'about '+inr(p.hint)+'/day would get it there';
    return '<div style="margin:8px 0"><div class="m3kv" style="border:0;padding:0"><span>'+zaEsc(p.name)+' <span class="m3l">\u00b7 '+p.priority+'</span></span><b>'+inr(p.saved)+' <span class="m3l">/ '+inr(p.amt)+'</span></b></div><div class="pbar"><i style="width:'+(pr*100).toFixed(0)+'%;background:'+col+'"></i></div><div class="m3l">'+sub+'</div></div>';}).join('')+
    '<button class="ghost" data-act="gosave" style="margin-top:4px">Manage plans</button>';
  return strip('stP','\ud83d\uddd2','Plans',val,body,first&&first.priority==='Crucial'?'#5AA2EE':'');}

/* ---------- strip 3 · envelopes ---------- */
function envRows(M,compact){return (M.envelopes||[]).map(function(e){var f=e.monthly?Math.min(1,e.spent/e.monthly):(e.spent?1:0),col=e.over?'#F0605E':f>=0.8?'#E2A23B':e.key==='big'?'#9C95F0':catCol(e.name);
  var msg=e.over?inr(e.over)+' over \u2014 the extra came out of your daily number':e.left<1?'Used up \u2014 the next one comes out of your daily number':inr(e.left)+' left for '+M.dLeftM+' days';
  return '<div style="margin:8px 0"><div class="m3kv" style="border:0;padding:0"><span>'+(e.key==='big'?'\ud83d\udce6':icon(e.name))+' '+zaEsc(e.name)+(e.key==='big'?' <span class="m3l">\u00b7 single spends of '+inr(e.min)+'+</span>':'')+'</span><b>'+inr(e.spent)+' <span class="m3l">/ '+inr(e.monthly)+'</span></b></div>'+
    '<div class="pbar"><i style="width:'+(f*100).toFixed(1)+'%;background:'+col+'"></i></div><div class="m3l" style="'+(e.over?'color:#F0605E':'')+'">'+msg+(!compact&&e.last?' \u00b7 last '+dl(e.last.d):'')+'</div></div>';}).join('');}
function tStripEnvelopes(M){if(!(M.envelopes||[]).length)return '';
  var val=M.envelopes.map(function(e){return (e.key==='big'?'\ud83d\udce6':icon(e.name))+' '+kk(e.left);}).join(' \u00b7 '),bad=M.envelopes.some(function(e){return e.over>0;});
  return strip('stE','\u2709\ufe0f','Envelopes',val,envRows(M,true)+'<div class="m3l">Paid from money set aside each month, so they don\u2019t touch today\u2019s number. Change the sizes on Month \u2192 Budget.</div>',bad?'#F0605E':'');}

/* ---------- today's send: pot (+ emergency-fund refill) ---------- */
function tSendCard(M){var G=C.G,done=M.pushToday<=0;
  var parts=(M.leftover>0?kv('Unspent yesterday',inr(M.leftover)):'')+M.plansCalc.filter(function(p){return p.daily>0;}).map(function(p){return kv(zaEsc(p.name),inr(p.daily));}).join('')+
    (M.potRowsToday>0&&M.potLeftToday>0?kv('Already sent','\u2212'+inr(M.potRowsToday).slice(1)):'');
  var right=done?(M.potToday>0?'<div class="hero2n" style="color:'+G+';font-size:26px">\u2713 '+inr(M.potToday)+'</div><div class="m3l">sent today</div>':'<div class="hero2n" style="font-size:22px;color:rgba(230,234,242,.55)">Nothing today</div><div class="m3l">Spend less than today\u2019s number and it\u2019s saved tomorrow.</div>'):
    '<div class="hero2n" style="color:'+G+';font-size:30px">'+inr(M.pushToday)+'</div><div class="m3l">to send today</div>';
  return card(hd('\ud83d\udcb0 Save today',M.streakPot?'\ud83d\udd25 '+M.streakPot+' day'+(M.streakPot>1?'s':''):'')+
    '<div class="send"><div>'+jar(Math.min(1,M.potM/Math.max(1,M.potM+M.plansCalc.reduce(function(a,p){return a+(p.paused?0:p.left);},0)||1)),kk(M.potBal),92)+'</div><div class="sendr">'+right+'</div></div>'+
    (done?'':(parts?'<details class="more" id="sendHow"><summary>What\u2019s in it</summary>'+parts+'</details>':'')+'<button class="big" data-act="pushed">\u2713 I\u2019ve sent '+inr(M.pushToday)+'</button>')+
    '<div class="m3l" style="margin-top:8px">Pot '+inr(M.potBal)+(M.refillToday>0?' \u00b7 backup refill '+inr(M.refillToday)+' stays in the bank today':'')+'</div>','margin-bottom:12px');}

/* ---------- payments that still need a category ---------- */
function tFixCats(M){var ci=di('Category'),ai=di('Amount'),pi=di('Payee'),si=di('Raw SMS'),ti=di('Timestamp'),fix=[],rules=APP.raw.app.rules||{};
  if(ci>=0)APP.raw.rows.forEach(function(r,k){var d=zaParseDate(r[ti]);if(!d||d<M.mStart)return;var sms=si>=0?r[si]:'';if(rules[String(r[pi]||'').toLowerCase()]||M.tx.some(function(t){return t.commit&&t.payee===(r[pi]||'')&&+t.d===+d;}))return;if(r[ci]||/units at NAV/i.test(sms)||(/\b(credited|received)\b/i.test(sms)&&!/\b(debited|deducted|spent|paid)\b/i.test(sms))||/indian clearing|nach/i.test((r[pi]||'')+' '+sms))return;fix.push({k:k,num:APP.raw.nums[k],payee:r[pi]||'Payment',amt:r[ai],d:d});});
  if(!fix.length)return '';
  return card(hd('\u26a0\ufe0f '+fix.length+' payment'+(fix.length>1?'s need':' needs')+' a category')+fix.slice(0,3).map(function(f){return '<div style="padding:6px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0"><span>'+zaEsc(f.payee)+' \u00b7 '+dl(f.d)+'</span><b>'+inr(+f.amt)+'</b></div><div class="hscroll" data-scroll-x>'+cats(M).slice(0,6).map(function(c){return chip(icon(c)+' '+c,'data-fix="'+f.num+'" data-cat="'+zaEsc(c)+'" data-payee="'+zaEsc(f.payee)+'"');}).join('')+'</div></div>';}).join('')+'<div class="m3l">Remembered for this payee next time.</div>','border-color:rgba(226,162,59,.5);margin-bottom:12px');}

/* ---------- payday note, last on the page: only from the last working day, for next month ---------- */
function tSalaryNudge(M){var t=M.today,pay=lastWorkingDay(t.getFullYear(),t.getMonth());if(t<new Date(pay.getFullYear(),pay.getMonth(),pay.getDate()))return '';
  var nk=mk(new Date(t.getFullYear(),t.getMonth()+1,1)),sal=APP.raw.app.salaries||{};if(sal[nk]!=null)return '';
  return card('<div class="m3l" style="margin-bottom:6px">\ud83d\udcb5 Payday \u00b7 salary for <b>'+mkLabel(nk)+'</b>. Skip if it\u2019s the same.</div><div class="inrow"><input id="salIn" inputmode="numeric" class="inp" value="'+Math.round(M.salary)+'"/><button class="mini" data-act="salok" data-mk="'+nk+'" style="padding:10px 14px">Save</button></div>','margin-top:12px');}

/* ---------- envelopes card (Month → Budget): bars + the Big spends size slider ---------- */
function tEnvelopes(M){if(!(M.envelopes||[]).length)return '';var big=M.envelopes.filter(function(e){return e.key==='big';})[0],mx=Math.max(1000,Math.round(M.leftoverM/100)*100);
  var sl=big?'<div class="sl" style="margin-top:12px"><div class="sll"><span>Big spends each month</span><b id="bgV">'+inr(big.monthly)+'</b></div>'+
    '<input id="bgR" type="range" min="0" max="'+mx+'" step="100" value="'+Math.round(big.monthly)+'" aria-label="Big spends envelope"/>'+
    '<div class="svo" id="bgO">'+bigOut(M,big.monthly)+'</div>'+
    '<div class="m3l" style="margin-top:6px">Ideal for you: '+inr(big.ideal)+(big.avg?' (your 3-month average, capped at 25% of the '+inr(M.leftoverM)+' left after fixed costs)':' (15% of the '+inr(M.leftoverM)+' left after fixed costs)')+'.</div>'+
    '<div class="inrow" style="margin-top:8px"><button class="big" data-act="bigsave" style="margin:0">Save</button>'+(big.auto?'':'<button class="ghost" data-act="bigauto" style="margin:0">Use ideal</button>')+'</div></div>':'';
  return card(hd('\u2709\ufe0f Envelopes \u00b7 '+MN[M.today.getMonth()])+envRows(M,false)+sl,'margin-bottom:12px');}
function bigOut(M,v){var big=M.envelopes.filter(function(e){return e.key==='big';})[0]||{monthly:0},db=Math.max(0,M.dayBudget+big.monthly-v);
  return '<div><span class="m3l">Envelope</span><b>'+inr(v)+'</b></div><div><span class="m3l">Daily share</span><b>'+inr(db/M.dim)+'</b></div><div><span class="m3l">Of leftover</span><b>'+Math.round(v/Math.max(1,M.leftoverM)*100)+'%</b></div>';}

/* ---------- strip 4 · bank: now → after the filed claims come in ---------- */
function tStripBank(M){var B=M.bank;if(!B.set)return strip('stB','\ud83c\udfe6','Bank','Add balance','<div class="m3l">Type your HDFC balance on the Save tab. The app keeps it updated from your SMS.</div><button class="ghost" data-act="gosave" style="margin-top:6px">Set it</button>');
  var val=inr(B.now)+(M.claimFiled?' \u2192 '+inr(B.after):''),col=B.below>0?'#E2A23B':'';
  var body=kv('In HDFC now',inr(B.now))+kv('Backup kept aside',inr(M.backupFloor))+
    (B.below>0?kv('Below the backup by',inr(B.below),'color:#E2A23B'):kv('Above the backup',inr(B.usable),'color:#34C08F'))+
    (M.claimFiled?kv('+ Filed claims coming back',inr(M.claimFiled))+'<div class="m3kv tot"><span>= After reimbursement</span><b>'+inr(B.after)+'</b></div>'+
      '<div class="m3l" style="margin-top:4px">'+(B.afterBelow>0?'Still '+inr(B.afterBelow)+' under the backup after that.':'That brings the backup back to '+inr(M.backupFloor)+' with '+inr(B.after-M.backupFloor)+' to spare.')+' Your daily number only rises once you mark a claim received.</div>':'')+
    (M.claimToFile?'<div class="m3l" style="margin-top:4px">'+inr(M.claimToFile)+' not filed yet \u2014 not counted.</div>':'')+
    (M.efOwed>0?kv('Backup still being refilled',inr(M.efOwed)):'')+
    '<button class="ghost" data-act="goclaims" style="margin-top:6px">Claims</button>';
  return strip('stB','\ud83c\udfe6','Bank',val,body,col);}

/* ---------- the rules you follow from the advisor, as today's lines ---------- */
function tRulesToday(M){var fl=followOf(M).filter(function(r){return r.today;});if(!fl.length)return '';
  return card(hd('\ud83c\udfaf Your rules today','<span class="m3l">from the advisor</span>')+fl.map(function(r){return '<div class="m3kv"><span>'+r.today+'</span><b style="color:'+(r.hit?'#F0605E':'#34C08F')+'">'+(r.hit?'stop':'\u2713')+'</b></div>';}).join(''),'margin-bottom:12px');}

/* ---------- "How every number is worked out": salary → daily share → today → the last two weeks → the pot ---------- */
function howWorked(M){var neg=function(v){return '\u2212'+inr(v).slice(1);},sec=function(id,t,v,body,open){return '<details class="how2" id="'+id+'"'+(open?' open':'')+'><summary><span>'+t+'</span><b>'+v+'</b></summary><div class="h2b">'+body+'</div></details>';};
  /* 1 · salary to the daily share */
  var s1=kv('\ud83d\udcb5 Salary',inr(M.salary))+M.commits.map(function(c){return kv('\u2212 '+zaEsc(c.name)+' <span class="m3l">auto-debit, day '+c.day+'</span>',neg(c.amt));}).join('')+
    (M.subTot?kv('\u2212 Subscriptions <span class="m3l">'+M.subs.length+'</span>',neg(M.subTot)):'')+
    (M.emerg?kv('\u2212 Emergency mode cut',neg(Math.max(0,M.salary-M.committed-M.subTot)-M.budget)):'')+
    (M.envelopes||[]).map(function(e){return kv('\u2212 '+zaEsc(e.name)+' envelope <span class="m3l">'+(e.key==='big'?(e.auto?'ideal size':'your size'):(e.src==='avg'?'your 3-month average':e.src==='cap'?'your cap':'weekly limit'))+'</span>',neg(e.monthly));}).join('')+
    '<div class="m3kv tot"><span>= Daily money this month</span><b>'+inr(M.dayBudget)+'</b></div>'+kv('\u00f7 '+M.dim+' days','= '+inr(M.base)+' a day')+
    '<div class="m3l" style="margin-top:6px">Envelopes are set aside first, so a fill-up or a big order doesn\u2019t wreck one day \u2014 that\u2019s why the daily share is lower than salary \u00f7 days.</div>';
  /* 2 · today */
  var s2=kv('Daily share',inr(M.base))+(M.claimToday>0.5?kv('+ Claim received <span class="m3l">spread over the days</span>','+'+inr(M.claimToday).slice(1)):'')+
    (M.planToday?(M.sim[14].plans||[]).map(function(x){return kv('\u2212 '+zaEsc(x.name)+' <span class="m3l">crucial plan</span>',neg(x.amt));}).join(''):'')+
    (M.refillToday?kv('\u2212 Backup refill <span class="m3l">stays in the bank</span>',neg(M.refillToday)):'')+
    (M.payToday>0.5?kv('\u2212 Paying back overspend',neg(M.payToday)):'')+'<div class="m3kv tot"><span>= Spend today</span><b>'+inr(M.limitToday)+'</b></div>'+
    (M.owedAfter>0.5?'<div class="m3l" style="margin-top:4px">Still to pay back after today: '+inr(M.owedAfter)+'</div>':'')+
    (M.bulkToday.length?'<div class="m3l" style="margin-top:4px">'+M.bulkToday.map(function(b){return icon(b.t.cat)+' '+zaEsc(b.t.payee||b.t.cat)+' '+inr(b.t.amt)+' from '+(b.env?b.env.name:'an envelope');}).join(' \u00b7 ')+' \u2014 not counted here.</div>':'');
  /* 3 · the last 14 days, the same rule every day */
  var rows=M.sim.slice(0,15).filter(function(r){return r.sp!=null;}).reverse().map(function(r){var t=+r.d===+M.today;
    var res=t?(r.sp>r.share+0.5?'<span style="color:#F0605E">'+inr(r.sp-r.share)+' over</span>':inr(Math.max(0,r.share-r.sp))+' left'):r.over>0.5?'<span style="color:#F0605E">'+inr(r.over)+' over</span>':'<span style="color:#34C08F">'+inr(r.left)+' \u2192 pot</span>';
    var why=[];if(r.plan)why.push('plan '+inr(r.plan));if(r.refill)why.push('refill '+inr(r.refill));if(r.pay>0.5)why.push('payback '+inr(r.pay));if(r.claim>0.5)why.push('+claim '+inr(r.claim));
    return '<tr'+(t?' class="now"':'')+'><td>'+WD[r.d.getDay()]+' '+r.d.getDate()+(why.length?'<div class="m3l">'+why.join(' \u00b7 ')+'</div>':'')+'</td><td>'+inr(r.share)+'</td><td>'+inr(r.sp)+'</td><td>'+res+'</td></tr>';}).join('');
  var s3='<div class="m3l" style="margin-bottom:6px">Each day: share \u2212 plans \u2212 refill \u2212 payback = number. Spend under it and the rest goes to the pot next morning; over it and it comes back off the next day'+(M.payCut?' (more than '+inr(M.payCut)+': evenly over '+M.payDays+' days)':'')+'.</div>'+
    '<table class="m3tb"><tr><th>Day</th><th>Number</th><th>Spent</th><th>Result</th></tr>'+rows+'</table>';
  /* 4 · the pot this month */
  var led=(M.potLedger||[]).filter(function(x){return x.in||x.out;}),s4=kv('Pot on the 1st',inr(M.potMonthStart))+
    (led.length?led.map(function(x){return kv(WD[x.d.getDay()]+' '+x.d.getDate()+' <span class="m3l">'+(x.in?'+'+inr(x.in).slice(1)+' sent':'')+(x.out?' \u2212'+inr(x.out).slice(1)+' used':'')+'</span>',inr(x.bal));}).join(''):'<div class="m3l">Nothing in or out yet this month.</div>')+
    '<div class="m3kv tot"><span>= Pot now</span><b>'+inr(M.potBal)+'</b></div>'+
    '<div class="m3l" style="margin-top:4px">What goes in: yesterday\u2019s unspent money + today\u2019s crucial-plan amounts, sent as one transfer. What comes out: plans you buy, and the pot part of a one-off.</div>';
  return '<div class="howw">'+sec('hw1','1 \u00b7 Salary \u2192 daily share',inr(M.base)+'/day',s1)+sec('hw2','2 \u00b7 Today\u2019s number',inr(M.limitToday),s2,true)+
    sec('hw3','3 \u00b7 The last two weeks','',s3)+sec('hw4','4 \u00b7 Your pot this month',inr(M.potBal),s4)+'</div>';}
