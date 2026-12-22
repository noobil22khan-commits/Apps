/* My Money · Advisor (Month → Advisor, v21). No AI: it works from your own numbers and is rebuilt every time
 * they change, so it never goes stale. Each finding ends in ONE rule you can follow with a tap; followed rules
 * show on Today and are checked for 14 days ("You followed this for 14 days and saved ₹X"). */
function tAdvisor(M){var ins=insightsOf(M),fol=followOf(M),free=ins.reduce(function(a,i){return a+i.save;},0),h='';
  /* daily leak chart: average spend per weekday (last 8 weeks) vs your daily share */
  var since=new Date(+M.today-56*DAY),byD=[0,0,0,0,0,0,0],DN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  M.tx.forEach(function(t){if(t.spend&&!t.bulk&&t.d>=since&&t.d<M.today)byD[(t.d.getDay()+6)%7]+=t.amt;});byD=byD.map(function(v){return v/8;});
  var mx=Math.max.apply(null,byD.concat([M.base*1.2,1])),bl=M.base,svg='<svg width="100%" viewBox="0 0 320 130"><line x1="0" x2="320" y1="'+(104-bl/mx*90).toFixed(1)+'" y2="'+(104-bl/mx*90).toFixed(1)+'" stroke="#E6EAF2" stroke-dasharray="4 4" stroke-width=".8"/>';
  byD.forEach(function(v,i){var x=10+i*44,hh=Math.max(3,v/mx*90),over=v>bl;svg+='<rect x="'+x+'" y="'+(104-hh).toFixed(1)+'" width="32" height="'+hh.toFixed(1)+'" rx="8" fill="'+(over?'#F0605E':'#34C08F')+'" opacity="'+(over?1:.8)+'"/><text x="'+(x+16)+'" y="'+(98-hh).toFixed(1)+'" font-size="9" text-anchor="middle" fill="rgba(230,234,242,.7)">'+kk(v)+'</text><text x="'+(x+16)+'" y="121" font-size="10" text-anchor="middle" fill="rgba(230,234,242,.6)">'+DN[i]+'</text>';});svg+='</svg>';
  var overDays=byD.map(function(v,i){return v>bl?DN[i]:null;}).filter(Boolean);
  h+=card('<div class="m3l">Fixing what\u2019s below could free</div><div class="hero" style="color:#34C08F;margin:6px 0">'+inr(free)+'<span style="font-size:16px;font-weight:600;color:rgba(230,234,242,.6)">/month</span></div>'+
    '<div class="m3l">Worked out from your last 90 days, just now. Tap <b style="color:#E6EAF2">Follow</b> on one \u2014 it becomes a rule on Today and the app checks it for 14 days.</div>','margin-bottom:12px;background:linear-gradient(135deg,rgba(52,192,143,.18),rgba(18,25,40,1) 70%)');
  /* rules you follow */
  if(fol.length)h+=card(hd('\ud83c\udfaf Rules you\u2019re following',fol.length+'')+fol.map(function(r){var col=r.state==='done'?'#34C08F':r.state==='loosen'?'#E2A23B':'#5AA2EE';
    return '<div class="rule"><div class="m3kv" style="border:0;padding:0"><span style="color:#E6EAF2">'+zaEsc(r.label)+'</span><b style="color:'+col+'">'+(r.saved?'+'+kk(r.saved):'')+'</b></div><div class="m3l" style="color:'+col+'">'+zaEsc(r.msg)+'</div>'+
      '<div class="pacts">'+(r.state==='loosen'?'<button class="mini" data-fol="loosen|'+zaEsc(r.id)+'">Loosen a little</button>':'')+(r.state==='done'?'<button class="mini" data-fol="keep|'+zaEsc(r.id)+'">Keep it going</button>':'')+
      '<button class="mini ghosty" data-fol="stop|'+zaEsc(r.id)+'">Stop</button></div></div>';}).join(''),'margin-bottom:12px');
  h+=card(hd('\ud83d\udca7 Where you leak, day by day','8-week average')+svg+'<div class="m3l">Dashed line = your daily share ('+inr(bl)+'). '+(overDays.length?'<b style="color:#F0605E">'+overDays.join(', ')+'</b> regularly go over \u2014 those are the days to plan ahead for.':'No weekday regularly goes over.')+' Envelope spends are left out.</div>','margin-bottom:12px');
  h+=card(hd('\ud83d\udd0d What I noticed')+(ins.length?ins.map(function(i){var r=i.rule;
      return '<div class="insight sev'+i.sev+'"><div class="ih"><span class="ic">'+i.icon+'</span><div style="flex:1"><b class="t">'+i.title+'</b><div class="m3l" style="margin-top:4px;line-height:1.5">'+zaEsc(i.see)+'</div></div>'+(i.save?'<span class="m3tg" style="'+tgS('g')+'">+'+kk(i.save)+'/mo</span>':'')+'</div>'+
        '<div class="act">\u2192 '+zaEsc(i.act)+'</div>'+(r?'<div class="pacts" style="margin-top:8px"><button class="mini" data-follow="'+zaEsc(i.id)+'">'+(r.kind==='planfix'?'':'Follow: ')+zaEsc(r.label)+'</button>'+(r.alt?'<button class="mini ghosty" data-follow-alt="'+zaEsc(i.id)+'">'+zaEsc(r.alt)+'</button>':'')+'</div>':'')+'</div>';}).join(''):
      '<div class="m3l">'+(fol.length?'Nothing new right now \u2014 keep going with your rules.':'Not enough history yet \u2014 the advisor needs about 2 weeks of transactions.')+'</div>'),'margin-bottom:12px');
  return h;}
