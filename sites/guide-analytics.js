(function(){
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
  function disabled(){ try { return localStorage.getItem('umami.disabled') === '1'; } catch { return false; } }
  if (disabled()) return;
  function bucket(s){ return s<5?'<5s':s<15?'5-15s':s<30?'15-30s':s<60?'30-60s':s<180?'1-3m':s<600?'3-10m':'10m+'; }
  var activeMs = 0;
  var visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
  var flushed = false;
  function pause(){ if (visibleSince !== null) { activeMs += Math.max(0, performance.now() - visibleSince); visibleSince = null; } }
  function resume(){ if (document.visibilityState === 'visible' && visibleSince === null) visibleSince = performance.now(); }
  function flush(){
    pause();
    var seconds = Math.round(activeMs / 1000);
    if (!flushed && seconds >= 5 && !disabled() && window.umami && typeof window.umami.track === 'function') {
      flushed = true;
      try { window.umami.track('engaged_time', { page: location.pathname, seconds: seconds, bucket: bucket(seconds) }); } catch {}
    }
    activeMs = 0;
  }
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'hidden') flush(); else { flushed = false; resume(); } });
  window.addEventListener('pagehide', flush);
})();
