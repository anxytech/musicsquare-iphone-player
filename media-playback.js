'use strict';

(function registerMobilePlaybackControls(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.createMusicSquareAudioControls = factory;
})(typeof globalThis === 'undefined' ? this : globalThis, function createMusicSquareAudioControls({
  audio,
  getTrack,
  isOnlineQueue,
  isRealPlayback,
  reloadTrack,
  onStateChange = () => {},
  onError = () => {}
}) {
  if (!audio || typeof audio.play !== 'function' || typeof audio.pause !== 'function') {
    throw new TypeError('An audio element is required.');
  }

  async function play() {
    const track = getTrack?.();
    if (!track) return false;

    if (!isRealPlayback?.()) {
      if (!isOnlineQueue?.() || typeof reloadTrack !== 'function') return false;
      try {
        await reloadTrack(track, true);
        return true;
      } catch (error) {
        onStateChange(false);
        onError(error);
        return false;
      }
    }

    try {
      // The iOS lock-screen Play action means “play”, even if WebKit's paused
      // flag briefly disagrees with the system media session state.
      await audio.play();
      if (audio.paused) throw new Error('Audio playback did not resume.');
      onStateChange(true);
      return true;
    } catch (error) {
      onStateChange(false);
      onError(error);
      return false;
    }
  }

  function pause() {
    audio.pause();
    onStateChange(false);
    return false;
  }

  function toggle() {
    if (!getTrack?.()) return Promise.resolve(false);
    if (!isRealPlayback?.() && isOnlineQueue?.()) return play();
    return audio.paused ? play() : Promise.resolve(pause());
  }

  return { play, pause, toggle };
});
