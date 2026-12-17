import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import http from '@/services/http';
import { checkAnnaIntroduction, toSpeechWav } from './speakingAudio';

export function SpeakingPractice() {
  const { data: status } = useQuery({
    queryKey: ['speaking-availability'],
    queryFn: async () => (await http.get<{ available: boolean }>('/speech/status')).data,
    retry: false,
  });
  const running = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const active = useRef(true);
  const [phase, setPhase] = useState<'idle' | 'opening' | 'recording' | 'checking'>('idle');
  const [take, setTake] = useState<Blob>();
  const [audioUrl, setAudioUrl] = useState('');
  const [transcript, setTranscript] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      window.clearTimeout(timer.current);
      const recorder = running.current;
      if (recorder?.state === 'recording') recorder.stop();
      recorder?.stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!take) return;
    const url = URL.createObjectURL(take);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [take]);

  async function record() {
    setMessage('');
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMessage('Trình duyệt chưa hỗ trợ thu âm. Bạn vẫn có thể nói thành tiếng và tự đối chiếu.');
      return;
    }
    setPhase('opening');
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      running.current = recorder;
      recorder.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data);
      };
      recorder.onstop = () => {
        window.clearTimeout(timer.current);
        recorder.stream.getTracks().forEach((track) => track.stop());
        running.current = null;
        if (!active.current) return;
        setPhase('idle');
        if (chunks.length) setTake(new Blob(chunks, { type: recorder.mimeType }));
        else setMessage('Chưa thu được âm thanh. Thử nói rồi dừng ghi âm.');
      };
      recorder.onerror = () => {
        if (active.current) setMessage('Thu âm bị gián đoạn. Bạn có thể thử lại.');
      };
      recorder.start();
      setTake(undefined);
      setAudioUrl('');
      setTranscript('');
      setPhase('recording');
      timer.current = window.setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, 15000);
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (active.current) {
        setPhase('idle');
        setMessage('Không mở được micro. Kiểm tra quyền micro rồi thử lại.');
      }
    }
  }

  async function recognize() {
    if (!take || !status?.available) return;
    setPhase('checking');
    setMessage('');
    setTranscript('');
    try {
      const wav = await toSpeechWav(take);
      const { data } = await http.post<{ transcript: string }>('/speech/recognize', wav, {
        headers: { 'Content-Type': 'audio/wav' },
        timeout: 15000,
      });
      if (!active.current) return;
      setTranscript(data.transcript);
      if (!data.transcript) setMessage('Chưa nhận ra lời nói. Nghe lại bản thu rồi thử nói từng phần.');
    } catch {
      if (active.current) setMessage('Chưa chuyển được bản thu thành chữ. Bạn có thể nghe lại hoặc thử lại.');
    } finally {
      if (active.current) setPhase('idle');
    }
  }

  const result = transcript ? checkAnnaIntroduction(transcript) : undefined;
  return (
    <section className="space-y-3 rounded-control bg-soft p-4" aria-label="Speaking practice">
      <p>Thử giới thiệu và đánh vần tên Anna. Ví dụ <strong lang="en">My name is Anna. A-N-N-A.</strong></p>
      <div className="flex flex-wrap gap-2">
        {phase === 'recording' ? (
          <Button type="button" size="sm" onClick={() => running.current?.stop()}>Stop recording</Button>
        ) : (
          <Button type="button" size="sm" variant="secondary" disabled={phase !== 'idle'} onClick={() => void record()}>
            {phase === 'opening' ? 'Opening microphone…' : take ? 'Record again' : 'Record'}
          </Button>
        )}
        {take && status?.available && (
          <Button type="button" size="sm" disabled={phase !== 'idle'} onClick={() => void recognize()}>
            {phase === 'checking' ? 'Checking…' : 'Check what was heard'}
          </Button>
        )}
      </div>
      {phase === 'recording' && <p role="status">Đang ghi âm, tối đa 15 giây.</p>}
      {audioUrl && <audio aria-label="Nghe lại bản thu" controls src={audioUrl} className="w-full" />}
      <p className="text-sm text-muted">
        {status?.available
          ? 'Bản thu được gửi tới Azure Speech khi bạn chọn kiểm tra.'
          : 'Bạn có thể thu âm và nghe lại. Nhận diện tự động cần cấu hình Azure Speech.'}
      </p>
      {message && <Notice state="error">{message}</Notice>}
      {result && (
        <div role="status" className="space-y-2 rounded-control bg-surface p-3">
          <p>Azure nghe được <strong lang="en">{transcript}</strong></p>
          <p className="font-semibold">Nhận diện nội dung · {Number(result.name) + Number(result.spelling)}/2</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>{result.name ? 'Đã nhận ra lời giới thiệu tên Anna.' : 'Chưa nhận ra lời giới thiệu. Thử “My name is Anna.”'}</li>
            <li>{result.spelling ? 'Đã nhận ra phần đánh vần.' : 'Chưa nhận ra đủ A–N–N–A. Thử ngắt nhẹ giữa các chữ.'}</li>
          </ul>
        </div>
      )}
    </section>
  );
}
