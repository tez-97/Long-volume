// YouTube converts pointer position to volume using a hardcoded bar width, so a
// stretched bar would hit 100% near its left edge. This replaces that conversion
// with one based on the bar's real width. It runs in the page's main world
// because the player API (getVolume, setVolume, ...) lives on the player element.
(() => {
  const PANEL = '.ytp-volume-area .ytp-volume-panel';
  const PLAYER = '.html5-video-player';
  const STORAGE_KEY = 'yt-player-volume';
  const STORAGE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

  let drag = null;

  const closest = (event, selector) =>
    event.target instanceof Element ? event.target.closest(selector) : null;

  function syncHandle(player) {
    if (typeof player?.getVolume !== 'function') return;
    const level = player.isMuted() ? 0 : player.getVolume() / 100;
    player.style.setProperty('--lvb-level', level);
  }

  function setVolumeFromPointer(event) {
    const { panel, player } = drag;
    const bar = panel.querySelector('.ytp-volume-slider').getBoundingClientRect();
    const handleWidth = panel.querySelector('.ytp-volume-slider-handle').offsetWidth;
    const ratio = (event.clientX - bar.left - handleWidth / 2) / (bar.width - handleWidth);
    player.setVolume(Math.round(Math.min(1, Math.max(0, ratio)) * 100));
    syncHandle(player);
  }

  // Unlike YouTube's own bar, the player API doesn't remember the volume, so write
  // the entries YouTube reads when it creates a player.
  function saveVolume(player) {
    const creation = Date.now();
    const data = JSON.stringify({ volume: player.getVolume(), muted: player.isMuted() });
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ data, expiration: creation + STORAGE_TTL_MS, creation }),
      );
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ data, creation }));
    } catch (error) {
      console.warn('[Longer Volume Bar] Could not save the volume:', error);
    }
  }

  function onPointerDown(event) {
    const panel = closest(event, PANEL);
    if (!panel) return;
    event.stopImmediatePropagation();
    if (event.button !== 0 || drag) return;

    const player = panel.closest(PLAYER);
    drag = { panel, player, pointerId: event.pointerId, startVolume: player.getVolume() };
    // Capture keeps the bar hovered, and therefore expanded, for the whole drag.
    panel.setPointerCapture(event.pointerId);
    if (player.isMuted()) player.unMute();
    setVolumeFromPointer(event);
  }

  function onPointerMove(event) {
    if (event.pointerId === drag?.pointerId) setVolumeFromPointer(event);
  }

  function onPointerEnd(event) {
    if (event.pointerId !== drag?.pointerId) return;
    const { player, startVolume } = drag;
    drag = null;
    // Same as YouTube: dragging to zero mutes, and unmuting restores the old volume.
    if (player.getVolume() === 0) {
      player.mute();
      player.setVolume(startVolume);
    }
    saveVolume(player);
    syncHandle(player);
  }

  // Keeps YouTube's own drag handling from also setting the volume.
  function blockNativeDrag(event) {
    if (!closest(event, PANEL)) return;
    event.stopImmediatePropagation();
    // Focusing the bar would keep it expanded after the pointer leaves.
    if (event.type === 'mousedown') event.preventDefault();
  }

  const syncFromEvent = (event) => syncHandle(closest(event, PLAYER));

  window.addEventListener('pointerdown', onPointerDown, true);
  window.addEventListener('pointermove', onPointerMove, true);
  window.addEventListener('pointerup', onPointerEnd, true);
  window.addEventListener('pointercancel', onPointerEnd, true);
  window.addEventListener('mousedown', blockNativeDrag, true);
  window.addEventListener('touchstart', blockNativeDrag, { capture: true, passive: true });

  window.addEventListener('volumechange', syncFromEvent, true);
  window.addEventListener('pointerover', syncFromEvent, true);
  window.addEventListener('focusin', syncFromEvent, true);
})();
