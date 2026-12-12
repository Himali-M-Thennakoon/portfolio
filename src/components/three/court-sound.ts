let audio: AudioContext | undefined;

export function playCourtSound(sound: "select" | "serve" | "receive" | "applause") {
  if (!window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    const context = audio;
    const play = () => {
      const start = context.currentTime;
      const gain = context.createGain();
      gain.connect(context.destination);
      if (sound === "select") {
        const tone = context.createOscillator();
        tone.frequency.setValueAtTime(520, start);
        tone.frequency.exponentialRampToValueAtTime(720, start + 0.08);
        gain.gain.setValueAtTime(0.045, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
        tone.connect(gain);
        tone.start(start);
        tone.stop(start + 0.09);
        return;
      }

      const duration = sound === "applause" ? 0.85 : 0.14;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i += 1) {
        const elapsed = i / context.sampleRate;
        const envelope = sound === "applause"
          ? Math.pow((Math.sin(elapsed * 135) + 1) / 2, 5) * Math.sin(Math.PI * elapsed / duration)
          : Math.exp(-elapsed * (sound === "serve" ? 32 : 48));
        samples[i] = (Math.random() * 2 - 1) * envelope;
      }
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.value = sound === "receive" ? 450 : 1450;
      gain.gain.value = sound === "applause" ? 0.15 : 0.38;
      source.connect(filter).connect(gain);
      source.start(start + (sound === "applause" ? 0.12 : 0));
    };
    if (context.state === "suspended") void context.resume().then(play).catch(() => {});
    else if (context.state === "running") play();
  } catch {
    // The court remains playable when browser audio is unavailable.
  }
}
