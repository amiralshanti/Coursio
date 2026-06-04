'use client';
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';

interface VideoPlayerProps {
  src: string;
  onProgress?: (played: number) => void;
  progressInterval?: number;
  watermark?: string; // shown faintly over the video to deter screen-record leaks
}

export default function VideoPlayer({ src, onProgress, progressInterval = 5000, watermark }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval>>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');

  // ── Change source without remounting the DOM node ──
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    setStatus('loading');
    setErrorMsg('');

    // Pause first to prevent AbortError — the pause() call is synchronous
    // and guarantees no pending play() promise will be interrupted
    video.pause();
    video.removeAttribute('src');
    video.load(); // reset internal state

    // Set new source on next tick so the reset above fully settles
    const id = requestAnimationFrame(() => {
      video.src = src;
      video.load();
    });

    return () => cancelAnimationFrame(id);
  }, [src]);

  // ── Progress reporting ──
  useEffect(() => {
    if (!onProgress) return;

    const video = videoRef.current;
    if (!video) return;

    progressTimerRef.current = setInterval(() => {
      if (video.duration && video.duration > 0 && !video.paused) {
        onProgress(video.currentTime / video.duration);
      }
    }, progressInterval);

    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, [onProgress, progressInterval]);

  const handleCanPlay = useCallback(() => setStatus('ready'), []);

  const handleError = useCallback(() => {
    const video = videoRef.current;
    if (!video?.error) {
      setStatus('error');
      setErrorMsg('Video failed to load.');
      return;
    }

    const code = video.error.code;
    const msgs: Record<number, string> = {
      1: 'Video loading was aborted.',
      2: 'A network error occurred. Check your connection.',
      3: 'Video format is not supported by this browser.',
      4: 'Video could not be loaded. The URL may be invalid or blocked by CORS.',
    };
    setStatus('error');
    setErrorMsg(msgs[code] || `Unknown error (code ${code})`);
  }, []);

  const handleRetry = useCallback(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    setStatus('loading');
    setErrorMsg('');
    video.pause();
    video.src = src;
    video.load();
  }, [src]);

  if (!src) return null;

  return (
    <div className="relative w-full h-full bg-black">
      <video
        ref={videoRef}
        controls
        playsInline
        preload="metadata"
        controlsList="nodownload noplaybackrate noremoteplayback"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        onCanPlay={handleCanPlay}
        onError={handleError}
        className="w-full h-full"
        style={{ display: status === 'error' ? 'none' : 'block' }}
      />

      {/* Watermark — faint, non-interactive overlay tying the stream to the viewer */}
      {watermark && status !== 'error' && (
        <div className="pointer-events-none absolute inset-0 select-none overflow-hidden">
          <span className="absolute top-3 right-3 text-[11px] font-medium text-white/30 drop-shadow">{watermark}</span>
          <span className="absolute bottom-10 left-3 text-[11px] font-medium text-white/20 drop-shadow">{watermark}</span>
        </div>
      )}

      {/* Loading overlay */}
      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60">
          <Loader2 className="w-10 h-10 text-white animate-spin" />
        </div>
      )}

      {/* Error overlay */}
      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black text-white gap-4">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <p className="text-sm text-gray-300 max-w-sm text-center">{errorMsg}</p>
          <button
            onClick={handleRetry}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
