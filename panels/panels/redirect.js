(function(){var n='https://yshaigabai.github.io/yago-panels/'+location.hash;
function go(){location.replace(n)}
try{if(navigator.serviceWorker){navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.filter(function(r){return /\/YAGO\/panels\//.test(r.scope)}).map(function(r){return r.unregister()}))}).then(go,go)}else go()}catch(e){go()}
if(window.caches)caches.keys().then(function(k){k.forEach(function(x){if(/^yago-panels-/.test(x))caches.delete(x)})});
setTimeout(go,1500)})();
