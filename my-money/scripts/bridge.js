/* ===== GitHub Pages bridge: talks to your Google Apps Script data service ===== */
(function(){
  var NS='mymoney';
  function cfg(){try{return JSON.parse(localStorage.getItem(NS+'_api')||'null');}catch(e){return null;}}
  window.__API_CFG=cfg();
  function call(name,args){var c=cfg();if(!c)return Promise.reject(new Error('Not connected yet'));
    return fetch(c.url,{method:'POST',body:JSON.stringify({key:c.key,fn:name,args:args})}).then(function(r){return r.json();}).then(function(j){if(j.error)throw new Error(j.error);return j.result;});}
  function chain(){var ok=function(){},bad=function(e){console.error(e);},p=new Proxy({},{get:function(_,n){
      if(n==='withSuccessHandler')return function(f){ok=f;return p;};if(n==='withFailureHandler')return function(f){bad=f;return p;};
      return function(){var a=Array.prototype.slice.call(arguments);call(n,a).then(function(r){ok(r);}).catch(function(e){bad(e);});};}});return p;}
  window.google={script:{get run(){return chain();}}};
  window.__showSetup=function(){var d=document.createElement('div');d.id='setup';d.innerHTML='<div class="su"><h2>Connect to your Google Sheet</h2><p>Do this inside the app opened from your home screen (iPhone keeps home-screen apps separate from Safari).</p><label>Web app URL<input id="su_url" placeholder="https://script.google.com/macros/s/…/exec"></label><label>Secret key<input id="su_key" placeholder="the key shown in Apps Script"></label><button id="su_go">Connect</button><div id="su_msg"></div></div>';document.body.appendChild(d);
    var c=cfg();if(c){d.querySelector('#su_url').value=c.url;d.querySelector('#su_key').value=c.key;}
    d.querySelector('#su_go').onclick=function(){var url=d.querySelector('#su_url').value.trim(),key=d.querySelector('#su_key').value.trim(),m=d.querySelector('#su_msg');url=url.replace(/\/dev$/,'/exec');if(!/^https:\/\/script\.google\.com\/.+\/exec(\?.*)?$/.test(url)){m.textContent=/\/dev/.test(url)?'Use the Web app URL ending in /exec, not the test /dev URL.':'The URL should start with https://script.google.com and end with /exec';return;}if(!key){m.textContent='Enter the secret key';return;}
      m.textContent='Checking…';fetch(url,{method:'POST',redirect:'follow',body:JSON.stringify({key:key,fn:'ping',args:[]})}).then(function(r){return r.text().then(function(t){return {status:r.status,t:t};});}).then(function(x){var j=null;try{j=JSON.parse(x.t);}catch(e){}
      if(!j){var t=x.t||'';m.textContent=/accounts\.google\.com|ServiceLogin|Sign in/i.test(t)?'Google asked for a sign-in. In Apps Script: Deploy → Manage deployments → ✏️ → Who has access: Anyone (not \"Anyone with Google account\") → New version → Deploy.':/doPost/i.test(t)?'The deployment is running old code. Paste the new Code.gs, then Deploy → Manage deployments → ✏️ → Version: New version → Deploy.':/not found|404/i.test(t)||x.status===404?'That URL was not found. Copy the Web app URL again from Deploy → Manage deployments.':'Unexpected reply ('+x.status+'): '+t.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,160);return;}
      if(j.error){m.textContent=/Run setupKey/.test(j.error)?'Run setupKey() once in Apps Script, then Deploy → Manage deployments → ✏️ → New version.':/Wrong secret key/.test(j.error)?'The secret key does not match. Copy it again from the Execution log (run setupKey).':j.error;return;}
      localStorage.setItem(NS+'_api',JSON.stringify({url:url,key:key}));m.textContent='Connected ✓';setTimeout(function(){location.reload();},600);})
      .catch(function(e){m.textContent='Could not connect ('+e.message+'). Check the URL ends with /exec and you are online. If it still fails, the deployment access must be \"Anyone\".';});};};
  if(!window.__API_CFG)document.addEventListener('DOMContentLoaded',window.__showSetup);
  if('serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
})();
