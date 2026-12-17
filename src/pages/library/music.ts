/// <reference types="youtube" />
export type Cue = {
  start: number;
  end: number;
  en: string;
  vi: string;
  lineIpa: string;
  explanation: string;
};
export function cueAt(cues: Cue[], time: number) {
  for (let i = cues.length - 1; i >= 0; i--) {
    if (time >= cues[i].start && time < cues[i].end) return i;
  }
  return -1;
}

let loading: Promise<void> | undefined;
export function youtube() {
  if (typeof YT !== 'undefined' && YT.Player) return Promise.resolve();
  if (!loading) {
    loading = new Promise<void>((resolve, reject) => {
      const win = window as Window & { onYouTubeIframeAPIReady?: () => void };
      const previous = win.onYouTubeIframeAPIReady;
      const script = document.createElement('script');
      const fail = () => {
        clearTimeout(timeout);
        script.remove();
        win.onYouTubeIframeAPIReady = previous;
        loading = undefined;
        reject(new Error('YouTube'));
      };
      const timeout = setTimeout(fail, 15000);
      win.onYouTubeIframeAPIReady = () => {
        clearTimeout(timeout);
        resolve();
        previous?.();
      };
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = fail;
      document.head.append(script);
    });
  }
  return loading;
}
