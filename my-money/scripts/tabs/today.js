/* My Money · Today tab (v20)
 * One number. Under it, three one-line strips that open for detail: Yesterday · Plans · Envelopes.
 * Then today's send, and only the things that need you. Everything else lives in Month / Save / You. */
function tToday(M){var h='<div class="m3z">Today<small>'+WD[M.today.getDay()]+' '+dl(M.today)+(M.emerg?' \u00b7 <span style="color:#E2A23B">emergency mode</span>':'')+'</small></div>';
  h+=tHero(M)+tRealism(M)+card(tStripYesterday(M)+tStripPlans(M)+tStripEnvelopes(M),'margin-bottom:12px;padding:4px 14px')+tSendCard(M)+tFixCats(M)+tSalaryNudge(M);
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
  var how=kv('Daily share',inr(M.limitBase))+(M.planToday?kv('\u2212 Crucial plans','\u2212'+inr(M.planToday).slice(1)):'')+(M.refillToday?kv('\u2212 Emergency fund refill','\u2212'+inr(M.refillToday).slice(1)):'')+
    (M.payToday>0.5?kv('\u2212 Paying back overspend','\u2212'+inr(M.payToday).slice(1)):'')+'<div class="m3kv tot"><span>= Spend today</span><b>'+inr(lim)+'</b></div>'+
    (M.owedAfter>0.5?'<div class="m3l" style="margin-top:6px">Still to pay back after today: '+inr(M.owedAfter)+'</div>':'')+
    (M.bulkToday.length?'<div class="m3l" style="margin-top:6px">'+M.bulkToday.map(function(b){return icon(b.t.cat)+' '+zaEsc(b.t.payee||b.t.cat)+' '+inr(b.t.amt)+' from '+(b.env?b.env.name:'an envelope');}).join(' \u00b7 ')+' \u2014 not counted here</div>':'');
  var extra='';if(isOver){var rep=M.dayReport(M.today).filter(function(c){return c.extra>=50;}).slice(0,2);if(rep.length)extra='<div class="addlab" style="margin-top:10px">What was extra</div>'+extraRows(rep);}
  return card('<div class="hero3"><div>'+ring(lim?Math.min(1,sp/lim):(sp?1:0),tc,inr(sp),'spent',108)+'</div><div class="hero3r"><div class="m3l">Spend today</div><div class="hero2n" style="color:'+(isOver?R:'#E6EAF2')+'">'+inr(lim)+'</div></div></div>'+
    '<div class="m3l tipline">'+line+'</div><details class="more" id="heroHow"><summary>How it\u2019s worked out</summary>'+how+extra+'</details>',
    'background:linear-gradient(135deg,'+(isOver?'rgba(240,96,94,.16)':'rgba(52,192,143,.14)')+',#131A28 60%);margin-bottom:12px');}

/* ---------- realism check: a crucial plan's daily amount is more than you've been saving ---------- */
function tRealism(M){var p=M.plansCalc.filter(function(x){return x.realism&&x.realism.ask;})[0];if(!p)return '';var i=planIndex(p);if(i<0)return '';
  return card('<div class="m3h" style="margin-bottom:4px"><span>\ud83d\uddd3 Is '+zaEsc(p.name)+' realistic?</span></div>'+
    '<div class="m3l" style="line-height:1.5">It needs <b style="color:#E6EAF2">'+inr(p.daily)+'/day</b> until '+dl(p.due)+'. You\u2019ve been saving about '+inr(p.realism.avg)+'/day.</div>'+
    '<div class="choice">'+
      '<button class="mini" data-real="'+i+'" data-v="lower">Lower the amount</button>'+
      '<button class="mini" data-real="'+i+'" data-v="push">Push the date</button>'+
      (p.realism.borrowOpen?'<button class="mini" data-real="'+i+'" data-v="borrow">Borrow from emergency fund</button>':'')+
      '<button class="mini ghosty" data-real="'+i+'" data-v="keep">Keep it, I\u2019ll manage</button></div>'+
    (p.realism.borrowOpen?'':'<div class="m3l" style="margin-top:6px">Borrowing opens 3 days before the date, if you\u2019re still short.</div>'),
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
    (M.potRowsToday>0&&M.potLeftToday>0?kv('Already sent','\u2212'+inr(M.potRowsToday).slice(1)):'')+(M.refillLeft>0?kv('Emergency fund refill <span class="m3l">(separate)</span>',inr(M.refillLeft)):'');
  var right=done?(M.potToday>0?'<div class="hero2n" style="color:'+G+';font-size:26px">\u2713 '+inr(M.potToday)+'</div><div class="m3l">sent today</div>':'<div class="hero2n" style="font-size:22px;color:rgba(230,234,242,.55)">Nothing today</div><div class="m3l">Spend less than today\u2019s number and it\u2019s saved tomorrow.</div>'):
    '<div class="hero2n" style="color:'+G+';font-size:30px">'+inr(M.pushToday)+'</div><div class="m3l">to send today</div>';
  return card(hd('\ud83d\udcb0 Save today',M.streakPot?'\ud83d\udd25 '+M.streakPot+' day'+(M.streakPot>1?'s':''):'')+
    '<div class="send"><div>'+jar(Math.min(1,M.potM/Math.max(1,M.potM+M.plansCalc.reduce(function(a,p){return a+(p.paused?0:p.left);},0)||1)),kk(M.potBal),92)+'</div><div class="sendr">'+right+'</div></div>'+
    (done?'':(parts?'<details class="more" id="sendHow"><summary>What\u2019s in it</summary>'+parts+'</details>':'')+'<button class="big" data-act="pushed">\u2713 I\u2019ve sent '+inr(M.pushToday)+'</button>')+
    '<div class="m3l" style="margin-top:8px">Pot '+inr(M.potBal)+(M.efOwed>0?' \u00b7 emergency fund owed '+inr(M.efOwed):'')+'</div>','margin-bottom:12px');}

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
