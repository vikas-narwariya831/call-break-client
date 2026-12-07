export function watchSocketLifecycle(socket, canPause) {
  let pageShown = true;
  let retryTimer;

  function resume() {
    clearTimeout(retryTimer);
    if (pageShown && !document.hidden && navigator.onLine !== false && !socket.connected) {
      socket.connect();
    }
  }

  function pause() {
    clearTimeout(retryTimer);
    socket.disconnect();
  }

  function visibilityChanged() {
    if (document.hidden) {
      if (canPause()) pause();
    } else {
      resume();
    }
  }

  function pageHidden() {
    pageShown = false;
    pause();
  }

  function pageRestored() {
    pageShown = true;
    resume();
  }

  document.addEventListener('visibilitychange', visibilityChanged);
  window.addEventListener('pagehide', pageHidden);
  window.addEventListener('pageshow', pageRestored);
  window.addEventListener('focus', resume);
  window.addEventListener('online', resume);
  window.addEventListener('offline', pause);
  resume();

  return {
    retry() {
      clearTimeout(retryTimer);
      retryTimer = setTimeout(resume, 1000);
    },
    stop() {
      clearTimeout(retryTimer);
      document.removeEventListener('visibilitychange', visibilityChanged);
      window.removeEventListener('pagehide', pageHidden);
      window.removeEventListener('pageshow', pageRestored);
      window.removeEventListener('focus', resume);
      window.removeEventListener('online', resume);
      window.removeEventListener('offline', pause);
    }
  };
}
