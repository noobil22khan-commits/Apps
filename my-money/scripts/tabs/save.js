/* My Money · Save tab (v21): the pot, plans (Crucial / Normal), the ₹20k bank backup, bank & spare money, wishlist.
 * No targets or sliders: what you don't spend is saved; crucial plans take a fixed daily amount. */
function tSave(M){return '<div class="m3z">Save<small>One pot \u00b7 plans \u00b7 backup</small></div>'+
  tPot(M)+tPlans(M)+tBackup(M)+tBankSpare(M)+tWishlist(M)+tSaveHow(M);}

/* ---------- the one pot ---------- */
function tPot(M){var bal=Math.max(0,M.potBal),cru=M.plansCalc.filter(function(p){return p.priority==='Crucial'&&p.covered>0;});
  return card(hd('\ud83d\udcb0 Your pot',M.streakPot?'\ud83d\udd25 '+M.streakPot+'-day streak':'')+
    '<div class="send"><div>'+jar(bal/Math.max(1,bal+M.plansCalc.reduce(function(a,p){return a+(p.paused?0:p.left);},0)),kk(bal),96)+'</div><div class="sendr">'+
    '<div class="hero2n" style="font-size:28px">'+inr(bal)+'</div><div class="m3l" style="margin-bottom:6px">in your pot</div>'+
    kv('Added this month',inr(M.potM))+(cru.length?kv('Covering crucial plans',inr(M.potHeld)):'')+kv('Free',inr(M.potFree),'color:#34C08F')+'</div></div>'+
    '<div class="m3l" style="margin-top:8px">Plans are paid from this pot when you buy them. Money covering a crucial plan is kept for it; the free part can absorb a surprise.</div>','margin-bottom:12px');}

/* ---------- plans ---------- */
function planStatus(M,p){
  if(p.left<0.5)return {txt:'\u2713 Fully saved \u2014 tap Bought when you pay',col:'#34C08F'};
  if(p.paused)return {txt:'\u23f8 Paused \u00b7 takes nothing',col:'#E2A23B'};
  if(p.overdue)return {txt:'Date passed \u00b7 '+inr(p.left)+' still needed. Move the date, or tap Bought.',col:'#F0605E'};
  if(p.priority==='Crucial')return {txt:inr(p.daily)+'/day until '+dl(p.due)+(p.realism&&p.realism.fire?' \u00b7 more than you\u2019ve been saving ('+inr(p.realism.avg)+'/day)':''),col:p.realism&&p.realism.fire?'#E2A23B':'#5AA2EE'};
  return {txt:'Fills from what you don\u2019t spend'+(p.hint?' \u00b7 about '+inr(p.hint)+'/day gets it there':''),col:'#8A93A6'};}
function tPlans(M){var pc=M.plansCalc,pri=APP.pri||'Crucial';
  var h=hd('\ud83d\uddd2 Plans',M.planToday?inr(M.planToday)+'/day':'')+
    '<div class="m3l" style="margin-bottom:4px"><b style="color:#5AA2EE">Crucial</b> takes a fixed amount every day so it\u2019s ready on time. <b style="color:#E6EAF2">Normal</b> fills from what you don\u2019t spend.</div>';
  h+=pc.map(function(p){var i=planIndex(p),pr=p.amt?Math.min(1,p.saved/p.amt):0,st=planStatus(M,p);
    var acts=i<0?'<div class="m3l">Yearly fund</div>':
      '<div class="pacts"><div class="seg pri">'+PRIS.map(function(x){return '<button type="button" data-planpri="'+i+'" data-v="'+x+'" class="'+(p.priority===x?'on':'')+'">'+x+'</button>';}).join('')+'</div></div>'+
      '<details class="more" id="pm'+i+'"><summary>More</summary><div class="pacts">'+chip(p.paused?'\u25b6 Resume':'\u23f8 Pause','data-planpause="'+i+'"',p.paused)+
        '<button class="mini" data-planedit="'+i+'">Edit</button><button class="mini" data-bought="'+i+'">Bought \u2713</button>'+
        (p.priority==='Crucial'&&p.left>0.5&&!p.overdue?'<button class="mini" data-real="'+i+'" data-v="borrow">Borrow from backup</button>':'')+
        '<button type="button" class="xbtn" data-delplan="'+i+'" aria-label="Remove plan">\u2715</button></div></details>';
    return '<div class="plan"><div class="planh"><b>'+zaEsc(p.name)+'</b><b>'+inr(p.saved)+' <span class="m3l">/ '+inr(p.amt)+'</span></b></div><div class="pbar"><i style="width:'+(pr*100).toFixed(0)+'%;background:'+st.col+'"></i></div>'+
      '<div class="pstat" style="color:'+st.col+'">'+st.txt+'</div>'+(p.borrowed?'<div class="m3l">'+inr(p.borrowed)+' borrowed from the backup</div>':'')+(p.due?'<div class="m3l">By '+dl(p.due)+' \u00b7 '+p.days+' day'+(p.days>1?'s':'')+' left</div>':'')+acts+'</div>';}).join('');
  if(!pc.length)h+='<div class="m3l" style="padding:8px 0">Nothing planned yet.</div>';
  h+='<details class="more" id="newPlan"'+(pc.length?'':' open')+'><summary>+ New plan</summary><div class="inrow" style="margin-top:8px"><input id="pn" placeholder="What?" class="inp"/><input id="pa" inputmode="numeric" placeholder="\u20b9" class="inp" style="flex:0 0 96px"/></div>'+
    '<div class="inrow" style="margin-top:8px"><input id="pd" type="date" class="inp" aria-label="Buy by"/></div>'+
    '<div class="seg full" style="margin-top:8px">'+PRIS.map(function(x){return '<button type="button" data-pri="'+x+'" class="'+(pri===x?'on':'')+'">'+x+'</button>';}).join('')+'</div>'+
    '<button class="ghost" data-act="addplan">Add plan</button></details>';
  return card(h,'margin-bottom:12px');}

/* ---------- the ₹20k backup in HDFC + your emergency money (the FD, never touched) ---------- */
function tBackup(M){var B=M.bank,fl=M.backupFloor,owed=M.efOwed,have=B.set?Math.max(0,Math.min(fl,B.now)):null,p=have==null?0:have/Math.max(1,fl);
  var bl=M.borrows.filter(function(b){var k=Math.round((M.today-b.from)/DAY);return k<b.days;}).map(function(b){var per=Math.ceil(b.amt/b.days),k=Math.max(0,Math.round((M.today-b.from)/DAY));
    return kv(zaEsc(b.why)+' <span class="m3l">'+inr(b.amt)+' \u00b7 '+b.days+' day'+(b.days>1?'s':'')+' at '+inr(per)+'</span>',k>=0&&M.today>=b.from?'day '+Math.min(b.days,k+1)+'/'+b.days:'from '+dl(b.from));}).join('');
  var efs=M.investments.filter(function(x){return x.ef;});
  return card(hd('\ud83d\udee1 Backup in the bank','<b style="font-size:16px;color:#E6EAF2">'+inr(fl)+'</b>')+
    (have!=null?'<div class="pbar"><i style="width:'+(p*100).toFixed(0)+'%;background:'+(p>=1?'#378ADD':'#E2A23B')+'"></i></div><div class="m3l">'+(p>=1?'Full \u2713 \u00b7 '+inr(B.usable)+' above it':inr(B.below)+' short of it'+(M.claimFiled?' \u00b7 filed claims ('+inr(M.claimFiled)+') will cover it':''))+'</div>':'<div class="m3l">Set your bank balance below to see it.</div>')+
    (owed>0?'<div class="fixbox warn" style="margin-top:10px"><b>'+inr(owed)+' borrowed \u2014 refilling it</b>'+(M.refillToday?inr(M.refillToday)+' is held back from today\u2019s number (it stays in the bank).':'Starts tomorrow.')+' A claim you file stops the refill.</div>'+bl:'')+
    '<div class="m3l" style="margin-top:8px">Never spent on daily life. Only a surprise the free pot can\u2019t cover, or a crucial plan you couldn\u2019t finish, may dip into it \u2014 and then it\u2019s refilled first.</div>'+
    (efs.length?'<div class="addlab">Emergency money</div>'+efs.map(function(x){return kv(zaEsc(x.name)+' <span class="m3l">'+x.rate+'% \u00b7 '+(x.daysLeft!=null?x.daysLeft+' days left':'no date')+'</span>',inr(x.amt));}).join('')+'<div class="m3l">Kept separate \u2014 the app never uses it.</div>':''),'margin-bottom:12px');}

/* ---------- bank balance → truly spare → where it can go ---------- */
var HZ=[['1y','Within a year'],['1-5y','1\u20135 years'],['5y','5+ years']];
function livePlans(M){return M.plansCalc.filter(function(p){return !p.paused&&!p.overdue&&p.left>0.5;});}
function allocRow(x,i){return '<div class="alloc"><div class="allh"><span class="ai">'+x.icon+'</span><div style="flex:1;min-width:0"><b>'+zaEsc(x.title)+'</b><div class="m3l">'+zaEsc(x.why)+'</div></div>'+(x.amt?'<b class="aamt">'+inr(x.amt)+'</b>':'')+'</div>'+
  '<details class="more"><summary>How</summary><div class="m3l ahow">'+zaEsc(x.how)+(x.fv10?' At ~12%/yr this could be about <b>'+inr(x.fv10)+'</b> in 10 years (not guaranteed).':'')+'</div></details>'+
  (i!=null?'<button class="mini" data-alloc="'+i+'" style="margin:6px 0 0">Move '+inr(x.amt)+'</button>':x.id==='step'?'<button class="mini" data-act="sipstep" style="margin:6px 0 0">Step up SIP</button>':'')+'</div>';}
function tBankSpare(M){var B=M.bank,S=M.spare,h='';
  h+=hd('\ud83c\udfe6 Bank &amp; spare money',B.set?'<b style="font-size:16px;color:#E6EAF2">'+inr(B.now)+'</b>':'');
  if(B.set){h+='<div class="m3l">Estimated now \u00b7 you counted '+inr(B.entered)+' on '+dl(B.at)+(B.stale?' \u00b7 <span style="color:#E2A23B">recount soon</span>':'')+'</div>';
    if(S.short)h+='<div class="spare bad"><span>Short by</span><b>'+inr(S.short)+'</b></div>'+fixBox('Ways to close the gap',S.ways,'warn');
    else{h+='<div class="spare"><span>Truly spare</span><b>'+inr(S.amt)+'</b></div>';
      if(S.amt>=100&&S.plansFirst)h+='<div class="m3l" style="margin-bottom:4px">Plans first \u2014 investing opens once '+S.livePlans.map(zaEsc).join(', ')+(S.livePlans.length>1?' are':' is')+' done.</div>'+S.alloc.map(function(x,i){return allocRow(x,i);}).join('');
      else if(S.amt>=100){h+='<div class="addlab">When might you need it?</div><div class="seg full">'+HZ.map(function(z){return '<button type="button" data-hz="'+z[0]+'" class="'+(M.horizon===z[0]?'on':'')+'">'+z[1]+'</button>';}).join('')+'</div>'+S.alloc.map(function(x,i){return allocRow(x,i);}).join('');
        if(S.also.length)h+='<details class="more"><summary>Also worth a look</summary>'+S.also.map(function(x){return allocRow(x,null);}).join('')+'</details>';}}
    h+='<details class="more" id="bankHow"><summary>How it\u2019s worked out</summary>'+kv('You counted',inr(B.entered))+(B.salary?kv('+ Salary',inr(B.salary)):'')+(B.extra?kv('+ Bonus / extra',inr(B.extra)):'')+
      kv('\u2212 Spent',inr(B.spent))+kv('\u2212 Sent to the pot',inr(B.pot))+kv('\u2212 Auto-debits',inr(B.fixed+B.missed))+(B.other?kv('\u2212 ATM, card bills, moves',inr(B.other)):'')+
      '<div class="addlab">Still needed before payday ('+dl(M.nextPay)+')</div>'+kv('Auto-debits to go',inr(S.dueTot))+(S.cardOwed?kv('Card bills',inr(S.cardOwed)):'')+(S.envLeft?kv('Envelopes left',inr(S.envLeft)):'')+
      kv('Daily money to month end',inr(S.spendLeft))+(S.nextMonth?kv('Next month\u2019s salary (already in)',inr(S.nextMonth)):'')+kv('Backup kept aside',inr(S.buffer))+(B.claims?kv('+ Claims received',inr(B.claims)):'')+'</details>';}
  h+='<div class="inrow" style="margin-top:10px"><input id="balA" inputmode="numeric" class="inp" placeholder="\u20b9 balance in your main bank"/><button class="mini" data-act="balset" style="padding:10px 14px">'+(B.set?'Update':'Set')+'</button></div>';
  if(!B.set)h+='<div class="m3l" style="margin-top:6px">Type what your bank app shows. The app keeps it updated from your SMS until you update it.</div>';
  return card(h,'margin-bottom:12px');}

/* ---------- impulse wishlist: 48-hour cool-off ---------- */
function tWishlist(M){var wl=APP.raw.app.wish||[];if(!wl.length)return '';
  return card(hd('\u23f3 Wishlist',inr(wl.reduce(function(a,w){return a+w.amt;},0)))+wl.map(function(w,i){var hrs=Math.max(0,48-(Date.now()-w.added)/36e5),days=M.base?(w.amt/M.base).toFixed(1):'?';
    return '<div style="padding:7px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0;padding:0"><span style="color:#E6EAF2">'+zaEsc(w.name)+'<div class="m3l">= '+days+' days of daily money</div></span><b>'+inr(w.amt)+'</b></div><div style="margin-top:4px">'+(hrs>0?'<span class="m3l">Decide in '+Math.ceil(hrs)+' hours</span>':'<button class="mini" data-wbuy="'+i+'" data-plan="1">Still want it \u2192 plan</button>')+'<button class="mini" data-wbuy="'+i+'" style="background:#1D9E75">Don\'t need it \u2713</button></div></div>';}).join(''),'margin-bottom:12px');}

/* ---------- how it works: one short dropdown ---------- */
function tSaveHow(M){var li=function(n,t){return '<div class="how"><i>'+n+'</i><div>'+t+'</div></div>';};
  return card('<details class="more" id="saveHow"><summary class="m3h" style="margin:0">\u2753 How saving works</summary><div class="m3l" style="margin-top:10px;line-height:1.55">'+
    li(1,'<b>Spend from today\u2019s number.</b> Whatever you don\u2019t spend goes to the pot the next day.')+
    li(2,'<b>Overspent?</b> Up to '+inr(M.payCut)+' comes off tomorrow in full. More than that comes back evenly over '+M.payDays+' days. It\u2019s never dropped.')+
    li(3,'<b>Crucial plans</b> take a fixed amount each day (still needed \u00f7 days left). Normal plans fill from what you don\u2019t spend.')+
    li(4,'<b>Single spends of '+inr(M.bigMin)+'+</b> ('+M.bigPct+'% of a day, never under '+inr(M.bigFloor)+') come from the Big spends envelope, so one order doesn\u2019t wipe out a day. Fuel has its own.')+
    li(5,'<b>A surprise of '+inr(M.oneOffMin)+'+</b> is paid from the free pot, then your '+inr(M.backupFloor)+' bank backup. A borrow is refilled first, in as few days as your day can carry ('+M.refillMax+' at most). Filing a work claim stops the refill.')+
    '<div style="margin-top:6px">Change these numbers in You \u2192 Settings.</div></div></details>','margin-bottom:12px');}
