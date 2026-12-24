import { useEffect, useRef, useState } from 'preact/hooks';
import decodeQR from 'qr/decode.js';
import { read, write } from '../links.ts';
import { Page } from './parts.tsx';

const canvas = document.createElement('canvas');

/** Looks for a QR code in a picture, scaled down to at most `limit` pixels. */
function look(source: CanvasImageSource, width: number, height: number, limit: number) {
  const scale = Math.min(1, limit / Math.max(width, height));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const paint = canvas.getContext('2d', { willReadFrequently: true });
  if (!paint || !canvas.width || !canvas.height) return null;
  paint.drawImage(source, 0, 0, canvas.width, canvas.height);
  try {
    return decodeQR(paint.getImageData(0, 0, canvas.width, canvas.height));
  } catch {
    return null; // No code in view yet.
  }
}

/** Opens what a code says, but only pages of this wallet. */
function follow(text: string): boolean {
  const link = read(text);
  if (link) location.replace(write(link));
  return link !== null;
}

const UNKNOWN = 'That is not a JamWallet code.';

export function Scan() {
  // Browsers only allow live video on a secure page. Photos work anywhere.
  const live = Boolean(navigator.mediaDevices?.getUserMedia);
  const video = useRef<HTMLVideoElement>(null);
  const [blocked, setBlocked] = useState(!live);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!live) return;
    let stream: MediaStream | null = null;
    let over = false;
    let timer = 0;
    const watch = () => {
      const view = video.current;
      if (over || !view) return;
      const text = look(view, view.videoWidth, view.videoHeight, 800);
      if (text && follow(text)) return;
      if (text) setError(UNKNOWN);
      timer = window.setTimeout(watch, 150);
    };
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(async (opened) => {
        stream = opened;
        if (over || !video.current) return opened.getTracks().forEach((t) => t.stop());
        video.current.srcObject = opened;
        await video.current.play();
        watch();
      })
      .catch(() => setBlocked(true));
    return () => {
      over = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const photo = async (file: File) => {
    setError('');
    try {
      const image = await createImageBitmap(file);
      // Large codes read best small, and small ones large.
      for (const limit of [800, 1600]) {
        const text = look(image, image.width, image.height, limit);
        if (text) return follow(text) || setError(UNKNOWN);
      }
      setError('No code found. Move closer and hold steady.');
    } catch {
      setError('That file is not a picture.');
    }
  };

  return (
    <Page title="Scan a code" back="#/">
      {!blocked && <video ref={video} class="camera" playsInline muted />}
      {blocked && (
        <p>
          Live scanning needs a secure (https) page and permission to use the camera. Take a photo
          of the code instead, or open your phone's camera app and point it at the code.
        </p>
      )}
      <label class={`button wide${blocked ? '' : ' second'}`}>
        Take or choose a photo
        <input
          type="file"
          accept="image/*"
          capture="environment"
          class="hidden"
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (file) void photo(file);
          }}
        />
      </label>
      {error && (
        <p class="notice danger" role="alert">
          {error}
        </p>
      )}
    </Page>
  );
}
