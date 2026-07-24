import React, { useState, useEffect, useRef } from 'react'
import { Send, Bot, User, Sparkles, RefreshCw, FileText, CheckCircle2 } from 'lucide-react'
import { MODEL, generateInterviewResponse } from '../services/ai'

/**
 * Chatbot Component
 * Interactive post-video interviewer infused with video metadata and visual reaction evaluation.
 */
export default function Chatbot({ 
  videoMetadata, 
  visualEvaluation, 
  onEndChat,
  chatHistory,
  setChatHistory 
}) {
  const [inputText, setInputText] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const chatEndRef = useRef(null)

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory, isGenerating])

  // Initialize initial greeting if chat is empty
  useEffect(() => {
    async function initGreeting() {
      if (chatHistory.length === 0) {
        setIsGenerating(true)
        const initialGreeting = await generateInterviewResponse([], videoMetadata, visualEvaluation)
        setChatHistory([
          {
            id: Date.now(),
            sender: 'ai',
            text: initialGreeting,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ])
        setIsGenerating(false)
      }
    }
    initGreeting()
  }, [])

  // Handle user send message
  const handleSendMessage = async (e) => {
    e?.preventDefault()
    if (!inputText.trim() || isGenerating) return

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    const updatedHistory = [...chatHistory, userMsg]
    setChatHistory(updatedHistory)
    setInputText('')
    setIsGenerating(true)

    try {
      const aiReply = await generateInterviewResponse(updatedHistory, videoMetadata, visualEvaluation)
      setChatHistory(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: aiReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ])
    } catch (err) {
      console.error('Error sending message:', err)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bot size={20} className="text-gradient" /> Post-Video AI Interviewer
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            System prompt infused with video metadata & visual reaction evaluation
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="badge badge-purple">
            <Sparkles size={12} /> {MODEL}
          </span>

          <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={onEndChat}>
            <FileText size={15} /> End Chat & Generate Report
          </button>
        </div>
      </div>

      {/* Visual Evaluation Summary Box */}
      {visualEvaluation && (
        <div className="glass-card" style={{ padding: '0.75rem 1rem', background: 'rgba(139, 92, 246, 0.08)', borderColor: 'rgba(139, 92, 246, 0.25)', fontSize: '0.825rem' }}>
          <span style={{ color: 'var(--accent-purple)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.25rem' }}>
            <CheckCircle2 size={14} /> Visual Reaction Context Loaded
          </span>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', maxHeight: '60px', overflowY: 'auto' }}>
            {visualEvaluation}
          </p>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div 
        className="glass-card" 
        style={{ 
          flex: 1, 
          minHeight: '320px', 
          maxHeight: '450px', 
          overflowY: 'auto', 
          padding: '1rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '1rem',
          background: 'rgba(11, 15, 25, 0.7)'
        }}
      >
        {chatHistory.map((msg) => (
          <div 
            key={msg.id} 
            style={{ 
              display: 'flex', 
              gap: '0.75rem', 
              alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%'
            }}
          >
            {msg.sender === 'ai' && (
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#fff' }}>
                <Bot size={16} />
              </div>
            )}

            <div 
              style={{ 
                padding: '0.75rem 1rem', 
                borderRadius: 'var(--radius-md)', 
                background: msg.sender === 'user' ? 'var(--gradient-primary)' : 'rgba(255, 255, 255, 0.06)',
                color: '#fff',
                border: msg.sender === 'ai' ? '1px solid var(--border-color)' : 'none',
                fontSize: '0.9rem',
                lineHeight: '1.45'
              }}
            >
              <p>{msg.text}</p>
              <span style={{ display: 'block', fontSize: '0.675rem', color: 'rgba(255,255,255,0.5)', marginTop: '0.3rem', textAlign: 'right' }}>
                {msg.timestamp}
              </span>
            </div>

            {msg.sender === 'user' && (
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#fff' }}>
                <User size={16} />
              </div>
            )}
          </div>
        ))}

        {isGenerating && (
          <div style={{ display: 'flex', gap: '0.75rem', alignSelf: 'flex-start' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#fff' }}>
              <Bot size={16} />
            </div>
            <div className="glass-card" style={{ padding: '0.65rem 1rem', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <RefreshCw size={14} className="spin" /> {MODEL} is formulating response...
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="input-group">
        <input 
          type="text" 
          className="custom-input" 
          placeholder="Share your thoughts about the video or your reactions..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isGenerating}
        />
        <button type="submit" className="btn btn-primary" disabled={isGenerating || !inputText.trim()}>
          <Send size={16} /> Send
        </button>
      </form>
    </div>
  )
}
