import { useRef, useState } from 'react';
import { LANDING_IMAGE, LANDING_VIDEO } from '../data/siteContent.js';
import { t } from '../i18n.js';

const FADE_MS = 1400; // how long the landing takes to dissolve into the spiral

/**
 * Interface 1 — the landing. With a video in content/landing/ the film plays full screen and,
 * as it ends, fades into the spiral underneath. Without a video, the landing graphic is shown.
 * A click (or Enter) skips straight to the fade.
 */
export default function Landing({ onEnter, lang }) {
  const [missing, setMissing] = useState(!LANDING_IMAGE);
  const [videoFailed, setVideoFailed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef(null);
  const useVideo = Boolean(LANDING_VIDEO) && !videoFailed;

  const enter = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onEnter, FADE_MS);
  };

  // start the fade a little before the film ends, so the last frame melts into the spiral
  const onTime = (e) => {
    const v = e.currentTarget;
    if (v.duration && v.duration - v.currentTime < FADE_MS / 1000) enter();
  };

  const toggleSound = (e) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (v.paused) v.play().catch(() => {});
  };

  return (
    <div
      className={`landing ${useVideo ? 'landing--video' : ''} ${leaving ? 'is-leaving' : ''}`}
      style={{ '--landing-fade': `${FADE_MS}ms` }}
      role="button"
      tabIndex={0}
      aria-label={t('enter', lang)}
      onClick={enter}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && enter()}
    >
      {useVideo ? (
        <>
          <video
            ref={videoRef}
            className="landing__video"
            src={LANDING_VIDEO}
            autoPlay
            muted
            playsInline
            preload="auto"
            onTimeUpdate={onTime}
            onEnded={enter}
            onError={() => setVideoFailed(true)}
          />
          <button type="button" className="landing__sound mono" onClick={toggleSound} aria-pressed={!muted}>
            {muted ? (lang === 'no' ? 'Lyd på' : 'Sound on') : lang === 'no' ? 'Lyd av' : 'Sound off'}
          </button>
          <p className="landing__hint landing__hint--video mono">
            {lang === 'no' ? 'Klikk for å hoppe over' : 'Click to skip'}
          </p>
        </>
      ) : (
        <>
          <span className="crop crop--tl" aria-hidden="true" />
          <span className="crop crop--tr" aria-hidden="true" />
          <span className="crop crop--bl" aria-hidden="true" />
          <span className="crop crop--br" aria-hidden="true" />

          <div className="landing__figure">
            {!missing ? (
              <img
                src={LANDING_IMAGE}
                alt="I ♥︎ OSLO NOVA"
                className="landing__img"
                draggable={false}
                onError={() => setMissing(true)}
              />
            ) : (
              <div className="landing__placeholder">
                <span className="landing__placeholder-mark">I ♥︎ OSLO NOVA</span>
                <span className="landing__placeholder-note mono">
                  {t('landingMissing', lang)}
                  <br />
                  content/landing/
                </span>
              </div>
            )}
          </div>

          <p className="landing__hint mono">
            NOVA COSMOGRAFIA <span aria-hidden="true">·</span> {t('enter', lang)}
          </p>
        </>
      )}
    </div>
  );
}
