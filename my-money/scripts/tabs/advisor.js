/* My Money · Advisor tab: patterns you can’t see day to day + Gemini chat (runs in Apps Script) */
var ADV={chat:[],busy:false};
function mdLite(t){return zaEsc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^\s*[\*\-] /gm,'\u2022 ').replace(/\n/g,'<br>');}
function tAdvisor(M){var h='<div class="m3z">Advisor<small>Patterns you can\u2019t see while spending</small></div>',ins=insightsOf(M),free=ins.reduce(function(a,i){return a+i.save;},0);
  /* daily leak chart: average spend per weekday (last 8 weeks) vs your daily base */
  var since=new Date(+M.today-56*DAY),byD=[0,0,0,0,0,0,0];M.tx.forEach(function(t){if(t.spend&&t.d>=since&&t.d<M.today)byD[(t.d.getDay()+6)%7]+=t.amt;});byD=byD.map(function(v){return v/8;});
  var mx=Math.max.apply(null,byD.concat([M.base*1.2,1])),bl=M.base,svg='<svg width="100%" viewBox="0 0 320 130"><line x1="0" x2="320" y1="'+(104-bl/mx*90).toFixed(1)+'" y2="'+(104-bl/mx*90).toFixed(1)+'" stroke="#E6EAF2" stroke-dasharray="4 4" stroke-width=".8"/>';
  byD.forEach(function(v,i){var x=10+i*44,hh=Math.max(3,v/mx*90),over=v>bl;svg+='<rect x="'+x+'" y="'+(104-hh).toFixed(1)+'" width="32" height="'+hh.toFixed(1)+'" rx="8" fill="'+(over?'#F0605E':'#34C08F')+'" opacity="'+(over?1:.8)+'"/><text x="'+(x+16)+'" y="'+(98-hh).toFixed(1)+'" font-size="9" text-anchor="middle" fill="rgba(230,234,242,.7)">'+kk(v)+'</text><text x="'+(x+16)+'" y="121" font-size="10" text-anchor="middle" fill="rgba(230,234,242,.6)">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+'</text>';});svg+='</svg>';
  var overDays=byD.map(function(v,i){return v>bl?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:null;}).filter(Boolean);
  h+=card(hd('\ud83d\udca7 Where you leak, day by day','avg of 8 weeks')+svg+'<div class="m3l">Dashed line = your daily base ('+inr(bl)+'). '+(overDays.length?'<b style="color:#F0605E">'+overDays.join(', ')+'</b> regularly go over \u2014 those are the days to plan ahead for.':'No weekday regularly goes over. Nice.')+'</div>','margin-bottom:12px');
  /* headline */
  h+=card('<div class="m3l">Fixing what the advisor found could free</div><div class="hero" style="color:#34C08F;margin:6px 0">'+inr(free)+'<span style="font-size:16px;font-weight:600;color:rgba(230,234,242,.6)">/month</span></div><div class="m3l">'+ins.length+' things noticed from your last 90 days. Each comes with a rule you can follow, not just a number.</div>','margin-bottom:12px;background:linear-gradient(135deg,rgba(52,192,143,.18),rgba(18,25,40,1) 70%)');
  h+=card(hd('\ud83d\udd0d What I noticed')+(ins.length?ins.map(function(i){return '<div class="insight sev'+i.sev+'"><div class="ih"><span class="ic">'+i.icon+'</span><div style="flex:1"><b class="t">'+i.title+'</b><div class="m3l" style="margin-top:4px;line-height:1.5">'+zaEsc(i.see)+'</div></div>'+(i.save?'<span class="m3tg" style="'+tgS('g')+'">+'+kk(i.save)+'/mo</span>':'')+'</div><div class="act">\u2192 '+zaEsc(i.act)+'</div></div>';}).join(''):'<div class="m3l">Not enough history yet \u2014 the advisor needs about 2 weeks of transactions.</div>'),'margin-bottom:12px');
  h+=tAsk(M);
  return h;}
/* ---------- AI chat: key setup in-app, clear errors, short focused questions ---------- */
function tAsk(M){var st=ADV.status;
  if(gs()&&!st&&!ADV.checking){ADV.checking=true;google.script.run.withSuccessHandler(function(r){ADV.checking=false;ADV.status=r||{ready:false};if(APP.tab==='advisor')draw(true,true);}).withFailureHandler(function(){ADV.checking=false;ADV.status={ready:true,unknown:true};if(APP.tab==='advisor')draw(true,true);}).advisorStatus();}
  if(st&&!st.ready)return card(hd('\ud83e\udde0 Ask about your money','needs a key')+
    '<div class="m3l" style="line-height:1.6;margin-bottom:10px">The server can\u2019t find your Gemini key. Paste it here and it\u2019s saved in your Apps Script (never on this phone).<br>1. Open <b style="color:#E6EAF2">aistudio.google.com/apikey</b> \u2192 Create API key<br>2. Copy the key (starts with <b style="color:#E6EAF2">AIza</b>) and paste below</div>'+
    '<div class="inrow"><input id="advKey" class="inp" placeholder="AIza\u2026" autocomplete="off" autocapitalize="off" spellcheck="false"/><button class="mini" data-act="setkey" style="padding:10px 14px">Save key</button></div>');
  var Q=M.dayNo<=7?['Plan this month for me in 3 rules','What did I get wrong last month?','Where should my pot money go?']:['What am I not seeing in my spending?','One habit to fix this week \u2014 give me the rule','Am I on track this month? What changes now?','Where should my pot money go?'].concat(M.spare&&M.spare.plansFirst?['How do I finish my crucial plan without a tiny daily number?']:['Prepay the bike loan or invest?','Current FD / liquid fund rates for my emergency fund']);
  var chat=ADV.chat.map(function(m){return '<div class="bub '+(m.role==='user'?'me':'ai')+(m.err?' err':'')+'">'+(m.role==='user'?zaEsc(m.text):mdLite(m.text))+(m.sources&&m.sources.length?'<div class="src">'+m.sources.map(function(s){return '<a href="'+zaEsc(s.url)+'" target="_blank" rel="noopener">'+zaEsc((s.title||'source').slice(0,40))+'</a>';}).join('')+'</div>':'')+'</div>';}).join('');
  return card(hd('\ud83e\udde0 Ask about your money',ADV.chat.length?'<button class="mini" data-act="clearchat">New chat</button>':'uses your numbers + live search')+
    (chat||'<div class="m3l" style="margin-bottom:8px">Answers use your real numbers and the patterns above. It never sees SMS text or account numbers.</div>')+
    (ADV.busy?'<div class="bub ai typing"><i></i><i></i><i></i></div>':'')+
    '<div class="hscroll" data-scroll-x style="margin:8px 0">'+Q.map(function(q){return chip(q,'data-chip-q="'+zaEsc(q)+'"');}).join('')+'</div>'+
    '<div class="inrow"><input id="advQ" placeholder="Ask anything about your money\u2026" class="inp" enterkeyhint="send"/><button class="mini" data-act="ask" style="padding:10px 14px"'+(ADV.busy?' disabled':'')+'>Ask</button></div>'+
    (st&&st.hint?'<div class="m3l" style="margin-top:8px">Key '+zaEsc(st.hint)+' \u00b7 <span data-act="newkey" style="color:#5AA2EE;cursor:pointer">change</span></div>':''));}
function askAdvisor(q){q=String(q||'').trim();if(!q||ADV.busy)return;if(!gs()){toast('Advisor needs the Google connection',2000);return;}
  var hist=ADV.chat.filter(function(m){return !m.err;}).map(function(m){return {role:m.role,text:m.text};});ADV.chat.push({role:'user',text:q});ADV.busy=true;var qi=document.getElementById('advQ');if(qi)qi.value='';draw(true);
  google.script.run.withSuccessHandler(function(r){ADV.busy=false;
      if(r&&r.error==='NO_KEY'){ADV.chat.pop();ADV.status={ready:false};}
      else ADV.chat.push(r&&r.error?{role:'model',err:true,text:'\u26a0\ufe0f '+r.error}:{role:'model',text:r.text,sources:r.sources});
      if(window.UX)UX.haptic(r&&r.error?'warning':'success');draw(true);})
    .withFailureHandler(function(e){ADV.busy=false;var m=String(e&&e.message||e);ADV.chat.push({role:'model',err:true,text:'\u26a0\ufe0f '+(/Unknown action/.test(m)?'Your Apps Script is running old code. Paste the new MyMoney_Code.gs, then Deploy \u2192 Manage deployments \u2192 \u270f\ufe0f \u2192 New version.':m)});draw(true);}).askAdvisor(q,hist);}

