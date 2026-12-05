(function (global) {
  'use strict';

  const OneTrip = (global.OneTrip = global.OneTrip || {});

  function createAudio() {
    let ctx = null;
    let master = null;
    let noiseBuffer = null;
    let muted = false;
    let musicTimer = null;
    let musicStep = 0;
    let tension = 0;
    let musicPlaying = false;

    function ensure() {
      if (!ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.72;
        master.connect(ctx.destination);

        // Pre-generate 2 seconds of white noise
        const len = ctx.sampleRate * 2;
        noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }

    function setMuted(val) {
      muted = !!val;
      if (master && ctx) {
        master.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.02);
      }
      return muted;
    }

    function isMuted() {
      return muted;
    }

    function playTone(freq, endFreq, dur, type, vol, delay) {
      const c = ensure();
      if (!c || muted) return;
      const now = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(Math.max(30, freq), now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol || 0.2, now + Math.min(0.015, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    function playNoise(dur, filterType, freq, endFreq, q, vol, delay) {
      const c = ensure();
      if (!c || !noiseBuffer || muted) return;
      const now = c.currentTime + (delay || 0);
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = c.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.frequency.setValueAtTime(freq || 1000, now);
      if (endFreq && endFreq !== freq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + dur);
      }
      filter.Q.value = q || 1.5;

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol || 0.2, now + Math.min(0.015, dur * 0.15));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(now, Math.random() * 0.5, dur + 0.04);
    }

    function playGrab(weight) {
      const w = Math.min(20, Math.max(1, weight || 5));
      const baseFreq = 460 - w * 14;
      // Plastic bag rustle
      playNoise(0.09, 'bandpass', 2600, 4200, 2.2, 0.14);
      // Weighty cartoon plop
      playTone(baseFreq * 0.72, baseFreq * 1.15, 0.09, 'sine', 0.24, 0.01);
      if (w >= 12) {
        // Extra heavy comical thud!
        playTone(130, 58, 0.16, 'triangle', 0.34, 0.03);
      }
    }

    function playRemove() {
      playNoise(0.07, 'bandpass', 2200, 1200, 2.0, 0.1);
      playTone(340, 210, 0.08, 'sine', 0.16);
    }

    function playStartWalk() {
      // Jaunty heroic triad!
      playTone(330, 330, 0.11, 'triangle', 0.22, 0.0);
      playTone(440, 440, 0.11, 'triangle', 0.22, 0.08);
      playTone(554.37, 554.37, 0.12, 'triangle', 0.24, 0.16);
      playTone(659.25, 680, 0.24, 'square', 0.14, 0.24);
    }

    function playStep(heavyFactor) {
      const f = 140 - Math.min(50, (heavyFactor || 0) * 45);
      playTone(f, f * 0.55, 0.055, 'triangle', 0.11);
      playNoise(0.035, 'lowpass', 700, 300, 1.0, 0.05);
    }

    function playWind() {
      playNoise(1.35, 'bandpass', 320, 1100, 4.2, 0.22, 0);
      playNoise(1.1, 'bandpass', 1100, 380, 3.5, 0.15, 0.55);
    }

    function playBark() {
      // High-pitched chihuahua double-yip!
      [0, 0.14, 0.32].forEach(function (d, i) {
        const pitch = 720 + (i % 2) * 110;
        playTone(pitch, pitch * 1.38, 0.06, 'sawtooth', 0.12, d);
        playTone(pitch * 1.38, pitch * 0.65, 0.06, 'triangle', 0.14, d + 0.045);
      });
    }

    function playSprinkler() {
      for (let i = 0; i < 4; i++) {
        playNoise(0.06, 'highpass', 3400, 5200, 1.5, 0.09, i * 0.11);
      }
    }

    function playGaryAppear() {
      // Friendly sitcom "hey neighbor!" chime
      playTone(523.25, 523.25, 0.12, 'triangle', 0.22, 0);
      playTone(659.25, 668, 0.22, 'triangle', 0.25, 0.1);
      playTone(783.99, 783.99, 0.18, 'sine', 0.16, 0.18);
    }

    function playGaryRefuse() {
      // Confident smug brassy sting
      playTone(440, 587.33, 0.09, 'square', 0.14, 0);
      playTone(587.33, 880, 0.2, 'triangle', 0.26, 0.08);
      playTone(880, 880, 0.16, 'sine', 0.18, 0.14);
    }

    function playGaryHelp() {
      // Classic sad trombone wah-wah-waaaah
      playTone(311.13, 304, 0.22, 'sawtooth', 0.14, 0.0);
      playTone(293.66, 286, 0.22, 'sawtooth', 0.14, 0.23);
      playTone(277.18, 270, 0.22, 'sawtooth', 0.14, 0.46);
      playTone(261.63, 240, 0.55, 'sawtooth', 0.16, 0.69);
    }

    function playCactusPrick() {
      playTone(320, 1180, 0.13, 'sawtooth', 0.16, 0);
      playTone(950, 520, 0.11, 'triangle', 0.18, 0.1);
    }

    function playDrop(itemId) {
      // Plastic handle snap first
      playTone(580, 220, 0.06, 'sawtooth', 0.15, 0);
      if (itemId === 'eggs' || itemId === 'watermelon') {
        // Juicy wet splat!
        playNoise(0.24, 'bandpass', 950, 260, 1.4, 0.34, 0.04);
        playTone(210, 62, 0.19, 'sine', 0.32, 0.04);
      } else if (itemId === 'soda') {
        // Metallic pop + fizzy rocket spray
        playTone(420, 980, 0.08, 'square', 0.16, 0.04);
        playNoise(0.45, 'highpass', 2800, 6200, 1.2, 0.22, 0.08);
      } else if (itemId === 'milk' || itemId === 'goldfish') {
        // Splashy glug!
        playNoise(0.26, 'bandpass', 1400, 500, 1.8, 0.26, 0.04);
        playTone(380, 740, 0.1, 'sine', 0.2, 0.09);
        playTone(480, 920, 0.09, 'sine', 0.16, 0.17);
      } else if (itemId === 'turkey') {
        // Massive comedic bass crater!
        playTone(135, 36, 0.32, 'triangle', 0.44, 0.04);
        playNoise(0.22, 'lowpass', 380, 120, 1.0, 0.3, 0.04);
      } else {
        // General tumble clatter
        playTone(240, 95, 0.16, 'triangle', 0.28, 0.04);
        playNoise(0.16, 'bandpass', 1200, 450, 1.5, 0.2, 0.05);
      }
    }

    function playWipeout() {
      // Cartoon slide whistle crash!
      playTone(920, 145, 0.55, 'sine', 0.24, 0);
      playNoise(0.38, 'bandpass', 720, 180, 1.1, 0.35, 0.36);
      playTone(140, 42, 0.35, 'triangle', 0.4, 0.36);
    }

    function playKeyJiggle() {
      playTone(2200 + Math.random() * 600, 1800, 0.04, 'square', 0.06);
      playNoise(0.03, 'highpass', 4200, 5200, 2.0, 0.07);
    }

    function playDoorUnlock() {
      // Crisp lock click-clack + victorious fanfare!
      playTone(1250, 900, 0.05, 'square', 0.16, 0);
      playTone(800, 420, 0.08, 'triangle', 0.24, 0.06);
      // Fanfare
      playTone(523.25, 523.25, 0.12, 'triangle', 0.24, 0.16);
      playTone(659.25, 659.25, 0.12, 'triangle', 0.24, 0.26);
      playTone(783.99, 783.99, 0.12, 'triangle', 0.26, 0.36);
      playTone(1046.5, 1054, 0.42, 'triangle', 0.28, 0.46);
      playTone(523.25, 523.25, 0.42, 'sine', 0.18, 0.46);
    }

    function playReceiptPrint() {
      // Dot matrix rattle
      for (let i = 0; i < 9; i++) {
        playNoise(0.025, 'bandpass', 3000 + (i % 3) * 500, 2600, 3.0, 0.1, i * 0.048);
      }
      // Paper tear
      playNoise(0.14, 'highpass', 2400, 5600, 1.0, 0.15, 0.46);
      // Rubber stamp THUNK
      playTone(155, 52, 0.16, 'triangle', 0.36, 0.68);
      playNoise(0.07, 'lowpass', 550, 200, 1.0, 0.22, 0.68);
    }

    // Playful pizzicato walking comedy groove during the driveway walk
    const BASS_LINE = [130.81, 164.81, 196.0, 164.81, 146.83, 174.61, 220.0, 196.0];
    const MARIMBA_LINE = [523.25, 0, 659.25, 587.33, 523.25, 659.25, 783.99, 0];

    function scheduleMusicTick() {
      if (!musicPlaying) return;
      if (!muted && ctx && ctx.state === 'running') {
        const idx = musicStep % BASS_LINE.length;
        const bassFreq = BASS_LINE[idx] * (1 + tension * 0.04);
        playTone(bassFreq, bassFreq * 0.98, 0.14, 'triangle', 0.09);

        const mFreq = MARIMBA_LINE[idx];
        if (mFreq > 0) {
          playTone(mFreq * (1 + tension * 0.04), mFreq, 0.09, 'sine', 0.075);
        }
        // Subtle shaker on off-beats
        if (idx % 2 === 1) {
          playNoise(0.03, 'highpass', 5000, 6000, 1.2, 0.03);
        }
      }
      musicStep++;
      const intervalMs = Math.max(155, 255 - tension * 85);
      musicTimer = global.setTimeout(scheduleMusicTick, intervalMs);
    }

    function startMusic() {
      ensure();
      if (musicPlaying) return;
      musicPlaying = true;
      musicStep = 0;
      scheduleMusicTick();
    }

    function stopMusic() {
      musicPlaying = false;
      if (musicTimer) {
        global.clearTimeout(musicTimer);
        musicTimer = null;
      }
    }

    function setTension(t) {
      tension = Math.max(0, Math.min(1, t || 0));
    }

    return {
      ensure: ensure,
      setMuted: setMuted,
      isMuted: isMuted,
      getContext: function () { return ctx; },
      getMaster: function () { return master; },
      playGrab: playGrab,
      playRemove: playRemove,
      playStartWalk: playStartWalk,
      playStep: playStep,
      playWind: playWind,
      playBark: playBark,
      playSprinkler: playSprinkler,
      playGaryAppear: playGaryAppear,
      playGaryRefuse: playGaryRefuse,
      playGaryHelp: playGaryHelp,
      playCactusPrick: playCactusPrick,
      playDrop: playDrop,
      playWipeout: playWipeout,
      playKeyJiggle: playKeyJiggle,
      playDoorUnlock: playDoorUnlock,
      playReceiptPrint: playReceiptPrint,
      startMusic: startMusic,
      stopMusic: stopMusic,
      setTension: setTension
    };
  }

  OneTrip.audio = createAudio();
})(window);
