/* My Money · You tab: Setup (salary, auto-debits, emergency, feel) · Worth (cash, cards, lent, owed, net worth) */
function tYou(M){var v=subOf('you','setup'),h='<div class="m3z">You<small>Setup, settings and what you own</small></div>'+subSeg('you',[['setup','Setup'],['settings','Settings'],['worth','Worth']],v);
  if(v==='setup')h+=tEmergency(M)+tSalary(M)+tCommitments(M)+tSubsYear(M)+(window.UX&&UX.feelCard?UX.feelCard():'');
  else if(v==='settings')h+=tSettings(M);
  else h+=tBigPicture(M)+tNetWorth(M)+tWallet(M)+tCards(M)+tLent(M)+tOwed(M);
  return h;}

/* ---------- Settings: every number that used to live in the script. Saved to your data, no redeploy. ----------
 * top:true = stored at the top level of your data (the Save tab sliders use the same values). */
var CFG_GROUPS=[
  ['\ud83d\udcb5 Income & safety net',[
    {k:'salary',label:'Default salary',type:'money',min:0,max:1e8,hint:'Used for any month without its own entry in Setup \u2192 Salary by month.'},
    {k:'mustHaves',label:'Must-haves per month',type:'money',min:0,max:1e8,hint:'Rent, food, bills \u2014 sets the emergency-fund target (6\u00d7).'}]],
  ['\ud83c\udfaf Daily money rules',[
    {k:'payCut',label:'Overspend up to this comes off tomorrow in full',type:'money',min:0,max:1e6,hint:'More than this is spread evenly over the days below.'},
    {k:'payDays',label:'Spread a bigger overspend over (days)',type:'num',min:1,max:14},
    {k:'bigMin',label:'Big spend: a single spend of at least',type:'money',min:1,max:1e6,hint:'Paid from the Big spends envelope, not today\u2019s number.'},
    {k:'oneOffPct',label:'One-off: a single spend of at least (% of salary)',type:'pct',min:1,max:50,hint:'Asks where it comes from: the free pot, then the emergency fund.'},
    {k:'weeklyLimits',label:'Weekly limits',type:'list',ph:'Fuel:2000, Food:1000',hint:'Name:amount. The Fuel envelope and monthly caps start from these.'},
    {k:'bulkCategories',label:'Category envelopes',type:'text',ph:'Fuel',hint:'Every spend in these comes from a monthly envelope.'},
    {k:'emergencyCut',label:'Emergency mode cuts the budget by (%)',type:'pct',min:0,max:60}]],
  ['\ud83d\udee1 Emergency fund',[
    {k:'emergencyFund',label:'Emergency fund now',type:'money',min:0,max:1e9,hint:'What you hold today, outside the pot.'},
    {k:'efTarget',label:'Target',type:'money',min:0,max:1e9},
    {k:'refillDays',label:'Pay back a borrow over (days)',type:'num',min:1,max:90,hint:'Mandatory. Taken first, before anything else.'}]],
  ['\ud83c\udfe6 Banks & cards',[
    {k:'debitAccounts',label:'Bank accounts',type:'text',ph:'HDFC, Indian Bank'},
    {k:'creditCards',label:'Credit cards',type:'text',ph:'Axis, SBI'},
    {k:'upiApps',label:'UPI apps per bank',type:'text',ph:'Indian Bank:GPay'},
    {k:'cycleDay',label:'Card statement day',type:'day',min:1,max:31},
    {k:'dueDay',label:'Card bill due day',type:'day',min:1,max:31},
    {k:'bankBuffer',top:true,label:'Always keep in the bank',type:'money',min:0,max:1e8},
    {k:'potCategory',label:'Sheet category for pot sends',type:'text',ph:'Daily Save'}]],
  ['\ud83d\udcc8 SIP & loans',[
    {k:'sipStart',label:'SIP started',type:'month'},
    {k:'sipStartValue',label:'SIP invested before the sheet',type:'money',min:0,max:1e9},
    {k:'emiMonthsLeft',label:'Loan months left (if no end month)',type:'num',min:0,max:600}]],
  ['\u2709\ufe0f Other',[
    {k:'sinkingFunds',label:'Yearly funds',type:'text',ph:'none \u00b7 or Bike insurance:7200:Mar; Phone:8400:Dec',hint:'\u201cnone\u201d switches them off.'},
    {k:'alertEmail',label:'Email for alerts',type:'text',ph:'blank = your Google account'}]]];
var CFG_BY={};CFG_GROUPS.forEach(function(g){g[1].forEach(function(f){CFG_BY[f.k]=f;});});
function cfgDefaults(){try{return JSON.parse(APP.raw.settings.defaultsJSON||'{}');}catch(e){return {};}}
function cfgCurrent(k){var app=APP.raw.app,s=APP.raw.settings,f=CFG_BY[k];
  if(f&&f.top)return filled(app[k])?String(app[k]):String(s[k]==null?'':s[k]);
  if(filled((app.cfg||{})[k]))return String(app.cfg[k]);
  if(k==='salary')return String(s.baseSalary||'');if(k==='weeklyLimits')return String(s.weeklyBase||s.weeklyLimits||'');
  return String(s[k]==null?'':s[k]);}
function tSettings(M){var def=cfgDefaults(),hasDef=!!APP.raw.settings.defaultsJSON,app=APP.raw.app,nChanged=0;
  var body=CFG_GROUPS.map(function(g,gi){var rows=g[1].map(function(f){var cur=cfgCurrent(f.k),d=def[f.k]==null?'':String(def[f.k]),ch=hasDef&&cur!==d&&!(cur===''&&d==='');if(ch)nChanged++;
      var typ=f.type==='month'?'month':'text',im=/money|num|pct|day/.test(f.type)?' inputmode="numeric"':'';
      return '<label class="cfg"><span class="cfgl">'+f.label+(ch?' <i class="cfgdot" title="Changed from default"></i>':'')+'</span>'+
        '<input class="inp" type="'+typ+'"'+im+' data-cfg="'+f.k+'" value="'+zaEsc(cur)+'"'+(f.ph?' placeholder="'+zaEsc(f.ph)+'"':'')+' autocomplete="off"/>'+
        ((f.hint||ch)?'<small class="m3l">'+(f.hint?f.hint:'')+(ch?(f.hint?' \u00b7 ':'')+'default '+zaEsc(d||'blank'):'')+'</small>':'')+'</label>';}).join('');
    return '<details class="cfgg"'+(gi<2?' open':'')+'><summary>'+g[0]+'</summary>'+rows+'</details>';}).join('');
  return card(hd('\u2699\ufe0f Settings',nChanged?'<span class="m3l">'+nChanged+' changed</span>':'')+
    '<div class="m3l" style="margin-bottom:8px;line-height:1.5">Change any number here and tap Save \u2014 it applies straight away. No code edits, no redeploy. Blank a field to use the default.</div>'+
    (hasDef?'':'<div class="m3l" style="color:#E2A23B;margin-bottom:8px">Paste the new MyMoney_Code.gs once so these are saved on the server too.</div>')+
    body+'<button class="big" data-act="cfgsave">Save settings</button>'+(filled(JSON.stringify(app.cfg||{}).replace(/^\{\}$/,''))?'<button class="ghost" data-act="cfgreset">Reset all to defaults</button>':''),'margin-bottom:12px');}

function tEmergency(M){var app=APP.raw.app;
  return card('<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><b>\ud83d\udea8 Emergency mode</b><div class="m3l">Cuts the budget '+M.emergCut+'% and weekly limits 20% for a tough month. Change the % in Settings.</div></div><button class="tgl'+(app.emergency?' on':'')+'" data-act="emerg">'+(app.emergency?'ON':'OFF')+'</button></div>',app.emergency?'border-color:rgba(226,162,59,.6);margin-bottom:12px':'margin-bottom:12px');}

/* ---------- salary history ---------- */
function tSalary(M){var app=APP.raw.app,s=app.salaries||{},keys=Object.keys(s).sort().reverse().slice(0,6),cur=mk();
  return card(hd('\ud83d\udcb5 Salary by month',inr(M.salary)+' now')+
    (keys.length?keys.map(function(k){return '<div class="m3kv"><span>'+mkLabel(k)+(k===cur?' \u00b7 this month':'')+'</span><b>'+inr(s[k])+' <button type="button" class="xbtn" data-saldel="'+k+'" aria-label="Remove">\u2715</button></b></div>';}).join(''):'<div class="m3l">No months set yet. Until you add one, '+inr(+APP.raw.settings.baseSalary||M.salary)+' from settings is used.</div>')+
    '<div class="inrow" style="margin-top:10px"><input id="salM" type="month" class="inp" value="'+cur+'"/><input id="salA" inputmode="numeric" placeholder="\u20b9 salary" class="inp" style="flex:0 0 120px"/></div>'+
    '<button class="ghost" data-act="saladd">Save salary for that month</button><div class="m3l" style="margin-top:6px">A month without an entry uses the latest earlier month. Paid on the last working day for the next month.</div>','margin-bottom:12px');}

/* ---------- auto-debits: ongoing ones keep going, new ones start from a month ---------- */
function tCommitments(M){var app=APP.raw.app,list=app.commitments||[],cur=mk(),ed=APP.cEdit;
  var act=list.filter(function(c){return activeIn(c,cur);}),up=list.filter(function(c){return c.start&&c.start>cur;}),ended=list.filter(function(c){return c.end&&c.end<cur;});
  var nextFree=act.filter(function(c){return c.end===cur;}).reduce(function(a,c){return a+c.amt;},0);
  var paid={};M.commitStatus.forEach(function(s){paid[s.c.name]=s;});
  function line(c){var i=list.indexOf(c),left=c.end?((+c.end.slice(0,4)-+cur.slice(0,4))*12+(+c.end.slice(5)-+cur.slice(5))+1):0,st=paid[c.name];
    var sub=(c.kind==='sub'?'subscription':'auto-debit')+' \u00b7 day '+c.day+(c.end?(c.end<cur?' \u00b7 ended '+mkLabel(c.end):' \u00b7 '+Math.max(0,left)+' left \u00b7 ends '+mkLabel(c.end)):' \u00b7 ongoing')+(c.start>cur?' \u00b7 starts '+mkLabel(c.start):'')+(st?(st.paid?' \u00b7 \u2713 debited':' \u00b7 due '+dl(st.due)):'');
    var row='<div style="padding:7px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0;padding:0"><span style="color:#E6EAF2">'+zaEsc(c.name)+'<div class="m3l">'+sub+'</div></span><b>'+inr(c.amt)+'</b></div>';
    if(ed===i)row+='<div class="inrow" style="margin-top:6px;flex-wrap:wrap"><input id="ceA" inputmode="numeric" class="inp" style="flex:0 0 100px" value="'+c.amt+'"/><input id="ceE" type="month" class="inp" style="min-width:120px" value="'+(c.end||'')+'" title="Last month (blank = ongoing)"/></div><div class="m3l" style="margin-top:4px">New amount applies from '+mkLabel(cur)+'; earlier months keep the old amount. End month blank = ongoing.</div><div style="margin-top:6px"><button class="mini" data-csave="'+i+'" style="margin-left:0">Save</button><button class="mini" data-cstop="'+i+'" style="background:#E2A23B">Stop after last month</button><button class="mini" data-cdel="'+i+'" style="background:#F0605E">Delete</button><button class="mini" data-cedit="-1" style="background:#444">Cancel</button></div>';
    else if(!(c.end&&c.end<cur))row+='<div style="margin-top:4px"><button class="mini" data-cedit="'+i+'" style="margin-left:0">Edit</button></div>';
    return row+'</div>';}
  var tot=act.reduce(function(a,c){return a+c.amt;},0);
  return card(hd('\ud83d\udccc Auto-debits &amp; subscriptions',inr(tot)+'/mo')+
    act.map(line).join('')+(nextFree?'<div class="m3l" style="margin-top:6px;color:#34C08F">Next month you\u2019ll have '+inr(nextFree)+' more \u2014 something ends this month.</div>':'')+
    (up.length?'<div class="m3l" style="margin-top:10px">Starting later</div>'+up.map(line).join(''):'')+
    (ended.length?'<details style="margin-top:8px"><summary class="m3l" style="cursor:pointer">Ended ('+ended.length+')</summary>'+ended.map(line).join('')+'</details>':'')+
    '<div class="addlab">Add a new one</div><div class="inrow"><input id="cnN" placeholder="Name (e.g. Phone EMI)" class="inp"/><input id="cnA" inputmode="numeric" placeholder="\u20b9" class="inp" style="flex:0 0 90px"/></div>'+
    '<div class="inrow" style="margin-top:6px"><input id="cnD" inputmode="numeric" placeholder="Day" class="inp" style="flex:0 0 70px"/><input id="cnS" type="month" class="inp" value="'+cur+'" title="First month"/><input id="cnK" inputmode="numeric" placeholder="# months" class="inp" style="flex:0 0 96px" title="Blank = ongoing"/></div>'+
    '<div class="seg full" style="margin-top:8px"><button type="button" data-ckind="fixed" class="'+((APP.cKind||'fixed')==='fixed'?'on':'')+'">Auto-debit</button><button type="button" data-ckind="sub" class="'+(APP.cKind==='sub'?'on':'')+'">Subscription</button></div>'+
    '<button class="ghost" data-act="cadd">+ Add</button><div class="m3l" style="margin-top:6px">These leave your account automatically and are taken out before your daily money \u2014 you never log them.</div>','margin-bottom:12px');}

function tSubsYear(M){if(!M.subs.length)return '';
  return card(hd('\ud83d\udd01 Subscriptions per year','<b style="color:#E2A23B">'+inr(M.subTot*12)+'/yr</b>')+M.subs.map(function(s){return '<div class="m3kv"><span>'+zaEsc(s.name)+'</span><b>'+inr(s.amt)+'<span class="m3l"> /mo \u00b7 '+inr(s.amt*12)+'/yr</span></b></div>';}).join(''),'margin-bottom:12px');}

/* ---------- safety net + cash estimate ---------- */
function tBigPicture(M){var G=C.G,R=C.R,A=C.A,potB=Math.max(0,M.potBal),safety=(M.efund+potB)/M.mustHaves;
  var mTx=M.tx.filter(function(t){return t.d>=M.mStart;}),out=mTx.filter(function(t){return !t.card&&!t.bonus;}).reduce(function(a,t){return a+t.amt;},0),bonus=mTx.filter(function(t){return t.bonus;}).reduce(function(a,t){return a+t.amt;},0);
  var missed=M.commitStatus.filter(function(s){return s.auto;}).reduce(function(a,s){return a+s.c.amt;},0),cardDue=M.accts.filter(function(a){return a.credit;}).reduce(function(a,x){return a+x.due;},0),cash=M.salary-out-missed+bonus;
  return '<div class="m3row" style="grid-template-columns:1fr 1fr">'+
    card('<div style="text-align:center">'+hd('\ud83d\udee1 Safety net')+halfGauge(Math.min(1,safety/6),safety>=6?G:safety>=3?A:R,safety.toFixed(1)+' mo',150)+'<div class="m3l">'+kk(M.efund)+' + pot '+kk(potB)+' \u00f7 '+kk(M.mustHaves)+'/mo \u00b7 aim 6</div></div>')+
    card(hd('\ud83d\udcb5 Cash (estimate)')+'<div class="m3v" style="font-size:24px">'+inr(cash)+'</div><div class="m3kv"><span>Salary</span><b>'+inr(M.salary)+'</b></div><div class="m3kv"><span>Paid out</span><b>\u2212'+inr(out+missed).slice(1)+'</b></div><div class="m3kv"><span>Card bills due</span><b style="color:#E2A23B">'+inr(cardDue)+'</b></div><div class="m3l">After card bills: '+inr(cash-cardDue)+'</div>')+'</div>';}

/* ---------- net worth with monthly trend ---------- */
function netWorth(M){var x=APP.raw.app.extraAssets||{},sipAll=M.tx.filter(function(t){return t.sip;}).reduce(function(a,t){return a+t.amt;},0)+(+APP.raw.settings.sipStartValue||0);
  var loan=M.commits.filter(function(c){return c.isLoan;}).reduce(function(a,c){return a+c.amt*(c.end?monthsLeft(c):(+APP.raw.settings.emiMonthsLeft||0));},0);
  var lent=(APP.raw.app.lent||[]).filter(function(l){return !l.back;}).reduce(function(a,l){return a+l.amt;},0),cards=M.accts.filter(function(a){return a.credit;}).reduce(function(a,c){return a+c.due+c.running;},0);
  var assets=[{n:'Emergency fund',v:M.efund,c:'#378ADD'},{n:'Money pot',v:Math.max(0,M.potBal),c:'#34C08F'},{n:'SIPs invested',v:sipAll,c:'#1D9E75'},{n:M.bank.set?'Main bank (estimate)':'Bank balance',v:M.bank.set?Math.max(0,M.bank.now):(+x.bank||0),c:'#5AA2EE'},{n:'Cash',v:M.wallet.set?Math.max(0,M.wallet.bal):0,c:'#BA7517'},{n:'Lent out',v:lent,c:'#9C95F0'}].filter(function(a){return a.v>0;});
  var a=assets.reduce(function(s,p){return s+p.v;},0);return {assets:assets,loan:loan,cards:cards,total:a-loan-cards};}
function areaChart(pts,col){if(pts.length<2)return '';var mn=Math.min.apply(null,pts.map(function(p){return p.v;})),mx=Math.max.apply(null,pts.map(function(p){return p.v;})),rg=(mx-mn)||1;
  var X=function(i){return 10+i*280/(pts.length-1);},Y=function(v){return 70-(v-mn)/rg*56;},line=pts.map(function(p,i){return X(i).toFixed(1)+','+Y(p.v).toFixed(1);}).join(' ');
  return '<svg width="100%" viewBox="0 0 300 92"><defs><linearGradient id="ag" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="'+col+'" stop-opacity=".45"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></linearGradient></defs><polygon points="10,76 '+line+' 290,76" fill="url(#ag)"/><polyline points="'+line+'" fill="none" stroke="'+col+'" stroke-width="2.5" stroke-linejoin="round"/>'+
    pts.map(function(p,i){return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="3" fill="'+col+'"/><text x="'+X(i).toFixed(1)+'" y="89" font-size="9" text-anchor="middle" fill="rgba(230,234,242,.55)">'+zaEsc(p.l)+'</text>';}).join('')+'</svg>';}
function tNetWorth(M){var N=netWorth(M),hist=Object.assign({},APP.raw.app.nw||{}),k=mk();hist[k]=Math.round(N.total);
  if(!APP.nwSent&&((APP.raw.app.nw||{})[k]==null||Math.abs((APP.raw.app.nw||{})[k]-N.total)>1)){APP.nwSent=true;APP.raw.app.nw=hist;send('saveAppData',[{nw:hist}]);}
  var keys=Object.keys(hist).sort().slice(-12),pts=keys.map(function(x){return {l:MN[+x.slice(5)-1],v:hist[x]};}),ch=N.total-pts[0].v,asum=Math.max(1,N.assets.reduce(function(s,q){return s+q.v;},0));
  return card(hd('\ud83d\udcca Net worth','<b style="font-size:17px;color:#E6EAF2">'+inr(N.total)+'</b>')+(pts.length>1?areaChart(pts,ch>=0?'#34C08F':'#F0605E')+'<div class="m3l" style="margin-bottom:6px">'+(ch>=0?'\u25b2 ':'\u25bc ')+inr(Math.abs(ch))+' since '+pts[0].l+'</div>':'<div class="m3l" style="margin-bottom:6px">The trend line appears from next month (one point is saved each month).</div>')+
    '<div class="pillbar">'+N.assets.map(function(p){return '<span style="width:'+(p.v/asum*100).toFixed(1)+'%;background:'+p.c+'"></span>';}).join('')+'</div>'+
    '<div class="lg">'+N.assets.map(function(p){return '<i style="background:'+p.c+'"></i><span>'+p.n+'</span><b>'+inr(p.v)+'</b>';}).join('')+'<i style="background:#F0605E"></i><span>Loans + card dues</span><b style="color:#F0605E">\u2212'+inr(N.loan+N.cards).slice(1)+'</b></div>'+
    (M.bank.set?'<div class="m3l" style="margin-top:10px">Main bank uses the balance you set on Save \u2192 Bank &amp; spare money, rolled forward from SMS. <span data-act="gosave" style="color:#5AA2EE;cursor:pointer">Update it</span></div>':
    '<div class="inrow" style="margin-top:10px"><span class="m3l" style="flex:1">Savings-account balance</span><input id="nwB" inputmode="numeric" class="inp" style="flex:0 0 120px" value="'+((APP.raw.app.extraAssets||{}).bank||'')+'" placeholder="\u20b9"/><button class="mini" data-act="nwsave">Save</button></div>'),'margin-bottom:12px');}

/* ---------- cash wallet ---------- */
function tWallet(M){var W=M.wallet;
  return card(hd('\ud83d\udcb5 Cash wallet',W.set?'<b style="font-size:15px;color:#E6EAF2">'+inr(W.bal)+'</b>':'')+
    (W.set?'<div class="m3kv"><span>Counted on '+dl(W.since)+'</span><b>'+inr(W.base)+'</b></div><div class="m3kv"><span>+ ATM withdrawals</span><b>'+inr(W.atmIn)+'</b></div><div class="m3kv"><span>\u2212 Cash spends logged</span><b>'+inr(W.cashOut)+'</b></div>':'<div class="m3l">SMS can\u2019t see cash. Count what\u2019s in your wallet once; ATM withdrawals add to it and spends you log as \u201cPaid with: Cash\u201d come out.</div>')+
    (W.unlogged>300?'<div class="m3l" style="margin-top:6px;color:#E2A23B">'+inr(W.unlogged)+' withdrawn in 30 days with no cash spends logged \u2014 that money is invisible to your limits.</div>':'')+
    '<div class="inrow" style="margin-top:8px"><input id="walA" inputmode="numeric" placeholder="Cash in hand now" class="inp"/><button class="mini" data-act="walset">Set</button></div>','margin-bottom:12px');}

/* ---------- credit card guard ---------- */
function tCards(M){var cl=APP.raw.app.cardLimits||{},cs=M.accts.filter(function(a){return a.credit;});if(!cs.length)return '';var dd=Math.round((M.dueDate-M.today)/DAY);
  return card(hd('\ud83d\udcb3 Card guard','bill due '+dl(M.dueDate))+cs.map(function(a){var u=a.util,col=u==null?'#5AA2EE':u>0.3?'#F0605E':u>0.2?'#E2A23B':'#34C08F';
    return '<div style="padding:8px 0;border-top:1px solid rgba(230,234,242,.07)"><div class="m3kv" style="border:0;padding:0"><span style="color:#E6EAF2">'+zaEsc(a.name)+'</span><b>'+(a.due>0?'<span style="color:#F0605E">'+inr(a.due)+' due in '+dd+'d</span>':'\u2713 nothing due')+'</b></div>'+
      (a.due>0?'<div class="inrow" style="margin-top:6px"><button class="mini" data-cardpaid="'+zaEsc(a.name)+'" data-due="'+Math.ceil(a.due)+'">\u2713 I\u2019ve paid this bill</button></div>':(a.paid>0?'<div class="m3l">Paid '+inr(a.paid)+' this cycle \u00b7 taken off your bank balance</div>':''))+
      '<div class="m3l">Running (next bill): '+inr(a.running)+(u!=null?' \u00b7 '+Math.round(u*100)+'% of limit':'')+'</div>'+
      (u!=null?'<div class="pbar" style="height:6px"><i style="width:'+Math.min(100,u*100).toFixed(0)+'%;background:'+col+'"></i></div>':'')+
      '<div class="inrow" style="margin-top:6px"><span class="m3l">Limit</span><input data-climit="'+zaEsc(a.name)+'" inputmode="numeric" class="inp" style="flex:0 0 120px;padding:6px 8px" value="'+(cl[a.name]||'')+'" placeholder="\u20b9"/></div></div>';}).join('')+
    '<div class="m3l" style="margin-top:6px">Always pay the full bill. Keep usage under 30% of the limit for a healthy credit score.</div>','margin-bottom:12px');}

/* ---------- money lent to friends ---------- */
function tLent(M){var L=APP.raw.app.lent||[],open=L.filter(function(x){return !x.back;}),tot=open.reduce(function(a,x){return a+x.amt;},0);
  return card(hd('\ud83e\udd1d Lent to friends',tot?'<b style="color:#5AA2EE">'+inr(tot)+'</b>':'')+open.map(function(x){var i=L.indexOf(x),days=Math.round((Date.now()-new Date(x.date))/DAY);
    return '<div class="m3kv"><span>'+zaEsc(x.who)+' <span class="m3l">\u00b7 '+days+' days ago</span></span><b'+(days>30?' style="color:#E2A23B"':'')+'>'+inr(x.amt)+' <button class="mini" data-lback="'+i+'">Got it back</button></b></div>';}).join('')+
    '<div class="inrow" style="margin-top:8px"><input id="lnW" placeholder="Who" class="inp"/><input id="lnA" inputmode="numeric" placeholder="\u20b9" class="inp" style="flex:0 0 90px"/><button class="mini" data-act="lend">Add</button></div>','margin-bottom:12px');}

/* ---------- work expenses owed back ---------- */
function tOwed(M){var rb=(APP.raw.app.reimb||[]),owed=rb.filter(function(x){return !x.received;}),owedT=owed.reduce(function(a,x){return a+x.amt;},0);
  return card(hd('\u21a9 Owed to you (work)',owedT?'<b style="color:#5AA2EE">'+inr(owedT)+'</b>':'')+(owed.length?owed.map(function(x){var i=rb.indexOf(x);return '<div class="m3kv"><span>'+zaEsc(x.what)+' \u00b7 '+zaEsc(x.date)+'</span><b>'+inr(x.amt)+' <button class="mini" data-rcv="'+i+'">Received</button></b></div>';}).join(''):'<div class="m3l">Tick \u201cWork expense\u201d when adding a payment.</div>')+(rb.length-owed.length?'<div class="m3l" style="margin-top:4px">'+(rb.length-owed.length)+' received earlier</div>':''),'margin-bottom:12px');}
