import React, { useState } from 'react'
import { 
  Sparkles, 
  Play, 
  Pause,
  Video, 
  Camera, 
  MessageSquare, 
  FileText, 
  Key, 
  CheckCircle2, 
  Clock, 
  FileCheck, 
  Subtitles, 
  Send, 
  RefreshCw,
  Eye,
  BrainCircuit,
  AlertCircle
} from 'lucide-react'
import { fetchYouTubeMetadata } from './services/youtube'
import { evaluateVisualReactions, generateFinalSynthesisReport } from './services/ai'
import WebcamSampler from './components/WebcamSampler'
import Chatbot from './components/Chatbot'
import ReportView from './components/ReportView'

export default function App() {
  const [currentStep, setCurrentStep] = useState(1) // 1: Setup, 2: Monitoring, 3: Interview, 4: Report

  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [videoMetadata, setVideoMetadata] = useState(null)
  const [isFetchingMetadata, setIsFetchingMetadata] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  
  // Sampled images tracking (max 20)
  const [sampledFrames, setSampledFrames] = useState([])
  const [isMonitoring, setIsMonitoring] = useState(false)

  // AI Analysis & Chat State
  const [visualEvaluation, setVisualEvaluation] = useState('')
  const [isEvaluatingVisuals, setIsEvaluatingVisuals] = useState(false)
  const [chatHistory, setChatHistory] = useState([])
  const [reportText, setReportText] = useState('')
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)

  // Toggle monitoring and send play/pause postMessage to YouTube player iframe
  const handleToggleMonitoring = () => {
    const nextState = !isMonitoring
    setIsMonitoring(nextState)

    const iframe = document.getElementById('youtube-player-iframe')
    if (iframe && iframe.contentWindow) {
      const func = nextState ? 'playVideo' : 'pauseVideo'
      iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*')
    }
  }

  // Complete Video watching, evaluate visual reaction frames with gpt-5.6-luna, and start chatbot interview
  const handleStartInterview = async () => {
    setIsMonitoring(false)
    setCurrentStep(3)
    setIsEvaluatingVisuals(true)

    try {
      const evalText = await evaluateVisualReactions(sampledFrames, videoMetadata)
      setVisualEvaluation(evalText)
    } catch (err) {
      console.error('Error performing visual reaction evaluation:', err)
    } finally {
      setIsEvaluatingVisuals(false)
    }
  }

  // End Chat & generate final multimodal synthesis report
  const handleEndChatAndGenerateReport = async () => {
    setCurrentStep(4)
    setIsGeneratingReport(true)

    try {
      const synthesisText = await generateFinalSynthesisReport(chatHistory, videoMetadata, visualEvaluation)
      setReportText(synthesisText)
    } catch (err) {
      console.error('Error generating synthesis report:', err)
    } finally {
      setIsGeneratingReport(false)
    }
  }

  // Real Metadata loader using YouTube extraction service
  const handleLoadMetadata = async (e) => {
    e.preventDefault()
    if (!youtubeUrl) return

    setIsFetchingMetadata(true)
    setErrorMessage('')

    try {
      const data = await fetchYouTubeMetadata(youtubeUrl)
      setVideoMetadata(data)
    } catch (err) {
      setErrorMessage(err.message || 'Failed to extract video details.')
    } finally {
      setIsFetchingMetadata(false)
    }
  }

  return (
    <div className="app-container">
      {/* Top Header */}
      <header className="app-header glass-card">
        <div className="logo-group">
          <div className="logo-icon">
            <BrainCircuit size={22} />
          </div>
          <div>
            <h1 className="logo-title text-gradient">Insight Observer</h1>
            <p className="logo-subtitle">Multimodal Reaction & Sentiment Observer</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="badge badge-purple">
            <Sparkles size={12} /> Model: gpt-5.6-luna
          </span>
          <span className="badge badge-emerald">
            <CheckCircle2 size={12} /> .env Configured
          </span>
        </div>
      </header>

      {/* Stepper Navigation */}
      <nav className="stepper-nav glass-card">
        <div 
          className={`step-item ${currentStep === 1 ? 'active' : currentStep > 1 ? 'completed' : ''}`}
          onClick={() => setCurrentStep(1)}
        >
          <div className="step-number">{currentStep > 1 ? <CheckCircle2 size={16} /> : '1'}</div>
          <span>Video Setup</span>
        </div>

        <div className="step-divider"></div>

        <div 
          className={`step-item ${currentStep === 2 ? 'active' : currentStep > 2 ? 'completed' : ''}`}
          onClick={() => setCurrentStep(2)}
        >
          <div className="step-number">{currentStep > 2 ? <CheckCircle2 size={16} /> : '2'}</div>
          <span>Reaction Monitoring</span>
        </div>

        <div className="step-divider"></div>

        <div 
          className={`step-item ${currentStep === 3 ? 'active' : currentStep > 3 ? 'completed' : ''}`}
          onClick={() => setCurrentStep(3)}
        >
          <div className="step-number">{currentStep > 3 ? <CheckCircle2 size={16} /> : '3'}</div>
          <span>AI Interview</span>
        </div>

        <div className="step-divider"></div>

        <div 
          className={`step-item ${currentStep === 4 ? 'active' : ''}`}
          onClick={() => setCurrentStep(4)}
        >
          <div className="step-number">4</div>
          <span>Synthesis Report</span>
        </div>
      </nav>

      {/* STAGE 1: YouTube Video Setup */}
      {currentStep === 1 && (
        <section className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Step 1: Provide YouTube Video</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Paste a YouTube link below. We will programmatically retrieve the title, duration (seconds), description, and transcript.
            </p>
          </div>

          <form onSubmit={handleLoadMetadata} className="input-group">
            <input 
              type="text" 
              className="custom-input" 
              placeholder="https://www.youtube.com/watch?v=..."
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={isFetchingMetadata || !youtubeUrl}>
              {isFetchingMetadata ? <RefreshCw size={16} className="spin" /> : <Play size={16} />}
              Load Metadata
            </button>
          </form>

          {errorMessage && (
            <div className="glass-card" style={{ padding: '1rem', borderColor: 'rgba(239, 68, 68, 0.4)', background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <AlertCircle size={18} />
              <span style={{ fontSize: '0.9rem' }}>{errorMessage}</span>
            </div>
          )}

          {videoMetadata && (
            <div className="glass-card glass-card-glow" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span className="badge badge-emerald" style={{ marginBottom: '0.5rem' }}>
                    <FileCheck size={12} /> Metadata Extracted
                  </span>
                  <h3 style={{ fontSize: '1.2rem', marginTop: '0.25rem' }}>{videoMetadata.title}</h3>
                </div>
                <span className="badge badge-purple" style={{ fontSize: '0.85rem' }}>
                  <Clock size={12} /> Duration: {videoMetadata.duration}s
                </span>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Description</h4>
                <p style={{ fontSize: '0.9rem' }}>{videoMetadata.description}</p>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', maxHeight: '160px', overflowY: 'auto' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Subtitles size={14} /> Transcript
                </h4>
                <pre style={{ fontSize: '0.825rem', fontFamily: 'monospace', color: '#a78bfa', whiteSpace: 'pre-wrap' }}>{videoMetadata.transcript}</pre>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-primary" onClick={() => setCurrentStep(2)}>
                  Proceed to Reaction Monitoring →
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* STAGE 2: Video & Webcam Reaction Monitoring */}
      {currentStep === 2 && (
        <section className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem' }}>Step 2: Visual Reaction Sampling</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Webcam reaction frames sample automatically (max 20 frames) synchronized with video playback.
              </p>
            </div>
            <span className="badge badge-amber">
              <Camera size={12} /> Sampled Frames: {sampledFrames.length} / 20
            </span>
          </div>

          {/* Symmetrical Dual 16:9 Viewports Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            {/* YouTube Player (Left 16:9 Viewport) */}
            <div className="glass-card" style={{ padding: '0.35rem', aspectRatio: '16/9', overflow: 'hidden', background: '#000', borderRadius: 'var(--radius-md)' }}>
              {videoMetadata?.videoId ? (
                <iframe
                  id="youtube-player-iframe"
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${videoMetadata.videoId}?enablejsapi=1`}
                  title={videoMetadata.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ borderRadius: 'var(--radius-sm)' }}
                ></iframe>
              ) : (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <Video size={48} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Please enter a YouTube video URL in Step 1 first.</p>
                </div>
              )}
            </div>

            {/* Webcam Live Monitor (Right 16:9 Viewport) */}
            <div className="glass-card" style={{ padding: '0.35rem', aspectRatio: '16/9', overflow: 'hidden', background: '#000', borderRadius: 'var(--radius-md)' }}>
              <WebcamSampler 
                isMonitoring={isMonitoring}
                videoDuration={videoMetadata?.duration || 180}
                sampledFrames={sampledFrames}
                setSampledFrames={setSampledFrames}
              />
            </div>
          </div>

          {/* Controls Bar & Captured Frames Strip */}
          <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(11, 15, 25, 0.6)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button 
                  className={`btn ${isMonitoring ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={handleToggleMonitoring}
                >
                  {isMonitoring ? <Pause size={16} /> : <Play size={16} />}
                  {isMonitoring ? 'Pause Watching & Sampling' : 'Start Watching & Sampling'}
                </button>

                {sampledFrames.length > 0 && (
                  <button 
                    className="btn btn-secondary" 
                    title="Clear captured frames"
                    onClick={() => setSampledFrames([])}
                  >
                    Clear Frames ({sampledFrames.length})
                  </button>
                )}
              </div>

              <button 
                className="btn btn-primary"
                onClick={handleStartInterview}
              >
                Complete Video & Start Interview →
              </button>
            </div>

            {/* Captured Frames Thumbnail Strip */}
            {sampledFrames.length > 0 && (
              <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Captured Reaction Timeline ({sampledFrames.length}/20 max):
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.4rem' }}>
                  {sampledFrames.map((frame, idx) => (
                    <div key={frame.id} style={{ flexShrink: 0, width: '70px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-color)', position: 'relative', background: '#000' }}>
                      <img src={frame.dataUrl} alt={`Frame ${idx + 1}`} style={{ width: '100%', height: '48px', objectFit: 'cover', transform: 'scaleX(-1)' }} />
                      <span style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.8)', color: '#fff', fontSize: '0.625rem', textAlign: 'center', fontFamily: 'monospace' }}>
                        {frame.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* STAGE 3: Chatbot Interview */}
      {currentStep === 3 && (
        <section className="glass-card" style={{ padding: '1.5rem', minHeight: '520px' }}>
          <Chatbot 
            videoMetadata={videoMetadata}
            visualEvaluation={visualEvaluation}
            onEndChat={handleEndChatAndGenerateReport}
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
          />
        </section>
      )}

      {/* STAGE 4: Synthesis Summary Report */}
      {currentStep === 4 && (
        <section className="glass-card" style={{ padding: '1.75rem' }}>
          <ReportView 
            reportText={reportText}
            isGenerating={isGeneratingReport}
            videoMetadata={videoMetadata}
            visualEvaluation={visualEvaluation}
            chatHistory={chatHistory}
            sampledFramesCount={sampledFrames.length}
            onRestart={() => {
              setCurrentStep(1)
              setSampledFrames([])
              setChatHistory([])
              setVisualEvaluation('')
              setReportText('')
            }}
          />
        </section>
      )}
    </div>
  )
}
