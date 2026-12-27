// Native HLS on Safari, Media Source Extensions in other modern browsers.
// Keep the video element and its native controls, including full-screen seeking.
(() => {
  const video = document.getElementById('finance-player');
  const retry = document.getElementById('finance-retry');
  const status = document.getElementById('finance-status');
  const playlist = video.querySelector('source').src;
  const nativeHls = !!video.canPlayType('application/vnd.apple.mpegurl');
  const canStream = !!window.Hls && Hls.isSupported();
  const requested = location.hash === '#finance-walkthrough'
    ? Number(new URLSearchParams(location.search).get('t')) : 0;
  let target = Number.isFinite(requested) && requested > 0 ? requested : null;
  let hls, started = false, usingNative = false, recovered = false;
  let lastPosition = 0;

  function fail() {
    retry.hidden = false;
    status.textContent = 'The video couldn’t load. Check your connection and try again.';
  }

  function seek() {
    if (target === null || !video.readyState || !Number.isFinite(video.duration)) return;
    const t = Math.max(0, Math.min(target, video.duration - 0.15));
    try {
      video.currentTime = t;
      target = null;
    } catch (_) { /* Native players may require loadeddata first. */ }
  }
  for (const event of ['loadedmetadata','durationchange','loadeddata','canplay']) {
    video.addEventListener(event,seek);
  }
  video.addEventListener('timeupdate',() => {
    if (!video.seeking && video.currentTime > 0) lastPosition = video.currentTime;
  });
  video.addEventListener('seeked',() => {
    // Seeking while paused should show the actual slide, even before first play.
    if (video.currentTime > 0) video.removeAttribute('poster');
  });
  video.addEventListener('playing',() => {
    retry.hidden = true;
    status.textContent = '';
  });

  function stream() {
    usingNative = false;
    if (hls) hls.destroy();
    hls = new Hls({
      startPosition: target === null ? -1 : Math.min(target,580),
      maxBufferLength: 24, maxMaxBufferLength: 36, backBufferLength: 24,
      enableWorker: false
    });
    hls.on(Hls.Events.ERROR, (_,data) => {
      if (!data.fatal) return;
      if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !recovered) {
        recovered = true;
        target = target ?? lastPosition;
        hls.recoverMediaError();
      } else fail();
    });
    hls.loadSource(playlist);
    hls.attachMedia(video);
  }

  function prepare() {
    if (started) return;
    started = true;
    if (nativeHls) {
      usingNative = true;
      if (target !== null) video.preload = 'auto';
      video.src = playlist;
    } else if (canStream) stream();
    else fail();
  }
  video.addEventListener('error',() => {
    if (usingNative && canStream) {
      target = target ?? lastPosition;
      stream();
    } else if (usingNative) fail();
  });
  retry.addEventListener('click',() => {
    retry.hidden = true;
    status.textContent = '';
    recovered = false;
    target = target ?? lastPosition;
    if (hls) { hls.destroy(); hls = null; }
    started = false;
    prepare();
  });

  if (!nativeHls) video.querySelector('source').remove();
  if (target !== null || !('IntersectionObserver' in window)) prepare();
  else {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        prepare();
      }
    },{rootMargin:'450px 0px'});
    observer.observe(video);
    video.addEventListener('pointerdown', prepare, {once:true});
    video.addEventListener('focus', prepare, {once:true});
  }
})();
