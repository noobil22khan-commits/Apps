/* My Money · Claims tab (v21): work reimbursements on one scrolling screen.
 * Unsorted → To file → Filed → Received. Every bill flagged "Work expense" on Add lands in Unsorted first.
 * Only Filed claims count as money coming back; nothing raises your daily number until you mark it Received. */
var CL_ST={tofile:['To file','a'],filed:['Filed','b'],received:['Received','g']};
function tClaims(M){var h='<div class="m3z">Claims<small>Work money coming back</small></div>',cl=M.claims,open=APP.clOpen||{};
  var exp=M.claimFiled,un=cl.filter(function(c){return c.unsorted;})[0],trips=cl.filter(function(c){return !c.unsorted&&c.status!=='received';}),done=cl.filter(function(c){return c.status==='received';});
  h+=card('<div class="m3l">Expected back</div><div class="hero2n" style="color:#5AA2EE;margin:4px 0">'+inr(exp)+'</div>'+
    '<div class="m3l">Filed '+inr(M.claimFiled)+' \u00b7 To file '+inr(M.claimToFile)+'</div>'+
    (M.bank.set?'<div class="m3l" style="margin-top:6px">Bank '+inr(M.bank.now)+(exp?' \u2192 <b style="color:#E6EAF2">'+inr(M.bank.after)+'</b> once it\u2019s in':'')+'</div>':'')+
    '<div class="m3l" style="margin-top:6px">Only filed claims count. Your daily number rises only after you tap Received.</div>','margin-bottom:12px;background:linear-gradient(135deg,rgba(90,162,238,.16),#131A28 60%)');
  /* Unsorted: bills waiting to be grouped */
  if(un&&un.bills.length)h+=card(hd('\ud83d\udce5 Unsorted','<b>'+inr(un.total)+'</b>')+'<div class="m3l" style="margin-bottom:4px">Work bills from Add. Move each into a trip when you go through them.</div>'+
    un.bills.map(function(b,bi){return billRow(M,un,b,bi);}).join(''),'margin-bottom:12px');
  /* trips */
  h+=card(hd('\ud83e\uddf3 Trips',trips.length?trips.length+'':'')+(trips.length?trips.map(function(c){return claimRow(M,c,open[c.id]);}).join(''):'<div class="m3l" style="padding:6px 0">No trips yet.</div>')+
    '<div class="inrow" style="margin-top:10px"><input id="clN" class="inp" placeholder="New trip (e.g. Hyderabad Jan)"/><input id="clA" class="inp" inputmode="numeric" placeholder="\u20b9 total" style="flex:0 0 100px" title="Optional: a total if you don\u2019t itemise bills"/></div>'+
    '<button class="ghost" data-act="cladd">+ Add trip</button>','margin-bottom:12px');
  if(done.length)h+=card('<details class="more" id="clDone"><summary class="m3h" style="margin:0">\u2713 Received ('+done.length+') \u00b7 '+inr(done.reduce(function(a,c){return a+(c.recvAmt||c.total);},0))+'</summary>'+
    done.map(function(c){return kv(zaEsc(c.name),inr(c.recvAmt||c.total));}).join('')+'</details>','margin-bottom:12px');
  return h;}
function billRow(M,c,b,bi){var trips=M.claims.filter(function(x){return !x.unsorted&&x.status!=='received'&&x.id!==c.id;});
  return '<div class="bill"><div class="m3kv" style="border:0;padding:0"><span>'+zaEsc(b.what)+(b.date?' <span class="m3l">\u00b7 '+zaEsc(b.date)+'</span>':'')+'</span><b>'+inr(b.amt)+'</b></div>'+
    '<div class="pacts">'+(trips.length?'<span class="m3l">Move to</span>'+trips.map(function(t){return '<button class="mini" data-clmove="'+c.id+'|'+bi+'|'+t.id+'">'+zaEsc(t.name)+'</button>';}).join(''):'')+
    '<button class="mini" data-clnew="'+c.id+'|'+bi+'">New trip</button><button class="mini" data-cledit="'+c.id+'|'+bi+'">Edit</button><button type="button" class="xbtn" data-cldel="'+c.id+'|'+bi+'" aria-label="Remove bill">\u2715</button></div></div>';}
function claimRow(M,c,isOpen){var st=CL_ST[c.status]||CL_ST.tofile;
  var head='<summary class="clh"><span><b>'+zaEsc(c.name)+'</b><span class="m3l"> \u00b7 '+(c.bills.length?c.bills.length+' bill'+(c.bills.length>1?'s':''):'one line')+(c.filedAt?' \u00b7 filed '+dl(c.filedAt):'')+'</span></span>'+
    '<span class="m3tg" style="'+tgS(c.late?'r':st[1])+'">'+(c.late?'Late \u00b7 '+c.age+'d':st[0])+'</span><b>'+inr(c.total)+'</b></summary>';
  var body=(c.lump?kv('Total entered',inr(c.lump)):'')+c.bills.map(function(b,bi){return billRow(M,c,b,bi);}).join('')+
    '<div class="pacts" style="margin-top:8px">'+(c.status==='tofile'?'<button class="mini" data-clst="'+c.id+'|filed">Mark filed</button>':'')+
    (c.status==='filed'?'<button class="mini" data-clrecv="'+c.id+'" style="background:#1D9E75">Received</button><button class="mini" data-clst="'+c.id+'|tofile">Not filed</button>':'')+
    '<button class="mini" data-clren="'+c.id+'">Rename</button><button type="button" class="xbtn" data-clx="'+c.id+'" aria-label="Delete trip">\u2715</button></div>'+
    (c.late?'<div class="m3l" style="color:#F0605E;margin-top:4px">Filed '+c.age+' days ago \u2014 worth a nudge to accounts.</div>':'');
  return '<details class="claim" data-clid="'+c.id+'"'+(isOpen?' open':'')+'>'+head+'<div class="clb">'+body+'</div></details>';}
