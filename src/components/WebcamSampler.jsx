import React, { useRef, useEffect, useState } from 'react'
import { Camera, AlertTriangle, Eye } from 'lucide-react'

/**
 * WebcamSampler Component
 * Stable 16:9 webcam preview component with non-blocking reaction frame sampling.
 */
export default function WebcamSampler({ 
  isMonitoring, 
  videoDuration = 180,
  sampledFrames, 
  setSampledFrames 
}) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [hasPermission, setHasPermission] = useState(null)
  const [stream, setStream] = useState(null)
  const [cameraError, setCameraError] = useState('')

  const currentTimeRef = useRef(0)
  const sampledCountRef = useRef(sampledFrames.length)
  sampledCountRef.current = sampledFrames.length

  const MAX_SAMPLES = 20

  // 1. Setup Camera Stream
  useEffect(() => {
    async function setupCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" } 
        })
        setStream(mediaStream)
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream
        }
        setHasPermission(true)
      } catch (err) {
        console.error('Camera permission error:', err)
        setCameraError('Webcam access required.')
        setHasPermission(false)
      }
    }

    setupCamera()

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  useEffect(() => {
    if (stream && videoRef.current && !videoRef.current.srcObject) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  // 2. Capture Frame Snapshot safely
  const captureFrame = () => {
    if (sampledCountRef.current >= MAX_SAMPLES) return;
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video.videoWidth === 0 || video.videoHeight === 0) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    const sec = currentTimeRef.current;
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    const timestampStr = `[${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}]`;

    const newFrame = {
      id: Date.now(),
      timeSec: sec,
      timestamp: timestampStr,
      dataUrl
    };

    setSampledFrames(prev => {
      if (prev.length >= MAX_SAMPLES) return prev;
      return [...prev, newFrame];
    });
  }

  // 3. Stable Timer Effect (Only triggers on isMonitoring toggle, avoiding re-render loops)
  useEffect(() => {
    if (!isMonitoring) {
      currentTimeRef.current = 0;
      return;
    }

    // Sample at intervals matching duration to reach up to 20 samples max (min interval 3s)
    const sampleInterval = Math.max(3000, Math.floor((videoDuration * 1000) / MAX_SAMPLES));
    
    // Initial snapshot
    captureFrame();

    const sampleTimer = setInterval(() => {
      if (sampledCountRef.current < MAX_SAMPLES) {
        captureFrame();
      }
    }, sampleInterval);

    const clockTimer = setInterval(() => {
      currentTimeRef.current += 1;
    }, 1000);

    return () => {
      clearInterval(sampleTimer);
      clearInterval(clockTimer);
    };
  }, [isMonitoring, videoDuration]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#000', overflow: 'hidden', borderRadius: 'var(--radius-sm)' }}>
      {/* Hidden Canvas */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Live Video Preview */}
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted 
        style={{ 
          width: '100%', 
          height: '100%', 
          objectFit: 'cover', 
          transform: 'scaleX(-1)' 
        }} 
      />

      {/* Live Status Overlay */}
      <div style={{ position: 'absolute', top: '10px', left: '10px', right: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
        <span className={`badge ${isMonitoring ? 'badge-emerald' : 'badge-amber'}`}>
          <Eye size={12} /> {isMonitoring ? 'SAMPLING REACTIONS' : 'WEBCAM READY'}
        </span>
        <span className="badge badge-purple" style={{ fontSize: '0.75rem' }}>
          {sampledFrames.length}/20 Frames
        </span>
      </div>

      {hasPermission === false && (
        <div style={{ position: 'absolute', inset: 0, padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.85)', color: '#fca5a5' }}>
          <AlertTriangle size={24} style={{ marginBottom: '0.5rem' }} />
          <p style={{ fontSize: '0.85rem' }}>{cameraError}</p>
        </div>
      )}
    </div>
  )
}
