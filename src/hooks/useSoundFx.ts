import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const MUTE_KEY = 'resets_sound_muted';

export interface SoundFx {
  muted: boolean;
  toggleMute: () => void;
  playHover: () => void;
  playClick: () => void;
  playExpand: (opening?: boolean) => void;
  playLogoHover: () => void;
  playPanelToggle: (opening: boolean) => void;
  playThemeToggle: () => void;
}

export function useSoundFx(): SoundFx {
  const [muted, setMuted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(MUTE_KEY) === '1';
  });

  const ctxRef = useRef<AudioContext | null>(null);
  const expandMix = useRef<GainNode | null>(null);
  const lastHoverRef = useRef(0);
  const mutedRef = useRef(muted);
  const unmuteTimer = useRef(0);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined' || mutedRef.current) return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    return ctxRef.current;
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(unmuteTimer.current);
      ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
    };
  }, []);

  const tone = useCallback(
    (
      freqStart: number,
      freqEnd: number,
      duration: number,
      gainPeak: number,
      type: OscillatorType = 'sine',
    ) => {
      const ctx = ensureContext();
      if (!ctx) return;
      const play = () => {
        if (mutedRef.current || ctx.state !== 'running') return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, freqEnd),
          now + duration,
        );

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
        osc.start(now);
        osc.stop(now + duration + 0.01);
      };
      if (ctx.state === 'running') play();
      else if (navigator.userActivation?.isActive ?? true)
        void ctx
          .resume()
          .then(play)
          .catch(() => {});
    },
    [ensureContext],
  );

  const playHover = useCallback(() => {
    const now = performance.now();
    if (now - lastHoverRef.current < 55) return;
    lastHoverRef.current = now;
    tone(880, 620, 0.032, 0.018, 'triangle');
  }, [tone]);

  const playClick = useCallback(() => {
    tone(520, 190, 0.055, 0.035, 'sine');
  }, [tone]);

  // Original Expand envelope recovered from the previous local build.
  const playExpand = useCallback(
    (opening = true) => {
      const ctx = ensureContext();
      if (!ctx) return;
      const play = () => {
        if (mutedRef.current || ctx.state !== 'running') return;
        const now = ctx.currentTime;
        expandMix.current?.gain.setTargetAtTime(0, now, 0.01);
        const mix = ctx.createGain();
        mix.gain.value = opening ? 0.48 : 0.3;
        mix.connect(ctx.destination);
        expandMix.current = mix;
        const voices = [
          [240, 620, 0, 0.18, 0.14],
          [480, 1240, 0.025, 0.16, 0.08],
        ];
        voices.forEach(([low, high, offset, duration, volume], index) => {
          const start = now + offset;
          const voice = ctx.createOscillator();
          const gain = ctx.createGain();
          voice.frequency.setValueAtTime(opening ? low : high, start);
          voice.frequency.exponentialRampToValueAtTime(
            opening ? high : low,
            start + duration,
          );
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(volume, start + 0.005);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
          voice.connect(gain).connect(mix);
          voice.start(start);
          voice.stop(start + duration);
          voice.onended = () => {
            voice.disconnect();
            gain.disconnect();
            if (index === voices.length - 1) {
              mix.disconnect();
              if (expandMix.current === mix) expandMix.current = null;
            }
          };
        });
      };
      if (ctx.state === 'running') play();
      else
        void ctx
          .resume()
          .then(play)
          .catch(() => {});
    },
    [ensureContext],
  );

  const playLogoHover = useCallback(() => {
    const now = performance.now();
    if (now - lastHoverRef.current < 160) return;
    lastHoverRef.current = now;
    tone(320, 480, 0.09, 0.022, 'sine');
  }, [tone]);

  const playPanelToggle = useCallback(
    (opening: boolean) => {
      if (opening) {
        tone(240, 420, 0.11, 0.026, 'sine');
      } else {
        tone(380, 210, 0.09, 0.022, 'sine');
      }
    },
    [tone],
  );

  const playThemeToggle = useCallback(() => {
    tone(420, 660, 0.08, 0.025, 'triangle');
  }, [tone]);

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    if (next && expandMix.current && ctxRef.current)
      expandMix.current.gain.setTargetAtTime(
        0,
        ctxRef.current.currentTime,
        0.01,
      );
    setMuted(next);
    window.localStorage.setItem(MUTE_KEY, next ? '1' : '0');
    window.clearTimeout(unmuteTimer.current);
    if (!next) {
      unmuteTimer.current = window.setTimeout(
        () => tone(520, 740, 0.06, 0.024, 'sine'),
        10,
      );
    }
  }, [tone]);

  return useMemo(
    () => ({
      muted,
      toggleMute,
      playHover,
      playClick,
      playExpand,
      playLogoHover,
      playPanelToggle,
      playThemeToggle,
    }),
    [
      muted,
      toggleMute,
      playHover,
      playClick,
      playExpand,
      playLogoHover,
      playPanelToggle,
      playThemeToggle,
    ],
  );
}
