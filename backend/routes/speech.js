import { Router, raw } from 'express';

const router = Router();
const bytesPerSecond = 32000;
const configure = () => {
  const region = process.env.AZURE_SPEECH_REGION;
  const key = process.env.AZURE_SPEECH_KEY;
  return key && /^[a-z0-9]+$/.test(region ?? '') ? { key, region } : null;
};

router.get('/status', (_req, res) => {
  res.set('Cache-Control', 'no-store').json({ available: Boolean(configure()) });
});

router.post('/recognize', raw({ type: 'audio/wav', limit: 30 * bytesPerSecond + 44 }), async (req, res) => {
  const audio = req.body;
  const azure = configure();
  if (!azure) return res.sendStatus(503);
  if (!Buffer.isBuffer(audio) || audio.length <= 44 ||
      audio.toString('ascii', 0, 4) !== 'RIFF' ||
      audio.toString('ascii', 8, 16) !== 'WAVEfmt ' ||
      audio.readUInt16LE(20) !== 1 || audio.readUInt16LE(22) !== 1 ||
      audio.readUInt32LE(24) !== 16000 || audio.readUInt16LE(34) !== 16) {
    return res.sendStatus(400);
  }
  try {
    const result = await fetch(
      `https://${azure.region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=simple`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': azure.key,
          'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
          Accept: 'application/json',
        },
        body: audio,
        signal: AbortSignal.timeout(12000),
      },
    );
    if (!result.ok) return res.sendStatus(502);
    const data = await result.json();
    if (data.RecognitionStatus === 'Success' && typeof data.DisplayText === 'string') {
      return res.json({ transcript: data.DisplayText });
    }
    return res.json({ transcript: '' });
  } catch {
    return res.sendStatus(502);
  }
});

export default router;
