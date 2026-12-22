/* GENERATED from apps-script/MyMoney_Core.gs by tools/sync-core.mjs — do not edit here. */
/* ===== My Money 3-tab suite · shared core (Zoho Analytics Cloud) ===== */
function zaStr(v){return v==null?'':String(v).trim();}
function zaEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function zaSet(meta,k,d){var cs=(meta&&meta.customSettings)||{};var v=cs[k];return (v===undefined||v===null||v==='')?d:v;}
var MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
function zaParseDate(v){if(v==null)return null;if(v instanceof Date)return isNaN(v)?null:v;if(typeof v==='number'){if(v>1e11)return new Date(v);if(v>1e9)return new Date(v*1000);return null;}
  var s=String(v).trim(),m,t;if(!s)return null;if(/^\d{11,13}$/.test(s))return new Date(+s);
  t=s.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?/i);var hh=t?+t[1]:0,mi=t?+t[2]:0,se=t&&t[3]?+t[3]:0;if(t&&t[4]){var ap=t[4].toLowerCase();if(ap==='pm'&&hh<12)hh+=12;if(ap==='am'&&hh===12)hh=0;}
  if((m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/)))return new Date(+m[1],m[2]-1,+m[3],hh,mi,se);
  if((m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/)))return new Date(+m[3],m[2]-1,+m[1],hh,mi,se);
  if((m=s.match(/^(\d{1,2})[\s-]([A-Za-z]{3,})[\s,.-]+(\d{4})/))&&MON[m[2].slice(0,3).toLowerCase()]!=null)return new Date(+m[3],MON[m[2].slice(0,3).toLowerCase()],+m[1],hh,mi,se);
  if((m=s.match(/^([A-Za-z]{3,})[\s-](\d{1,2}),?\s+(\d{4})/))&&MON[m[1].slice(0,3).toLowerCase()]!=null)return new Date(+m[3],MON[m[1].slice(0,3).toLowerCase()],+m[2],hh,mi,se);
  var x=Date.parse(s);return isNaN(x)?null:new Date(x);}
function inr(v){v=Math.round(v||0);var s=Math.abs(v).toString(),l=s.slice(-3),r=s.slice(0,-3);if(r)l=r.replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+l;return (v<0?'\u2212':'')+'\u20b9'+l;}
function kk(v){var a=Math.abs(v);if(a>=1e5)return '\u20b9'+(a/1e5).toFixed(1).replace(/\.0$/,'')+'L';if(a>=1e3)return '\u20b9'+(a/1e3).toFixed(1).replace(/\.0$/,'')+'k';return inr(v);}
var MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],DAY=864e5;
function dl(d){return d.getDate()+' '+MN[d.getMonth()];}
function hm(d){return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
function sod(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
function mkey(d){return d.getFullYear()*12+d.getMonth();}
/* a plan's name as it is matched in the sheet (₹ · : , ; are separators in notes, so they're ignored) */
function planKey(n){return String(n==null?'':n).replace(/[\u20b9\u00b7:,;]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();}
var C={bg:'#0A0E16',card:'#131A28',fg:'#E6EAF2',mu:'rgba(230,234,242,.6)',line:'rgba(230,234,242,.09)',soft:'rgba(230,234,242,.07)',G:'#34C08F',R:'#F0605E',A:'#E2A23B',B:'#5AA2EE',P:'#9C95F0'};
var CAT_COL={fuel:'#D85A30',food:'#EF9F27',online:'#D4537E',football:'#1D9E75',grocer:'#97C459',health:'#5DCAA5',travel:'#378ADD',bill:'#888780',other:'#7F77DD'};
function catCol(n){var k=String(n||'').toLowerCase();for(var x in CAT_COL)if(k.indexOf(x)>=0)return CAT_COL[x];var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return ['#7F77DD','#378ADD','#5DCAA5','#D4537E','#BA7517','#97C459'][h%6];}
var ICON={fuel:'\u26fd',food:'\ud83c\udf5c',online:'\ud83d\udecd\ufe0f',football:'\u26bd',grocer:'\ud83d\uded2',health:'\ud83d\udc8a',travel:'\u2708\ufe0f',bill:'\ud83e\uddfe'};
function icon(n){var k=String(n||'').toLowerCase();for(var x in ICON)if(k.indexOf(x)>=0)return ICON[x];return '\u2022';}
var BANK_LOOK={axis:['#72243E','#D4537E'],sbi:['#042C53','#378ADD'],hdfc:['#0C1F4D','#1E4FA3'],indian:['#7A4A00','#E0A020'],icici:['#5C1A0B','#D85A30'],kotak:['#501313','#E24B4A']};
function bankLook(n){var k=String(n).toLowerCase();for(var x in BANK_LOOK)if(k.indexOf(x)>=0)return BANK_LOOK[x];return ['#26215C','#7F77DD'];}

function mmModel(data, metaData, nowArg){
  var cols={};((metaData&&metaData.columns)||[]).forEach(function(c){(cols[c.dropBoxName]=cols[c.dropBoxName]||[]).push(c);});
  function col(n){var c=cols[n];return c&&c.length?c[0]:null;}
  var cRow=col('_row'),cT=col('Timestamp'),cA=col('Amount'),cP=col('Payee'),cB=col('Bank'),cC=col('Category'),cN=col('Note'),cU=col('UPI Ref'),cR=col('Raw SMS');
  if(!cT||!cA)return {missing:true};
  function S(k,d){return zaSet(metaData,k,d);}
  function num(v){var n=parseFloat(String(v==null?'':v).replace(/[^0-9.\-]/g,''));return isNaN(n)?0:n;}
  function list(t,sep){return String(t||'').split(sep||/[;,]+/).map(function(x){var p=x.split(':').map(function(y){return y.trim();});return p[0]?p:null;}).filter(Boolean);}
  var salary=num(S('salary','51040'));
  var commits=list(S('commitments','Home:20000:1, EMI:6200:5, SIP:5000:5')).map(function(p){return {name:p[0],amt:num(p[1]),day:parseInt(p[2],10)||1};});
  var subs=list(S('subscriptions','iCloud:75:3, Google One:60:15, Spotify:139:14')).map(function(p){return {name:p[0],amt:num(p[1]),day:parseInt(p[2],10)||1};});
  /* full commitment details (keywords, loan/SIP flags, end month) + remembered payee -> category rules */
  var commitFull=[];try{commitFull=JSON.parse(S('commitmentsJSON','[]'))||[];}catch(e){}
  commits.forEach(function(c){var f=commitFull.filter(function(x){return String(x.name).toLowerCase()===c.name.toLowerCase();})[0]||{};
    c.keys=String(f.keys||'').toLowerCase().split(',').map(function(k){return k.trim();}).filter(Boolean);
    c.isSip=!!f.sip||/\bsip\b/i.test(c.name);c.isLoan=!!f.loan||/emi|loan/i.test(c.name);c.end=f.end||'';c.id=f.id||c.name;});
  var rules={};try{rules=JSON.parse(S('payeeRulesJSON','{}'))||{};}catch(e){}
  var catCaps={};try{catCaps=JSON.parse(S('catCapsJSON','{}'))||{};}catch(e){}
  var walletCfg={};try{walletCfg=JSON.parse(S('walletJSON','{}'))||{};}catch(e){}
  var cardLimits={};try{cardLimits=JSON.parse(S('cardLimitsJSON','{}'))||{};}catch(e){}
  var weekly=list(S('weeklyLimits','Fuel:2000, Food:1000, Football:500, Online:875')).map(function(p){return {name:p[0],amt:num(p[1])};});
  var credit=String(S('creditCards','Axis, SBI')).split(',').map(function(x){return x.trim();}).filter(Boolean);
  var debit=String(S('debitAccounts','HDFC, Indian Bank')).split(',').map(function(x){return x.trim();}).filter(Boolean);
  var upiMap={};list(S('upiApps','Indian Bank:GPay')).forEach(function(p){upiMap[p[0].toLowerCase()]=p[1]||'UPI';});
  var cycleDay=parseInt(S('cycleDay','7'),10)||7, dueDay=parseInt(S('dueDay','25'),10)||25;
  var goalPct=num(S('savingsGoal','20'))||20, potCat=String(S('potCategory','Daily Save')).toLowerCase();
  var sfRaw=String(S('sinkingFunds','none'));
  var sinking=(/^\s*none\s*$/i.test(sfRaw)?[]:list(sfRaw,/;/)).map(function(p){return {name:p[0],yearly:num(p[1]),due:p[2]||''};});
  var efund=num(S('emergencyFund','100000')), mustHaves=num(S('mustHaves','39000'))||39000;
  var committed=commits.reduce(function(a,c){return a+c.amt;},0), subTot=subs.reduce(function(a,s){return a+s.amt;},0);
  var emerg=String(S('emergencyMode','off'))==='on';
  var emergCut=Math.min(60,Math.max(0,num(S('emergencyCut','15'))));   /* % the budget shrinks in emergency mode (editable in the app) */
  var budget=Math.max(0,salary-committed-subTot)*(emerg?1-emergCut/100:1);
  var now=nowArg||new Date(), today=sod(now);
  var allAcc=credit.concat(debit);
  function accOf(bank){var b=String(bank||'').toLowerCase();for(var i=0;i<allAcc.length;i++)if(b.indexOf(allAcc[i].toLowerCase())>=0)return allAcc[i];return bank||'Other';}
  var seen={}, tx=[];
  (data||[]).forEach(function(r){
    var sms=cR?zaStr(r[cR.dataindex]):'', cat=cC?zaStr(r[cC.dataindex]):'';
    if(/units at NAV/i.test(sms)||/^market$/i.test(cat))return;
    if(/\b(credited|received|deposited|refunded|reversed)\b/i.test(sms)&&!/\b(debited|deducted|spent|paid|withdrawn|sent)\b/i.test(sms)&&!/^(bonus|extra)$/i.test(cat))return;
    var d=zaParseDate(r[cT.dataindex]), amt=Math.abs(num(r[cA.dataindex]));if(!d||!amt)return;
    var ref=cU?zaStr(r[cU.dataindex]):''; if(ref){if(seen[ref])return;seen[ref]=1;}
    var t={row:cRow?r[cRow.dataindex]:null,d:d,amt:amt,payee:cP?zaStr(r[cP.dataindex]):'',bank:cB?zaStr(r[cB.dataindex]):'',cat:cat,note:cN?zaStr(r[cN.dataindex]):'',sms:sms};
    if(!t.cat&&t.payee&&rules[t.payee.toLowerCase()]){t.cat=rules[t.payee.toLowerCase()];t.auto=true;}
    var pl=(t.payee+' '+t.cat+' '+t.sms).toLowerCase(), lc=t.cat.toLowerCase();
    t.acc=accOf(t.bank); t.card=credit.some(function(c){return t.bank.toLowerCase().indexOf(c.toLowerCase())>=0;});
    t.pot=lc===potCat||/daily ?save/.test(lc); t.goal=/^goal ?save$/.test(lc);
    /* commitment match: same Category name, a payee keyword, or (blank category) amount within 2% and date within 3 days of the due day */
    t.commitOf=null;
    if(!t.pot&&!t.goal)commits.forEach(function(c){if(t.commitOf)return;var dd=Math.abs(t.d.getDate()-c.day);dd=Math.min(dd,Math.abs(dd-30));
      if(lc===c.name.toLowerCase()||c.keys.some(function(k){return pl.indexOf(k)>=0;})||(!lc&&!t.card&&c.amt>=1000&&Math.abs(t.amt-c.amt)<=c.amt*0.02&&dd<=3))t.commitOf=c;});
    t.commit=!!t.commitOf;
    t.sip=!t.pot&&(t.commitOf?t.commitOf.isSip:/indian clearing|\biccl\b|\bnach\b|\bach d|\bsip\b/.test(pl));
    t.billPay=!t.card&&/credit ?card|cc ?bill|card ?bill|card payment|\bcred\b|cred club|billdesk.*card/.test(pl);
    /* ATM withdrawal = money moved into your cash wallet, not spending; cash spends are logged with "Paid with: Cash" */
    t.atm=!t.card&&(/^(atm|cash withdrawal)$/.test(lc)||(!lc&&/\batm\b|cash withdraw|cash wdl/.test(pl)));
    t.cash=/^cash$/i.test(t.bank);
    t.sub=subs.some(function(s){return pl.indexOf(s.name.toLowerCase())>=0;})||/subscri/.test(lc);
    t.planned=/^planned$/.test(lc); t.bonus=/^(bonus|extra)$/.test(lc);
    t.invest=/^(invest|investment|emergency fund)$/.test(lc);   /* spare money moved to EF / FD / SIP top-up: leaves the bank, isn't spending */
    t.topup=/^(plan top-?up|top-?up)$/.test(lc);                 /* spare bank money put into a plan: counts for the plan, NOT a pot send, so the daily budget is untouched */
    t.potmove=/^pot ?to ?plan$/.test(lc);                        /* money already in the pot earmarked for a plan: nothing leaves the bank, it just moves from "free pot" to the plan */
    /* v20: a refill pays the emergency fund back; a one-off is a big surprise paid from the free pot, then the emergency fund.
     * Neither touches the daily number. The one-off's split is written in its note: "One-off · pot 1200 · ef 1800". */
    t.refill=/^(ef|backup) ?refill$/.test(lc);   /* old rows only: v21 refills are withheld from the daily number, nothing is logged */
    t.oneoff=/one-?off/i.test(t.note)&&/\bpot\s+\d|\b(?:bk|ef)\s+\d/i.test(t.note);
    if(t.oneoff){var mp=/\bpot\s+(\d+(?:\.\d+)?)/i.exec(t.note),me=/\b(?:bk|ef)\s+(\d+(?:\.\d+)?)/i.exec(t.note);t.ooPot=mp?+mp[1]:0;t.ooBk=me?+me[1]:0;}
    t.key=ref||(zaStr(r[cT.dataindex]).slice(0,16)+'|'+amt+'|'+t.payee);
    t.spend=!(t.atm||t.pot||t.goal||t.sip||t.billPay||t.commit||t.sub||t.planned||t.bonus||t.invest||t.topup||t.potmove||t.refill||t.oneoff||/^(transfer|self|salary|income|reimbursement|reimbursable|refund)$/.test(lc));
    /* ONE POT: every daily send is pot money, whatever its note says (old split notes are ignored).
       Only a plan set to "save separately" has its own rows: category "Plan save" (or a top-up / pot-to-plan move) naming the plan. */
    t.plansave=/^plan ?save$/.test(lc);
    t.sepPaid=t.planned&&/plan savings/i.test(t.note);   /* bought from a separately saved plan: not taken from the pot */
    t.planName='';if(t.plansave||t.topup||t.potmove){var m2=/plan:\s*(.+?)\s*(?:\u00b7|\u20b9|$)/i.exec(t.payee)||/plan:\s*(.+?)\s*(?:\u00b7|\u20b9|$)/i.exec(t.note);if(m2)t.planName=planKey(m2[1]);}
    if(t.plansave)t.spend=false;
    t.cat=t.cat||'Uncategorised'; tx.push(t);});
  tx.sort(function(a,b){return a.d-b.d;});
  var mStart=new Date(today.getFullYear(),today.getMonth(),1), dim=new Date(today.getFullYear(),today.getMonth()+1,0).getDate(), dayNo=today.getDate();
  function inDay(t,d){return t.d>=d&&t.d<new Date(+d+DAY);}
  /* ===== v21 · ENVELOPES =====
   * Category envelopes (Fuel): every spend in the category comes from a monthly amount set aside first.
   *   Size = your 3-month average for that category, adjusted by the app. A cap you set (Month → caps) wins.
   * Big spends: any other single spend of at least bigPct% (70%) of the daily share, and never less than ₹250,
   *   comes from ONE shared envelope, so one order doesn't wipe out a day. One tap on an entry flips it (app.flips). */
  var envCats=String(S('bulkCategories','Fuel')).toLowerCase().split(',').map(function(x){return x.trim();}).filter(function(x){return x&&x.indexOf('>')<0;});
  var bigPct=Math.max(10,Math.min(200,num(S('bigPct','70'))||70)), bigFloor=Math.max(1,num(S('bigMin','250'))||250);
  var flips={};try{flips=JSON.parse(S('flipJSON','{}'))||{};}catch(e){}
  var firstTx=tx.length?tx[0].d:today, histMonths=Math.max(0,Math.min(3,(mStart-firstTx)/(30.4*DAY))), h91=new Date(+mStart-91*DAY);
  tx.forEach(function(t){t.env=null;t.bigCand=false;t.flipped=false;if(!t.spend)return;var k=String(t.cat).toLowerCase();if(envCats.indexOf(k)>=0)t.env=k;});
  var todayEnd=new Date(+today+DAY);
  function envObj(k,name,m,extra){var used=tx.filter(function(t){return t.env===k&&t.d>=mStart&&t.d<todayEnd;}),spent=used.reduce(function(a,t){return a+t.amt;},0);
    var o={key:k,name:name,monthly:m,spent:spent,left:Math.max(0,m-spent),over:Math.max(0,spent-m),fills:used.length,last:used.length?used[used.length-1]:null,list:used};
    for(var x in (extra||{}))o[x]=extra[x];return o;}
  var envelopes=envCats.map(function(k){var w=weekly.filter(function(x){return x.name.toLowerCase()===k;})[0];
    var capKey=Object.keys(catCaps).filter(function(n){return n.toLowerCase()===k;})[0];
    var hist=tx.filter(function(t){return t.env===k&&t.d<mStart&&t.d>=h91;}).reduce(function(a,t){return a+t.amt;},0),avg=histMonths>=0.5&&hist>0?hist/histMonths:0;
    var weeklyM=w?Math.round(w.amt*dim/7/50)*50:0,m=capKey?num(catCaps[capKey]):avg>0?Math.round(avg/50)*50:weeklyM;
    return envObj(k,w?w.name:(capKey||k.charAt(0).toUpperCase()+k.slice(1)),m,{avg:avg,auto:!capKey,src:capKey?'cap':avg>0?'avg':'weekly',months:histMonths});});
  var catEnvM=envelopes.reduce(function(a,e){return a+e.monthly;},0), leftoverM=Math.max(0,budget-catEnvM);
  /* the Big spends line follows your daily share, so it means "most of a day" whatever the month looks like */
  var bigMin=Math.max(bigFloor,Math.round(leftoverM/dim*bigPct/100/10)*10);
  tx.forEach(function(t){if(!t.spend||t.env)return;t.bigCand=t.amt>=bigMin;var f=flips[t.key],inEnv=f==='e'?true:f==='d'?false:t.bigCand;t.flipped=inEnv!==t.bigCand;if(inEnv)t.env='big';});
  tx.forEach(function(t){t.bulk=!!t.env;});
  /* Big spends size: your 3-month average of big spends, capped at 25% of the leftover; no history → 15% of it. */
  var bigHist=tx.filter(function(t){return t.env==='big'&&t.d<mStart&&t.d>=new Date(+mStart-91*DAY);}).reduce(function(a,t){return a+t.amt;},0);
  var bigAvg=histMonths>=0.5&&bigHist>0?bigHist/histMonths:0;
  var bigIdeal=Math.round((bigAvg>0?Math.min(bigAvg,leftoverM*0.25):leftoverM*0.15)/50)*50;
  var bigRaw=String(S('bigEnv','')).trim(),bigSet=bigRaw!==''&&!isNaN(+bigRaw);
  var bigM=bigSet?Math.max(0,Math.min(leftoverM,Math.round(+bigRaw))):bigIdeal;
  envelopes.push(envObj('big','Big spends',bigM,{ideal:bigIdeal,auto:!bigSet,avg:bigAvg,min:bigMin}));
  envelopes=envelopes.filter(function(e){return e.monthly>0||e.spent>0;});
  var envM=envelopes.reduce(function(a,e){return a+e.monthly;},0), envMap={};envelopes.forEach(function(e){envMap[e.key]=e;});
  var bulkCats=envelopes.map(function(e){return e.key;});
  var dayBudget=Math.max(0,budget-envM), base=dayBudget/dim;
  /* month-to-date envelope spend up to the end of day d: only the part above the envelope spills into that day */
  function envCum(k,end,ms){return tx.reduce(function(a,t){return a+(t.env===k&&t.d>=ms&&t.d<end?t.amt:0);},0);}
  function envSpill(d){var ms=new Date(d.getFullYear(),d.getMonth(),1),e=new Date(+d+DAY);return bulkCats.reduce(function(a,k){var lim=envMap[k]?envMap[k].monthly:0;
    return a+Math.max(0,envCum(k,e,ms)-lim)-Math.max(0,envCum(k,d,ms)-lim);},0);}
  function spendOn(d){var e=new Date(+d+DAY);return tx.reduce(function(a,t){return a+(t.spend&&!t.env&&t.d>=d&&t.d<e?t.amt:0);},0)+envSpill(d);}
  function bulkShareOn(d){var e=new Date(+d+DAY);return tx.filter(function(t){return t.env&&t.d>=d&&t.d<e;}).map(function(t){return {t:t,env:envMap[t.env]||null};});}
  function potOn(d){return tx.filter(function(t){return t.pot&&inDay(t,d);}).reduce(function(a,t){return a+t.amt;},0);}
  function goalOn(d){return tx.filter(function(t){return t.goal&&inDay(t,d);}).reduce(function(a,t){return a+t.amt;},0);}

  /* ===== v21 · rules you can change in the app (You → Settings) ===== */
  var payCut=Math.max(0,num(S('payCut','1000'))), payDays=Math.max(1,Math.min(14,parseInt(S('payDays','3'),10)||3));
  var refillMax=Math.max(1,Math.min(14,parseInt(S('refillDays','14'),10)||14)), refillPct=Math.max(5,Math.min(100,num(S('refillPct','15'))||15));
  var oneOffPct=Math.max(0.5,num(S('oneOffPct','3'))||3), oneOffMin=Math.max(bigMin,Math.round(salary*oneOffPct/100/10)*10);
  var backupFloor=Math.max(0,num(S('backupFloor','20000')));
  /* investments you enter (FD, RD, PPF, mutual funds, stocks…). The ones marked "emergency" are your emergency money. */
  var invIn=[];try{invIn=JSON.parse(S('investmentsJSON','[]'))||[];}catch(e){}
  var FIXED_INV={fd:4,rd:4,ppf:1,epf:1,bond:1};   /* compounding per year for fixed-return types (FD/RD: quarterly) */
  var investments=invIn.map(function(x){var amt=+x.amt||0,rate=+x.rate||0,st=x.start?zaParseDate(x.start):null,mat=x.maturity?zaParseDate(x.maturity):null,typ=String(x.type||'other').toLowerCase(),n=FIXED_INV[typ];
    var o={id:x.id||'',type:typ,name:x.name||typ.toUpperCase(),amt:amt,rate:rate,start:st?sod(st):null,maturity:mat?sod(mat):null,ef:!!x.ef,value:amt,matValue:null,daysLeft:null,fixed:n!=null&&rate>0};
    if(o.fixed&&o.start){var yrs=function(a,b){return Math.max(0,(b-a)/(365*DAY));},k=n||1;
      o.value=Math.round(amt*Math.pow(1+rate/100/k,k*yrs(o.start,today>o.maturity&&o.maturity?o.maturity:today)));
      if(o.maturity)o.matValue=Math.round(amt*Math.pow(1+rate/100/k,k*yrs(o.start,o.maturity)));}
    else if(x.value!=null&&x.value!=='')o.value=+x.value||amt;
    if(o.maturity)o.daysLeft=Math.round((o.maturity-today)/DAY);
    return o;});
  var invTotal=investments.reduce(function(a,x){return a+x.value;},0);

  /* ===== v21 · CLAIMS (work reimbursements): Unsorted / To file / Filed / Received =====
   * Only FILED claims count as money coming back. Nothing raises the daily number until you mark it Received
   * (that writes a "Reimbursement" row, which adds to the bank). */
  var claimsIn=[];try{claimsIn=JSON.parse(S('claimsJSON','[]'))||[];}catch(e){}
  var claims=claimsIn.map(function(c){var bills=(c.bills||[]).map(function(b){return {ref:b.ref||'',amt:+b.amt||0,what:b.what||'Bill',date:b.date||''};});
    var tot=(+c.lump||0)+bills.reduce(function(a,b){return a+b.amt;},0),fa=c.filedAt?zaParseDate(c.filedAt):null;
    return {id:c.id,name:c.name||'Trip',status:c.status||'tofile',lump:+c.lump||0,bills:bills,total:tot,filedAt:fa?sod(fa):null,recvAmt:+c.recvAmt||0,
      age:fa?Math.round((today-sod(fa))/DAY):null,late:!!(fa&&c.status==='filed'&&(today-sod(fa))/DAY>30),unsorted:c.id==='unsorted'};});
  var claimFiled=claims.filter(function(c){return c.status==='filed';}).reduce(function(a,c){return a+c.total;},0);
  var claimToFile=claims.filter(function(c){return c.status==='tofile';}).reduce(function(a,c){return a+c.total;},0);

  var plansIn=[];try{plansIn=JSON.parse(S('plansJSON','[]'))||[];}catch(e){}
  /* yearly funds (off by default) become Normal plans due on the 1st of their month */
  var fundCfg={};try{fundCfg=JSON.parse(S('fundCfgJSON','{}'))||{};}catch(e){}
  sinking.forEach(function(f){var cfg=fundCfg[f.name]||{};if(cfg.off)return;var yearly=+cfg.yearly||f.yearly;var mi=MON[String(f.due).slice(0,3).toLowerCase()];if(mi==null||!yearly)return;var y=today.getFullYear()+(mi<=today.getMonth()?1:0),nm=f.name+' '+y;
    if(plansIn.some(function(p){return p.name===nm;}))return;plansIn.push({name:nm,amt:yearly,date:y+'-'+('0'+(mi+1)).slice(-2)+'-01',priority:'Normal',fund:true,key:f.name,paused:!!cfg.paused});});
  var dLeftM=dim-dayNo+1, todayKey=today.getFullYear()+'-'+('0'+(today.getMonth()+1)).slice(-2)+'-'+('0'+today.getDate()).slice(-2);
  /* SIP is an auto-debit (like rent), never counted as savings */
  var sipMonthly=commits.filter(function(c){return c.isSip;}).reduce(function(a,c){return a+c.amt;},0);
  var sipC=commits.filter(function(c){return c.isSip;})[0],sipStart=String(S('sipStart','2025-02')),sipMonths=0;
  if(sipC){var sp0=sipStart.split('-'),sy=+sp0[0],sm=+sp0[1]-1;sipMonths=(today.getFullYear()-sy)*12+(today.getMonth()-sm)+(dayNo>=sipC.day?1:0);sipMonths=Math.max(0,sipMonths);}
  var sipInvested=sipMonths*sipMonthly;
  function priOf(p){return /crucial/i.test(String(p||''))?'Crucial':'Normal';}
  var PRI_RANK={Crucial:0,Normal:1};

  /* ===== ONE pot. potAnchor = the balance you confirmed on a day; rows from that day on move it. ===== */
  var potAnchor=null;try{potAnchor=JSON.parse(S('potAnchorJSON','null'));}catch(e){}
  var anchorDay=potAnchor&&potAnchor.from?sod(zaParseDate(potAnchor.from)):null, anchorAmt=potAnchor?(+potAnchor.amt||0):0;
  function afterAnchor(t){return !anchorDay||t.d>=anchorDay;}
  function potDelta(t){if(!afterAnchor(t))return 0;if(t.pot||t.plansave||t.topup)return t.amt;if(t.planned)return -t.amt;if(t.oneoff)return -(t.ooPot||0);return 0;}
  function potBefore(d){return anchorAmt+tx.reduce(function(a,t){return a+(t.d<d?potDelta(t):0);},0);}
  var potBal=anchorAmt+tx.reduce(function(a,t){return a+potDelta(t);},0);

  /* ===== v21 · EMERGENCY MONEY = your FD (and any investment marked "emergency"). The app never uses it. ===== */
  var efInv=investments.filter(function(x){return x.ef;}),efBase=efund;
  if(efInv.length)efund=efInv.reduce(function(a,x){return a+x.amt;},0);
  var efTarget=efund;

  /* ===== v21 · BACKUP: always keep backupFloor (₹20,000) in the bank =====
   * A surprise the free pot can't cover (or a crucial plan you couldn't finish) may borrow from it.
   * The refill is mandatory and comes first: it is held back from your daily number (the money simply stays in the bank).
   * Its length is worked out per borrow: the fewest days (1-14) where each day's refill stays within refillPct% (15%)
   * of the daily share. A small borrow clears in a few days; a big one runs up to 14.
   * A claim you file covers it: from the day a claim is filed, the refill stops for the part the claim covers. */
  function refillDaysFor(amt){var cap=Math.max(1,(leftoverM/dim)*refillPct/100);for(var d=1;d<=refillMax;d++)if(Math.ceil(amt/d)<=cap)return d;return refillMax;}
  var borrowsIn=[];try{borrowsIn=JSON.parse(S('borrowsJSON','[]'))||[];}catch(e){}
  var borrows=borrowsIn.map(function(b){var f=zaParseDate(b.from),a=zaParseDate(b.at),amt=+b.amt||0;return {id:b.id||'',plan:b.plan||'',amt:amt,at:a?sod(a):today,from:f?sod(f):null,days:Math.min(refillMax,+b.days||refillDaysFor(amt)),why:b.plan||b.why||'Borrowed'};})
    .filter(function(b){return b.amt>0&&b.from;});
  tx.forEach(function(t){if(t.oneoff&&t.ooBk>0){var d0=sod(t.d);borrows.push({id:'oo-'+t.key,plan:'',amt:t.ooBk,at:d0,from:new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+1),days:refillDaysFor(t.ooBk),why:(t.payee||t.cat)+' (one-off)'});}});
  borrows.sort(function(a,b){return a.at-b.at;});
  /* filed claims cover borrows, oldest borrow first, from the day they were filed */
  var claimCover=claims.filter(function(c){return (c.status==='filed'||c.status==='received')&&c.filedAt&&!c.unsorted;}).map(function(c){return {d:c.filedAt,amt:c.total};});
  function coveredBy(b,d){var left=0;claimCover.forEach(function(c){if(c.d<=d)left+=c.amt;});   /* a claim filed before the borrow covers it too */
    for(var i=0;i<borrows.length&&borrows[i]!==b;i++)left-=borrows[i].amt;return Math.max(0,Math.min(b.amt,left));}
  /* refill held back on day d: each borrow is split evenly over its days; whatever a filed claim covers is dropped */
  function refillOn(d){return borrows.reduce(function(a,b){if(d<b.from)return a;var k=Math.round((d-b.from)/DAY);if(k>=b.days)return a;
    var per=Math.ceil(b.amt/b.days),done=Math.min(b.amt,per*k),left=Math.max(0,b.amt-done-coveredBy(b,d));return a+Math.min(per,left);},0);}
  function refillLeftAfter(d){return borrows.reduce(function(a,b){var k=d<b.from?0:Math.min(b.days,Math.round((d-b.from)/DAY)+1),per=Math.ceil(b.amt/b.days);
    return a+Math.max(0,b.amt-Math.min(b.amt,per*k)-coveredBy(b,d));},0);}
  var efBorrowed=borrows.reduce(function(a,b){return a+b.amt;},0),efRefilled=0,efOwed=refillLeftAfter(new Date(+today-DAY));
  var refillDays=refillMax;
  /* a received claim: what it puts back into the backup, then the rest is spread over the rest of that month as daily money */
  var claimDaily=claims.filter(function(c){return c.status==='received';}).map(function(c){var src=claimsIn.filter(function(x){return x.id===c.id;})[0]||{},ra=src.recvAt?sod(zaParseDate(src.recvAt)):null;
    /* spread over the rest of that month, but never fewer than 14 days, so a claim landing on the 30th isn't one huge day */
    if(!ra)return null;var extra=Math.max(0,(c.recvAmt||c.total)-(+src.toBackup||0)),me=new Date(ra.getFullYear(),ra.getMonth()+1,1),end=new Date(Math.max(+me,+ra+14*DAY)),days=Math.max(1,Math.round((end-ra)/DAY));
    return {name:c.name,from:ra,to:end,per:extra/days,extra:extra,toBackup:+src.toBackup||0};}).filter(function(x){return x&&x.extra>0;});
  function claimOn(d){return claimDaily.reduce(function(a,c){return a+(d>=c.from&&d<c.to?c.per:0);},0);}

  /* ===== PLANS. Crucial = a fixed daily amount (still needed ÷ days left, to the rupee), no cap.
   * Normal = progress and a hint only; never changes your number. Paused = takes nothing. ===== */
  var plansCalc=plansIn.filter(function(p){return !p.bought;}).map(function(p){var pd=p.date?zaParseDate(p.date):null,cr=p.created?zaParseDate(p.created):null,nm=planKey(p.name);
    var bor=borrows.filter(function(b){return b.plan&&planKey(b.plan)===nm;}).reduce(function(a,b){return a+b.amt;},0);
    return {fund:!!p.fund,key:p.key||'',name:p.name,amt:+p.amt||0,date:p.date||'',due:pd?sod(pd):null,created:cr?sod(cr):null,priority:priOf(p.priority),
      paused:!!p.paused||/hold|optional|delay/i.test(String(p.priority||'')),borrowed:bor,covered:0,saved:0,left:0,days:0,daily:0,hint:0,overdue:false,realism:null};});
  var planOrder=plansCalc.slice().sort(function(a,b){return PRI_RANK[a.priority]-PRI_RANK[b.priority]||((a.due||8e15)-(b.due||8e15));});
  function coverBy(bal){var c={};planOrder.forEach(function(p){var want=Math.max(0,p.amt-p.borrowed),x=Math.min(want,Math.max(0,bal));bal-=x;c[p.name]=x;});return c;}
  function planDailyOn(d){var cov=coverBy(potBefore(d)),tot=0,per=[];
    planOrder.forEach(function(p){if(p.priority!=='Crucial'||p.paused||!p.due||p.due<d||(p.created?p.created>d:d<today))return;
      var left=Math.max(0,p.amt-p.borrowed-cov[p.name]);if(left<0.5)return;var a=Math.ceil(left/(Math.round((p.due-d)/DAY)+1));tot+=a;per.push({name:p.name,amt:a});});
    return {total:tot,per:per};}

  /* ===== v20 · THE DAILY RULE =====
   * Spend from today's number. What you don't spend goes to the pot the next day.
   * Overspend: up to payCut (₹1,000) all of it comes off tomorrow; more than that, evenly over payDays (3).
   * A day that can't absorb its share carries the rest to the next day: it is never dropped.
   * Crucial plans and an emergency-fund refill are fixed daily amounts taken before the day's number. */
  var SIM0=new Date(today.getFullYear(),today.getMonth(),today.getDate()-14),cacheP={},cacheR={},cacheS={};
  function dayAt(i){return new Date(SIM0.getFullYear(),SIM0.getMonth(),SIM0.getDate()+i);}
  function planAt(d){return cacheP[+d]||(cacheP[+d]=planDailyOn(d));}
  function refillAt(d){return cacheR[+d]!=null?cacheR[+d]:(cacheR[+d]=refillOn(d));}
  function spendAt(d){return cacheS[+d]!=null?cacheS[+d]:(cacheS[+d]=spendOn(d));}
  function baseAt(d){return dayBudget/new Date(d.getFullYear(),d.getMonth()+1,0).getDate();}
  function simulate(extra){var owe={},carry=0,rows=[];
    for(var i=0;i<=15;i++){var d=dayAt(i),cl=claimOn(d),b=baseAt(d)+cl,pl=planAt(d),rf=refillAt(d),due=(owe[i]||0)+carry,avail=b-pl.total-rf,pay=Math.min(due,Math.max(0,avail));
      carry=due-pay;var share=Math.max(0,avail-pay),past=i<=14,sp=past?spendAt(d)+(i===14?(extra||0):0):null;
      var r={d:d,base:b,claim:cl,plan:pl.total,plans:pl.per,refill:rf,owed:due,pay:pay,carry:carry,share:share,sp:sp,over:0,left:0,spread:false};
      if(past){var diff=sp-share;if(diff>0.5){r.over=diff;if(diff<=payCut)owe[i+1]=(owe[i+1]||0)+diff;else{r.spread=true;for(var j=1;j<=payDays;j++)owe[i+j]=(owe[i+j]||0)+diff/payDays;}}
        else r.left=Math.max(0,-diff);}
      rows.push(r);}
    /* still owed after today's payback: what today couldn't absorb + everything scheduled from tomorrow on */
    var later=rows[14].carry;for(var k in owe)if(+k>=15)later+=owe[k];rows.later=later;
    return rows;}
  var SIM=simulate(0),T=SIM[14],Y=SIM[13],TM=SIM[15];
  var limitBase=T.base,limitToday=T.share,spentToday=T.sp,planToday=T.plan,refillToday=T.refill,payToday=T.pay,owedAfter=SIM.later;
  var leftover=Math.floor(Y.left);
  /* this month, day by day, for the charts (week bars, streaks, pace) */
  var simAt={};SIM.forEach(function(r){simAt[+r.d]=r;});
  var hist=[],cumSpend=0,cumPot=0;
  for(var dn=1;dn<=dim;dn++){var d0=new Date(today.getFullYear(),today.getMonth(),dn),sr=simAt[+d0],past=d0<=today,sp=past?spendAt(d0):null,pt=past?potOn(d0):0;
    hist.push({d:d0,lim:sr?sr.share:base,sp:sp,pot:pt,surplusBefore:base*(dn-1)-cumSpend-cumPot,cs:cumSpend,cp:cumPot,allow:sr?sr.share:base});
    if(past){cumSpend+=sp;cumPot+=pt+goalOn(d0);}}
  var H=hist[dayNo-1],surplus=H.surplusBefore;
  var yH={d:Y.d,lim:Y.share,sp:Y.sp,pot:potOn(Y.d),allow:Y.share,over:Y.over,left:Y.left};

  /* ===== today's send: yesterday's leftover + crucial plans → the pot. A backup refill is never sent anywhere:
   * it is held back from today's number, so it stays in the bank and tops the ₹20k backup up again. ===== */
  var potRowsToday=tx.filter(function(t){return t.pot&&inDay(t,today);}).reduce(function(a,t){return a+t.amt;},0);
  var potWant=leftover+planToday,potLeftToday=Math.max(0,Math.round(potWant-potRowsToday)),refillLeft=0;
  var pushToday=potLeftToday,potToday=potRowsToday,potDone=pushToday<=0&&potToday>0;

  /* ===== plan status + the realism check ===== */
  var covNow=coverBy(potBal),todayPlans={};T.plans.forEach(function(x){todayPlans[x.name]=x.amt;});
  function potSum(days){var from=new Date(+today-days*DAY);return tx.filter(function(t){return t.pot&&t.d>=from&&t.d<today;}).reduce(function(a,t){return a+t.amt;},0);}
  var save7=potSum(7),avgSave=save7>0?save7/7:potSum(28)/28;
  var realState={};try{realState=JSON.parse(S('realismJSON','{}'))||{};}catch(e){}
  plansCalc.forEach(function(p){p.covered=covNow[p.name]||0;p.saved=p.covered+p.borrowed;p.left=Math.max(0,p.amt-p.saved);
    p.days=p.due?Math.max(1,Math.round((p.due-today)/DAY)+1):dLeftM;p.overdue=!!(p.due&&p.due<today&&p.left>0.5);
    p.daily=todayPlans[p.name]||0;p.hint=!p.paused&&!p.overdue&&p.left>0.5&&p.priority==='Normal'?Math.ceil(p.left/p.days):0;
    if(p.priority==='Crucial'&&!p.paused&&!p.overdue&&p.left>0.5){var st=realState[p.name],sa=st&&st.at?zaParseDate(st.at):null,fire=p.daily>avgSave+0.5;
      var ask=fire&&(!st||Math.abs(p.daily-(+st.daily||0))>0.2*Math.max(1,+st.daily||0)||!sa||(today-sod(sa))/DAY>=3);
      p.realism={fire:fire,ask:ask,avg:avgSave,borrowOpen:true};}});   /* v21: a crucial plan may borrow from the ₹20k backup */
  /* pot money covering a crucial plan is protected; the rest is free (one-offs can use it) */
  var potHeld=plansCalc.reduce(function(a,p){return a+(p.priority==='Crucial'?p.covered:0);},0),potFree=Math.max(0,potBal-potHeld);
  /* a one-off: the free pot first, the rest borrowed from the bank backup with a refill sized to the amount */
  function oneOffSplit(amt){var fromPot=Math.min(Math.max(0,Math.floor(potFree)),amt),bk=Math.max(0,amt-fromPot),days=bk?refillDaysFor(bk):0;
    return {pot:fromPot,bk:bk,ef:bk,days:days,perDay:bk?Math.ceil(bk/days):0};}

  /* ----- tomorrow: what tomorrow's number becomes if you spend `extra` more today ----- */
  function tomorrowFor(extra){var s=extra?simulate(extra):SIM,t=s[15],td=s[14];
    return {newMonth:false,share:t.share,allow:t.share,save:0,plan:t.plan,refill:t.refill,pay:t.pay,base:t.base,over:td.over,spread:td.spread,per:td.spread?td.over/payDays:td.over};}
  /* ----- one day's spending vs your usual, by category (the "what was extra" part) ----- */
  function dayReport(d,extraTx){var e=new Date(+d+DAY),from=new Date(+d-56*DAY),cats={};
    tx.concat(extraTx||[]).forEach(function(t){if(!t.spend||t.bulk)return;var k=t.cat||'Other';var c=cats[k]=cats[k]||{cat:k,amt:0,usual:0,tx:[]};
      if(t.d>=d&&t.d<e){c.amt+=t.amt;c.tx.push(t);}else if(t.d>=from&&t.d<d)c.usual+=t.amt/56;});
    return Object.keys(cats).map(function(k){var c=cats[k];c.extra=Math.max(0,c.amt-c.usual);c.top=c.tx.sort(function(a,b){return b.amt-a.amt;})[0]||null;return c;}).filter(function(c){return c.amt>0;}).sort(function(a,b){return b.extra-a.extra||b.amt-a.amt;});}
  /* ----- short rules to recover from an overspend ----- */
  function fixFor(over,rep,tmr,when){when=when||'Tomorrow';var wl=when.toLowerCase(),out=[],top=(rep||[]).filter(function(c){return c.extra>=50;})[0];
    if(tmr&&!tmr.newMonth)out.push(when+'\u2019s number is '+inr(tmr.allow)+'. Treat it as the hard limit.');
    if(top)out.push('Keep '+top.cat+' to your usual '+inr(Math.max(0,Math.round(top.usual/10)*10))+' '+wl+(top.top&&top.top.payee?' (skip '+top.top.payee+')':'')+'.');
    if(over>payCut)out.push('It\u2019s more than '+inr(payCut)+', so it comes back evenly: '+inr(over/payDays)+' a day for '+payDays+' days.');
    return out;}
  var review={d:Y.d,spent:Y.sp||0,allow:Y.share,over:Y.over,under:Y.left,spread:Y.spread,per:Y.spread?Y.over/payDays:Y.over,days:Y.spread?payDays:1,pot:potOn(Y.d),rep:dayReport(Y.d)};
  review.fix=review.over>0?fixFor(review.over,review.rep,{allow:limitToday},'Today'):[];
  var spentM=tx.filter(function(t){return t.spend&&t.d>=mStart&&t.d<new Date(+today+DAY);}).reduce(function(a,t){return a+t.amt;},0);
  var potM=tx.filter(function(t){return t.pot&&t.d>=mStart;}).reduce(function(a,t){return a+t.amt;},0), potAll=tx.filter(function(t){return t.pot;}).reduce(function(a,t){return a+t.amt;},0);
  var potPushes=tx.filter(function(t){return t.pot&&t.d>=mStart;}).length;
  var topupAll=tx.filter(function(t){return t.topup;}).reduce(function(a,t){return a+t.amt;},0);
  var potStart=anchorAmt;
  /* week (Mon-Sun) */
  var wd=(today.getDay()+6)%7, wStart=new Date(+today-wd*DAY), wEnd=new Date(+wStart+7*DAY);
  var week=[];for(var i=0;i<7;i++){var di=new Date(+wStart+i*DAY);var hi=(di.getMonth()===today.getMonth())?hist[di.getDate()-1]:null;week.push({d:di,sp:di<=today?spendOn(di):null,lim:hi?hi.lim:base,pot:di<=today?potOn(di):0,future:di>today,isToday:+di===+today});}
  var wTx=tx.filter(function(t){return t.spend&&t.d>=wStart&&t.d<wEnd;}), wSpent=wTx.reduce(function(a,t){return a+t.amt;},0), wBudget=base*7;
  function catMatch(t,n){var k=n.toLowerCase();return (t.cat+' '+t.payee).toLowerCase().indexOf(k)>=0;}
  var daysLeftW=7-wd;
  weekly.forEach(function(w){w.spent=wTx.filter(function(t){return catMatch(t,w.name);}).reduce(function(a,t){return a+t.amt;},0);w.left=w.amt-w.spent;w.perDay=w.left/Math.max(1,daysLeftW);w.pace=w.amt*(wd+1)/7;w.hot=w.spent>w.pace+1;});
  var wCats={};wTx.forEach(function(t){wCats[t.cat]=(wCats[t.cat]||0)+t.amt;});
  var wForecast=wSpent+(wd>0?(wSpent-spentToday)/wd:base)*(6-wd)+Math.max(0,limitToday-spentToday)*0+0;
  /* usual same-weekday + weekend */
  function avgWeekday(dow,n){var vals=[];for(var k=1;k<=n;k++){var dd=new Date(+today-(((today.getDay()-dow+7)%7)||7)*DAY-(k-1)*7*DAY);vals.push(spendOn(dd));}return vals.reduce(function(a,b){return a+b;},0)/Math.max(1,vals.length);}
  var yUsual=yH?avgWeekday(yH.d.getDay(),8):0, weekendUsual=avgWeekday(6,8)+avgWeekday(0,8);
  /* streaks & score */
  var streakIn=0;for(var s=dayNo-2;s>=0;s--){var hs=hist[s];if(hs.sp!=null&&hs.sp<=hs.lim+0.5)streakIn++;else break;}
  var streakPot=0;for(var s2=dayNo-1;s2>=0;s2--){if(hist[s2].pot>0)streakPot++;else if(s2===dayNo-1)continue;else break;}
  var noSpendDays=hist.slice(0,dayNo-1).filter(function(h){return h.sp===0;}).length;
  var wPast=week.filter(function(x){return !x.future&&!x.isToday;}), wDen=Math.max(1,wPast.length);
  var sIn=wPast.filter(function(x){return x.sp<=x.lim+0.5;}).length, sPot=week.filter(function(x){return x.pot>0;}).length;
  /* on-plan days: cumulative surplus at end of day >= 0 */
  var sPlan=wPast.filter(function(x){if(x.d.getMonth()!==today.getMonth())return true;var h=hist[x.d.getDate()];return !h||h.surplusBefore>=-0.5;}).length;
  var score=Math.round((sIn/wDen*0.4+Math.min(1,sPot/wDen)*0.3+sPlan/wDen*0.3)*100);
  /* time of day (week) */
  var tod=[0,0,0,0];wTx.forEach(function(t){var h=t.d.getHours();tod[h>=5&&h<12?0:h<17&&h>=12?1:h>=17&&h<21?2:3]+=t.amt;});
  var payCard=wTx.filter(function(t){return t.card;}).reduce(function(a,t){return a+t.amt;},0);
  /* unusual + duplicates */
  var unusual=[];var hist90=tx.filter(function(t){return t.spend&&t.d<wStart&&t.d>=new Date(+today-90*DAY);});
  wTx.forEach(function(t){var same=hist90.filter(function(x){return x.payee&&x.payee===t.payee;}).map(function(x){return x.amt;}).sort(function(a,b){return a-b;});
    if(same.length>=3){var med=same[Math.floor(same.length/2)];if(t.amt>=med*1.5&&t.amt-med>=100)unusual.push({t:t,why:(t.amt/med).toFixed(1)+'\u00d7 usual'});}});
  weekly.forEach(function(w){var n=wTx.filter(function(t){return catMatch(t,w.name);});var usualN=hist90.filter(function(t){return catMatch(t,w.name);}).length/12.9;if(n.length>=2&&n.length>usualN*1.6+0.5)unusual.push({t:n[n.length-1],why:n.length+' in '+(wd+1)+' days',cat:w.name});});
  var dup=0,spx=tx.filter(function(t){return t.spend;});for(var u=1;u<spx.length;u++){var a=spx[u-1],b=spx[u];if(a.payee&&a.payee===b.payee&&a.amt===b.amt&&(b.d-a.d)<10*60*1000)dup++;}
  /* next 7 days */
  var next=[];var n7=new Date(+today+7*DAY);
  function addDue(name,amt,day,kind){for(var m=0;m<2;m++){var dd=new Date(today.getFullYear(),today.getMonth()+m,day);if(dd>today&&dd<=n7)next.push({d:dd,name:name,amt:amt,kind:kind});}}
  subs.forEach(function(s){addDue(s.name,s.amt,s.day,'sub');});commits.forEach(function(c){addDue(c.name,c.amt,c.day,'fixed');});
  /* cards: statements */
  var cyEnd=new Date(today.getFullYear(),today.getMonth()+(dayNo>cycleDay?1:0),cycleDay), lastStmt=new Date(cyEnd.getFullYear(),cyEnd.getMonth()-1,cycleDay), lastStart=new Date(lastStmt.getFullYear(),lastStmt.getMonth()-1,cycleDay+1);
  var dueDate=new Date(lastStmt.getFullYear(),lastStmt.getMonth()+(dueDay<=cycleDay?1:0),dueDay), nextDue=new Date(cyEnd.getFullYear(),cyEnd.getMonth()+(dueDay<=cycleDay?1:0),dueDay);
  var accts=allAcc.map(function(a){var isC=credit.indexOf(a)>=0, at=tx.filter(function(t){return t.acc===a;});
    function sum(f){return at.filter(f).reduce(function(x,t){return x+t.amt;},0);}
    var mt=at.filter(function(t){return t.spend&&t.d>=mStart;}), cats={};mt.forEach(function(t){cats[t.cat]=(cats[t.cat]||0)+t.amt;});
    var top=Object.keys(cats).sort(function(x,y){return cats[y]-cats[x];})[0]||'\u2014';
    var o={name:a,credit:isC,upi:upiMap[a.toLowerCase()]||'',week:sum(function(t){return t.spend&&t.d>=wStart&&t.d<wEnd;}),today:sum(function(t){return t.spend&&inDay(t,today);}),month:sum(function(t){return t.spend&&t.d>=mStart;}),n:mt.length,avg:mt.length?mt.reduce(function(x,t){return x+t.amt;},0)/mt.length:0,top:top,small:mt.filter(function(t){return t.amt<200;}).length,
      fixed:sum(function(t){return (t.commit||t.sip||t.sub)&&t.d>=mStart;}),pot:sum(function(t){return t.pot&&t.d>=mStart;}),potN:at.filter(function(t){return t.pot&&t.d>=mStart;}).length};
    if(isC){o.bill=sum(function(t){return t.spend&&t.d>=lastStart&&t.d<new Date(+lastStmt+DAY);})+sum(function(t){return t.sub&&t.d>=lastStart&&t.d<new Date(+lastStmt+DAY);});
      o.paid=tx.filter(function(t){return t.billPay&&t.d>lastStmt&&(t.payee+' '+t.sms+' '+t.note).toLowerCase().indexOf(a.toLowerCase())>=0;}).reduce(function(x,t){return x+t.amt;},0);
      o.due=Math.max(0,o.bill-o.paid);o.running=sum(function(t){return (t.spend||t.sub)&&t.d>lastStmt;});}
    return o;});
  var cardDue=accts.filter(function(a){return a.credit&&a.due>0;});
  cardDue.forEach(function(a){if(dueDate>today&&dueDate<=n7)next.push({d:dueDate,name:a.name+' card bill',amt:a.due,kind:'bill'});});
  next.sort(function(a,b){return a.d-b.d;});
  /* months history */
  var months=[];for(var mi=6;mi>=0;mi--){var md=new Date(today.getFullYear(),today.getMonth()-mi,1);months.push({k:mkey(md),d:md,spent:0,pot:0,sip:0,cats:{},n:0,daysIn:0,days:new Date(md.getFullYear(),md.getMonth()+1,0).getDate(),weeksOver:{},late:0,small:0,weekCat:{}});}
  var mIdx={};months.forEach(function(m,i){mIdx[m.k]=i;});
  tx.forEach(function(t){var i=mIdx[mkey(t.d)];if(i==null)return;var m=months[i];if(t.pot)m.pot+=t.amt;if(t.sip)m.sip+=t.amt;if(!t.spend)return;m.spent+=t.amt;m.n++;m.cats[t.cat]=(m.cats[t.cat]||0)+t.amt;if(t.amt<200)m.small+=t.amt;
    var wk=Math.floor((t.d.getDate()-1)/7);weekly.forEach(function(w){if(catMatch(t,w.name)){var kx=w.name+'|'+wk;m.weekCat[kx]=(m.weekCat[kx]||0)+t.amt;}});});
  /* SIP is an auto-debit: count it as saved once its day has passed, even if no SMS reached the sheet */
  var sipDay=commits.filter(function(c){return c.isSip;}).reduce(function(a,c){return Math.min(a,c.day);},31);
  months.forEach(function(m){if(sipMonthly&&(m.k<mkey(today)||dayNo>=sipDay))m.sip=Math.max(m.sip,sipMonthly);});
  months.forEach(function(m){var b=dayBudget/m.days;for(var dd=1;dd<=m.days;dd++){var d1=new Date(m.d.getFullYear(),m.d.getMonth(),dd);if(d1>=today)break;if(spendOn(d1)<=b)m.daysIn++;}
    m.saved=m.pot; /* SIP is an auto-debit, not counted as savings */ var isCurM=m.k===mkey(today); m.rate=salary?(isCurM?m.saved:(m.saved+Math.max(0,budget-m.spent-m.pot)))/salary*100:0; m.hasData=m.n>=5&&tx.length&&tx[0].d<=new Date(m.d.getFullYear(),m.d.getMonth(),4);});
  var cur=months[6], past=months.slice(0,6).filter(function(m){return m.hasData;}), last=past.length?past[past.length-1]:null;
  /* commitments are auto-debits: treated as paid on their due day whether or not an SMS shows up */
  var commitStatus=commits.map(function(c){var pd=tx.filter(function(t){return t.commitOf===c&&t.d>=mStart;}),due=new Date(today.getFullYear(),today.getMonth(),Math.min(c.day,dim));
    return {c:c,seen:pd.length>0,paid:pd.length>0||today>=due,auto:!pd.length&&today>=due,paidAmt:pd.length?pd.reduce(function(a,t){return a+t.amt;},0):(today>=due?c.amt:0),due:due};});
  /* monthly category caps (hard stops). Default = weekly limit x 4.33; edited caps override */
  var capNames={},capList=[];weekly.forEach(function(w){capNames[w.name]=Math.round(w.amt*4.33/100)*100;});for(var ck in catCaps)capNames[ck]=+catCaps[ck]||0;
  var mSpendTx=tx.filter(function(t){return t.spend&&t.d>=mStart&&t.d<new Date(+today+DAY);});
  Object.keys(capNames).forEach(function(n){var cap=capNames[n];if(!cap)return;var s=mSpendTx.filter(function(t){return catMatch(t,n);}).reduce(function(a,t){return a+t.amt;},0);
    capList.push({name:n,cap:cap,spent:s,left:cap-s,pace:cap*dayNo/dim,pct:s/cap,perDay:Math.max(0,cap-s)/dLeftM,state:s>=cap?'stop':s>=cap*0.8?'warn':'ok',custom:catCaps[n]!=null});});
  /* cash wallet: ATM withdrawals in, cash spends out, from the day you last set your cash in hand */
  function sumT(f){return tx.filter(f).reduce(function(a,t){return a+t.amt;},0);}
  var wSince=walletCfg.start?new Date(walletCfg.start):null,d30=new Date(+today-30*DAY);
  var atm30=sumT(function(t){return t.atm&&t.d>=d30;}),cash30=sumT(function(t){return t.cash&&t.spend&&t.d>=d30;});
  var wallet={set:!!wSince,since:wSince,base:+walletCfg.base||0,atm30:atm30,cash30:cash30,unlogged:Math.max(0,atm30-cash30)};
  if(wSince){wallet.atmIn=sumT(function(t){return t.atm&&t.d>=wSince;});wallet.cashOut=sumT(function(t){return t.cash&&t.spend&&t.d>=wSince;});wallet.bal=wallet.base+wallet.atmIn-wallet.cashOut;}
  /* ===== BANK BALANCE + SPARE MONEY (v15) =====
   * You type your main bank balance now and then. From that moment the app rolls it forward:
   *   − money that left the bank (UPI/debit spends, ATM, card bill payments, pot sends, auto-debits — with or without an SMS)
   *   + salary on payday (last working day, for next month) and anything logged as Bonus/Extra.
   * Credit-card spends don't leave the bank until the bill is paid, so card dues are reserved instead.
   * Spare = estimate − everything still to leave this month − next month's salary if it's already in − a buffer you keep. */
  var balCfg={};try{balCfg=JSON.parse(S('balanceJSON','{}'))||{};}catch(e){}
  var bankBuffer=backupFloor, horizon=String(S('horizon','')||'');   /* v21: the ₹20k backup replaces the old ₹5,000 buffer */
  function lastWD(y,m){var d=new Date(y,m+1,0);while(d.getDay()===0||d.getDay()===6)d.setDate(d.getDate()-1);return d;}
  function dueIn(c,k){var y=Math.floor(k/12),m=k%12;return new Date(y,m,Math.min(c.day,new Date(y,m+1,0).getDate()));}
  function seenNear(c,d){var nm=c.name.toLowerCase();return tx.some(function(t){return Math.abs(t.d-d)<=6*DAY&&(t.commitOf===c||(t.sub&&(t.payee+' '+t.sms).toLowerCase().indexOf(nm)>=0));});}
  var fixedAll=commits.concat(subs), thisPay=lastWD(today.getFullYear(),today.getMonth()), paidThisMonth=today>=thisPay;
  var nextPay=paidThisMonth?lastWD(today.getFullYear(),today.getMonth()+1):thisPay;
  var bank=(function(){var amt=balCfg.amt,at=balCfg.at?new Date(balCfg.at):null;
    if(amt===''||amt==null||!at||isNaN(at))return {set:false};
    var o={set:true,entered:+amt,at:at,days:Math.max(0,Math.round((today-sod(at))/DAY)),spent:0,pot:0,fixed:0,other:0,missed:0,salary:0,extra:0,claims:0};
    tx.forEach(function(t){if(t.d<=at||t.cash||t.planned||t.goal||t.potmove)return;
      if(/^reimbursement$/i.test(t.cat)){o.claims+=t.amt;return;}           /* a claim paid back into the bank */
      if(t.card||/^(salary|income|refund)$/i.test(t.cat))return;
      if(t.bonus)o.extra+=t.amt;else if(t.pot)o.pot+=t.amt;else if(t.commit||t.sip||t.sub)o.fixed+=t.amt;else if(t.spend)o.spent+=t.amt;else o.other+=t.amt;});
    for(var k=mkey(at);k<=mkey(today);k++){
      fixedAll.forEach(function(c){var d=dueIn(c,k);if(d>sod(at)&&d<=today&&!seenNear(c,d))o.missed+=c.amt;});
      var pd=lastWD(Math.floor(k/12),k%12);if(pd>sod(at)&&pd<=today)o.salary+=salary;}
    o.now=o.entered-o.spent-o.pot-o.fixed-o.other-o.missed+o.salary+o.extra+o.claims;o.stale=o.days>=7;
    /* the backup: what's above ₹20k is usable; below it is a gap a filed claim may close */
    o.floor=backupFloor;o.usable=Math.max(0,o.now-backupFloor);o.below=Math.max(0,backupFloor-o.now);
    o.after=o.now+claimFiled;o.afterBelow=Math.max(0,backupFloor-o.after);return o;})();
  var spare=(function(){
    var monthEnd=new Date(today.getFullYear(),today.getMonth(),dim),dueSoon=[];
    fixedAll.forEach(function(c){var d=dueIn(c,mkey(today));if(d>today&&d<=monthEnd)dueSoon.push({name:c.name,amt:c.amt,d:d});});
    dueSoon.sort(function(a,b){return a.d-b.d;});
    var dueTot=dueSoon.reduce(function(s,x){return s+x.amt;},0);
    var cardOwed=accts.filter(function(a){return a.credit;}).reduce(function(s,a){return s+(a.due||0)+(a.running||0);},0);
    var envLeft=envelopes.reduce(function(s,e){return s+e.left;},0);
    var spendLeft=Math.max(0,limitToday-spentToday)+Math.max(0,pushToday)+(dLeftM>1?TM.share*(dLeftM-1):0)+Math.max(0,owedAfter);
    var nextMonth=paidThisMonth?salary:0;
    var reserve=dueTot+cardOwed+envLeft+spendLeft+nextMonth;
    var o={dueSoon:dueSoon,dueTot:dueTot,cardOwed:cardOwed,envLeft:envLeft,spendLeft:spendLeft,nextMonth:nextMonth,reserve:reserve,buffer:bankBuffer,
      potFree:potFree,horizon:horizon,nextPay:nextPay,paidThisMonth:paidThisMonth,amt:null,short:0,alloc:[],also:[],ways:[]};
    o.efMonths=mustHaves?efund/mustHaves:0;o.efTarget=mustHaves*6;
    /* what a typical month leaves unspent (last 6 full months) → a step-up the daily money can carry */
    var ms=months.slice(0,6).filter(function(m){return m.hasData;});
    o.avgSurplus=ms.length?ms.reduce(function(s,m){return s+Math.max(0,budget-m.spent-m.pot);},0)/ms.length:0;o.monthsSeen=ms.length;
    var maxStep=Math.max(0,dayBudget*0.2);
    o.stepUp=Math.max(0,Math.min(Math.floor(o.avgSurplus*0.5/500)*500,Math.floor(maxStep/500)*500));
    /* SAVINGS AND PLANS FIRST (v16): while any Crucial/Normal plan still draws on the savings pool, spare money only
     * finishes plans. Investing (emergency fund, SIP step-up / top-up, FD, PPF, loan prepay) opens once no plan needs savings. */
    var live=plansCalc.filter(function(p){return !p.paused&&!p.overdue&&p.left>0.5;}).sort(function(a,b){return PRI_RANK[a.priority]-PRI_RANK[b.priority]||((a.due||8e15)-(b.due||8e15));});
    o.plansFirst=live.length>0;o.investOpen=!o.plansFirst;o.livePlans=live.map(function(p){return p.name;});
    o.planLeft=live.reduce(function(s,p){return s+p.left;},0);o.rest=0;
    /* also worth a look: these don't use today's spare money directly */
    if(o.investOpen&&o.stepUp>=500){var i12=0.01,n=120;o.also.push({id:'step',icon:'\ud83d\udd3c',title:'Step up your SIP by '+inr(o.stepUp)+'/month',
      why:'Your last '+o.monthsSeen+' month'+(o.monthsSeen>1?'s':'')+' left about '+inr(o.avgSurplus)+' unspent each. Half of that as SIP: ~'+inr(o.stepUp*((Math.pow(1+i12,n)-1)/i12)*(1+i12))+' in 10 years at ~12%/yr.',
      how:'In your fund app: Modify SIP (or turn on a 10% yearly step-up). Then tap Step up SIP here so the app counts the new amount from next month. Your daily share drops by about '+inr(o.stepUp/dim)+'.'});}
    if(!bank.set)return o;
    var raw=bank.now-reserve-bankBuffer;o.amt=Math.floor(raw/100)*100;
    if(raw<0){o.short=Math.ceil(-raw/100)*100;
      if(bank.stale)o.ways.push('Recount your balance \u2014 it was entered '+bank.days+' days ago, so the estimate may be off.');
      if(potFree>0)o.ways.push('Move up to '+inr(Math.min(potFree,o.short))+' back from the free pot (not held for any plan).');
      if(plansCalc.some(function(p){return p.priority==='Normal'&&!p.paused&&p.left>0;}))o.ways.push('Pause Normal plans until payday.');
      o.ways.push('Spend only on essentials until '+dl(nextPay)+'.');
      return o;}
    /* suggested split: plans you've committed to → emergency fund → what fits how soon you need the money */
    var rest=Math.max(0,o.amt);
    function give(item,want){var a=Math.min(rest,Math.floor(Math.max(0,want)/100)*100);if(a<100)return;rest-=a;
      var same=o.alloc.filter(function(x){return x.id===item.id&&item.id!=='plan';})[0];if(same){same.amt+=a;return;}item.amt=a;o.alloc.push(item);}
    function planItem(p){return {id:'plan',plan:p.name,icon:'\ud83d\uddd3',title:'Finish '+p.name+' now',
      why:p.daily>0?'It takes '+inr(p.daily)+' off every day until '+dl(p.due)+'. Finishing it now gives that back.':'Done early \u2014 nothing left to save for it.',
      how:'Move it to your pot account, then tap Move. It goes into the pot and covers the plan.'};}
    if(o.plansFirst){
      live.filter(function(p){return p.priority==='Crucial';}).forEach(function(p){give(planItem(p),p.left);});
      live.filter(function(p){return p.priority==='Normal';}).forEach(function(p){give(planItem(p),p.left);});
      o.rest=rest;return o;}
    var ef={id:'ef',icon:'\ud83d\udee1',title:'Top up your emergency fund',why:'It covers '+o.efMonths.toFixed(1)+' months of must-haves; 6 months ('+inr(o.efTarget)+') is the usual safety line.',
      how:'Keep it where you can get it in a day: a sweep-in FD on your savings account or a liquid fund. Not in equity.'};
    live.filter(function(p){return p.priority==='Crucial';}).forEach(function(p){give(planItem(p),p.left);});
    if(o.efMonths<3)give(ef,mustHaves*3-efund);
    live.filter(function(p){return p.priority==='Normal';}).forEach(function(p){give(planItem(p),p.left);});
    if(o.efMonths<6)give(ef,Math.min(o.efTarget-efund-(o.alloc.filter(function(x){return x.id==='ef';})[0]||{amt:0}).amt,rest*0.5));
    var bucket=horizon==='5y'?{id:'lump',icon:'\ud83d\udcc8',title:'One-time top-up into your SIP fund',why:'Money you won\u2019t touch for 5+ years can ride out market dips.',
        how:'In your fund app open the same fund \u2192 \u201cInvest more\u201d / lump sum. No new SIP needed.'}:
      horizon==='1-5y'?{id:'fd',icon:'\ud83c\udfe6',title:'FD, RD or a short-duration debt fund',why:'Needed in 1\u20135 years: steadier than equity, better than a savings account.',
        how:'Match the FD/RD term to when you\u2019ll need it. Ask the advisor for today\u2019s rates.'}:
      {id:'park',icon:'\ud83c\udd7f\ufe0f',title:horizon==='1y'?'Park it: liquid fund or sweep-in FD':'Park it safely while you decide',why:horizon==='1y'?'Needed within a year: keep it safe and easy to withdraw.':'Pick when you might need it (below) to see better options.',
        how:'A liquid fund or sweep-in FD earns more than the savings account and can be withdrawn in a day.'};
    if(rest>=100){bucket.amt=Math.floor(rest/100)*100;rest-=bucket.amt;o.alloc.push(bucket);}
    o.alloc.forEach(function(x){if(x.id==='lump')x.fv10=Math.round(x.amt*Math.pow(1.12,10));});
    commits.filter(function(c){return c.isLoan&&c.end;}).forEach(function(c){var left=(+c.end.slice(0,4)*12+(+c.end.slice(5)-1))-mkey(today)+(dayNo<c.day?1:0);if(left<2||o.amt<c.amt)return;
      var fewer=Math.min(left,Math.floor(o.amt/c.amt));o.also.push({id:'prepay',icon:'\ud83c\udfcd',title:'Prepay part of '+c.name,
      why:inr(fewer*c.amt)+' clears ~'+fewer+' of '+left+' EMIs early. The saving is the loan\u2019s interest rate \u2014 guaranteed.',
      how:'Ask your lender for a part-prepayment and check the charges. Worth it when the loan rate is higher than what safe options pay.'});});
    if(horizon==='5y')o.also.push({id:'ppf',icon:'\ud83c\udfdb',title:'PPF for long-term safe money',why:'Government-backed and tax-free interest.',how:'15-year lock-in; any amount up to \u20b91.5 lakh a year, opened at your bank.'});
    return o;})();
  /* where the salary goes this month: crucial plans at today's daily amount, the rest is daily money (leftovers become savings) */
  var plansMonthly=Math.min(Math.round(dayBudget),Math.round(planToday*dim)),potMonthly=0,spendableM=Math.max(0,Math.round(dayBudget-plansMonthly));
  /* next 30 days: everything that leaves the bank */
  var cal30=[],n30=new Date(+today+30*DAY);
  function addCal(name,amt,day,kind){for(var m=0;m<2;m++){var last=new Date(today.getFullYear(),today.getMonth()+m+1,0).getDate(),dd=new Date(today.getFullYear(),today.getMonth()+m,Math.min(day,last));if(dd>=today&&dd<=n30)cal30.push({d:dd,name:name,amt:amt,kind:kind});}}
  commits.forEach(function(c){addCal(c.name,c.amt,c.day,c.isSip?'sip':c.isLoan?'loan':'fixed');});subs.forEach(function(s){addCal(s.name,s.amt,s.day,'sub');});
  accts.filter(function(a){return a.credit;}).forEach(function(a){if(a.due>0&&dueDate>=today&&dueDate<=n30)cal30.push({d:dueDate,name:a.name+' card bill',amt:a.due,kind:'card'});if(a.running>0&&nextDue>=today&&nextDue<=n30)cal30.push({d:nextDue,name:a.name+' card (running)',amt:a.running,kind:'card'});});
  plansCalc.forEach(function(p){var pd=p.date?zaParseDate(p.date):null;if(pd&&pd>=today&&pd<=n30)cal30.push({d:sod(pd),name:p.name,amt:p.amt,kind:'plan',saved:p.saved});});
  cal30.sort(function(a,b){return a.d-b.d;});
  accts.forEach(function(a){if(a.credit){a.limit=+cardLimits[a.name]||0;a.util=a.limit?(a.running+a.due)/a.limit:null;}});
  /* ===== v21 · the pot, day by day this month (for "How it's worked out") ===== */
  var potLedger=[],runPot=potBefore(mStart);
  for(var pd=1;pd<=dayNo;pd++){var d1=new Date(today.getFullYear(),today.getMonth(),pd),e1=new Date(+d1+DAY),inn=0,outt=0;
    tx.forEach(function(t){if(t.d<d1||t.d>=e1)return;var v=potDelta(t);if(v>0)inn+=v;else outt-=v;});
    var sr=simAt[+d1];runPot+=inn-outt;
    potLedger.push({d:d1,share:sr?sr.share:null,sp:sr?sr.sp:spendAt(d1),left:sr?sr.left:0,over:sr?sr.over:0,in:inn,out:outt,bal:runPot});}
  return {v:21,emergCut:emergCut,potLedger:potLedger,potMonthStart:potBefore(mStart),investments:investments,invTotal:invTotal,claims:claims,claimFiled:claimFiled,claimToFile:claimToFile,claimDaily:claimDaily,claimToday:T.claim,
    backupFloor:backupFloor,refillPct:refillPct,refillMax:refillMax,refillDaysFor:refillDaysFor,bigPct:bigPct,bigFloor:bigFloor,potStart:potStart,potAnchor:potAnchor,potBal:potBal,potHeld:potHeld,potFree:potFree,topupAll:topupAll,bank:bank,spare:spare,bankBuffer:bankBuffer,horizon:horizon,nextPay:nextPay,
    leftover:leftover,tomorrowFor:tomorrowFor,dayReport:dayReport,fixFor:fixFor,review:review,priOf:priOf,envelopes:envelopes,envM:envM,dayBudget:dayBudget,leftoverM:leftoverM,catEnvM:catEnvM,bigMin:bigMin,
    payCut:payCut,payDays:payDays,refillDays:refillDays,oneOffPct:oneOffPct,oneOffMin:oneOffMin,oneOffSplit:oneOffSplit,efTarget:efTarget,efBase:efBase,efOwed:efOwed,efBorrowed:efBorrowed,efRefilled:efRefilled,borrows:borrows,
    planToday:planToday,refillToday:refillToday,refillLeft:refillLeft,payToday:payToday,owedAfter:owedAfter,avgSave:avgSave,sim:SIM,tmr:TM,
    sipStart:sipStart,sipMonths:sipMonths,sipInvested:sipInvested,bulkCats:bulkCats,bulkToday:bulkShareOn(today),commitStatus:commitStatus,capList:capList,wallet:wallet,plansMonthly:plansMonthly,potMonthly:potMonthly,spendableM:spendableM,cal30:cal30,sipDay:sipDay,sipMonthly:sipMonthly,
    plansCalc:plansCalc,potLeftToday:potLeftToday,potRowsToday:potRowsToday,todayKey:todayKey,limitBase:limitBase,dLeftM:dLeftM,emerg:emerg,salary:salary,commits:commits,subs:subs,subTot:subTot,committed:committed,budget:budget,base:base,weekly:weekly,credit:credit,debit:debit,cycleDay:cycleDay,dueDay:dueDay,goalPct:goalPct,sinking:sinking,efund:efund,mustHaves:mustHaves,
    now:now,today:today,dayNo:dayNo,dim:dim,mStart:mStart,tx:tx,hist:hist,limitToday:limitToday,spentToday:spentToday,potToday:potToday,potDone:potDone,pushToday:pushToday,yH:yH,yUsual:yUsual,weekendUsual:weekendUsual,
    spentM:spentM,potM:potM,potAll:potAll,potPushes:potPushes,surplus:surplus,week:week,wStart:wStart,wEnd:wEnd,wSpent:wSpent,wBudget:wBudget,wTx:wTx,wCats:wCats,wd:wd,daysLeftW:daysLeftW,
    streakIn:streakIn,streakPot:streakPot,noSpendDays:noSpendDays,score:score,sIn:sIn,sPot:sPot,sPlan:sPlan,wDen:wDen,tod:tod,payCard:payCard,unusual:unusual,dup:dup,next:next,accts:accts,
    cyEnd:cyEnd,lastStmt:lastStmt,lastStart:lastStart,dueDate:dueDate,nextDue:nextDue,months:months,cur:cur,past:past,last:last,catMatch:catMatch,spendOn:spendOn,inDay:inDay};
}

/* ----- the advisor: patterns you can't see day to day, each with ONE rule you can follow -----
 * Each insight: {id, icon, title, see (the pattern), act (the rule), save (₹/month it can free), sev 1-3,
 *   rule: {kind, label, …} what tapping "Follow" sets up (null = nothing to follow, info only)}.
 * Works on the last 90 days so one odd week doesn't drive it. Recomputed every time your numbers change. */
function mmInsights(M){
  var out=[],today=M.today,DAYms=DAY,d90=new Date(+today-90*DAYms),sp=M.tx.filter(function(t){return t.spend&&t.d>=d90&&t.d<new Date(+today+DAYms);});
  function add(o){o.save=Math.max(0,Math.round((o.save||0)/50)*50);o.rule=o.rule||null;out.push(o);}
  /* plans first: a crucial plan that needs more per day than you've been saving */
  M.plansCalc.forEach(function(p){if(!(p.realism&&p.realism.fire))return;
    add({id:'plan-'+planKey(p.name),icon:'\ud83d\uddd3',sev:3,title:zaEsc(p.name)+' needs '+inr(p.daily)+'/day',see:'Lately you\u2019ve saved about '+inr(p.realism.avg)+' a day. At that pace '+zaEsc(p.name)+' is short by about '+inr(Math.max(0,p.left-p.realism.avg*p.days))+' on '+dl(p.due)+'.',act:'Decide now, not on the day: lower the amount, push the date, or keep it and spend only what Today shows.',save:0,rule:{kind:'planfix',plan:p.name,label:'Fix it'}});});
  if(sp.length<8)return out;
  var spanDays=Math.max(14,Math.round((today-Math.max(+d90,+sp[0].d))/DAYms)+1),perM=30.4/spanDays;
  function tot(a){return a.reduce(function(x,t){return x+t.amt;},0);}
  var all=tot(sp);
  /* 1. Payee habit: frequent payee whose small charges add up */
  var byP={};sp.forEach(function(t){var k=(t.payee||t.cat).trim();if(!k)return;(byP[k]=byP[k]||[]).push(t);});
  var habits=Object.keys(byP).map(function(k){var a=byP[k];return {k:k,n:a.length,sum:tot(a),avg:tot(a)/a.length};}).filter(function(h){return h.n>=6&&h.avg<600;}).sort(function(a,b){return b.sum-a.sum;});
  if(habits[0]){var h=habits[0],mo=h.sum*perM,per=Math.round(spanDays/h.n*10)/10,cnt=Math.max(1,Math.round(h.n*perM/2));
    add({id:'habit',icon:'\ud83d\udd01',sev:mo>1500?3:2,title:zaEsc(h.k)+' every '+per+' days',see:h.n+' payments in '+spanDays+' days averaging '+inr(h.avg)+'. Each one feels small, but it runs to '+inr(mo)+'/month \u2014 '+inr(mo*12)+' a year.',act:'Set a count, not an amount: '+cnt+' a month (half of now). When the count is used, the answer is no.',save:mo/2,
      rule:{kind:'payee',payee:h.k,count:cnt,base:h.sum/spanDays,label:'Limit to '+cnt+' a month'}});}
  /* 2. Hidden subscription: same payee, similar amount, roughly monthly, not in your subscriptions list */
  Object.keys(byP).forEach(function(k){var a=byP[k];if(a.length<2||a.length>4)return;var amts=a.map(function(t){return t.amt;}),mn=Math.min.apply(null,amts),mx=Math.max.apply(null,amts);if(mx>mn*1.1||mn<49)return;
    var gaps=[];for(var i=1;i<a.length;i++)gaps.push((a[i].d-a[i-1].d)/DAYms);if(!gaps.every(function(g){return g>=25&&g<=35;}))return;
    if(M.subs.some(function(s){return k.toLowerCase().indexOf(s.name.toLowerCase())>=0;}))return;
    add({id:'sub-'+k,icon:'\ud83d\udd75\ufe0f',sev:2,title:'Possible hidden subscription: '+zaEsc(k),see:inr(mn)+' charged about every month ('+a.length+' times). It isn\u2019t in your subscriptions list, so it\u2019s silently eating your daily number.',act:'Still using it? Add it to your list so it\u2019s planned. If not, cancel it today \u2014 that\u2019s '+inr(mn*12)+' a year.',save:mn,
      rule:{kind:'cancel',payee:k,amt:mn,day:a[a.length-1].d.getDate(),base:mn/30.4,label:'Cancel it',alt:'Add to my list'}});});
  /* 3. Weekend effect */
  var we=sp.filter(function(t){var g=t.d.getDay();return g===0||g===6;}),wd=sp.filter(function(t){var g=t.d.getDay();return g>0&&g<6;});
  var weD=tot(we)/Math.max(1,spanDays*2/7),wdD=tot(wd)/Math.max(1,spanDays*5/7),weCap=Math.round((weD+wdD)/2/50)*50;
  if(weD>wdD*1.6&&weD-wdD>150)add({id:'weekend',icon:'\ud83c\udf89',sev:weD>wdD*2.5?3:2,title:'Weekends cost '+(weD/wdD).toFixed(1)+'\u00d7 a weekday',see:'About '+inr(weD)+' on a Saturday or Sunday vs '+inr(wdD)+' on a weekday. Your daily number treats every day the same, so weekends quietly borrow from the week.',act:'A weekend cap of '+inr(weCap)+' a day. Decide the plan on Friday, and keep one free activity in it.',save:(weD-weCap)*2*4.33,
    rule:{kind:'weekend',amt:weCap,base:weD,label:'Set a '+inr(weCap)+' weekend cap'}});
  /* 4. Late-night spending */
  var night=sp.filter(function(t){var hr=t.d.getHours();return hr>=22||hr<5;}),nT=tot(night)*perM;
  if(night.length>=4&&nT>500)add({id:'night',icon:'\ud83c\udf19',sev:2,title:'After-10 PM spending: '+inr(nT)+'/month',see:night.length+' payments late at night in '+spanDays+' days. Late spends are mostly delivery and impulse buys made when tired.',act:'Nothing bought after 10 PM \u2014 park it on the 48-hour wishlist. The app reminds you on Today from 9 PM.',save:nT*0.6,
    rule:{kind:'night',base:tot(night)/spanDays,label:'Set a 10 PM check'}});
  /* 5. Payday splurge: first 7 days vs the rest */
  var early=sp.filter(function(t){return t.d.getDate()<=7;}),late=sp.filter(function(t){return t.d.getDate()>7;});
  var eD=tot(early)/Math.max(1,spanDays*7/30.4),lD=tot(late)/Math.max(1,spanDays*23.4/30.4);
  if(eD>lD*1.4&&eD-lD>150)add({id:'payday',icon:'\ud83d\udcb8',sev:2,title:'Payday splurge in the first week',see:'Days 1\u20137 average '+inr(eD)+'/day vs '+inr(lD)+' later. Feeling flush after salary makes the first week the most expensive.',act:'Cap the first 7 days at '+inr(Math.round(lD/50)*50)+' a day \u2014 your normal day.',save:(eD-lD)*7,
    rule:{kind:'payday',amt:Math.round(lD/50)*50,base:eD,label:'Cap days 1\u20137 at '+inr(Math.round(lD/50)*50)}});
  /* 6. Small-payment leak */
  var small=sp.filter(function(t){return t.amt<200;}),smT=tot(small)*perM,smW=Math.max(1,Math.round(small.length/spanDays*7*0.6));
  if(small.length>=10&&smT>800)add({id:'small',icon:'\ud83d\udca7',sev:smT>2500?3:1,title:'Under-\u20b9200 payments add up to '+inr(smT)+'/month',see:Math.round(small.length*perM)+' tiny payments a month. UPI makes them painless, which is exactly why they leak.',act:'At most '+smW+' small payments a week. The app counts them for you on Today.',save:smT*0.4,
    rule:{kind:'small',count:smW,base:tot(small)/spanDays,label:'Max '+smW+' a week'}});
  /* 7. Category creeping up vs your own 3-month average */
  var cats={};sp.forEach(function(t){(cats[t.cat]=cats[t.cat]||{now:0,before:0});if(t.d>=M.mStart)cats[t.cat].now+=t.amt;else cats[t.cat].before+=t.amt;});
  var beforeDays=Math.max(1,(M.mStart-Math.max(+d90,+sp[0].d))/DAYms);
  Object.keys(cats).forEach(function(k){if(k==='Uncategorised')return;var c=cats[k],nowM=c.now/Math.max(1,M.dayNo)*M.dim,usual=c.before/beforeDays*30.4,cap=Math.round(usual/100)*100;
    if(M.dayNo>=7&&usual>500&&nowM>usual*1.35&&nowM-usual>500)add({id:'creep-'+k,icon:'\ud83d\udcc8',sev:2,title:zaEsc(k)+' is heading '+Math.round((nowM/usual-1)*100)+'% above your usual',see:'At this pace '+zaEsc(k)+' ends the month near '+inr(nowM)+'. Your normal is '+inr(usual)+'. Creep like this is invisible day to day.',act:'Cap '+zaEsc(k)+' at '+inr(cap)+' this month. It turns red on Month when you hit it.',save:nowM-usual,
      rule:{kind:'cat',cat:k,amt:cap,base:nowM/30.4,label:'Cap '+zaEsc(k)+' at '+inr(cap)}});});
  /* 8. Credit-card share */
  var cardT=tot(sp.filter(function(t){return t.card;}));
  if(all&&cardT/all>0.45)add({id:'card',icon:'\ud83d\udcb3',sev:2,title:Math.round(cardT/all*100)+'% of spending is on credit',see:'Card payments don\u2019t feel like money leaving, so they run higher than UPI for the same things.',act:'Card for fuel and bills only; everyday spends by UPI. Keep the card share under 30%.',save:cardT*perM*0.1,
    rule:{kind:'card',pct:30,base:cardT/spanDays,label:'Card under 30%'}});
  /* 9. Loans ending: money that becomes free */
  M.commits.filter(function(c){return c.isLoan&&c.end;}).forEach(function(c){
    add({id:'loan-'+c.id,icon:'\ud83c\udfc1',sev:1,title:zaEsc(c.name)+' ends '+mkLabelCore(c.end),see:'From the month after, '+inr(c.amt)+' a month stops going out. If nothing is decided it simply gets spent.',act:'When it ends, step up your SIP by part of it (You \u2192 Setup shows what it does to your daily number).',save:0});});
  return out.sort(function(a,b){return b.sev-a.sev||b.save-a.save;});
}
function mkLabelCore(k){var p=String(k||'').split('-');return p.length>1?MN[+p[1]-1]+' '+p[0]:String(k||'');}

/* ----- rules you follow from the advisor: are you keeping them? -----
 * follow: [{id, kind, label, at (ISO day), base (₹/day before), amt / count / payee / cat / pct, status 'on'|'off'}]
 * For each rule: days since you started, broken days, what it saved vs your old pace, and today's line for the Today tab.
 * After 14 days it reports back; if it keeps breaking it offers to loosen it. */
function mmFollow(M,follow){var out=[],today=M.today,now=M.now,end=new Date(+today+DAY);
  function day(d){return M.tx.filter(function(t){return t.spend&&t.d>=d&&t.d<new Date(+d+DAY);});}   /* envelope spends count too: a weekend is a weekend */
  function sum(a){return a.reduce(function(x,t){return x+t.amt;},0);}
  (follow||[]).filter(function(f){return f.status!=='off';}).forEach(function(f){var from=sod(zaParseDate(f.at)||today),days=Math.max(1,Math.round((today-from)/DAY)+1),list=[],broke=0,actual=0,line='',hit=false;
    for(var i=0;i<days;i++){var d=new Date(from.getFullYear(),from.getMonth(),from.getDate()+i),tx=day(d),g=d.getDay(),past=+d<+today;
      if(f.kind==='weekend'){if(g!==0&&g!==6)continue;var v=sum(tx);actual+=v;list.push(d);if(v>f.amt+0.5&&(past||v>f.amt))broke++;}
      else if(f.kind==='payday'){if(d.getDate()>7)continue;var v2=sum(tx);actual+=v2;list.push(d);if(v2>f.amt+0.5)broke++;}
      else if(f.kind==='night'){var n=tx.filter(function(t){var h=t.d.getHours();return h>=22||h<5;});actual+=sum(n);list.push(d);if(n.length)broke++;}
      else if(f.kind==='payee'){actual+=sum(tx.filter(function(t){return (t.payee||t.cat).trim()===f.payee;}));list.push(d);}
      else if(f.kind==='small'){actual+=sum(tx.filter(function(t){return t.amt<200;}));list.push(d);}
      else if(f.kind==='cat'){actual+=sum(tx.filter(function(t){return M.catMatch(t,f.cat);}));list.push(d);}
      else if(f.kind==='card'){actual+=sum(tx.filter(function(t){return t.card;}));list.push(d);}
      else if(f.kind==='cancel'){var c=M.tx.filter(function(t){return t.d>=d&&t.d<new Date(+d+DAY)&&(t.payee||'').trim()===f.payee;});actual+=sum(c);if(c.length)broke++;list.push(d);}}
    /* the counted rules: over the month / week */
    var mStart=M.mStart,wS=M.wStart;
    if(f.kind==='payee'){var cm=M.tx.filter(function(t){return t.spend&&t.d>=mStart&&t.d<end&&t.d>=from&&(t.payee||t.cat).trim()===f.payee;}).length;broke=Math.max(0,cm-f.count);line=zaEsc(f.payee)+': '+cm+' of '+f.count+' this month';hit=cm>=f.count;}
    if(f.kind==='small'){var cw=M.tx.filter(function(t){return t.spend&&!t.bulk&&t.amt<200&&t.d>=wS&&t.d<end&&t.d>=from;}).length;broke=Math.max(0,cw-f.count);line='Small payments this week: '+cw+' of '+f.count;hit=cw>=f.count;}
    if(f.kind==='cat'){var cs=sum(M.tx.filter(function(t){return t.spend&&t.d>=mStart&&t.d<end&&M.catMatch(t,f.cat);}));broke=cs>f.amt?1:0;line=zaEsc(f.cat)+': '+inr(Math.max(0,f.amt-cs))+' left of '+inr(f.amt)+' this month';hit=cs>=f.amt;}
    if(f.kind==='card'){var all=sum(M.tx.filter(function(t){return t.spend&&t.d>=from&&t.d<end;})),cd=sum(M.tx.filter(function(t){return t.spend&&t.card&&t.d>=from&&t.d<end;})),pc=all?Math.round(cd/all*100):0;broke=days>=7&&pc>f.pct?1:0;line='On card: '+pc+'% since '+dl(from)+' (aim under '+f.pct+'%)';}
    var g0=today.getDay();
    if(f.kind==='weekend'&&(g0===0||g0===6)){var tv=sum(day(today));line='Weekend cap: '+inr(Math.max(0,f.amt-tv))+' left of '+inr(f.amt)+' today';hit=tv>=f.amt;}
    if(f.kind==='payday'&&today.getDate()<=7){var pv=sum(day(today));line='First week: '+inr(Math.max(0,f.amt-pv))+' left of '+inr(f.amt)+' today';hit=pv>=f.amt;}
    if(f.kind==='night'&&now.getHours()>=21)line=now.getHours()>=22?'After 10 PM \u2014 nothing more today. Wishlist it.':'10 PM check: nothing bought after 10 tonight.';
    if(f.kind==='cancel')line=broke?zaEsc(f.payee)+' charged again \u2014 is it really cancelled?':'';
    var saved=Math.max(0,Math.round((f.base||0)*list.length-actual));
    var state=days>=14?(broke>=5?'loosen':'done'):broke>=5?'loosen':'on';
    var msg=state==='done'?'You followed this for '+days+' days and saved about '+inr(saved)+'.':state==='loosen'?'Broken '+broke+' times in '+days+' days. Loosen it a little so it sticks?':'Day '+days+' of 14'+(broke?' \u00b7 broken '+broke+'\u00d7':' \u00b7 kept so far')+(saved?' \u00b7 ~'+inr(saved)+' saved':'');
    out.push({id:f.id,f:f,label:f.label,days:days,broke:broke,saved:saved,state:state,msg:msg,today:line,hit:hit});});
  return out;}

/* ----- shared visual helpers ----- */
var MM_CSS='<style>.mm3{font:12.5px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#E6EAF2;padding:14px 16px;background:radial-gradient(120% 60% at 0% 0%,#121A2B 0%,#0A0E16 55%);min-height:100%;box-sizing:border-box}.mm3 *{box-sizing:border-box}'+
 '.mm3 .m3z{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#5AA2EE;margin:2px 2px 8px}'+
 '.mm3 .m3row{display:grid;gap:12px;margin-bottom:12px;align-items:stretch}.mm3 .m3c{background:linear-gradient(180deg,#151C2C,#111725);border:1px solid rgba(230,234,242,.09);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;min-width:0;position:relative}'+
 '.mm3 .m3h{font-size:12px;color:rgba(230,234,242,.68);margin-bottom:6px;display:flex;justify-content:space-between;gap:8px}.mm3 .m3l{font-size:11.5px;color:rgba(230,234,242,.6)}.mm3 .m3v{font-size:19px;font-weight:600}'+
 '.mm3 .m3kv{display:flex;justify-content:space-between;gap:10px;padding:4px 0;border-top:1px solid rgba(230,234,242,.07);font-size:12px}.mm3 .m3kv:first-child,.mm3 .m3h+.m3kv{border-top:0}.mm3 .m3kv>span{color:rgba(230,234,242,.65)}.mm3 .m3kv>b{font-weight:600;text-align:right}'+
 '.mm3 .m3tg{font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:8px;white-space:nowrap}.mm3 .m3new{position:absolute;top:10px;right:12px;font-size:9.5px;color:#34C08F;letter-spacing:.06em}'+
 '.mm3 .m3tb{width:100%;border-collapse:collapse;font-size:11.5px}.mm3 .m3tb th{color:rgba(230,234,242,.5);font-weight:500;font-size:10.5px;text-align:right;padding:4px 6px;border-bottom:1px solid rgba(230,234,242,.15)}.mm3 .m3tb th:first-child,.mm3 .m3tb td:first-child{text-align:left}.mm3 .m3tb td{color:#E6EAF2;text-align:right;padding:5px 6px;border-bottom:1px solid rgba(230,234,242,.06)}'+
 '.mm3 .m3card{border-radius:14px;padding:12px 14px;color:#fff;min-height:118px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 8px 20px rgba(0,0,0,.35);position:relative;overflow:hidden}.mm3 .m3card:after{content:"";position:absolute;right:-30px;top:-30px;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.08)}'+
 '.mm3 .m3chip{width:30px;height:22px;border-radius:5px;background:linear-gradient(135deg,#FAC775,#BA7517)}.mm3 .m3chip.m3d{background:linear-gradient(135deg,#F1EFE8,#888780)}'+
 '.mm3 .m3pill{display:inline-flex;gap:4px;align-items:center;font-size:11px;padding:3px 9px;border-radius:12px;background:rgba(230,234,242,.07);margin:0 4px 4px 0}'+
 '.mm3 svg text{font-family:inherit}@media (max-width:1000px){.mm3 .m3row{grid-template-columns:1fr 1fr!important}}@media (max-width:640px){.mm3 .m3row{grid-template-columns:1fr!important}.mm3 .m3two{grid-template-columns:1fr!important}}</style>';
function tgS(kind){return {g:'background:rgba(52,192,143,.16);color:#34C08F',r:'background:rgba(240,96,94,.16);color:#F0605E',a:'background:rgba(226,162,59,.16);color:#E2A23B',b:'background:rgba(90,162,238,.16);color:#5AA2EE',n:'background:rgba(230,234,242,.08);color:rgba(230,234,242,.6)'}[kind];}
function ring(p,col,label,sub,size){size=size||110;var r=40,Cc=2*Math.PI*r,pp=Math.max(0,Math.min(1,p));return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 100 100"><defs><linearGradient id="rg'+col.slice(1)+'" x1="0" x2="1"><stop offset="0" stop-color="'+col+'"/><stop offset="1" stop-color="'+col+'" stop-opacity=".6"/></linearGradient></defs><circle cx="50" cy="50" r="'+r+'" fill="none" stroke="rgba(230,234,242,.08)" stroke-width="12"/>'+(pp>0?'<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="url(#rg'+col.slice(1)+')" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+(pp*Cc).toFixed(1)+' '+Cc.toFixed(1)+'" transform="rotate(-90 50 50)"/>':'')+'<text x="50" y="49" text-anchor="middle" font-size="15" font-weight="600" fill="'+col+'">'+label+'</text><text x="50" y="63" text-anchor="middle" font-size="9" fill="rgba(230,234,242,.6)">'+sub+'</text></svg>';}
function donut(parts,center,size){size=size||120;var tot=parts.reduce(function(a,p){return a+p.v;},0)||1,r=34,Cc=2*Math.PI*r,off=0,s='<svg width="'+size+'" height="'+size+'" viewBox="0 0 100 100"><circle cx="50" cy="50" r="'+r+'" fill="none" stroke="rgba(230,234,242,.06)" stroke-width="18"/>';
  parts.forEach(function(p){var L=p.v/tot*Cc;s+='<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="'+p.c+'" stroke-width="18" stroke-dasharray="'+L.toFixed(2)+' '+Cc.toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 50 50)"><title>'+zaEsc(p.n)+': '+inr(p.v)+'</title></circle>';off+=L;});
  return s+(center?'<text x="50" y="54" text-anchor="middle" font-size="12" font-weight="600" fill="#E6EAF2">'+center+'</text>':'')+'</svg>';}
function pie(parts,size){size=size||110;var tot=parts.reduce(function(a,p){return a+p.v;},0)||1,a0=-Math.PI/2,s='<svg width="'+size+'" height="'+size+'" viewBox="0 0 100 100">';
  if(parts.length===1)return s+'<circle cx="50" cy="50" r="44" fill="'+parts[0].c+'"/></svg>';
  parts.forEach(function(p){var a1=a0+p.v/tot*2*Math.PI,lg=(a1-a0)>Math.PI?1:0;s+='<path d="M50 50 L'+(50+44*Math.cos(a0)).toFixed(2)+' '+(50+44*Math.sin(a0)).toFixed(2)+' A44 44 0 '+lg+' 1 '+(50+44*Math.cos(a1)).toFixed(2)+' '+(50+44*Math.sin(a1)).toFixed(2)+' Z" fill="'+p.c+'" stroke="#131A28" stroke-width="1.2"><title>'+zaEsc(p.n)+': '+inr(p.v)+'</title></path>';a0=a1;});return s+'</svg>';}
function legend(parts){var tot=parts.reduce(function(a,p){return a+p.v;},0)||1;return '<div style="display:flex;flex-direction:column;gap:4px;font-size:11.5px">'+parts.map(function(p){return '<span style="display:flex;gap:6px;align-items:center"><i style="width:9px;height:9px;border-radius:2px;background:'+p.c+';display:inline-block"></i><span style="color:rgba(230,234,242,.8)">'+zaEsc(p.n)+'</span><b style="margin-left:auto;font-weight:600">'+Math.round(p.v/tot*100)+'%</b></span>';}).join('')+'</div>';}
function halfGauge(p,col,label,size){size=size||140;var pp=Math.max(0,Math.min(1,p)),a=Math.PI*(1-pp),x=60+46*Math.cos(a),y=62-46*Math.sin(a);return '<svg width="'+size+'" height="'+(size*0.6)+'" viewBox="0 0 120 72"><path d="M14 62 A46 46 0 0 1 106 62" fill="none" stroke="rgba(230,234,242,.08)" stroke-width="12" stroke-linecap="round"/>'+(pp>0.01?'<path d="M14 62 A46 46 0 0 '+(pp>0.5?1:1)+' '+x.toFixed(1)+' '+y.toFixed(1)+'" fill="none" stroke="'+col+'" stroke-width="12" stroke-linecap="round"/>':'')+'<text x="60" y="58" text-anchor="middle" font-size="18" font-weight="600" fill="#E6EAF2">'+label+'</text></svg>';}
function jar(p,label,size){size=size||110;var h=Math.max(0,Math.min(1,p))*74,y=94-h;return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 100 100"><rect x="34" y="6" width="32" height="9" rx="3" fill="#888780"/><path id="jp" d="M28 17 H72 Q80 17 80 29 V84 Q80 95 70 95 H30 Q20 95 20 84 V29 Q20 17 28 17 Z" fill="rgba(230,234,242,.05)" stroke="rgba(230,234,242,.3)"/><clipPath id="jc"><path d="M28 17 H72 Q80 17 80 29 V84 Q80 95 70 95 H30 Q20 95 20 84 V29 Q20 17 28 17 Z"/></clipPath><g clip-path="url(#jc)"><rect x="18" y="'+y.toFixed(1)+'" width="64" height="'+(h+4).toFixed(1)+'" fill="#1D9E75"/><path d="M18 '+y.toFixed(1)+' Q34 '+(y-5).toFixed(1)+' 50 '+y.toFixed(1)+' T82 '+y.toFixed(1)+' V'+(y+5).toFixed(1)+' H18 Z" fill="#5DCAA5"/></g><text x="50" y="80" text-anchor="middle" font-size="12" font-weight="600" fill="#fff">'+label+'</text></svg>';}
function bulletRow(name,spent,limit,pace,extra){var mx=Math.max(limit,spent)*1.05||1,col=spent>limit?'#F0605E':spent>pace?'#E2A23B':'#34C08F';return '<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:12px"><span>'+icon(name)+' '+zaEsc(name)+'</span><b style="color:'+col+'">'+extra+'</b></div><div style="position:relative;height:8px;border-radius:4px;background:rgba(230,234,242,.07);margin-top:4px"><i style="position:absolute;left:0;top:0;bottom:0;width:'+Math.min(100,spent/mx*100).toFixed(1)+'%;border-radius:4px;background:'+col+'"></i><u style="position:absolute;top:-3px;bottom:-3px;width:2px;left:'+Math.min(100,pace/mx*100).toFixed(1)+'%;background:#E6EAF2"></u></div></div>';}
function zaMenuFor(container, metaData){return function(ev){};}
