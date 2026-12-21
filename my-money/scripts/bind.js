/* My Money · interactions for every tab. Loaded after scripts/tabs/*.js. */
TABS={today:tToday,add:tAdd,month:tMonth,save:tSave,advisor:tAdvisor,you:tYou};
function bind(M){unbindAll();
  V.querySelectorAll('[data-act]').forEach(function(b){on(b,'click',1,function(){var a=b.getAttribute('data-act'),app=APP.raw.app;
    if(a==='pushed'){if(!(M.pushToday>0))return;var rows=sendRows(M);if(!rows.length)return;
      if(rows.length===1){addPayment(rows[0],'\u2713 '+inr(M.pushToday)+' saved');}
      else{var refs=rows.map(localRow);changed();send('addRows',[rows]);
        UX.undoable('\u2713 '+inr(M.pushToday)+' saved',function(){var r=APP.raw;refs.forEach(function(ref){for(var k=r.rows.length-1;k>=0;k--){if(rowRef(r.rows[k])===ref){r.rows.splice(k,1);r.nums.splice(k,1);break;}}});changed('\u21b6 Undone');refs.forEach(function(ref){send('deleteEntry',[ref]);});});}}
    if(a==='goalsave'){var list=M.goalsCalc.filter(function(g){return g.toSaveToday>0;}).map(function(g){return {amount:g.toSaveToday,payee:'Goal: '+g.name,bank:(M.debit[0]||''),category:'Goal Save',note:g.name};});list.forEach(localRow);changed('\u2713 Saved for goals');send('addRows',[list]);}
    if(a==='save'){var amt=+String(document.getElementById('fa').value).replace(/[^0-9.]/g,'');if(!amt){toast('Enter an amount',1500);return;}var re=document.getElementById('fr').checked,wh=document.getElementById('fp').value.trim();
      var pay={amount:amt,payee:wh||FORM.cat,bank:FORM.bank,category:re?'Reimbursable':FORM.cat,note:wh,reimbursable:re},clear=function(){FORM.reimb=false;FORM.amt='';var e1=document.getElementById('fp'),e2=document.getElementById('fr'),e3=document.getElementById('fa');if(e1)e1.value='';if(e2)e2.checked=false;if(e3)e3.value='';};
      var catEnv=(M.envelopes||[]).some(function(e){return e.key!=='big'&&e.key===String(FORM.cat).toLowerCase();});
      if(!re&&!catEnv&&amt>=M.oneOffMin){var sp=M.oneOffSplit(amt);
        UX.sheet({title:'One-off \u00b7 '+inr(amt),message:'Big surprise? It can be paid from your free pot'+(sp.ef?' ('+inr(sp.pot)+') and the emergency fund ('+inr(sp.ef)+', paid back over '+sp.days+' days at '+inr(sp.perDay)+'/day)':'')+' so today\u2019s number stays as it is.',
          choices:[{label:sp.ef?'Pot, then emergency fund':'From the pot',value:'oo',primary:true},{label:'Count it as today\u2019s spending',value:'day'}]}).then(function(v){if(!v)return;clear();
          if(v==='oo'){pay.note=(wh?wh+' \u00b7 ':'')+'One-off \u00b7 pot '+sp.pot+' \u00b7 ef '+sp.ef;addPayment(pay,'\u2713 '+inr(amt)+' one-off \u00b7 '+(sp.ef?'pot + emergency fund':'from the pot'));}
          else addPayment(pay,'\u2713 '+inr(amt)+' \u00b7 '+FORM.cat);});return;}
      clear();addPayment(pay,'\u2713 '+inr(amt)+' \u00b7 '+(re?'work expense':FORM.cat));}
    if(a==='emerg')setApp({emergency:!app.emergency},app.emergency?'Emergency mode off':'Emergency mode on');
    if(a==='addplan'){var pa=+String(document.getElementById('pa').value).replace(/[^0-9.]/g,''),pdv=document.getElementById('pd').value,pr=APP.pri||'Crucial';if(!pa){toast('Enter an amount',1500);return;}if(pr==='Crucial'&&!pdv){toast('A crucial plan needs a date',1800);return;}
      setApp({plans:app.plans.concat([{name:document.getElementById('pn').value||'Planned spend',amt:pa,date:pdv,priority:pr,created:todayISO()}])},pr==='Crucial'?'\u2713 Added \u00b7 a fixed amount each day from tomorrow\u2019s number':'\u2713 Added \u00b7 fills from what you don\u2019t spend');}
    if(a==='addgoal'){var ga=+String(document.getElementById('ga').value).replace(/[^0-9.]/g,'');if(!ga)return;setApp({goals:app.goals.concat([{name:document.getElementById('gn').value||'Goal',target:ga,date:document.getElementById('gd').value,base:0}])},'\u2713 Goal added');}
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
    if(a==='wish'){var fa0=document.getElementById('fa'),fp0=document.getElementById('fp'),wa=+String(fa0&&fa0.value||'').replace(/[^0-9.]/g,'');if(!wa){toast('Type the amount first',1500);return;}var wn=(fp0&&fp0.value.trim())||FORM.cat||'Something';FORM.amt='';fa0.value='';if(fp0)fp0.value='';setApp({wish:(app.wish||[]).concat([{name:wn,amt:wa,added:Date.now()}])},'\u23f3 '+wn+' on the wishlist \u00b7 decide in 48 hours');}
    if(a==='ask'){askAdvisor(document.getElementById('advQ').value);}
    if(a==='bigsave'){var bv=+document.getElementById('bgR').value;setMoney({bigEnv:bv},'\u2713 Big spends '+inr(bv)+'/month');}
    if(a==='bigauto'){setMoney({bigEnv:''},'\u2713 Using the ideal size');}
    if(a==='capedit'){APP.capEdit=!APP.capEdit;draw(true);}
    if(a==='capsave'){var cc=Object.assign({},app.catCaps||{});V.querySelectorAll('[data-capin]').forEach(function(x){var v=+String(x.value).replace(/[^0-9.]/g,'');cc[x.getAttribute('data-capin')]=v;});
      var nn=(document.getElementById('capN').value||'').trim(),na=+String(document.getElementById('capA').value).replace(/[^0-9.]/g,'');if(nn&&na)cc[nn]=na;APP.capEdit=false;setMoney({catCaps:cc},'\u2713 Caps saved');}
    if(a==='walset'){var wv=+String(document.getElementById('walA').value).replace(/[^0-9.]/g,'');if(isNaN(wv)||document.getElementById('walA').value===''){toast('Enter the cash you have',1500);return;}setMoney({wallet:{base:wv,start:new Date().toISOString()}},'\u2713 Wallet set to '+inr(wv));}
    if(a==='lend'){var lw=(document.getElementById('lnW').value||'').trim(),la=+String(document.getElementById('lnA').value).replace(/[^0-9.]/g,'');if(!lw||!la){toast('Enter who and how much',1500);return;}setApp({lent:(app.lent||[]).concat([{id:Date.now(),who:lw,amt:la,date:new Date().toISOString(),back:false}])},'\u2713 Noted');}
    if(a==='balset'){var be=document.getElementById('balA'),braw=String(be&&be.value||'').trim();if(!braw){toast('Type your bank balance',1500);return;}var bv=+braw.replace(/[^0-9.]/g,'')||0;be.value='';
      setMoney({balance:{amt:bv,at:new Date().toISOString()}},'\u2713 Bank balance '+inr(bv)+' \u00b7 counted from now');}
    if(a==='bufset'){var bf=+String(document.getElementById('bufA').value).replace(/[^0-9.]/g,'')||0;setMoney({bankBuffer:bf},'\u2713 Keeping '+inr(bf)+' as a buffer');}
    if(a==='gosave'){var sb=document.querySelector('#bar [data-t="save"]');if(sb)sb.click();}
    if(a==='sipstep'){var sl=(app.commitments||[]).slice(),si=-1,cur0=mk();sl.forEach(function(c,k){if(si<0&&(c.sip||/\bsip\b/i.test(c.name))&&activeIn(c,cur0))si=k;});if(si<0){toast('No SIP auto-debit found',2000);return;}
      var sc=sl[si],nx=mkAdd(cur0,1);
      UX.sheet({title:'Step up your SIP',message:'First change it in your fund app. The app then counts the new amount from '+mkLabel(nx)+'.',fields:[{label:'Add per month (\u20b9)',type:'money',value:(M.spare&&M.spare.stepUp)||500}],validate:function(v){return UX.money(v[0])?'':'Enter an amount';}})
        .then(function(v){if(!v)return;var add=UX.money(v[0]),na=sc.amt+add;
          if(sc.start&&sc.start>=nx)sl[si]=Object.assign({},sc,{amt:na});else{sl[si]=Object.assign({},sc,{end:cur0});sl.push(Object.assign({},sc,{id:'c'+Date.now(),amt:na,start:nx,end:sc.end||''}));}
          setMoney({commitments:sl},'\u2713 SIP '+inr(na)+'/month from '+mkLabel(nx));});return;}
    if(a==='nwsave'){var nb=+String(document.getElementById('nwB').value).replace(/[^0-9.]/g,'')||0;setApp({extraAssets:Object.assign({},app.extraAssets||{},{bank:nb})},'\u2713 Saved');}
    if(a==='setkey'){var kv=(document.getElementById('advKey').value||'').trim();if(!/^AIza/.test(kv)){toast('\u26a0\ufe0f Paste the key that starts with AIza',2200);return;}
      b.disabled=true;b.textContent='Checking\u2026';google.script.run.withSuccessHandler(function(r){ADV.status=r;ADV.chat=[];toast('\u2713 Advisor ready',1600);draw(true);}).withFailureHandler(function(e){b.disabled=false;b.textContent='Save key';toast('\u26a0\ufe0f '+(e&&e.message||e),3500);}).setGeminiKey(kv);}
    if(a==='newkey'){ADV.status={ready:false};draw(true);}
    if(a==='cfgsave'){var nc=Object.assign({},app.cfg||{}),bad='',top={};
      V.querySelectorAll('[data-cfg]').forEach(function(x){var k=x.getAttribute('data-cfg'),f=CFG_BY[k],v=String(x.value).trim();if(!f)return;
        if(f.type==='money'||f.type==='num'||f.type==='pct'||f.type==='day'){if(v===''){if(f.top)top[k]='';else delete nc[k];return;}var n=+v.replace(/[^0-9.]/g,'');
          if(isNaN(n)||(f.max!=null&&n>f.max)||(f.min!=null&&n<f.min)){bad=bad||f.label+' must be between '+f.min+' and '+f.max;return;}v=String(n);}
        if(f.type==='list'&&k==='weeklyLimits'){var ok=v.split(',').every(function(p){return !p.trim()||/^[^:]+:\s*\d+$/.test(p.trim());});if(!ok){bad=bad||'Weekly limits look like "Fuel:2000, Food:1000"';return;}}
        if(f.top){if(v!==cfgCurrent(k))top[k]=v;return;}
        var d0=cfgDefaults()[k];if(v===''||(d0!=null&&v===String(d0)))delete nc[k];else nc[k]=v;});   /* same as the default → not stored, so a new default flows through */
      if(bad){UX.haptic('error');toast('\u26a0\ufe0f '+bad,2600);return;}
      var patch=Object.assign({cfg:nc},top);APP.cfgEdit=false;setMoney(patch,'\u2713 Settings saved \u00b7 no redeploy needed');}
    if(a==='cfgedit'){APP.cfgEdit=!APP.cfgEdit;draw(true);}
    if(a==='cfgreset'){var old=Object.assign({},app.cfg||{});UX.sheet({title:'Reset settings to defaults?',message:'Every field here goes back to the value in the script. Your plans, auto-debits, salary history and entries are not touched.',ok:'Reset',danger:true})
      .then(function(y){if(!y)return;var oldTop={bankBuffer:app.bankBuffer,bigEnv:app.bigEnv};APP.cfgEdit=false;setMoney({cfg:{},bankBuffer:'',bigEnv:''});
        UX.undoable('Settings reset to defaults',function(){setMoney(Object.assign({cfg:old},oldTop),'\u2713 Restored');});});}

    if(a==='clearchat'){ADV.chat=[];draw(true);}
  });});
  V.querySelectorAll('[data-fix]').forEach(function(b){on(b,'click',2,function(){var num=+b.getAttribute('data-fix'),cat=b.getAttribute('data-cat'),py=b.getAttribute('data-payee')||'',r=APP.raw,k=r.nums.indexOf(num);if(k>=0)r.rows[k][r.drop.indexOf('Category')]=cat;
    if(py&&py!=='Payment'){r.app.rules=Object.assign({},r.app.rules||{});r.app.rules[py.toLowerCase()]=cat;applyMoney();}changed('\u2713 '+cat+(py?' \u00b7 remembered for '+py:''));send('setCategory',[num,cat,py&&py!=='Payment'?py:'']);});});
  V.querySelectorAll('[data-wbuy]').forEach(function(b){on(b,'click',3,function(){var w=(APP.raw.app.wish||[]).slice(),i=+b.getAttribute('data-wbuy'),it=w[i];w.splice(i,1);setApp({wish:w},'Removed from wishlist');if(b.getAttribute('data-plan')==='1')setApp({plans:APP.raw.app.plans.concat([{name:it.name,amt:it.amt,date:'',priority:'On hold'}])},'\u2713 Moved to plans (On hold) \u00b7 fills from money you don\u2019t spend');});});
  V.querySelectorAll('[data-chip-q]').forEach(function(b){on(b,'click',4,function(){askAdvisor(b.getAttribute('data-chip-q'));});});
  var aq=document.getElementById('advQ');if(aq)on(aq,'keydown',5,function(e){if(e.key==='Enter'){askAdvisor(aq.value);}});
  V.querySelectorAll('[data-fc]').forEach(function(b){on(b,'click',6,function(){FORM.cat=b.getAttribute('data-fc');V.querySelectorAll('[data-fc]').forEach(function(x){x.classList.toggle('on',x===b);});addHint();});});
  /* Add tab: live hint against today's limit + quick amounts + Enter to save */
  var fa=document.getElementById('fa');
  function addHint(){var pv=document.getElementById('faPrev'),x0=+String(fa.value).replace(/[^0-9.]/g,'');if(pv)pv.innerHTML=addPreview(M,x0);var x=+String(fa.value).replace(/[^0-9.]/g,''),h=document.getElementById('faHint'),sv=document.getElementById('faSave'),left=M.limitToday-M.spentToday,env=envFor(M,FORM.cat,x);
    sv.disabled=!x;sv.textContent=x?'Save '+inr(x):'Save';
    if(!x){h.className='addhint';h.textContent=inr(Math.max(0,left))+' left today';return;}
    if(env&&env.key!=='big'||env&&x<M.oneOffMin){h.className='addhint '+(x<=env.left?'ok':'warn');h.textContent=x<=env.left?'From '+env.name+' \u00b7 today\u2019s number untouched':inr(x-Math.max(0,env.left))+' more than '+env.name+' has \u2014 that part hits today';return;}
    if(x>=M.oneOffMin&&!document.getElementById('fr').checked){h.className='addhint warn';h.textContent='One-off \u2014 you\u2019ll choose where it comes from';return;}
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
  V.querySelectorAll('[data-planpause]').forEach(function(b){on(b,'click',17,function(){var p=APP.raw.app.plans.slice(),i=+b.getAttribute('data-planpause');p[i]=Object.assign({},p[i],{paused:!p[i].paused});setApp({plans:p},p[i].paused?'\u23f8 Paused \u00b7 your daily limit goes back up':'\u25b6 Resumed');});});
  V.querySelectorAll('[data-planedit]').forEach(function(b){on(b,'click',18,function(){var p=APP.raw.app.plans.slice(),i=+b.getAttribute('data-planedit'),pl=p[i];
    UX.sheet({title:'Edit plan',message:pl.name+' \u00b7 a later date means a smaller daily amount',fields:[{label:'Amount (\u20b9)',type:'money',value:pl.amt},{label:'Buy by (leave blank for end of month)',type:'date',value:pl.date||''}],validate:function(v){return UX.money(v[0])?'':'Enter an amount';}})
      .then(function(v){if(!v)return;p[i]=Object.assign({},pl,{amt:UX.money(v[0]),date:v[1]});setApp({plans:p},'\u2713 Plan updated');});});});
  V.querySelectorAll('[data-delplan]').forEach(function(b){on(b,'click',19,function(){var old=APP.raw.app.plans.slice(),p=old.slice(),gone=p.splice(+b.getAttribute('data-delplan'),1)[0];setApp({plans:p});UX.undoable('Removed '+(gone&&gone.name||'plan'),function(){setApp({plans:old},'\u2713 Restored');});});});
  V.querySelectorAll('[data-bought]').forEach(function(b){on(b,'click',20,function(){var p=APP.raw.app.plans.slice(),i=+b.getAttribute('data-bought'),pl=p[i];var bn='Paid from pot',br={amount:pl.amt,payee:pl.name,bank:'',category:'Planned',note:bn};p[i]=Object.assign({},pl,{bought:true});localRow(br);setApp({plans:p},'\u2713 Bought \u00b7 '+bn.toLowerCase());send('addRow',[br]);});});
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
  /* mark a credit-card bill paid: logs a "Card bill" row from the main bank, so the card's due clears and the bank estimate drops */
  V.querySelectorAll('[data-cardpaid]').forEach(function(b){on(b,'click',47,function(){var nm=b.getAttribute('data-cardpaid'),due=+b.getAttribute('data-due')||0,bank=(M.debit&&M.debit[0])||'';
    UX.sheet({title:'Paid '+nm+' card bill',message:'Logged as paid from '+(bank||'your main bank')+'. It clears the bill and comes off your bank balance. Not counted as spending.',fields:[{label:'Amount paid (\u20b9)',type:'money',value:due}],ok:'Mark paid',
      validate:function(v){return UX.money(v[0])?'':'Enter an amount';}})
      .then(function(v){if(!v)return;var amt=UX.money(v[0]);addPayment({amount:amt,payee:nm+' card bill',bank:bank,category:'Card bill',note:nm+' credit card bill paid'},'\u2713 '+nm+' bill '+inr(amt)+' paid');});});});
  V.querySelectorAll('[data-climit]').forEach(function(x){on(x,'change',30,function(){var cl=Object.assign({},APP.raw.app.cardLimits||{});cl[x.getAttribute('data-climit')]=+String(x.value).replace(/[^0-9.]/g,'')||0;setMoney({cardLimits:cl},'\u2713 Limit saved');});});
  V.querySelectorAll('[data-wik]').forEach(function(b){on(b,'click',31,function(){APP.wi={kind:b.getAttribute('data-wik'),amt:''};draw(true);});});
  var bgR=document.getElementById('bgR');if(bgR)on(bgR,'input',32,function(){var v=+bgR.value;document.getElementById('bgV').textContent=inr(v);document.getElementById('bgO').innerHTML=bigOut(M,v);});
  var wiA=document.getElementById('wiA');if(wiA){on(wiA,'input',33,function(){APP.wi=Object.assign({kind:'emi'},APP.wi||{},{amt:wiA.value});whatIfOut(M);});whatIfOut(M);}
  /* views inside a tab (Month: Budget/Spending/Ahead · You: Setup/Worth) */
  V.querySelectorAll('[data-sub]').forEach(function(b){on(b,'click',40,function(){var t=b.getAttribute('data-sub'),v=b.getAttribute('data-v');if(APP.sub[t]===v)return;APP.sub[t]=v;draw(false);});});
  /* plan priority: Crucial / Normal / On hold, changed in place */
  V.querySelectorAll('[data-planpri]').forEach(function(b){on(b,'click',41,function(){var p=APP.raw.app.plans.slice(),i=+b.getAttribute('data-planpri'),v=b.getAttribute('data-v');if(!p[i]||p[i].priority===v)return;p[i]=Object.assign({},p[i],{priority:v});
    if(v==='Crucial'&&!p[i].date){toast('Set a date first (More \u2192 Edit)',2000);return;}setApp({plans:p},v==='Crucial'?'\u2713 Crucial \u00b7 a fixed amount each day':'\u2713 Normal \u00b7 fills from what you don\u2019t spend');});});
  /* realism check: lower the amount · push the date · borrow from the emergency fund · keep it */
  V.querySelectorAll('[data-real]').forEach(function(b){on(b,'click',48,function(){var i=+b.getAttribute('data-real'),v=b.getAttribute('data-v'),p=APP.raw.app.plans.slice(),pl=p[i];if(!pl)return;
    var pc=M.plansCalc.filter(function(x){return x.name===pl.name&&!x.fund;})[0];if(!pc)return;
    var answered=function(){var r=Object.assign({},APP.raw.app.realism||{});r[pl.name]={at:todayISO(),daily:pc.daily};return r;};
    if(v==='keep'){setApp({realism:answered()},'\u2713 Keeping '+pl.name+' as it is');return;}
    if(v==='lower')return UX.sheet({title:'Lower '+pl.name,message:inr(pc.saved)+' saved so far. A smaller amount means a smaller daily amount.',fields:[{label:'New amount (\u20b9)',type:'money',value:pl.amt}],validate:function(x){var a=UX.money(x[0]);return !a?'Enter an amount':a>=pl.amt?'Enter less than '+inr(pl.amt):'';}})
      .then(function(x){if(!x)return;p[i]=Object.assign({},pl,{amt:UX.money(x[0])});setApp({plans:p,realism:answered()},'\u2713 '+pl.name+' lowered');});
    if(v==='push')return UX.sheet({title:'Push '+pl.name,message:'A later date spreads what\u2019s left over more days.',fields:[{label:'New date',type:'date',value:pl.date||''}],validate:function(x){return x[0]&&x[0]>(pl.date||'')?'':'Pick a later date';}})
      .then(function(x){if(!x)return;p[i]=Object.assign({},pl,{date:x[0]});setApp({plans:p,realism:answered()},'\u2713 '+pl.name+' moved to '+x[0]);});
    if(v==='borrow'){var due=pc.due,from=new Date(due.getFullYear(),due.getMonth(),due.getDate()+1),fromS=from.getFullYear()+'-'+('0'+(from.getMonth()+1)).slice(-2)+'-'+('0'+from.getDate()).slice(-2);
      return UX.sheet({title:'Borrow for '+pl.name,message:'Only if you tried and couldn\u2019t make it. It must be paid back: from '+dl(from)+', evenly over '+M.refillDays+' days, before anything else.',fields:[{label:'Borrow (\u20b9)',type:'money',value:Math.ceil(pc.left)}],ok:'Borrow',
        validate:function(x){var a=UX.money(x[0]);return !a?'Enter an amount':a>Math.ceil(pc.left)?'Only '+inr(pc.left)+' is still needed':a>M.efund?'The fund has '+inr(M.efund):'';}})
        .then(function(x){if(!x)return;var amt=UX.money(x[0]),old=(APP.raw.app.borrows||[]).slice(),nb=old.concat([{id:'b'+Date.now(),plan:pl.name,amt:amt,at:todayISO(),from:fromS,days:M.refillDays}]);
          setApp({borrows:nb,realism:answered()});UX.undoable('Borrowed '+inr(amt)+' \u00b7 paid back from '+dl(from),function(){setApp({borrows:old},'\u21b6 Undone');});});}});});
  /* Added today: move an entry into or out of the Big spends envelope */
  V.querySelectorAll('[data-flip]').forEach(function(b){on(b,'click',49,function(){var k=b.getAttribute('data-flip'),t=M.tx.filter(function(x){return x.key===k;})[0];if(!t)return;
    var fl=Object.assign({},APP.raw.app.flips||{}),toEnv=t.env!=='big';if(toEnv===t.bigCand)delete fl[k];else fl[k]=toEnv?'e':'d';
    var bg=(M.envelopes||[]).filter(function(e){return e.key==='big';})[0];
    setMoney({flips:fl},toEnv?(bg&&bg.left>=t.amt?'\ud83d\udce6 Moved to Big spends \u00b7 today\u2019s number is back':'\ud83d\udce6 Moved, but Big spends is used up \u2014 it still counts today'):'\u21a9 Counted in today\u2019s spending');});});
  /* spare money: when you might need it, and moving a suggested amount */
  V.querySelectorAll('[data-hz]').forEach(function(b){on(b,'click',43,function(){var v=b.getAttribute('data-hz');if(APP.raw.app.horizon===v)return;setMoney({horizon:v},'\u2713 Options for '+b.textContent.toLowerCase());});});
  V.querySelectorAll('[data-alloc]').forEach(function(b){on(b,'click',44,function(){var x=(M.spare.alloc||[])[+b.getAttribute('data-alloc')];if(!x)return;
    UX.sheet({title:x.title,message:x.how,fields:[{label:'Amount (\u20b9)',type:'money',value:x.amt}],ok:'Done \u2014 I moved it',validate:function(v){return UX.money(v[0])?'':'Enter an amount';}}).then(function(v){if(!v)return;var amt=UX.money(v[0]),bk=M.debit[0]||'';
      var o=x.id==='plan'?{amount:amt,payee:'Plan: '+x.plan,bank:bk,category:'Plan top-up',note:'Plan: '+x.plan}:x.id==='ef'?{amount:amt,payee:'Emergency fund',bank:bk,category:'Emergency fund',note:'Spare money'}:{amount:amt,payee:x.title,bank:bk,category:'Investment',note:'Spare money'};
      addPayment(o,'\u2713 '+inr(amt)+' \u2192 '+(x.plan||x.title));});});});
  V.querySelectorAll('[data-rcv]').forEach(function(b){on(b,'click',34,function(){var r=APP.raw.app.reimb.slice(),i=+b.getAttribute('data-rcv');r[i]=Object.assign({},r[i],{received:true});setApp({reimb:r},'\u2713 Marked received');});});
}
/* leaving a tab clears half-typed inputs and open editors there */
function resetDrafts(){APP.wi=null;APP.capEdit=false;APP.cEdit=null;APP.srcPer='today';FORM.amt='';}
document.querySelectorAll('#bar button').forEach(function(b){b.addEventListener('click',function(){var t=b.getAttribute('data-t');if(t===APP.tab)return;resetDrafts();APP.tab=t;document.querySelectorAll('#bar button').forEach(function(x){x.classList.toggle('on',x===b);});draw(false);});});
document.getElementById('upd').addEventListener('click',function(){refresh(true);});
(function(){var sn=snapLoad();if(sn&&sn.rows){loaded(sn,true);refresh(true);}else refresh(false);})();
