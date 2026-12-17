/* My Money · Save tab: savings target + spending floor, plans by priority, the pot, the wishlist,
 * and a plain explanation of how one savings pool pays plans first and the pot after. */
function tSave(M){return '<div class="m3z">Save<small>One savings pool \u2014 plans first, the pot gets the rest</small></div>'+
  tSaveSetting(M)+tPlans(M)+tBankSpare(M)+tPot(M)+tWishlist(M)+tSaveHow(M);}

/* ---------- bank balance → what's truly spare → where it can go (v15) ---------- */
var HZ=[['1y','Within a year'],['1-5y','1\u20135 years'],['5y','5+ years']];
function livePlans(M){return M.plansCalc.filter(function(p){return !p.paused&&p.left>0&&p.priority!=='On hold';});}
function allocRow(x,i){return '<div class="alloc"><div class="allh"><span class="ai">'+x.icon+'</span><div style="flex:1;min-width:0"><b>'+zaEsc(x.title)+'</b><div class="m3l">'+zaEsc(x.why)+'</div></div>'+(x.amt?'<b class="aamt">'+inr(x.amt)+'</b>':'')+'</div>'+
  '<div class="m3l ahow">'+zaEsc(x.how)+(x.fv10?' At ~12%/yr this could be about <b>'+inr(x.fv10)+'</b> in 10 years (not guaranteed).':'')+'</div>'+
  (i!=null?'<button class="mini" data-alloc="'+i+'" style="margin:6px 0 0">Move '+inr(x.amt)+'</button>':x.id==='step'?'<button class="mini" data-act="sipstep" style="margin:6px 0 0">Step up SIP</button>':'')+'</div>';}
function tBankSpare(M){var B=M.bank,S=M.spare,h='',kv=function(l,v,st){return '<div class="m3kv"><span>'+l+'</span><b'+(st?' style="'+st+'"':'')+'>'+v+'</b></div>';};
  h+=hd('\ud83c\udfe6 Bank &amp; spare money',B.set?'<b style="font-size:16px;color:#E6EAF2">'+inr(B.now)+'</b>':'');
  if(B.set){h+='<div class="m3l" style="margin-bottom:4px">Estimated main-bank balance now \u00b7 you counted '+inr(B.entered)+' on '+dl(B.at)+(B.days?' ('+B.days+' day'+(B.days>1?'s':'')+' ago)':' (today)')+'</div>';
    h+='<details class="bdet"><summary class="m3l">How the estimate moved</summary>'+kv('You counted',inr(B.entered))+(B.salary?kv('+ Salary',inr(B.salary)):'')+(B.extra?kv('+ Bonus / extra',inr(B.extra)):'')+
      kv('\u2212 Spent (UPI / debit card)',inr(B.spent))+kv('\u2212 Sent to savings',inr(B.pot))+kv('\u2212 Auto-debits',inr(B.fixed+B.missed))+(B.other?kv('\u2212 ATM, card bills, moves',inr(B.other)):'')+'</details>';
    if(B.stale)h+='<div class="m3l" style="color:#E2A23B;margin-top:4px">Counted '+B.days+' days ago \u2014 update it so the numbers below stay right.</div>';}
  h+='<div class="inrow" style="margin-top:10px"><input id="balA" inputmode="numeric" class="inp" placeholder="\u20b9 balance in your main bank now"/><button class="mini" data-act="balset" style="padding:10px 14px">'+(B.set?'Update':'Set')+'</button></div>'+
    '<div class="m3l" style="margin-top:6px">Type what your bank app shows. The app rolls it forward from your SMS (spends, auto-debits, salary) until you update it \u2014 once a week is enough.</div>';
  if(B.set){
    h+='<div class="addlab">Still needed before payday ('+dl(M.nextPay)+')</div>'+
      kv('Auto-debits still to go'+(S.dueSoon.length?' <span class="m3l">\u00b7 '+S.dueSoon.map(function(x){return zaEsc(x.name);}).join(', ')+'</span>':''),inr(S.dueTot))+
      (S.cardOwed?kv('Credit-card bills',inr(S.cardOwed)):'')+(S.envLeft?kv('Envelopes left (fuel)',inr(S.envLeft)):'')+
      kv('Daily money for the rest of the month',inr(S.spendLeft))+(S.nextMonth?kv('Next month\u2019s salary (already in)',inr(S.nextMonth)):'')+
      kv('Buffer you always keep',inr(S.buffer));
    if(S.short){h+='<div class="spare bad"><span>Short by</span><b>'+inr(S.short)+'</b></div><div class="m3l" style="margin-bottom:4px">The bank won\u2019t cover everything this month still needs. Nothing is spare to invest yet.</div>'+fixBox('Ways to close the gap',S.ways,'warn');}
    else{h+='<div class="spare"><span>Truly spare</span><b>'+inr(S.amt)+'</b></div>';
      if(S.amt<100)h+='<div class="m3l">Nothing extra right now \u2014 everything in the bank already has a job.</div>';
      else if(S.plansFirst){
        h+='<div class="spare plans"><span>\ud83c\udfaf Plans first</span><b>'+inr(S.planLeft)+' still to save</b></div>'+
          '<div class="m3l" style="margin-bottom:4px">Your savings are going to '+S.livePlans.map(zaEsc).join(', ')+'. Spare money finishes '+(S.livePlans.length>1?'those plans':'that plan')+' first \u2014 investing opens once no plan needs savings.</div>';
        h+='<div class="addlab">Use it for your plans</div>'+S.alloc.map(function(x,i){return allocRow(x,i);}).join('');
        if(S.rest>=100)h+='<div class="m3l" style="margin-top:8px">The other '+inr(Math.floor(S.rest/100)*100)+' stays in the bank for now. Once your plans are done, the app will show where it can go (emergency fund, SIP top-up and more).</div>';}
      else{h+='<div class="addlab">When might you need this money?</div><div class="seg full">'+HZ.map(function(z){return '<button type="button" data-hz="'+z[0]+'" class="'+(M.horizon===z[0]?'on':'')+'">'+z[1]+'</button>';}).join('')+'</div>';
        h+='<div class="m3l" style="margin-top:8px">No plans need savings right now, so spare money goes to your safety net first, then to where it can grow.</div>';
        h+='<div class="addlab">Suggested split</div>'+S.alloc.map(function(x,i){return allocRow(x,i);}).join('');}}}
  if(S.also.length&&S.investOpen)h+='<div class="addlab">Also worth a look</div>'+S.also.map(function(x){return allocRow(x,null);}).join('');
  var pf=potFree(M);if(pf>=1000&&!livePlans(M).length)h+='<div class="m3l" style="margin-top:8px">\ud83d\udcb0 Your pot also has '+inr(pf)+' that no plan is using. The same options apply \u2014 or start a plan for something you want.</div>';
  h+='<details class="bdet" style="margin-top:10px"><summary class="m3l">Buffer</summary><div class="inrow" style="margin-top:6px"><span class="m3l" style="flex:1">Always keep in the bank</span><input id="bufA" inputmode="numeric" class="inp" style="flex:0 0 110px" value="'+M.bankBuffer+'"/><button class="mini" data-act="bufset">Save</button></div></details>';
  h+='<div class="m3l" style="margin-top:8px">General guidance from your own numbers, not licensed advice. Ask the Advisor for today\u2019s rates.</div>';
  return card(h,'margin-bottom:12px');}

/* ---------- target + floor, with a live preview of today ---------- */
function saveCalc(M,v,fl){var want=Math.max(M.saveMin,Math.ceil(v*(M.emerg?0.5:1)/M.dim/10)*10),pool=M.shareSave(M.limitBase,want,fl),
  need=M.plansCalc.filter(function(p){return p.priority==='Crucial';}).reduce(function(a,p){return a+p.need;},0),
  extra=Math.min(Math.max(0,need-pool),Math.max(0,M.limitBase-pool-fl));return {want:want,pool:pool,extra:extra,limit:Math.max(0,M.limitBase-pool-extra)};}
function saveOutTxt(M,v,fl,c){return '<div><span class="m3l">Save today</span><b>'+inr(c.pool)+'</b></div><div><span class="m3l">Spend today</span><b>'+inr(c.limit)+'</b></div><div><span class="m3l">Of salary</span><b>'+Math.round(v/Math.max(1,M.salary)*100)+'%</b></div>'+
  (c.pool<c.want?'<p class="m3l">Only '+inr(c.pool)+' fits today without going under '+inr(fl)+' \u2014 the target is '+inr(c.want)+'/day. At least '+inr(M.saveMin)+' is always saved.</p>':'')+
  (c.extra>0?'<p class="m3l">'+inr(c.extra)+' of today\u2019s spending goes to crucial plans the savings can\u2019t cover.</p>':'');}
function tSaveSetting(M){var mx=Math.max(1000,Math.round(M.budget*0.5/500)*500),v=M.saveMonthly,fl=M.spendFloor,c=saveCalc(M,v,fl);
  return card(hd('\ud83c\udfaf Savings','SIP is separate')+
    '<div class="sl"><div class="sll"><span>Save each month</span><b id="svV">'+inr(v)+'</b></div><input id="svR" type="range" min="0" max="'+mx+'" step="100" value="'+v+'" aria-label="Monthly savings"/></div>'+
    '<div class="sl"><div class="sll"><span>Never leave me less than (per day)</span><b id="flV">'+inr(fl)+'</b></div><input id="flR" type="range" min="0" max="600" step="10" value="'+fl+'" aria-label="Spending floor"/></div>'+
    '<div id="svO" class="svo">'+saveOutTxt(M,v,fl,c)+'</div><button class="big" data-act="savesave">Save</button>','margin-bottom:12px');}

/* ---------- plans: Crucial / Normal / On hold, paid from the savings pool ---------- */
function planStatus(M,p){
  if(!p.left)return {txt:'\u2713 Fully saved \u2014 tap Bought when you pay for it',col:'#34C08F'};
  if(p.paused)return {txt:'\u23f8 Paused \u00b7 takes nothing from savings',col:'#E2A23B'};
  var tdy=(p.fromPool||p.fromSpend||p.sweep)?'Today '+[p.fromPool?inr(p.fromPool)+' from savings':'',p.fromSpend?inr(p.fromSpend)+' from spending':'',p.sweep?inr(p.sweep)+' unspent':''].filter(Boolean).join(' + '):'';
  if(p.overdue)return {txt:'Date passed \u00b7 '+inr(p.left)+' still to save. Move the date or tap Bought.',col:'#F0605E'};
  if(p.priority==='On hold')return {txt:'On hold \u00b7 fills only from money you didn\u2019t spend'+(tdy?' \u00b7 '+tdy:''),col:'#8A93A6'};
  if(p.short>0.5)return {txt:(tdy?tdy+'. ':'')+inr(p.short)+' short on '+dl(p.due)+(p.finish?' \u00b7 fully saved around '+dl(p.finish):''),col:'#F0605E'};
  if(!p.daily)return {txt:'Waiting \u00b7 today\u2019s savings went to crucial plans first',col:'#E2A23B'};
  return {txt:tdy+(p.finish?' \u00b7 ready by '+dl(p.finish)+' \u2713':''),col:'#5DCAA5'};}
function tPlans(M){var app=APP.raw.app,pc=M.plansCalc,pri=APP.pri||'Normal',tot=pc.reduce(function(a,p){return a+p.daily;},0);
  var h=hd('\ud83d\uddd2 Plans',tot?inr(tot)+' today':'')+'<div class="m3l" style="margin-bottom:4px;line-height:1.5">Paid <b>from your savings</b>, never on top. <b>Crucial</b> first (nearest date first), then <b>Normal</b>. <b>On hold</b> only gets money you didn\u2019t spend.</div>';
  h+=pc.map(function(p){var i=planIndex(p),pr=p.amt?Math.min(1,p.saved/p.amt):0,st=planStatus(M,p);
    var acts=i<0?(p.key?'<div class="pacts">'+chip(p.paused?'\u25b6 Resume':'\u23f8 Pause','data-act="fundpause" data-fk="'+zaEsc(p.key)+'"',p.paused)+'<button class="mini" data-act="fundedit" data-fk="'+zaEsc(p.key)+'">Edit \u20b9</button><button class="mini" data-act="fundoff" data-fk="'+zaEsc(p.key)+'">Remove</button></div>':'<div class="m3l">Yearly fund</div>'):
      '<div class="seg pri">'+PRIS.map(function(x){return '<button type="button" data-planpri="'+i+'" data-v="'+x+'" class="'+(p.priority===x?'on':'')+'">'+x+'</button>';}).join('')+'</div>'+
      '<div class="pacts">'+chip(p.paused?'\u25b6 Resume':'\u23f8 Pause','data-planpause="'+i+'"',p.paused)+(p.left>0?'<button class="mini" data-potmove="'+i+'">\ud83d\udcb0 From pot</button>':'')+'<button class="mini" data-planedit="'+i+'">Edit</button><button class="mini" data-bought="'+i+'">Bought \u2713</button><button type="button" class="xbtn" data-delplan="'+i+'" aria-label="Remove plan">\u2715</button></div>';
    return '<div class="plan"><div class="planh"><b>'+zaEsc(p.name)+'</b><b>'+inr(p.amt)+'</b></div><div class="pbar"><i style="width:'+(pr*100).toFixed(0)+'%;background:'+st.col+'"></i></div>'+
      '<div class="m3l">'+inr(p.saved)+' saved'+(p.fromPot?' ('+inr(p.fromPot)+' from pot)':'')+(p.due?' \u00b7 by '+dl(p.due)+' ('+p.days+' day'+(p.days>1?'s':'')+' left)':'')+'</div><div class="pstat" style="color:'+st.col+'">'+st.txt+'</div>'+acts+'</div>';}).join('');
  if(!pc.length)h+='<div class="m3l" style="padding:8px 0">Nothing planned yet.</div>';
  var off=Object.keys(app.fundCfg||{}).filter(function(k){return app.fundCfg[k].off;});
  if(off.length)h+='<div class="m3l" style="margin-top:6px">Removed yearly funds: '+off.map(function(k){return zaEsc(k)+' <span data-act="fundoff" data-fk="'+zaEsc(k)+'" style="color:#5AA2EE;cursor:pointer">restore</span>';}).join(' \u00b7 ')+'</div>';
  h+='<div class="addlab">New plan</div><div class="inrow"><input id="pn" placeholder="What?" class="inp"/><input id="pa" inputmode="numeric" placeholder="\u20b9" class="inp" style="flex:0 0 96px"/></div>'+
    '<div class="inrow" style="margin-top:8px"><input id="pd" type="date" class="inp" aria-label="Buy by"/></div>'+
    '<div class="seg full" style="margin-top:8px">'+PRIS.map(function(x){return '<button type="button" data-pri="'+x+'" class="'+(pri===x?'on':'')+'">'+x+'</button>';}).join('')+'</div>'+
    '<button class="ghost" data-act="addplan">+ Add plan</button>';
  return card(h,'margin-bottom:12px');}

/* ---------- the ONE pot: one balance; plans are just labels on part of it ---------- */
function tPot(M){var bal=Math.max(0,M.potBal),held=Math.min(M.potHeld,bal),free=potFree(M),hp=bal?held/bal:0;
  var parts=M.plansCalc.filter(function(p){return p.saved>0;}).map(function(p){return '<div class="m3kv"><span>\u00b7 '+zaEsc(p.name)+'</span><b>'+inr(p.saved)+'</b></div>';}).join('');
  return card(hd('\ud83d\udcb0 Your pot',M.streakPot?'\ud83d\udd25 '+M.streakPot+'-day streak':'')+'<div class="send"><div>'+jar(M.potM/Math.max(1,M.lockedM),inr(M.potM),100)+'</div><div class="sendr">'+
    '<div class="hero2n" style="font-size:26px">'+inr(bal)+'</div><div class="m3l" style="margin-bottom:6px">one pot, all your savings</div>'+
    '<div class="potsplit" aria-hidden="true"><i style="width:'+(hp*100).toFixed(0)+'%"></i></div>'+
    '<div class="m3kv"><span>Set aside for plans</span><b>'+inr(held)+'</b></div>'+parts+
    '<div class="m3kv"><span>Free</span><b style="color:#34C08F">'+inr(free)+'</b></div>'+
    '<div class="m3kv"><span>Added this month</span><b>'+inr(M.potM)+' <span class="m3l">/ '+inr(M.lockedM)+'</span></b></div></div></div>'+
    (M.potGap>0?'<div class="m3l" style="color:#E2A23B;margin-top:8px;line-height:1.5">Plans count '+inr(M.potGap)+' more than the pot shows. If that money was in your pot before the app tracked it, add it once.</div>':'')+
    '<div class="m3l" style="margin-top:8px;line-height:1.5">Every send goes into this one pot. Plans don\u2019t get separate transfers \u2014 part of the pot is simply marked for them. '+(M.potStart?'Includes '+inr(M.potStart)+' from before the app. ':'')+'<span data-act="potstart" style="color:#5AA2EE;cursor:pointer">'+(M.potStart?'Change':'Had money in it before?')+'</span></div>'+
    tPotUse(M),'margin-bottom:12px');}
/* the free pot can finish plans: one tap moves it (Crucial first), then daily savings go back to the pot */
function tPotUse(M){var live=M.plansCalc.filter(function(p){return !p.paused&&p.left>0&&planIndex(p)>=0;});if(!live.length)return '';
  var fill=potFillPlan(M),tot=fill.reduce(function(a,x){return a+x.amt;},0),left=live.reduce(function(a,p){return a+p.left;},0);
  if(!tot)return '<div class="m3l" style="margin-top:10px;line-height:1.5">\ud83c\udfaf Plans still need '+inr(left)+'. Have pot money from before the app tracked it? Tap <b>\ud83d\udcb0 From pot</b> on a plan above and type the amount.</div>';
  var done=tot>=left-0.5;
  return '<div class="potuse"><div class="m3l" style="line-height:1.5"><b style="color:#E6EAF2">Use the pot to finish your plans</b><br>'+fill.map(function(x){return zaEsc(x.name)+' '+inr(x.amt)+(x.done?' \u2713':'');}).join(' \u00b7 ')+
    (done?'<br>That finishes every plan, so from tomorrow your daily savings go back to the pot.':'<br>'+inr(left-tot)+' still to save after this \u2014 daily savings keep paying the plans.')+'</div>'+
    '<button class="big" data-act="potfill" style="margin-top:8px">Move '+inr(tot)+' from pot</button></div>';}

/* ---------- impulse wishlist: 48-hour cool-off ---------- */
function tWishlist(M){var wl=APP.raw.app.wish||[];
  return card(hd('\u23f3 Wishlist \u00b7 48-hour cool-off',wl.length?inr(wl.reduce(function(a,w){return a+w.amt;},0)):'')+(wl.length?wl.map(function(w,i){var hrs=Math.max(0,48-(Date.now()-w.added)/36e5),days=M.base?(w.amt/M.base).toFixed(1):'?';
    return '<div style="padding:7px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0;padding:0"><span style="color:#E6EAF2">'+zaEsc(w.name)+'<div class="m3l">= '+days+' days of your allowance</div></span><b>'+inr(w.amt)+'</b></div><div style="margin-top:4px">'+(hrs>0?'<span class="m3l">Wait '+Math.ceil(hrs)+' more hours</span>':'<span class="m3l" style="color:#E6EAF2">Still want it? </span><button class="mini" data-wbuy="'+i+'" data-plan="1">Yes \u2192 plan it (On hold)</button>')+'<button class="mini" data-wbuy="'+i+'" style="background:#1D9E75">Don\'t need it \u2713</button></div></div>';}).join(''):'<div class="m3l">On the Add tab, type an amount and tap \u201cNot now\u201d to park an impulse buy here.</div>'),'margin-bottom:12px');}

/* ---------- how it works, with today's numbers ---------- */
function tSaveHow(M){var cru=M.plansCalc.filter(function(p){return p.priority==='Crucial'&&p.daily>0;}),nor=M.plansCalc.filter(function(p){return p.priority==='Normal'&&p.fromPool>0;});
  var li=function(n,t){return '<div class="how"><i>'+n+'</i><div>'+t+'</div></div>';};
  return card('<details><summary class="m3h" style="cursor:pointer;margin:0">\u2753 How saving works</summary><div class="m3l" style="margin-top:10px;line-height:1.55">'+
    li(1,'<b>Savings pool today: '+inr(M.poolToday)+'.</b> Your target is '+inr(M.lockedM)+'/month = '+inr(M.lockedDailyWant)+'/day. On a tight day it shrinks so you keep '+inr(M.spendFloor)+' to spend \u2014 but at least '+inr(M.saveMin)+' is saved every single day.')+
    li(2,'<b>Crucial plans are paid first</b>, nearest date first'+(cru.length?' ('+cru.map(function(p){return zaEsc(p.name)+' '+inr(p.daily);}).join(', ')+')':'')+'. If the pool can\u2019t cover them, the gap comes from spending \u2014 only down to your floor. Anything still missing shows as \u201cshort\u201d with the date it would be ready.')+
    li(3,'<b>Normal plans</b> get what\u2019s left of the pool'+(nor.length?' ('+nor.map(function(p){return zaEsc(p.name)+' '+inr(p.fromPool);}).join(', ')+')':'')+'. They never cut your spending; when savings are tight they just finish later.')+
    li(4,'<b>On hold</b> plans take nothing from the pool. They fill only from money you didn\u2019t spend.')+
    li(5,'<b>It is all one pot.</b> You make one transfer a day. The plans\u2019 share is only a label inside the pot; the rest ('+inr(M.potAlloc)+' today) stays free.')+
    li(6,'<b>Didn\u2019t spend it all?</b> The rest is added to the next day\u2019s send \u2014 to the plan furthest behind, otherwise the pot. Your limit never goes up from saving.')+
    li(7,'<b>Spent too much?</b> The next days\u2019 share shrinks (budget left \u00f7 days left). Next morning, Today shows what was extra and the rule that fixes it.')+
    '</div></details>','margin-bottom:12px');}
