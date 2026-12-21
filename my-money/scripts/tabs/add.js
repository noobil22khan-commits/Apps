/* My Money · Add tab
 * Amount → category → save. While you type, it shows what tomorrow becomes, what would be extra today,
 * and the rule that fixes it tomorrow. "Not now" parks it on the 48-hour wishlist instead. */
var FORM={cat:null,bank:null,reimb:false,amt:''};
/* which envelope a new spend would use: the category's own (Fuel) or, for a single spend of bigMin+, Big spends */
function envFor(M,cat,x){var k=String(cat||'').toLowerCase(),es=M.envelopes||[],own=es.filter(function(e){return e.key===k&&e.key!=='big';})[0];
  if(own)return own;return x>=M.bigMin?es.filter(function(e){return e.key==='big';})[0]||null:null;}
function tAdd(M){var h='<div class="m3z">Add a payment<small>Amount \u2192 category \u2192 save</small></div>';FORM.cat=FORM.cat||cats(M)[0];FORM.bank=FORM.bank||'Cash';
  var accts=M.credit.concat(M.debit).concat(['Cash']),left=Math.max(0,M.limitToday-M.spentToday);
  h+=card('<div class="addamt"><span>\u20b9</span><input id="fa" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="0" aria-label="Amount"/></div>'+
    '<div id="faHint" class="addhint">'+inr(left)+' left today</div><div id="faPrev"></div>'+
    '<div class="quick">'+[50,100,200,500].map(function(v){return '<button type="button" data-qa="'+v+'">+'+v+'</button>';}).join('')+'</div>'+
    '<div class="addlab">Category</div><div class="catgrid">'+cats(M).map(function(c){return '<button type="button" data-fc="'+zaEsc(c)+'" class="catb'+(FORM.cat===c?' on':'')+'"><span>'+icon(c)+'</span>'+zaEsc(c)+'</button>';}).join('')+'</div>'+
    '<div class="addlab">Paid with</div><div class="hscroll" data-scroll-x>'+accts.map(function(a){return chip(zaEsc(a),'data-fb="'+zaEsc(a)+'"',FORM.bank===a);}).join('')+'</div>'+
    '<input id="fp" placeholder="Note (optional) \u00b7 e.g. Chai with team" class="inp" style="width:100%;margin:10px 0"/>'+
    '<label class="addchk"><input type="checkbox" id="fr"'+(FORM.reimb?' checked':'')+' class="sw"/><span>Work expense<small>Money comes back \u2014 tracked under \u201cowed to you\u201d</small></span></label>'+
    '<button class="big" data-act="save" id="faSave" disabled>Save</button>'+
    '<button class="ghost" data-act="wish">\u23f3 Not now \u2014 put it on the 48-hour wishlist</button>','margin-bottom:12px');
  /* repeat a recent payment */
  var seen={},rec=[];M.tx.slice().reverse().forEach(function(t){if(!t.spend||!t.payee)return;var k=t.payee+'|'+Math.round(t.amt);if(seen[k])return;seen[k]=1;rec.push(t);});
  var freq={};M.tx.forEach(function(t){if(t.spend&&t.payee){var k=t.payee+'|'+Math.round(t.amt);freq[k]=(freq[k]||0)+1;}});
  rec.sort(function(a,b){return (freq[b.payee+'|'+Math.round(b.amt)]||0)-(freq[a.payee+'|'+Math.round(a.amt)]||0);});
  h+=card(hd('\u21bb Repeat a recent payment','one tap')+'<div>'+rec.slice(0,8).map(function(t,i){return chip(icon(t.cat)+' '+zaEsc(t.payee)+' '+inr(t.amt),'data-rep="'+i+'"');}).join('')+'</div>','margin-bottom:12px');APP.rec=rec;
  /* today's entries: anything added in the app has its own ✕ (exact row, not "the last one") */
  var td=M.tx.filter(function(t){return M.inDay(t,M.today)&&t.spend;}),tp=Object.keys(td.reduce(function(o,t){o[t.cat]=(o[t.cat]||0)+t.amt;return o;},{}));
  var parts=tp.map(function(c){return {n:c,v:td.filter(function(t){return t.cat===c;}).reduce(function(a,t){return a+t.amt;},0),c:catCol(c)};});
  var refAt=function(t){var best='';APP.raw.rows.forEach(function(r){var ref=rowRef(r);if(!ref)return;var d=zaParseDate(r[di('Timestamp')]);if(d&&Math.abs(d-t.d)<61000&&Math.abs(+r[di('Amount')]-t.amt)<0.01&&String(r[di('Payee')]||'')===String(t.payee||''))best=ref;});return best;};
  var flipBtn=function(t){if(!t.spend||(t.env&&t.env!=='big'))return '';return ' <button type="button" class="flip'+(t.env==='big'?' on':'')+'" data-flip="'+zaEsc(t.key)+'" aria-label="'+(t.env==='big'?'Count in today':'Move to Big spends')+'" title="'+(t.env==='big'?'In Big spends \u2014 tap to count it in today':'Tap to pay it from Big spends')+'">\ud83d\udce6</button>';};
  h+=card(hd('Added today',inr(M.spentToday))+'<div style="display:flex;gap:12px;align-items:center">'+(parts.length?donut(parts,'',90):'')+'<div style="flex:1;min-width:0">'+(td.length?td.slice(-6).reverse().map(function(t){var ref=refAt(t);return '<div class="m3kv" style="align-items:center"><span>'+hm(t.d)+' '+icon(t.cat)+' '+zaEsc(t.payee||t.cat)+'</span><b>'+inr(t.amt)+flipBtn(t)+(ref?' <button type="button" class="xbtn" data-delref="'+zaEsc(ref)+'" aria-label="Remove">\u2715</button>':'')+'</b></div>';}).join(''):'<div class="m3l">Nothing yet today.</div>')+'</div></div><div class="m3l" style="margin-top:6px">\ud83d\udce6 moves a spend into or out of Big spends \u00b7 \u2715 removes one you added here.</div>');
  return h;}

/* ---------- live preview while typing: tomorrow, what's extra, how to fix it ---------- */
function addPreview(M,x){if(!x)return '';var env=envFor(M,FORM.cat,x);
  if(x>=M.oneOffMin&&!(env&&env.key!=='big')&&!(document.getElementById('fr')||{}).checked)return '';
  var eff=env?Math.max(0,x-Math.max(0,env.left)):x;if(env&&!eff)return '';
  var t0=M.tomorrowFor(0),t1=M.tomorrowFor(eff);if(t1.newMonth)return '<div class="prev">Last day of the month \u2014 tomorrow starts fresh.</div>';
  var overAfter=Math.max(0,M.spentToday+eff-M.limitToday),low=t1.allow<t0.allow*0.6-0.5,col=low?'#F0605E':overAfter>0.5?'#E2A23B':'#34C08F';
  var h='<div class="m3kv"><span>Tomorrow\u2019s number</span><b>'+(Math.abs(t1.allow-t0.allow)>=1?'<s class="m3l">'+inr(t0.allow)+'</s> ':'')+'<span style="color:'+col+'">'+inr(t1.allow)+'</span></b></div>';
  if(overAfter>M.payCut)h+='<div class="m3l">More than '+inr(M.payCut)+' over, so it comes back evenly: '+inr(overAfter/M.payDays)+' a day for '+M.payDays+' days.</div>';
  if(overAfter>0.5){var fp=document.getElementById('fp'),rep=M.dayReport(M.today,[{d:new Date(),amt:eff,cat:FORM.cat,payee:fp&&fp.value.trim()||'',spend:true}]),top=rep.filter(function(c){return c.extra>=50;}).slice(0,2);
    h+='<div class="addlab" style="margin:10px 0 4px">What\u2019s extra today</div>'+(top.length?extraRows(top):'<div class="m3l">'+inr(overAfter)+' over today\u2019s '+inr(M.limitToday)+'.</div>');
    h+='<div class="addlab" style="margin:10px 0 4px">Fix it tomorrow</div>'+M.fixFor(overAfter,rep,t1,'Tomorrow').map(function(f){return '<div class="bl">\u2192 '+zaEsc(f)+'</div>';}).join('');}
  if(low)h+='<div class="bl" style="color:#F0605E;margin-top:6px">This takes a big bite out of tomorrow ('+inr(t0.allow)+' \u2192 '+inr(t1.allow)+'). If it can wait, it\u2019s cheaper next week.</div>';
  return '<div class="prev'+(low?' bad':overAfter>0.5?' warn':'')+'">'+h+'</div>';}
