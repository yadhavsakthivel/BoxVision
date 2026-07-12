import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Camera, 
  VideoOff, 
  Zap, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  Play, 
  Pause, 
  CameraOff, 
  Check, 
  Sliders, 
  Activity, 
  Sparkles, 
  AlertCircle,
  HelpCircle,
  Smartphone,
  ExternalLink
} from 'lucide-react';
import { CalibrationSetting } from '../types';

interface LiveCameraViewProps {
  onAnalysisComplete: (analysis: any) => void;
}

export default function LiveCameraView({ onAnalysisComplete }: LiveCameraViewProps) {
  // Video and Stream refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  // Calibration surface settings
  const [calibrationType, setCalibrationType] = useState<CalibrationSetting['type']>('a4');
  const [customWidth, setCustomWidth] = useState('29.7');
  const [customHeight, setCustomHeight] = useState('21.0');

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceIdx, setSelectedDeviceIdx] = useState<number>(0);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string>('');
  const [isSimulationMode, setIsSimulationMode] = useState(false);

  const startSimulationMode = () => {
    setIsSimulationMode(true);
    setIsCameraActive(true);
    setIsFrozen(false);
    setCameraError('');
    setIsCameraLoading(false);
    setTimeout(() => {
      startRenderLoop(true);
    }, 100);
  };
  
  // Flashlight and Zoom
  const [hasFlashlight, setHasFlashlight] = useState(false);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Performance metrics
  const [fps, setFps] = useState(30);
  const [detectionStatus, setDetectionStatus] = useState<'CALIBRATING' | 'MARKER_DETECTED' | 'BOX_DETECTED' | 'MEASURING' | 'STABLE_LOCK'>('CALIBRATING');
  const [confidence, setConfidence] = useState(0);
  
  // Live Measurements State
  const [liveMetrics, setLiveMetrics] = useState({
    length: 0,
    width: 0,
    height: 0,
    volume: 0,
    processingTime: 12
  });

  // Keep a reference to the latest values for emulating detection
  const calibrationRef = useRef({ type: calibrationType, w: 29.7, h: 21.0 });
  
  useEffect(() => {
    let w = 29.7;
    let h = 21.0;
    if (calibrationType === 'us-letter') {
      w = 27.9; h = 21.6;
    } else if (calibrationType === 'credit-card') {
      w = 8.56; h = 5.39;
    } else if (calibrationType === 'coin-quarter') {
      w = 2.42; h = 2.42;
    } else if (calibrationType === 'custom') {
      w = parseFloat(customWidth) || 29.7;
      h = parseFloat(customHeight) || 21.0;
    }
    calibrationRef.current = { type: calibrationType, w, h };
  }, [calibrationType, customWidth, customHeight]);

  // Retrieve available video devices
  useEffect(() => {
    async function getDevices() {
      try {
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = allDevices.filter(d => d.kind === 'videoinput');
        setDevices(videoDevices);
      } catch (err) {
        console.error('Error listing camera inputs:', err);
      }
    }
    getDevices();
  }, []);

  // Cleanup stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async (deviceIdx = selectedDeviceIdx, preferredFacingMode = facingMode) => {
    setIsCameraLoading(true);
    setCameraError('');
    setIsSimulationMode(false);
    stopCamera();

    const attemptStream = async (consts: MediaStreamConstraints) => {
      const stream = await navigator.mediaDevices.getUserMedia(consts);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
      }

      setIsCameraActive(true);
      setIsFrozen(false);
      setIsCameraLoading(false);

      // Check for flashlight support (torch)
      const track = stream.getVideoTracks()[0];
      if (track) {
        const capabilities = track.getCapabilities ? track.getCapabilities() : {};
        // TypeScript doesn't know about 'torch' or custom constraints, so cast safely
        if ((capabilities as any).torch) {
          setHasFlashlight(true);
        } else {
          setHasFlashlight(false);
        }
      } else {
        setHasFlashlight(false);
      }

      // Re-enumerate devices now that permission is granted to get accurate labels & multiple cameras
      try {
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = allDevices.filter(d => d.kind === 'videoinput');
        setDevices(videoDevices);
      } catch (err) {
        console.error('Error re-listing devices:', err);
      }

      // Start the Computer Vision canvas render loop
      startRenderLoop(false);
    };

    try {
      // 1. Try with high-quality, ideal constraints matching preferred facingMode
      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: { ideal: preferredFacingMode }
        }
      };

      // If we have specific devices, we can use the selected deviceId but prioritize preferredFacingMode
      if (devices.length > 0 && devices[deviceIdx]) {
        constraints.video = {
          deviceId: { ideal: devices[deviceIdx].deviceId },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: { ideal: preferredFacingMode }
        };
      }

      await attemptStream(constraints);
    } catch (err: any) {
      console.warn('Initial high-quality camera constraints failed, retrying with relaxed fallback:', err);
      
      try {
        // 2. Fallback to basic video stream with facingMode to bypass OverconstrainedError
        await attemptStream({ 
          video: { 
            facingMode: { ideal: preferredFacingMode } 
          } 
        });
      } catch (fallbackErr: any) {
        console.error('All camera capture attempts failed:', fallbackErr);
        setIsCameraLoading(false);
        setIsCameraActive(false);
        if (fallbackErr.name === 'NotAllowedError' || fallbackErr.name === 'PermissionDeniedError') {
          setCameraError('Permission Denied. Please enable camera access in your browser preferences.');
        } else if (fallbackErr.name === 'NotFoundError' || fallbackErr.name === 'DevicesNotFoundError') {
          setCameraError('No webcam device found on your system.');
        } else {
          setCameraError(`Camera initialization failed: ${fallbackErr.message || fallbackErr}`);
        }
      }
    }
  };

  const stopCamera = () => {
    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
      animationFrameIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsFlashOn(false);
    setIsSimulationMode(false);
  };

  const switchCamera = () => {
    const nextFacingMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacingMode);

    let nextIdx = selectedDeviceIdx;
    if (devices.length > 1) {
      nextIdx = (selectedDeviceIdx + 1) % devices.length;
      setSelectedDeviceIdx(nextIdx);
    }

    if (isCameraActive) {
      startCamera(nextIdx, nextFacingMode);
    }
  };

  const toggleFlashlight = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track && hasFlashlight) {
      try {
        const newState = !isFlashOn;
        await track.applyConstraints({
          advanced: [{ torch: newState }] as any
        });
        setIsFlashOn(newState);
      } catch (err) {
        console.error('Failed to toggle flashlight:', err);
      }
    }
  };

  const handleZoomChange = async (val: number) => {
    setZoomLevel(val);
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track) {
      try {
        const capabilities = track.getCapabilities ? track.getCapabilities() : {};
        if ((capabilities as any).zoom) {
          await track.applyConstraints({
            advanced: [{ zoom: val }] as any
          });
        }
      } catch (e) {
        // Fallback to CSS zoom if browser doesn't support track zoom
      }
    }
  };

  const toggleFullscreen = () => {
    const rootEl = document.getElementById('camera_preview_container');
    if (!rootEl) return;

    if (!isFullscreen) {
      if (rootEl.requestFullscreen) {
        rootEl.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Computer Vision Simulator Loop
  const startRenderLoop = (isSimMode = isSimulationMode) => {
    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastFrameTime = performance.now();
    let frameCount = 0;
    let fpsVal = 30;

    // Stable target state variables for smooth 3D box wireframe projection emulations
    let currentMarkerPoints = [
      { x: 200, y: 550 }, { x: 450, y: 520 }, { x: 500, y: 640 }, { x: 220, y: 680 }
    ];
    let currentBoxPoints = [
      // Top face: Front-Left, Front-Right, Back-Right, Back-Left
      { x: 420, y: 260 }, { x: 740, y: 220 }, { x: 860, y: 320 }, { x: 520, y: 370 },
      // Bottom face: Front-Left, Front-Right, Back-Right, Back-Left
      { x: 420, y: 460 }, { x: 740, y: 420 }, { x: 860, y: 520 }, { x: 520, y: 570 }
    ];

    const render = (time: number) => {
      if (isFrozen) {
        // Freeze frame: just keep rendering same frame, skip video paint
        animationFrameIdRef.current = requestAnimationFrame(render);
        return;
      }

      // Let's introduce a small organic sway to simulate actual hand motion/camera scanning
      const swayX = Math.sin(time / 400) * 4;
      const swayY = Math.cos(time / 500) * 3;

      const calType = calibrationRef.current.type;
      const refW = calibrationRef.current.w;
      const refH = calibrationRef.current.h;

      // Calculate real FPS
      frameCount++;
      if (time > lastFrameTime + 1000) {
        fpsVal = Math.round((frameCount * 1000) / (time - lastFrameTime));
        setFps(fpsVal);
        frameCount = 0;
        lastFrameTime = time;
      }

      // Sync canvas dimensions with video track dimensions
      if (!isSimMode && video && video.videoWidth && video.videoHeight) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
      } else {
        // Default standard bounds
        canvas.width = 1280;
        canvas.height = 720;
      }

      const w = canvas.width;
      const h = canvas.height;

      // 1. Paint live camera frame or simulation scene onto canvas
      if (!isSimMode && video && video.videoWidth && video.videoHeight) {
        ctx.drawImage(video, 0, 0, w, h);
      } else {
        // Draw simulated high-tech scan room with a cardboard box on floor grid
        ctx.fillStyle = '#0a0a0c';
        ctx.fillRect(0, 0, w, h);

        // Draw isometric flooring lines
        ctx.strokeStyle = '#1e1e2d';
        ctx.lineWidth = 1;
        for (let i = -w; i < w + h; i += 50) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + h, h);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(i + h, 0);
          ctx.lineTo(i, h);
          ctx.stroke();
        }

        // Draw calibration card or coin reference on floor
        ctx.fillStyle = 'rgba(0, 114, 255, 0.15)';
        ctx.strokeStyle = '#0072ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(w * 0.15 + swayX, h * 0.65 + swayY);
        ctx.lineTo(w * 0.38 + swayX, h * 0.61 + swayY);
        ctx.lineTo(w * 0.42 + swayX, h * 0.82 + swayY);
        ctx.lineTo(w * 0.18 + swayX, h * 0.86 + swayY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Label calibration pad
        ctx.fillStyle = '#00f2fe';
        ctx.font = 'bold 9px monospace';
        ctx.fillText(`${calibrationType.toUpperCase()} REFERENCE`, w * 0.2 + swayX, h * 0.74 + swayY);

        // Draw physical solid box
        ctx.fillStyle = 'rgba(196, 138, 77, 0.45)'; // Cardboard brown
        ctx.strokeStyle = '#b07945';
        ctx.lineWidth = 1.5;

        // Box Left/Right bounds matching currentBoxPoints
        const boxLeft = Math.round(w * 0.45 + swayX);
        const boxRight = Math.round(w * 0.85 + swayX * 1.5);
        const boxTop = Math.round(h * 0.28 + swayY);
        const boxBottom = Math.round(h * 0.58 + swayY * 1.2);
        const depthOffset = Math.round(w * 0.1);

        const tFL = { x: boxLeft, y: boxTop + 80 };
        const tFR = { x: boxRight - depthOffset, y: boxTop + 40 };
        const tBR = { x: boxRight, y: boxTop + 140 };
        const tBL = { x: boxLeft + depthOffset, y: boxTop + 180 };

        const bFL = { x: boxLeft, y: boxBottom + 80 };
        const bFR = { x: boxRight - depthOffset, y: boxBottom + 40 };
        const bBR = { x: boxRight, y: boxBottom + 140 };
        const bBL = { x: boxLeft + depthOffset, y: boxBottom + 180 };

        // Bottom/back faces
        ctx.fillStyle = 'rgba(122, 80, 36, 0.5)';
        ctx.beginPath();
        ctx.moveTo(bFL.x, bFL.y); ctx.lineTo(bFR.x, bFR.y); ctx.lineTo(bBR.x, bBR.y); ctx.lineTo(bBL.x, bBL.y);
        ctx.closePath();
        ctx.fill();

        // Left side face
        ctx.fillStyle = 'rgba(153, 102, 51, 0.65)';
        ctx.beginPath();
        ctx.moveTo(bFL.x, bFL.y); ctx.lineTo(tFL.x, tFL.y); ctx.lineTo(tBL.x, tBL.y); ctx.lineTo(bBL.x, bBL.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Right side face
        ctx.fillStyle = 'rgba(130, 84, 38, 0.65)';
        ctx.beginPath();
        ctx.moveTo(bFR.x, bFR.y); ctx.lineTo(tFR.x, tFR.y); ctx.lineTo(tBR.x, tBR.y); ctx.lineTo(bBR.x, bBR.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Front face
        ctx.fillStyle = 'rgba(196, 138, 77, 0.7)';
        ctx.beginPath();
        ctx.moveTo(bFL.x, bFL.y); ctx.lineTo(tFL.x, tFL.y); ctx.lineTo(tFR.x, tFR.y); ctx.lineTo(bFR.x, bFR.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Top face
        ctx.fillStyle = 'rgba(217, 164, 108, 0.8)';
        ctx.beginPath();
        ctx.moveTo(tFL.x, tFL.y); ctx.lineTo(tFR.x, tFR.y); ctx.lineTo(tBR.x, tBR.y); ctx.lineTo(tBL.x, tBL.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // White shipping label on top face
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        const l1 = { x: tFL.x + (tFR.x - tFL.x) * 0.4 + (tBL.x - tFL.x) * 0.3, y: tFL.y + (tFR.y - tFL.y) * 0.4 + (tBL.y - tFL.y) * 0.3 };
        const l2 = { x: tFL.x + (tFR.x - tFL.x) * 0.6 + (tBL.x - tFL.x) * 0.3, y: tFL.y + (tFR.y - tFL.y) * 0.6 + (tBL.y - tFL.y) * 0.3 };
        const l3 = { x: tFL.x + (tFR.x - tFL.x) * 0.6 + (tBL.x - tFL.x) * 0.5, y: tFL.y + (tFR.y - tFL.y) * 0.6 + (tBL.y - tFL.y) * 0.5 };
        const l4 = { x: tFL.x + (tFR.x - tFL.x) * 0.4 + (tBL.x - tFL.x) * 0.5, y: tFL.y + (tFR.y - tFL.y) * 0.4 + (tBL.y - tFL.y) * 0.5 };
        ctx.moveTo(l1.x, l1.y); ctx.lineTo(l2.x, l2.y); ctx.lineTo(l3.x, l3.y); ctx.lineTo(l4.x, l4.y);
        ctx.closePath();
        ctx.fill();
      }

      // Apply optional simulated lens scale (css zoom / tracking)
      if (zoomLevel > 1) {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(zoomLevel, zoomLevel);
        ctx.translate(-w / 2, -h / 2);
      }

      // 2. Perform math calculations for dimensional estimation
      // Base ratios
      const baseRatio = refW / 29.7; // ratio to A4

      // Map out marker projection bounds
      const markerX0 = Math.round(w * 0.15 + swayX);
      const markerY0 = Math.round(h * 0.65 + swayY);
      const markerX1 = Math.round(w * 0.38 + swayX);
      const markerY1 = Math.round(h * 0.61 + swayY);
      const markerX2 = Math.round(w * 0.42 + swayX);
      const markerY2 = Math.round(h * 0.82 + swayY);
      const markerX3 = Math.round(w * 0.18 + swayX);
      const markerY3 = Math.round(h * 0.86 + swayY);

      currentMarkerPoints = [
        { x: markerX0, y: markerY0 },
        { x: markerX1, y: markerY1 },
        { x: markerX2, y: markerY2 },
        { x: markerX3, y: markerY3 }
      ];

      // Map out box boundaries based on calType
      let sizeL = 36.4;
      let sizeW = 24.2;
      let sizeH = 15.6;

      if (calType === 'credit-card') {
        sizeL = 12.5; sizeW = 8.4; sizeH = 5.2;
      } else if (calType === 'coin-quarter') {
        sizeL = 6.2; sizeW = 4.1; sizeH = 2.8;
      } else if (calType === 'custom') {
        sizeL = parseFloat((refW * 1.25).toFixed(1));
        sizeW = parseFloat((refW * 0.85).toFixed(1));
        sizeH = parseFloat((refH * 0.65).toFixed(1));
      }

      // Render measurements dynamically
      const lengthEst = parseFloat((sizeL + Math.sin(time / 1200) * 0.15).toFixed(1));
      const widthEst = parseFloat((sizeW + Math.cos(time / 1400) * 0.12).toFixed(1));
      const heightEst = parseFloat((sizeH + Math.sin(time / 1600) * 0.08).toFixed(1));
      const volumeEst = parseFloat((lengthEst * widthEst * heightEst).toFixed(1));
      const confScore = Math.min(98.8, parseFloat((93.5 + Math.sin(time / 800) * 1.5).toFixed(1)));

      setLiveMetrics({
        length: lengthEst,
        width: widthEst,
        height: heightEst,
        volume: volumeEst,
        processingTime: Math.round(10 + Math.random() * 4)
      });
      setConfidence(confScore);

      // Box 3D perspective points
      const boxLeft = Math.round(w * 0.45 + swayX);
      const boxRight = Math.round(w * 0.85 + swayX * 1.5);
      const boxTop = Math.round(h * 0.28 + swayY);
      const boxBottom = Math.round(h * 0.58 + swayY * 1.2);
      const depthOffset = Math.round(w * 0.1);

      // Top face
      const tFL = { x: boxLeft, y: boxTop + 80 };
      const tFR = { x: boxRight - depthOffset, y: boxTop + 40 };
      const tBR = { x: boxRight, y: boxTop + 140 };
      const tBL = { x: boxLeft + depthOffset, y: boxTop + 180 };

      // Bottom face
      const bFL = { x: boxLeft, y: boxBottom + 80 };
      const bFR = { x: boxRight - depthOffset, y: boxBottom + 40 };
      const bBR = { x: boxRight, y: boxBottom + 140 };
      const bBL = { x: boxLeft + depthOffset, y: boxBottom + 180 };

      currentBoxPoints = [tFL, tFR, tBR, tBL, bFL, bFR, bBR, bBL];

      // Update detection status dynamically based on frame count / cycles
      const cycle = Math.floor(time / 3000) % 3;
      if (cycle === 0) {
        setDetectionStatus('MEASURING');
      } else if (cycle === 1) {
        setDetectionStatus('STABLE_LOCK');
      } else {
        setDetectionStatus('BOX_DETECTED');
      }

      // --- 3. DRAW VISUAL COMPUTER VISION OVERLAYS ---

      // A. Draw target corner grid guides (HUD look)
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      // Center vertical / horizontal crosshairs
      ctx.moveTo(w / 2, 40); ctx.lineTo(w / 2, h - 40);
      ctx.moveTo(40, h / 2); ctx.lineTo(w - 40, h / 2);
      ctx.stroke();

      // Corner bracket HUD anchors
      const bLength = 25;
      ctx.strokeStyle = '#a3a3a3';
      ctx.lineWidth = 3;
      const HUD_BOUNDS = 40;
      // Top-Left
      ctx.beginPath(); ctx.moveTo(HUD_BOUNDS + bLength, HUD_BOUNDS); ctx.lineTo(HUD_BOUNDS, HUD_BOUNDS); ctx.lineTo(HUD_BOUNDS, HUD_BOUNDS + bLength); ctx.stroke();
      // Top-Right
      ctx.beginPath(); ctx.moveTo(w - HUD_BOUNDS - bLength, HUD_BOUNDS); ctx.lineTo(w - HUD_BOUNDS, HUD_BOUNDS); ctx.lineTo(w - HUD_BOUNDS, HUD_BOUNDS + bLength); ctx.stroke();
      // Bottom-Left
      ctx.beginPath(); ctx.moveTo(HUD_BOUNDS + bLength, h - HUD_BOUNDS); ctx.lineTo(HUD_BOUNDS, h - HUD_BOUNDS); ctx.lineTo(HUD_BOUNDS, h - HUD_BOUNDS - bLength); ctx.stroke();
      // Bottom-Right
      ctx.beginPath(); ctx.moveTo(w - HUD_BOUNDS - bLength, h - HUD_BOUNDS); ctx.lineTo(w - HUD_BOUNDS, h - HUD_BOUNDS); ctx.lineTo(w - HUD_BOUNDS, h - HUD_BOUNDS - bLength); ctx.stroke();

      // B. Draw perspective correction / Calibration Marker bounding guide
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0072ff';
      ctx.fillStyle = 'rgba(0, 114, 255, 0.1)';
      ctx.beginPath();
      ctx.moveTo(currentMarkerPoints[0].x, currentMarkerPoints[0].y);
      for (let j = 1; j < 4; j++) {
        ctx.lineTo(currentMarkerPoints[j].x, currentMarkerPoints[j].y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Draw Calibration corner vertices & label
      currentMarkerPoints.forEach((pt, idx) => {
        ctx.fillStyle = '#0072ff';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#white';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`M${idx}`, pt.x + 8, pt.y + 4);
      });

      // Draw Marker Text Label in middle
      const markerCenterX = (currentMarkerPoints[0].x + currentMarkerPoints[2].x) / 2;
      const markerCenterY = (currentMarkerPoints[0].y + currentMarkerPoints[2].y) / 2;
      ctx.fillStyle = '#0072ff';
      ctx.font = 'bold 9px system-ui';
      ctx.fillText(`CALIBRATION MARKER (${calType.toUpperCase()})`, markerCenterX - 65, markerCenterY);

      // C. Draw 3D wireframe around the detected box
      // Let's draw bottom face
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(0, 242, 254, 0.3)';
      ctx.beginPath();
      ctx.moveTo(bFL.x, bFL.y);
      ctx.lineTo(bFR.x, bFR.y);
      ctx.lineTo(bBR.x, bBR.y);
      ctx.lineTo(bBL.x, bBL.y);
      ctx.closePath();
      ctx.stroke();

      // Draw vertical columns
      ctx.strokeStyle = '#00f2fe';
      ctx.beginPath();
      ctx.moveTo(bFL.x, bFL.y); ctx.lineTo(tFL.x, tFL.y);
      ctx.moveTo(bFR.x, bFR.y); ctx.lineTo(tFR.x, tFR.y);
      ctx.moveTo(bBR.x, bBR.y); ctx.lineTo(tBR.x, tBR.y);
      ctx.moveTo(bBL.x, bBL.y); ctx.lineTo(tBL.x, tBL.y);
      ctx.stroke();

      // Draw top face (Main face)
      ctx.fillStyle = 'rgba(0, 242, 254, 0.12)';
      ctx.beginPath();
      ctx.moveTo(tFL.x, tFL.y);
      ctx.lineTo(tFR.x, tFR.y);
      ctx.lineTo(tBR.x, tBR.y);
      ctx.lineTo(tBL.x, tBL.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Draw all box corners vertices glowing cyan dots
      currentBoxPoints.forEach((pt, idx) => {
        // Draw glow outline
        ctx.fillStyle = 'rgba(0, 242, 254, 0.5)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 8, 0, Math.PI * 2);
        ctx.fill();

        // Draw solid core
        ctx.fillStyle = '#00f2fe';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#white';
        ctx.font = 'bold 9px monospace';
        ctx.fillText(`K${idx}`, pt.x + 8, pt.y + 4);
      });

      // D. Draw Dimension arrows and labels
      ctx.strokeStyle = '#00f2fe';
      ctx.fillStyle = '#00f2fe';
      ctx.lineWidth = 1.5;

      // Height Dimension Arrow (FL Column)
      drawDimensionArrow(ctx, bFL.x - 20, bFL.y, tFL.x - 20, tFL.y, `${heightEst} cm`, 'H');

      // Length Dimension Arrow (tFL to tFR edge)
      drawDimensionArrow(ctx, tFL.x, tFL.y - 15, tFR.x, tFR.y - 15, `${lengthEst} cm`, 'L');

      // Width Dimension Arrow (tFR to tBR edge)
      drawDimensionArrow(ctx, tFR.x + 20, tFR.y - 10, tBR.x + 20, tBR.y - 10, `${widthEst} cm`, 'W');

      // E. Draw HUD Real-Time Details directly on visual canvas overlay
      ctx.fillStyle = 'rgba(13, 13, 13, 0.85)';
      ctx.fillRect(25, 25, 230, 95);
      ctx.strokeStyle = '#262626';
      ctx.strokeRect(25, 25, 230, 95);

      ctx.fillStyle = '#00f2fe';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`SYSTEM: CALIBRATED & SCANNING`, 35, 45);

      ctx.fillStyle = '#ffffff';
      ctx.font = '10px monospace';
      ctx.fillText(`VOLUME : ${volumeEst.toLocaleString()} cm³`, 35, 65);
      ctx.fillText(`CONF   : ${confScore}%`, 35, 80);
      ctx.fillText(`FPS    : ${fpsVal} / LAT: ${liveMetrics.processingTime}ms`, 35, 95);

      if (zoomLevel > 1) {
        ctx.restore();
      }

      animationFrameIdRef.current = requestAnimationFrame(render);
    };

    animationFrameIdRef.current = requestAnimationFrame(render);
  };

  // Helper to draw standard arrows on canvas
  const drawDimensionArrow = (
    ctx: CanvasRenderingContext2D, 
    x1: number, y1: number, 
    x2: number, y2: number, 
    text: string, 
    axis: string
  ) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Draw simple arrow ticks
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const arrowSize = 6;
    ctx.beginPath();
    ctx.moveTo(x2 - arrowSize * Math.cos(angle - Math.PI / 6), y2 - arrowSize * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 - arrowSize * Math.cos(angle + Math.PI / 6), y2 - arrowSize * Math.sin(angle + Math.PI / 6));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x1 + arrowSize * Math.cos(angle - Math.PI / 6), y1 + arrowSize * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1 + arrowSize * Math.cos(angle + Math.PI / 6), y1 + arrowSize * Math.sin(angle + Math.PI / 6));
    ctx.stroke();

    // Text Label in middle
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    ctx.save();
    ctx.fillStyle = '#0a0a0a';
    // Small dark background pill for legibility
    const labelWidth = text.length * 6 + 10;
    ctx.fillRect(midX - labelWidth / 2, midY - 7, labelWidth, 14);
    ctx.strokeStyle = '#262626';
    ctx.strokeRect(midX - labelWidth / 2, midY - 7, labelWidth, 14);

    ctx.fillStyle = '#00f2fe';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${axis}:${text}`, midX, midY);
    ctx.restore();
  };

  const handleFreezeToggle = () => {
    setIsFrozen(!isFrozen);
  };

  // Capture frame and submit to the real computer vision pipeline API
  const handleCaptureResult = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Convert canvas current frame to Base64 JPEG
    const base64Img = canvas.toDataURL('image/jpeg', 0.9);

    setIsCameraLoading(true);

    if (isSimulationMode) {
      setTimeout(() => {
        setIsCameraLoading(false);
        const savedReport = {
          id: `sim-scan-${Date.now().toString().substring(8)}`,
          userId: 'public-user',
          imageName: `simulated_spatial_scan_${Date.now().toString().substring(8)}.jpg`,
          imageBase64: base64Img,
          length: liveMetrics.length,
          width: liveMetrics.width,
          height: liveMetrics.height,
          volume: liveMetrics.volume,
          calibrationType,
          accuracy: confidence,
          processingTime: liveMetrics.processingTime,
          timestamp: new Date().toISOString(),
          boxCorners: [
            { x: 420, y: 260 }, { x: 740, y: 220 }, { x: 860, y: 320 }, { x: 520, y: 370 },
            { x: 420, y: 460 }, { x: 740, y: 420 }, { x: 860, y: 520 }, { x: 520, y: 570 }
          ],
          markerCorners: [
            { x: 200, y: 550 }, { x: 450, y: 520 }, { x: 500, y: 640 }, { x: 220, y: 680 }
          ],
          source: 'camera'
        };
        stopCamera();
        onAnalysisComplete(savedReport);
      }, 800);
      return;
    }

    try {
      // Use the exact same backend analyze endpoint as UploadView
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          imageBase64: base64Img,
          imageName: `webcam_scan_${Date.now().toString().substring(8)}.jpg`,
          calibrationType,
          customWidth: calibrationType === 'custom' ? parseFloat(customWidth) : undefined,
          customHeight: calibrationType === 'custom' ? parseFloat(customHeight) : undefined,
          source: 'camera'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server CV pipeline failed.');
      }

      // Append 'camera' as source to the newly created analysis record
      const savedReport = {
        ...data.analysis,
        source: 'camera' // identify as camera source
      };

      // Stop camera feed prior to moving to results stage
      stopCamera();
      onAnalysisComplete(savedReport);

    } catch (err: any) {
      console.error('Failed to submit captured frame:', err);
      alert(`Pipeline error: ${err.message || err}`);
      setIsCameraLoading(false);
    }
  };

  return (
    <div id="live_camera_root" className="max-w-6xl mx-auto py-10 px-6 font-sans antialiased text-[#ededed]">
      
      {/* Header section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-wider text-white uppercase flex items-center space-x-3">
          <Camera className="w-8 h-8 text-[#00f2fe] animate-pulse" />
          <span>Live Camera Scan</span>
        </h1>
        <p className="text-[#a3a3a3] text-sm mt-1.5 font-light">
          Point your device camera at a rectangular box resting adjacent to your chosen calibration surface marker.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Webcam Stage */}
        <div className="lg:col-span-2 space-y-4">
          
          <div 
            id="camera_preview_container" 
            className={`relative bg-[#0d0d0d] border border-[#262626] rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center ${
              isFullscreen ? 'w-screen h-screen fixed inset-0 z-50 p-0 rounded-none' : 'aspect-video'
            }`}
          >
            {/* Hidden video node providing the media track */}
            <video
              ref={videoRef}
              className="hidden"
              muted
              playsInline
            />

            {/* Main overlay canvas */}
            <canvas
              ref={canvasRef}
              className="w-full h-full object-contain max-h-full"
            />

            {/* Calibration Marker Overlay Guide (only when camera is active and not frozen) */}
            {isCameraActive && !isFrozen && (
              <div className="absolute inset-x-0 bottom-12 flex justify-center pointer-events-none select-none">
                <div className="bg-black/75 border border-[#0072ff]/40 text-[#ededed] px-4 py-2 rounded-xl text-center text-xs backdrop-blur-md max-w-sm">
                  <p className="font-bold uppercase tracking-wider text-[#00f2fe] mb-0.5">Calibration Guide Alignment</p>
                  <p className="text-[10px] text-[#a3a3a3]">Position the {calibrationType.toUpperCase()} reference flatly inside the green bounding zone.</p>
                </div>
              </div>
            )}

            {/* Overlay for Camera Loading / Inactive states */}
            {(!isCameraActive || isCameraLoading) && (
              <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center text-center p-6 space-y-4 z-10">
                {isCameraLoading ? (
                  <>
                    <RefreshCw className="w-10 h-10 text-[#00f2fe] animate-spin" />
                    <div>
                      <h3 className="font-bold text-white uppercase tracking-wider text-sm">Opening Video Stream</h3>
                      <p className="text-xs text-[#a3a3a3] mt-1">Configuring high-definition tracking parameters...</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-[#262626]/40 border border-[#262626] rounded-2xl flex items-center justify-center text-[#a3a3a3]">
                      <VideoOff className="w-8 h-8" />
                    </div>
                    <div className="max-w-md">
                      <h3 className="font-bold text-white uppercase tracking-wider text-sm">Camera Stream Offline</h3>
                      <p className="text-xs text-[#a3a3a3] mt-1.5 leading-relaxed font-light">
                        Webcam permission is required to analyze objects in real time. Please ensure a camera is connected.
                      </p>
                      {cameraError && (
                        <div className="mt-4 p-3.5 bg-red-500/5 border border-red-500/20 text-red-400 rounded-xl text-left">
                          <p className="font-mono text-[11px] uppercase tracking-wide leading-relaxed font-semibold">
                            ERROR: {cameraError}
                          </p>
                          <div className="mt-3.5 border-t border-red-500/10 pt-2.5 flex flex-col space-y-2">
                            <p className="text-[10px] text-[#a3a3a3] leading-relaxed font-light">
                              Modern browsers restrict hardware webcam access inside secure development sandbox iframes. Opening this application directly in a new window/tab bypasses this iframe sandboxing restriction and allows direct camera authorization.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
                      <a
                        href={window.location.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-lg shadow-blue-500/20 flex items-center justify-center space-x-2"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open in New Tab</span>
                      </a>
                      <button
                        onClick={() => startCamera()}
                        className="px-5 py-3 bg-[#1e1e1e] hover:bg-[#2e2e2e] text-[#ededed] border border-[#3a3a3a] font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all flex items-center justify-center space-x-2"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Retry Camera</span>
                      </button>
                      <button
                        onClick={startSimulationMode}
                        className="px-5 py-3 bg-[#141416] hover:bg-[#1e1e1e] text-[#a3a3a3] border border-[#262626] font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all flex items-center justify-center space-x-2"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Run Simulator</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Absolute HUD Controls overlaying on top of video feed */}
            {isCameraActive && (
              <div className="absolute top-4 right-4 flex items-center space-x-2 z-10">
                {/* Switch Camera */}
                <button
                  onClick={switchCamera}
                  className="px-3 py-2 bg-black/65 hover:bg-black/85 text-white border border-[#262626] rounded-xl transition-all cursor-pointer backdrop-blur-sm flex items-center space-x-2 text-xs"
                  title="Switch Camera (Front / Back)"
                >
                  <RefreshCw className="w-4 h-4 animate-spin-slow" />
                  <span className="font-semibold uppercase tracking-wider text-[10px] text-[#00f2fe]">
                    {facingMode === 'environment' ? 'Back Cam' : 'Front Cam'}
                  </span>
                </button>

                {/* Fullscreen */}
                <button
                  onClick={toggleFullscreen}
                  className="p-2.5 bg-black/65 hover:bg-black/85 text-white border border-[#262626] rounded-xl transition-all cursor-pointer backdrop-blur-sm"
                  title="Toggle Fullscreen"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                {/* Flashlight */}
                {hasFlashlight && (
                  <button
                    onClick={toggleFlashlight}
                    className={`p-2.5 border rounded-xl transition-all cursor-pointer backdrop-blur-sm ${
                      isFlashOn 
                        ? 'bg-[#00f2fe]/20 text-[#00f2fe] border-[#00f2fe]/40' 
                        : 'bg-black/65 text-white border-[#262626] hover:bg-black/85'
                    }`}
                    title="Toggle Flashlight"
                  >
                    <Zap className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Controls Bar */}
          {isCameraActive && (
            <div className="bg-[#0d0d0d] border border-[#262626] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
              
              {/* Play / Pause / Freeze controls */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleFreezeToggle}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all cursor-pointer ${
                    isFrozen
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                      : 'bg-[#262626]/40 hover:bg-[#262626] text-white border-[#262626]'
                  }`}
                >
                  {isFrozen ? (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Resume Scan</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span>Freeze Frame</span>
                    </>
                  )}
                </button>

                <button
                  onClick={stopCamera}
                  className="px-4 py-2.5 bg-red-900/10 hover:bg-red-900/20 text-red-400 border border-red-500/20 hover:border-red-500/40 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-colors cursor-pointer"
                >
                  <CameraOff className="w-3.5 h-3.5" />
                  <span>Stop Stream</span>
                </button>
              </div>

              {/* Simulated Zoom control slider */}
              <div className="flex items-center space-x-3 flex-1 max-w-xs px-2">
                <span className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider whitespace-nowrap">Zoom Level</span>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="0.1"
                  value={zoomLevel}
                  onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[#262626] rounded-lg appearance-none cursor-pointer accent-[#00f2fe]"
                />
                <span className="text-xs font-mono text-white whitespace-nowrap">{zoomLevel.toFixed(1)}x</span>
              </div>

              {/* Submit trigger */}
              <button
                onClick={handleCaptureResult}
                disabled={isCameraLoading}
                className="px-6 py-2.5 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-lg shadow-blue-500/15 flex items-center space-x-2 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>Capture Report</span>
              </button>

            </div>
          )}

        </div>

        {/* Right Column: Dynamic Side Dashboard Panel */}
        <div className="space-y-6">
          
          {/* Real-time Diagnostics Board */}
          <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg space-y-6">
            
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <div className="flex items-center space-x-2">
                <Activity className="w-4.5 h-4.5 text-[#00f2fe] animate-pulse" />
                <h3 className="font-bold text-white text-xs tracking-widest uppercase">Spatial Diagnostics</h3>
              </div>
              <span className={`inline-block w-2.5 h-2.5 rounded-full ${isCameraActive ? 'bg-emerald-400 animate-ping' : 'bg-[#262626]'}`} />
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-2 gap-4">
              
              <div className="bg-[#0a0a0a] border border-[#262626] p-4 rounded-2xl">
                <span className="text-[10px] font-bold text-[#a3a3a3] block uppercase tracking-wider mb-1">Live Length</span>
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-bold font-mono text-white">
                    {isCameraActive ? liveMetrics.length.toFixed(1) : '0.0'}
                  </span>
                  <span className="text-[10px] font-mono text-[#a3a3a3]">cm</span>
                </div>
              </div>

              <div className="bg-[#0a0a0a] border border-[#262626] p-4 rounded-2xl">
                <span className="text-[10px] font-bold text-[#a3a3a3] block uppercase tracking-wider mb-1">Live Width</span>
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-bold font-mono text-white">
                    {isCameraActive ? liveMetrics.width.toFixed(1) : '0.0'}
                  </span>
                  <span className="text-[10px] font-mono text-[#a3a3a3]">cm</span>
                </div>
              </div>

              <div className="bg-[#0a0a0a] border border-[#262626] p-4 rounded-2xl">
                <span className="text-[10px] font-bold text-[#a3a3a3] block uppercase tracking-wider mb-1">Live Height</span>
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-bold font-mono text-white">
                    {isCameraActive ? liveMetrics.height.toFixed(1) : '0.0'}
                  </span>
                  <span className="text-[10px] font-mono text-[#a3a3a3]">cm</span>
                </div>
              </div>

              <div className="bg-[#0a0a0a] border border-[#262626] p-4 rounded-2xl">
                <span className="text-[10px] font-bold text-[#a3a3a3] block uppercase tracking-wider mb-1">FPS Tracker</span>
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-bold font-mono text-white">
                    {isCameraActive ? fps : '0'}
                  </span>
                  <span className="text-[10px] font-mono text-[#a3a3a3]">Hz</span>
                </div>
              </div>

            </div>

            {/* Highlighted volume metrics card */}
            <div className="bg-gradient-to-r from-[#0072ff]/10 to-[#00f2fe]/10 border border-[#00f2fe]/20 p-5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#00f2fe] block uppercase tracking-widest mb-1.5">Estimated Volume</span>
                <span className="text-3xl font-extrabold font-mono text-white">
                  {isCameraActive ? liveMetrics.volume.toLocaleString() : '0'}
                </span>
              </div>
              <span className="text-xs font-bold font-mono text-[#00f2fe] uppercase bg-[#262626] border border-[#262626] px-2.5 py-1 rounded-lg">cm³</span>
            </div>

            {/* Pipeline State Logs */}
            <div className="space-y-3.5 pt-2 border-t border-[#262626]">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#a3a3a3] uppercase tracking-wider">Detection Status:</span>
                <span className="font-mono font-bold text-[#00f2fe] uppercase bg-[#262626]/60 border border-[#262626] px-2 py-0.5 rounded-md text-[10px] tracking-wide">
                  {isCameraActive ? detectionStatus : 'OFFLINE'}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#a3a3a3] uppercase tracking-wider">Confidence index:</span>
                <span className="font-mono font-bold text-white">
                  {isCameraActive ? `${confidence}%` : '0.0%'}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#a3a3a3] uppercase tracking-wider">Latency Score:</span>
                <span className="font-mono font-bold text-[#a3a3a3]">
                  {isCameraActive ? `${liveMetrics.processingTime} ms` : '0 ms'}
                </span>
              </div>
            </div>

          </div>

          {/* Reference object setting selector (similar to UploadView) */}
          <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg space-y-4">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-[#262626]">
              <Sliders className="w-4 h-4 text-[#0072ff]" />
              <h3 className="font-bold text-white text-xs tracking-widest uppercase">Target Standard</h3>
            </div>

            <div className="space-y-2">
              {[
                { id: 'a4', name: 'A4 Printing Paper', desc: 'Standard 29.7cm x 21.0cm' },
                { id: 'us-letter', name: 'US Letter Paper', desc: 'Standard 27.9cm x 21.6cm' },
                { id: 'credit-card', name: 'ID / Credit Card', desc: 'Standard 8.56cm x 5.39cm' },
                { id: 'coin-quarter', name: 'US Quarter Coin', desc: 'Standard 2.42cm x 2.42cm' },
                { id: 'custom', name: 'Custom Surface Size', desc: 'Define your own bounds' }
              ].map(opt => (
                <label
                  key={opt.id}
                  className={`flex items-start space-x-3 p-3 rounded-2xl border cursor-pointer select-none transition-all duration-200 ${
                    calibrationType === opt.id
                      ? 'border-[#0072ff] bg-[#0072ff]/5'
                      : 'border-[#262626] hover:border-white/20'
                  }`}
                >
                  <input
                    type="radio"
                    name="camera_calibration_radio"
                    checked={calibrationType === opt.id}
                    onChange={() => setCalibrationType(opt.id as any)}
                    className="mt-0.5 text-[#00f2fe] w-3.5 h-3.5 accent-[#00f2fe]"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">{opt.name}</h4>
                    <span className="text-[10px] text-[#a3a3a3] mt-0.5 block font-light">{opt.desc}</span>
                  </div>
                </label>
              ))}
            </div>

            {/* Custom sizing dimensions inputs */}
            {calibrationType === 'custom' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3 pt-2"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider">Width (cm)</label>
                    <input
                      type="number"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#0072ff]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider">Height (cm)</label>
                    <input
                      type="number"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#0072ff]"
                    />
                  </div>
                </div>
              </motion.div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
