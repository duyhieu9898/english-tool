export async function toSpeechWav(recording: Blob) {
  const decoder = new AudioContext();
  try {
    const audio = await decoder.decodeAudioData(await recording.arrayBuffer());
    const rate = 16000;
    const frames = Math.max(1, Math.min(30 * rate, Math.floor(audio.duration * rate)));
    const renderer = new OfflineAudioContext(1, frames, rate);
    const source = renderer.createBufferSource();
    source.buffer = audio;
    source.connect(renderer.destination);
    source.start();
    const mono = (await renderer.startRendering()).getChannelData(0);
    const bytes = new DataView(new ArrayBuffer(44 + frames * 2));
    for (const [offset, tag] of [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']] as const) {
      for (let i = 0; i < tag.length; i++) bytes.setUint8(offset + i, tag.charCodeAt(i));
    }
    bytes.setUint32(4, bytes.byteLength - 8, true);
    bytes.setUint32(16, 16, true);
    bytes.setUint16(20, 1, true);
    bytes.setUint16(22, 1, true);
    bytes.setUint32(24, rate, true);
    bytes.setUint32(28, rate * 2, true);
    bytes.setUint16(32, 2, true);
    bytes.setUint16(34, 16, true);
    bytes.setUint32(40, frames * 2, true);
    mono.forEach((sample, i) =>
      bytes.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, sample)) * 32767), true),
    );
    return new Blob([bytes.buffer], { type: 'audio/wav' });
  } finally {
    await decoder.close();
  }
}

export function checkAnnaIntroduction(transcript: string) {
  const words = transcript.toLowerCase().replace(/’/g, "'").match(/[a-z']+/g) ?? [];
  const text = words.join(' ');
  return {
    name: /\b(?:my name is|i am|i'm) anna\b/.test(text),
    spelling: /\ba n n a\b/.test(text) || /\ba (?:double n|double en) a\b/.test(text),
  };
}
