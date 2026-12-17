/* My Money · Month tab, split into three short views: Budget · Spending · Ahead */
function tMonth(M){var v=subOf('month','budget'),h='<div class="m3z">'+MN[M.today.getMonth()]+' '+M.today.getFullYear()+'<small>Day '+M.dayNo+' of '+M.dim+'</small></div>'+
  subSeg('month',[['budget','Budget'],['spend','Spending'],['ahead','Ahead']],v);
  if(v==='budget')h+=tSavingsSimple(M)+tPace(M)+tCaps(M)+tEnvelopes(M,false)+tMoneyFlow(M);
  else if(v==='spend')h+=tWeekBars(M)+tSource(M)+tWhenSpend(M)+tStreaks(M)+tSaveRate(M)+tReport(M);
  else h+=tCalendar(M)+tWhatIf(M);
  return h;}

/* ---------- where every rupee of salary goes ---------- */
var BUCK={home:'#5AA2EE',loan:'#9C95F0',sip:'#1D9E75',sub:'#888780',pot:'#34C08F',plan:'#5DCAA5',spend:'#E2A23B'};
function salarySplit(M){var parts=[];M.commits.forEach(function(c){parts.push({n:c.name,v:c.amt,c:c.isSip?BUCK.sip:c.isLoan?BUCK.loan:BUCK.home,k:'fixed'});});
  if(M.subTot)parts.push({n:'Subscriptions',v:M.subTot,c:BUCK.sub,k:'fixed'});
  (M.envelopes||[]).forEach(function(e){parts.push({n:e.name+' envelope',v:e.monthly,c:catCol(e.name),k:'env'});});
  parts.push({n:'Savings (plans + pot)',v:M.potMonthly,c:BUCK.pot,k:'save'});if(M.plansMonthly)parts.push({n:'Crucial plans from spending',v:M.plansMonthly,c:BUCK.plan,k:'save'});
  parts.push({n:'Yours to spend',v:M.spendableM,c:BUCK.spend,k:'spend'});return parts;}
function tSavingsSimple(M){var parts=salarySplit(M),tot=parts.reduce(function(a,p){return a+p.v;},0)||1,saved=parts.filter(function(p){return p.k==='save';}).reduce(function(a,p){return a+p.v;},0);
  return card(hd('\ud83e\udde9 Where your salary goes',inr(M.salary))+
    '<div class="pillbar">'+parts.map(function(p){return '<span title="'+zaEsc(p.n)+'" style="width:'+(p.v/tot*100).toFixed(1)+'%;background:'+p.c+'"></span>';}).join('')+'</div>'+
    '<div class="lg">'+parts.map(function(p){return '<i style="background:'+p.c+'"></i><span>'+zaEsc(p.n)+'</span><b>'+inr(p.v)+'</b>';}).join('')+'</div>'+
    '<div class="savebox"><b style="color:#34C08F">At today\u2019s pace you save '+inr(saved)+'/month ('+Math.round(saved/Math.max(1,M.salary)*100)+'%)</b>'+
    '<div class="m3l" style="margin-top:6px;line-height:1.6">Savings pay your plans first, the pot gets the rest \u2014 see the Save tab.'+
    (M.sipMonthly?'<br><b style="color:#E6EAF2">SIP</b> '+inr(M.sipMonthly)+' is an auto-debit on the '+M.sipDay+'th, like rent \u2014 not counted as savings. Running since '+mkLabel(M.sipStart)+' \u00b7 ~'+inr(M.sipInvested)+' paid in.':'')+
    '</div></div>','margin-bottom:12px');}

/* ---------- month pace: spent so far vs plan, with the projection ---------- */
function tPace(M){var G=C.G,R=C.R,planBy=M.budget*M.dayNo/M.dim,ahead=M.spentM-planBy,avgD=M.dayNo?M.spentM/M.dayNo:0,fc=M.spentM+avgD*(M.dim-M.dayNo);
  var cum=0,pts=[];M.hist.forEach(function(x,i){if(x.sp!=null){cum+=x.sp;pts.push([i,cum]);}});var mxv=M.budget*1.1||1,X=function(i){return 8+i*284/(M.dim-1);},Y=function(v){return 82-v/mxv*74;};
  var pace='<svg width="100%" viewBox="0 0 300 90"><line x1="'+X(0)+'" y1="'+Y(0)+'" x2="'+X(M.dim-1)+'" y2="'+Y(M.budget)+'" stroke="rgba(230,234,242,.4)" stroke-dasharray="4 4"/><polyline points="'+pts.map(function(p){return X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1);}).join(' ')+'" fill="none" stroke="'+(ahead>0?R:G)+'" stroke-width="2.6"/>'+(pts.length?'<line x1="'+X(pts[pts.length-1][0])+'" y1="'+Y(cum)+'" x2="'+X(M.dim-1)+'" y2="'+Y(fc)+'" stroke="'+(fc>M.budget?R:G)+'" stroke-dasharray="3 3"/>':'')+'</svg>';
  return card(hd('\ud83d\udcc9 Month pace','<b style="color:'+(ahead>0?R:G)+'">'+(ahead>0?inr(ahead)+' over plan':inr(-ahead)+' under plan')+'</b>')+pace+'<div class="m3l">Month ends about '+inr(fc)+' of '+inr(M.budget)+' \u00b7 '+(fc>M.budget?inr(fc-M.budget)+' short':inr(M.budget-fc)+' left')+'</div>','margin-bottom:12px');}

/* ---------- category caps: monthly hard stops ---------- */
function tCaps(M){if(!M.capList.length)return '';
  return card(hd('\ud83d\udea7 Category caps \u00b7 '+MN[M.today.getMonth()],'<button class="mini" data-act="capedit">'+(APP.capEdit?'Done':'Edit')+'</button>')+M.capList.map(function(c){
    var col=c.state==='stop'?'#F0605E':c.state==='warn'?'#E2A23B':'#34C08F',lab=c.state==='stop'?'\u26d4 STOP \u00b7 '+inr(-c.left)+' over':inr(c.left)+' left \u00b7 '+inr(c.perDay)+'/day';
    return APP.capEdit?'<div class="m3kv"><span>'+icon(c.name)+' '+zaEsc(c.name)+'</span><input data-capin="'+zaEsc(c.name)+'" inputmode="numeric" class="inp" style="width:110px;padding:6px 8px" value="'+c.cap+'"/></div>':bulletRow(c.name,c.spent,c.cap,c.pace,'<span style="color:'+col+'">'+lab+'</span>');}).join('')+
    (APP.capEdit?'<div class="inrow" style="margin-top:8px"><input id="capN" placeholder="New category" class="inp"/><input id="capA" inputmode="numeric" placeholder="\u20b9/month" class="inp" style="flex:0 0 110px"/></div><button class="big" data-act="capsave">Save caps</button>':
    '<div class="m3l" style="margin-top:6px">White tick = where you should be today. Amber at 80%, red when the cap is gone \u2014 then that category is closed till the 1st.</div>'),'margin-bottom:12px');}

/* ---------- how this month's money flows, in plain numbers ---------- */
function tMoneyFlow(M){var row=function(l,v,sub,col){return '<div class="m3kv"><span>'+l+(sub?'<div class="m3l">'+sub+'</div>':'')+'</span><b'+(col?' style="color:'+col+'"':'')+'>'+v+'</b></div>';};
  var emergCut=M.emerg?Math.max(0,M.salary-M.committed-M.subTot)-M.budget:0,neg=function(v){return '\u2212'+inr(v).slice(1);};
  var h=row('\ud83d\udcb5 Salary',inr(M.salary),APP.raw.settings.salaryConfirmed==='yes'?'confirmed for '+MN[M.today.getMonth()]:'carried forward from the last month you set')+
    row('\ud83c\udfe0 Auto-debits',neg(M.committed),M.commits.length+' active this month')+
    row('\ud83d\udd01 Subscriptions',neg(M.subTot),M.subs.length+' active')+
    (M.emerg?row('\ud83d\udea8 Emergency cut',neg(emergCut)):'')+
    (M.envM?row('\u2709\ufe0f Envelopes',neg(M.envM),'bulk buys like fuel'):'')+
    row('= Daily money',inr(M.dayBudget),inr(M.base)+'/day over '+M.dim+' days','#34C08F')+
    '<div class="m3l" style="margin:8px 0 2px">Today:</div>'+
    row('Today\u2019s share',inr(M.limitBase),'smaller of '+inr(M.base)+' or money left \u00f7 '+M.dLeftM+' days')+
    row('\u2212 Savings',neg(M.poolToday),'pays plans first, then the pot')+
    (M.planExtra?row('\u2212 Crucial plans',neg(M.planExtra),'what savings couldn\u2019t cover'):'')+
    row('= Spend today',inr(M.limitToday),'','#34C08F');
  return card(hd('\ud83e\udded How the money flows')+h,'margin-bottom:12px');}

/* ---------- this week, day by day ---------- */
function tWeekBars(M){var G=C.G,R=C.R,mx=Math.max.apply(null,M.week.map(function(x){return Math.max(x.sp||0,x.lim);}).concat([1])),bars='<svg width="100%" viewBox="0 0 330 110"><line x1="0" y1="'+(92-M.base/mx*80).toFixed(1)+'" x2="330" y2="'+(92-M.base/mx*80).toFixed(1)+'" stroke="#E6EAF2" stroke-dasharray="4 4" stroke-width=".8"/>';
  M.week.forEach(function(x,i){var X=8+i*46,w=34;if(x.future)bars+='<rect x="'+X+'" y="'+(92-x.lim/mx*80).toFixed(1)+'" width="'+w+'" height="'+(x.lim/mx*80).toFixed(1)+'" rx="6" fill="rgba(230,234,242,.06)"/>';else{var hh=Math.max(3,(x.sp||0)/mx*80);bars+='<rect x="'+X+'" y="'+(92-hh).toFixed(1)+'" width="'+w+'" height="'+hh.toFixed(1)+'" rx="6" fill="'+(x.isToday?C.B:x.sp>x.lim+0.5?R:G)+'"/>'+(x.pot?'<text x="'+(X+w/2)+'" y="'+(87-hh).toFixed(1)+'" font-size="9" text-anchor="middle" fill="#34C08F">\ud83d\udcb0'+Math.round(x.pot)+'</text>':'');}
    bars+='<text x="'+(X+w/2)+'" y="106" font-size="10" text-anchor="middle" fill="'+(x.isToday?'#E6EAF2':'rgba(230,234,242,.55)')+'">'+WD[x.d.getDay()]+'</text>';});bars+='</svg>';
  return card(hd('This week','\u20b9'+Math.round(M.wSpent).toLocaleString('en-IN')+' of '+inr(M.wBudget))+bars+'<div class="m3l">Green = within that day\u2019s limit \u00b7 red = over \u00b7 blue = today \u00b7 dashed = daily base.</div>','margin-bottom:12px');}

/* ---------- where the money came from ---------- */
function tSource(M){var per=APP.srcPer||'today',from=per==='today'?M.today:per==='week'?M.wStart:M.mStart,src={};
  M.tx.forEach(function(t){if(t.spend&&t.d>=from&&t.d<new Date(+M.today+DAY)){var k=t.acc||'Other';src[k]=(src[k]||0)+t.amt;}});
  var known=M.credit.concat(M.debit).concat(['Cash']),order=known.concat(Object.keys(src).filter(function(k){return known.indexOf(k)<0;})),stot=Object.keys(src).reduce(function(a,k){return a+src[k];},0),smx=Math.max.apply(null,Object.keys(src).map(function(k){return src[k];}).concat([1]));
  var shown=order.filter(function(k){return src[k]||M.credit.indexOf(k)>=0||M.debit.indexOf(k)>=0;});
  return card(hd('\ud83d\udcb3 Where it came from')+
    '<div class="seg full" style="margin-bottom:10px">'+['today','week','month'].map(function(p){return '<button type="button" data-src="'+p+'" class="'+(per===p?'on':'')+'">'+(p==='today'?'Today':p==='week'?'This week':'This month')+'</button>';}).join('')+'</div>'+
    shown.map(function(k){var v=src[k]||0,lk=bankLook(k),isC=M.credit.indexOf(k)>=0;if(k==='Cash')lk=['#444441','#888780'];
      return '<div class="srcrow"><span class="srcchip" style="background:linear-gradient(135deg,'+lk[0]+','+lk[1]+')"></span><div class="srcmid"><div class="srcname">'+zaEsc(k)+(isC?' <span class="m3l">card</span>':'')+'</div><div class="srcbar"><i style="width:'+(v/smx*100).toFixed(0)+'%;background:'+lk[1]+'"></i></div></div><b class="srcamt'+(v?'':' zero')+'">'+inr(v)+'</b></div>';}).join('')+
    '<div class="srcrow tot"><span></span><span class="m3l">Total \u00b7 '+Math.round(M.credit.reduce(function(a,k){return a+(src[k]||0);},0)/Math.max(1,stot)*100)+'% on credit</span><b class="srcamt">'+inr(stot)+'</b></div>','margin-bottom:12px');}

/* ---------- when you spend: time of day, last 8 weeks ---------- */
function tWhenSpend(M){var since=new Date(+M.today-56*DAY);
  var bands=[['Morning','6\u201312',6,12,'\ud83c\udf05'],['Afternoon','12\u20135',12,17,'\u2600\ufe0f'],['Evening','5\u20139',17,21,'\ud83c\udf06'],['Late night','9 PM\u20136',21,30,'\ud83c\udf19']];
  var byB=[0,0,0,0],cntB=[0,0,0,0],tot=0;
  M.tx.forEach(function(t){if(!t.spend||t.d<since||t.bulk)return;var hr=t.d.getHours();if(hr<6)hr+=24;var bi=bands.findIndex(function(b){return hr>=b[2]&&hr<b[3];});if(bi<0)bi=0;byB[bi]+=t.amt;cntB[bi]++;tot+=t.amt;});
  if(!tot)return '';var mx=Math.max.apply(null,byB),top=byB.indexOf(mx);
  var rows=bands.map(function(b,i){var pc=byB[i]/tot*100;return '<div class="wsrow"><span class="wsic">'+b[4]+'</span><div class="wsmid"><div class="wsname">'+b[0]+' <span class="m3l">'+b[1]+'</span></div><div class="wsbar"><i style="width:'+(byB[i]/mx*100).toFixed(0)+'%;background:'+(i===top?'#F0605E':'#5AA2EE')+'"></i></div></div><div class="wsamt"><b>'+inr(byB[i]/8)+'</b><span class="m3l">/wk \u00b7 '+Math.round(pc)+'%</span></div></div>';}).join('');
  return card(hd('\u23f0 When you spend','last 8 weeks')+rows+'<div class="m3l" style="margin-top:10px"><b style="color:#E6EAF2">'+bands[top][0]+'</b> is when most money goes \u2014 '+inr(byB[top]/8)+' a week over '+cntB[top]+' payments. Fuel fill-ups are left out.</div>','margin-bottom:12px');}

/* ---------- streak calendar ---------- */
function tStreaks(M){var first=(M.mStart.getDay()+6)%7,cal='<div class="calgrid">'+['M','T','W','T','F','S','S'].map(function(x){return '<span class="m3l">'+x+'</span>';}).join('');for(var e=0;e<first;e++)cal+='<span></span>';
  M.hist.forEach(function(x){var st=x.sp==null||+x.d===+M.today?null:x.sp===0?'nospend':x.sp<=x.lim+0.5?'in':'over',bg=st==='in'?'#1D9E75':st==='nospend'?'#0F6E56':st==='over'?'rgba(240,96,94,.75)':'rgba(230,234,242,.05)';
    cal+='<span class="calcell" style="background:'+bg+';'+(+x.d===+M.today?'outline:2px solid #E6EAF2;':'')+'">'+x.d.getDate()+'<span>'+(x.pot?'\ud83d\udcb0':st==='nospend'?'\ud83d\udeab':'')+'</span></span>';});cal+='</div>';
  return card(hd('\ud83d\udd25 Streaks')+'<div class="stats3">'+[['In limit',M.streakIn+' d'],['Saved',M.streakPot+' d'],['No-spend',M.noSpendDays+' d']].map(function(s){return '<div><div class="m3l">'+s[0]+'</div><b>'+s[1]+'</b></div>';}).join('')+'</div>'+cal+'<div class="m3l" style="margin-top:8px"><span style="color:#1D9E75">\u25a0</span> in limit \u00b7 <span style="color:#0F6E56">\u25a0</span> no-spend \u00b7 <span style="color:#F0605E">\u25a0</span> over \u00b7 \ud83d\udcb0 saved</div>','margin-bottom:12px');}

/* ---------- savings rate per month ---------- */
function tSaveRate(M){var tgt=M.saveMonthly,ms=M.months.filter(function(m){return m.hasData||m===M.cur;}),smx=Math.max.apply(null,ms.map(function(m){return m.saved;}).concat([tgt*1.2,1])),goalY=100-tgt/smx*84;
  var sv='<svg width="100%" viewBox="0 0 320 124"><line x1="0" x2="320" y1="'+goalY.toFixed(1)+'" y2="'+goalY.toFixed(1)+'" stroke="#E2A23B" stroke-dasharray="4 4" stroke-width=".9"/>';
  ms.forEach(function(m,i){var bw=Math.min(36,280/ms.length-8),x=10+i*(300/ms.length),hp=m.pot/smx*84;sv+='<rect x="'+x.toFixed(1)+'" y="'+(100-hp).toFixed(1)+'" width="'+bw+'" height="'+hp.toFixed(1)+'" rx="4" fill="#5DCAA5"/><text x="'+(x+bw/2).toFixed(1)+'" y="'+(95-hp).toFixed(1)+'" font-size="9" text-anchor="middle" fill="rgba(230,234,242,.7)">'+Math.round(m.saved/Math.max(1,M.salary)*100)+'%</text><text x="'+(x+bw/2).toFixed(1)+'" y="116" font-size="10" text-anchor="middle" fill="rgba(230,234,242,.6)">'+MN[m.d.getMonth()]+'</text>';});sv+='</svg>';
  return card(hd('\ud83d\udcc8 Saved per month','target '+inr(tgt))+sv+'<div class="m3l"><span style="color:#5DCAA5">\u25a0</span> pot + plans (SIP not counted) \u00b7 <span style="color:#E2A23B">- -</span> monthly target</div>','margin-bottom:12px');}

/* ---------- last full month ---------- */
function tReport(M){if(!M.last)return '';var L=M.last,lc=Object.keys(L.cats).sort(function(a,b){return L.cats[b]-L.cats[a];}).slice(0,3),prev=M.past.length>1?M.past[M.past.length-2]:null;
  return card(hd('\ud83d\udcc4 '+MN[L.d.getMonth()]+' report')+'<div class="m3kv"><span>Salary</span><b>'+inr(M.salary)+'</b></div><div class="m3kv"><span>Auto-debits + subs</span><b>\u2212'+inr(M.committed+M.subTot).slice(1)+'</b></div><div class="m3kv"><span>Spent</span><b>\u2212'+inr(L.spent).slice(1)+(prev?' <span class="m3l">('+(L.spent>prev.spent?'\u25b2 ':'\u25bc ')+inr(Math.abs(L.spent-prev.spent))+' vs '+MN[prev.d.getMonth()]+')</span>':'')+'</b></div><div class="m3kv"><span>Saved</span><b style="color:#34C08F">'+inr(L.saved)+' \u00b7 '+Math.round(L.rate)+'%</b></div><div class="m3kv"><span>Days within limit</span><b>'+L.daysIn+' / '+L.days+'</b></div>'+
    '<div class="m3l" style="margin-top:4px">Biggest: '+lc.map(function(k){return zaEsc(k)+' '+inr(L.cats[k]);}).join(' \u00b7 ')+'</div>','margin-bottom:12px');}

/* ---------- next 30 days ---------- */
function tCalendar(M){var KC={fixed:'#5AA2EE',loan:'#9C95F0',sip:'#1D9E75',sub:'#888780',card:'#F0605E',plan:'#5DCAA5'},tot=M.cal30.reduce(function(a,e){return a+e.amt;},0);
  return card(hd('\ud83d\udcc6 Next 30 days',inr(tot)+' going out')+(M.cal30.length?M.cal30.map(function(e){var dd=Math.round((e.d-M.today)/DAY);
    return '<div class="calrow"><div class="calday">'+WD[e.d.getDay()]+'<b>'+e.d.getDate()+'</b></div><div><div style="font-size:13.5px">'+zaEsc(e.name)+'</div><div class="m3l"><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:'+KC[e.kind]+';margin-right:5px"></i>'+({fixed:'auto-debit',loan:'loan EMI',sip:'SIP',sub:'subscription',card:'pay in full',plan:'plan \u00b7 '+inr(e.saved||0)+' saved'})[e.kind]+' \u00b7 '+(dd===0?'today':'in '+dd+' days')+'</div></div><b>'+inr(e.amt)+'</b></div>';}).join(''):'<div class="m3l">Nothing due.</div>'),'margin-bottom:12px');}

/* ---------- what if ---------- */
function tWhatIf(M){var w=APP.wi||{amt:'',kind:'emi'};
  return card(hd('\ud83e\uddee What if\u2026')+'<div class="seg full" style="margin-bottom:8px">'+[['emi','New EMI'],['raise','Salary change'],['buy','One-off buy']].map(function(x){return '<button type="button" data-wik="'+x[0]+'" class="'+(w.kind===x[0]?'on':'')+'">'+x[1]+'</button>';}).join('')+'</div>'+
    '<input id="wiA" inputmode="numeric" class="inp" style="width:100%" placeholder="'+(w.kind==='emi'?'\u20b9 per month':w.kind==='raise'?'new monthly salary':'\u20b9 total')+'" value="'+zaEsc(w.amt)+'"/><div id="wiO" style="margin-top:10px"></div>','margin-bottom:12px');}
function whatIfOut(M){var w=APP.wi||{},x=+String(w.amt||'').replace(/[^0-9.]/g,''),o=document.getElementById('wiO');if(!o)return;if(!x){o.innerHTML='<div class="m3l">See how a decision changes your daily money before you commit.</div>';return;}
  var nowD=M.spendableM/M.dim,r;
  if(w.kind==='emi'){var nd=(M.spendableM-x)/M.dim;r=['Daily spending goes from <b>'+inr(nowD)+'</b> to <b style="color:'+(nd<M.spendFloor?'#F0605E':nd<nowD*0.8?'#E2A23B':'#34C08F')+'">'+inr(nd)+'</b>.'+(nd<M.spendFloor?' That\u2019s under your '+inr(M.spendFloor)+' floor.':''),(x/M.salary*100).toFixed(0)+'% of salary. Auto-debits would be '+Math.round((M.committed+x)/M.salary*100)+'% of salary (keep under 50%).'];}
  else if(w.kind==='raise'){var diff=x-M.salary,keep=Math.round(diff*0.5);r=['Keep today\u2019s lifestyle and save half the raise: <b style="color:#34C08F">+'+inr(keep).slice(1)+'/month saved</b>, +'+inr(keep*12).slice(1)+' a year.','Daily spending would rise by only '+inr(Math.max(0,diff-keep)/M.dim)+'.'];}
  else{var days=x/Math.max(1,nowD),months=x/Math.max(1,M.potMonthly);r=['That\u2019s <b>'+days.toFixed(1)+' days</b> of spending money, or <b>'+months.toFixed(1)+' months</b> of savings.','As a Normal plan over 3 months it takes '+inr(x/90)+'/day from savings instead of your spending.'];}
  o.innerHTML='<div style="font-size:14px">'+r[0]+'</div><div class="m3l" style="margin-top:4px">'+r[1]+'</div>';}
