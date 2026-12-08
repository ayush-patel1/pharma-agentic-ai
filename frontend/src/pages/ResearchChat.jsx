import UiIcon from '../components/UiIcon'
import { useState, useEffect, useRef } from 'react'
import './ResearchChat.css'

const configuredApiBase = import.meta.env.VITE_API_URL || '/api'
const trimmedApiBase = configuredApiBase.replace(/\/+$/, '')
const API_BASE = trimmedApiBase.endsWith('/api') ? trimmedApiBase : `${trimmedApiBase}/api`

function renderInlineMarkdown(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return parts.map((p,i) => p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2,-2)}</strong> : p.startsWith('*') && p.endsWith('*') ? <em key={i}>{p.slice(1,-1)}</em> : p.startsWith('`') && p.endsWith('`') ? <code key={i}>{p.slice(1,-1)}</code> : p)
}
function renderMessageContent(content) {
  const blocks = String(content || '').split(/\n\n+/);
  return blocks.map((block,i) => { const t=block.trim(); if(!t) return null; const lines=t.split(/\n/);
    if(lines.length>1 && lines[0].includes('|') && /^\|?\s*:?-{3,}/.test(lines[1])) { const cells=r=>r.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(x=>x.trim()); return <div className='markdown-table-wrap' key={i}><table className='markdown-table'><thead><tr>{cells(lines[0]).map((h,j)=><th key={j}>{renderInlineMarkdown(h)}</th>)}</tr></thead><tbody>{lines.slice(2).filter(r=>r.includes('|')).map((r,k)=><tr key={k}>{cells(r).map((v,j)=><td key={j}>{renderInlineMarkdown(v)}</td>)}</tr>)}</tbody></table></div> }
    if(/^#{1,6}\s/.test(t)) return <h3 key={i}>{renderInlineMarkdown(t.replace(/^#{1,6}\s/,''))}</h3>;
    if(/^[-*]\s/m.test(t)) return <ul key={i}>{lines.map((line,j)=>/^[-*]\s/.test(line)?<li key={j}>{renderInlineMarkdown(line.replace(/^[-*]\s/,''))}</li>:null)}</ul>;
    if(/^\d+[.)]\s/m.test(t)) return <ol key={i}>{lines.map((line,j)=>/^\d+[.)]\s/.test(line)?<li key={j}>{renderInlineMarkdown(line.replace(/^\d+[.)]\s/,''))}</li>:null)}</ol>;
    if(/^>/.test(t)) return <blockquote key={i}>{renderInlineMarkdown(t.replace(/^>\s?/gm,''))}</blockquote>;
    if(/^```/.test(t)) return <pre key={i}><code>{t.replace(/^```[^\n]*\n?/, '').replace(/```$/,'')}</code></pre>;
    if(/^---+$/.test(t)) return <hr key={i}/>;
    return <p key={i}>{renderInlineMarkdown(t.replace(/\n/g,' '))}</p>; });
}

export default function ResearchChat() {
  const [sessions, setSessions] = useState([])
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [inputPrompt, setInputPrompt] = useState('')
  const [attachedPdf, setAttachedPdf] = useState(null)
  const [sending, setSending] = useState(false)
  const [pdfStatus, setPdfStatus] = useState('')
  const [selectedCitation, setSelectedCitation] = useState(null)
  const [followUps, setFollowUps] = useState([])
  const messagesEndRef = useRef(null)
  const sessionIdRef = useRef(null)
  const [sessionReady, setSessionReady] = useState(false)
  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState('default')
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')

  useEffect(() => {
    loadSessions()
  }, [])

  useEffect(() => {
    if (activeSessionId) {
      loadMessages(activeSessionId)
    }
  }, [activeSessionId])

  useEffect(() => {
    const scroller = messagesEndRef.current?.parentElement
    if (scroller) scroller.scrollTop = scroller.scrollHeight
  }, [messages, sending])

  const loadProjects = async () => {
    try {
      const res = await fetch(`${API_BASE}/projects`)
      if (res.ok) setProjects(await res.json())
    } catch (err) { console.warn('Error loading projects:', err) }
  }

  const createProjectForChat = async (e) => {
    e.preventDefault()
    if (!newProjectName.trim()) return
    try {
      const res = await fetch(`${API_BASE}/projects`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newProjectName.trim(), description: 'Created from Research Chat' }) })
      if (!res.ok) throw new Error('Project creation failed')
      const project = await res.json()
      setProjects(prev => [...prev, project])
      setSelectedProjectId(project.id)
      setNewProjectName('')
      setShowProjectForm(false)
      await createNewSession('New research conversation', project.id)
    } catch (err) { console.warn(err); alert('Could not create project. Please try again.') }
  }

  const loadSessions = async () => {
    try {
      const res = await fetch(`${API_BASE}/chat/sessions`)
      if (res.ok) {
        const data = await res.json()
        setSessions(data)
        if (data.length > 0 && data[0]?.id) {
          sessionIdRef.current = data[0].id
          setActiveSessionId(data[0].id)
          setSessionReady(true)
          return
        }
      }
    } catch (err) {
      console.warn('Error loading chat sessions:', err)
    }
    // Create first session if none exists
    await createNewSession('Metformin & Alzheimer Hypothesis Exploration')
  }

  const createNewSession = async (title = 'New Research Chat Session', projectId = selectedProjectId) => {
    setSessionReady(false)
    try {
      const res = await fetch(`${API_BASE}/chat/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, project_id: projectId })
      })
      if (res.ok) {
        const newSession = await res.json()
        setSessions(prev => [newSession, ...prev])
        sessionIdRef.current = newSession.id
        setActiveSessionId(newSession.id)
        setSessionReady(true)
        setMessages([
          {
            id: 'welcome-msg',
            role: 'assistant',
            content: `Hello! I am your **NeuroRepurpose AI Assistant**.\n\nI am grounded in the scientific literature and extracted claims in your research workspace. Ask me about molecular targets, conflicting evidence, study models, or trial protocols.`,
            citations: []
          }
        ])
      }
    } catch (err) {
      console.warn('Chat session creation failed:', err)
      sessionIdRef.current = null
      setActiveSessionId(null)
      setSessionReady(false)
      setMessages([
        {
          id: 'welcome-msg',
          role: 'assistant',
          content: `Hello! I am your **NeuroRepurpose AI Assistant**.\n\nI am grounded in your literature database and uploaded study PDFs. What would you like to investigate?`,
          citations: []
        }
      ])
    }
  }

  const loadMessages = async (sessionId) => {
    try {
      const res = await fetch(`${API_BASE}/chat/sessions/${sessionId}/messages`)
      if (res.ok) {
        const data = await res.json()
        if (data.length > 0) {
          setMessages(data)
          return
        }
      }
    } catch (err) {
      console.warn('Error loading messages:', err)
    }
    setMessages([
      {
        id: 'welcome-msg',
        role: 'assistant',
        content: `Hello! I am your **NeuroRepurpose AI Assistant**.\n\nI am grounded in your research corpus. Ask me to compare study models, inspect evidence passages, or identify unanswered research questions.`,
        citations: []
      }
    ])
  }

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputPrompt).trim()
    if ((!text && !attachedPdf) || sending) return

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: attachedPdf ? (text || `Attached PDF: ${attachedPdf.name}`) : text,
      created_at: new Date().toISOString()
    }
    setMessages(prev => [...prev, userMessage])
    setInputPrompt('')
    setSending(true)

    try {
      let sessionId = sessionIdRef.current || activeSessionId
      if (!sessionId) {
        const sessionRes = await fetch(`${API_BASE}/chat/sessions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Research Chat Session', project_id: selectedProjectId })
        })
        if (!sessionRes.ok) throw new Error(`Session creation failed (${sessionRes.status})`)
        const created = await sessionRes.json()
        sessionId = created?.id
        if (!sessionId) throw new Error('Session response did not include an ID')
        sessionIdRef.current = sessionId
        setActiveSessionId(sessionId)
        setSessions(prev => [created, ...prev])
      }
      if (!sessionId || sessionId === 'null' || sessionId === 'undefined') throw new Error('No valid chat session ID')
      let res
      if (attachedPdf) {
        const { extractPdfText } = await import('../lib/pdfText')
        const extracted = await extractPdfText(attachedPdf, { maxPages: 30, maxChars: 12000, onProgress: setPdfStatus })
        const formData = new FormData()
        formData.append('content', text || 'Please analyze the attached PDF.')
        formData.append('document_name', attachedPdf.name)
        formData.append('extracted_text', extracted.text)
        setPdfStatus('Sending extracted text…')
        res = await fetch(`${API_BASE}/chat/sessions/${sessionId}/messages/upload`, { method: 'POST', body: formData })
      } else {
        res = await fetch(`${API_BASE}/chat/sessions/${sessionId}/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: text }) })
      }

      if (res.ok) {
        const assistantData = await res.json()
        setMessages(prev => [...prev, assistantData])
        setAttachedPdf(null)
        setFollowUps([])
      } else {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.detail || `Server returned ${res.status}`)
      }
    } catch (err) {
      console.warn('Chat API error, rendering local grounded response:', err)
      const assistantFallback = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        content: attachedPdf ? `PDF analysis could not complete: ${err.message || "Please retry."}` : "I couldn't connect to the research assistant just now. Please try sending your question again.",
        citations: []
      }
      setMessages(prev => [...prev, assistantFallback])
    } finally {
      setPdfStatus('')
      setSending(false)
    }
  }

  return (
    <div className="chat-page animate-fade-in">
      <div className="container chat-container">
        
        {/* Left Sidebar: Sessions */}
        <aside className="chat-sidebar glass-panel">
          <div className="sidebar-top-bar">
            <h4>Conversations</h4>
            <button 
              type="button" 
              className="btn btn-secondary btn-sm"
              onClick={() => createNewSession(`Research Session ${sessions.length + 1}`, selectedProjectId)}
            >
              + New
            </button>
          </div>

          <div className="sessions-list">
            {sessions.map(s => (
              <button
                key={s.id}
                type="button"
                className={`session-tab-btn ${activeSessionId === s.id ? 'active' : ''}`}
                onClick={() => setActiveSessionId(s.id)}
              >
                <span className="session-icon"><UiIcon name="chat" size={17}/></span>
                <span className="session-title-text">{s.title}</span>
              </button>
            ))}
          </div>

          <div className="sidebar-footer-info">
            <span className="badge-pill green">Grounded RAG Mode</span>
            <p>Answers strictly cite retrieved publications and verified claims.</p>
          </div>
        </aside>

        {/* Main Chat Interface */}
        <div className="chat-main-card glass-panel">
          <div className="chat-header-bar">
            <div>
              <h3>Biomedical Research Intelligence Assistant</h3>
              <p>Grounded strictly in peer-reviewed PubMed publications and uploaded clinical PDFs.</p>
            </div>
            <div className="corpus-tag">
              <span className="corpus-dot"></span>
              Corpus: Active Research Workspace
            </div>
          </div>

          {/* Message Stream */}
          <div className="chat-messages-scroll">
            {messages.length === 0 && !sending && <div className="chat-empty-state"><span><UiIcon name="atom" size={30}/></span><h3>Start with a research question</h3><p>{sessionReady ? "Ask about the active evidence corpus, compare study findings, or upload a research PDF." : "Connecting to the research workspace. If this persists, use New to start another conversation."}</p></div>}
            {messages.map((msg, i) => (
              <div key={msg.id || i} className={`chat-message-row ${msg.role}`}>
                <div className="message-avatar">
                  <UiIcon name={msg.role === 'assistant' ? 'atom' : 'user'} size={19}/>
                </div>
                <div className="message-bubble">
                  <div className="message-role-name">
                    {msg.role === 'assistant' ? 'NeuroRepurpose AI' : 'Researcher'}
                  </div>
                  <div className="message-content-text">
                    {renderMessageContent(msg.content)}
                  </div>

                  {/* Citation Pills */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="message-citations-block">
                      <span className="citations-label">Source Citations:</span>
                      <div className="citations-pills-row">
                        {msg.citations.map((c, cIdx) => (
                          <button
                            key={cIdx}
                            type="button"
                            className="citation-pill-btn"
                            onClick={() => setSelectedCitation(c)}
                          >
                            <span className="cit-ref">[{c.ref_id}]</span>
                            <span className="cit-pmid">PMID {c.source_id}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="chat-message-row assistant">
                <div className="message-avatar"><UiIcon name="atom" size={19}/></div>
                <div className="message-bubble thinking">
                  <span className="premium-spinner" />
                  <span>Synthesizing evidence across active research corpus...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form className="chat-input-bar" onSubmit={(e) => { e.preventDefault(); handleSendMessage() }}>
            <div className="chat-upload-controls">
              {pdfStatus && <span role="status" className="pdf-processing-status">{pdfStatus}</span>}
              <label className="pdf-upload-btn" title="Attach a PDF"><UiIcon name="file" size={16}/> Upload PDF
                <input type="file" accept="application/pdf,.pdf" hidden onChange={e => { const file=e.target.files?.[0]; if(file && file.size > 15*1024*1024) { alert('PDF must be 15 MB or smaller'); e.target.value=''; return; } if(file && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) { alert('Please select a PDF file'); e.target.value=''; return; } setAttachedPdf(file || null); e.target.value=''; }} disabled={sending || !sessionReady}/>
              </label>
              {attachedPdf && <div className="pdf-file-chip"><span><UiIcon name="file" size={15}/> {attachedPdf.name}</span><button type="button" onClick={() => setAttachedPdf(null)} aria-label="Remove attachment">×</button></div>}
            </div>
            <input type="text" placeholder="Ask a scientific question, compare findings, or verify a hypothesis..." value={inputPrompt} onChange={e => setInputPrompt(e.target.value)} disabled={sending || !sessionReady}/>
            <button type="submit" className="btn btn-primary" disabled={sending || (!inputPrompt.trim() && !attachedPdf) || !sessionReady}>Send ↵</button>
          </form>
        </div>

        {/* Citation Inspection Drawer Modal */}
        {selectedCitation && (
          <div className="modal-backdrop" onClick={() => setSelectedCitation(null)}>
            <div className="citation-modal glass-panel" onClick={e => e.stopPropagation()}>
              <div className="citation-modal-header">
                <span className="badge-pill green">[{selectedCitation.ref_id}] Source Evidence Card</span>
                <button type="button" className="close-btn" onClick={() => setSelectedCitation(null)}>✕</button>
              </div>
              <h4>{selectedCitation.title}</h4>
              <p className="cit-meta-line">
                <strong>Source Identifier:</strong> PMID {selectedCitation.source_id}
              </p>
              <div className="verbatim-passage-block">
                <h5>VERBATIM QUOTED PASSAGE:</h5>
                <blockquote className="passage-quote">
                  "{selectedCitation.passage}"
                </blockquote>
              </div>
              {selectedCitation.link && (
                <div className="modal-actions">
                  <a 
                    href={selectedCitation.link} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="btn btn-primary btn-sm"
                  >
                    Open PubMed Publication ↗
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
