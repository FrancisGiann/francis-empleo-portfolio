type WindowWithWebkitAudioContext = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let themeAudioContext: AudioContext | null = null;

/** Play a quiet cue after a user activates the theme switch. */
export async function playThemeSound(theme: "light" | "dark"): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    if (!themeAudioContext || themeAudioContext.state === "closed") {
      const AudioContextConstructor =
        window.AudioContext || (window as WindowWithWebkitAudioContext).webkitAudioContext;
      if (!AudioContextConstructor) return;
      themeAudioContext = new AudioContextConstructor();
    }

    const context = themeAudioContext;
    if (context.state === "suspended") await context.resume();
    if (context.state !== "running") return;

    const notes = theme === "dark" ? [660, 494] : [494, 660];
    const start = context.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const noteStart = start + index * 0.045;
      const noteEnd = noteStart + 0.085;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, noteStart);
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.025, noteStart + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(noteStart);
      oscillator.stop(noteEnd);
    });
  } catch {
    // Audio is optional. Browser policy or device errors must never interrupt the toggle.
  }
}
