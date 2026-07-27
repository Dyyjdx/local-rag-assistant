import { useState, useRef, useEffect } from 'react'

const styles = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--bg-chat)',
  },
  header: {
    padding: '16px 24px',
    background: '#fff',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  headerTitle: {
    fontSize: '16px',
    fontWeight: 600,
  },
  headerBadge: {
    fontSize: '11px',
    color: '#fff',
    background: '#52c41a',
    padding: '2px 8px',
    borderRadius: '10px',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  msgRow: {
    display: 'flex',
  },
  msgRowMe: {
    justifyContent: 'flex-end',
  },
  bubble: {
    maxWidth: '70%',
    padding: '10px 16px',
    borderRadius: '12px',
    fontSize: '15px',
    lineHeight: 1.6,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
  bubbleMe: {
    background: 'var(--bubble-me)',
    color: '#fff',
    borderBottomRightRadius: '4px',
  },
  bubbleAi: {
    background: 'var(--bubble-ai)',
    color: '#1a1a1a',
    borderBottomLeftRadius: '4px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
  },
  sourcesBox: {
    marginTop: '8px',
    padding: '8px 12px',
    background: '#f9f9f9',
    borderRadius: '8px',
    fontSize: '12px',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border)',
  },
  sourceItem: {
    cursor: 'pointer',
    padding: '4px 0',
    borderBottom: '1px solid #f0f0f0',
  },
  sourceItemLast: {
    cursor: 'pointer',
    padding: '4px 0',
  },
  sourceExcerpt: {
    marginTop: '4px',
    padding: '6px 8px',
    background: '#fff',
    borderRadius: '4px',
    fontSize: '12px',
    color: '#666',
    lineHeight: 1.5,
  },
  inputArea: {
    padding: '12px 24px',
    background: '#fff',
    borderTop: '1px solid var(--border)',
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    border: '1px solid #d9d9d9',
    borderRadius: '8px',
    fontSize: '15px',
    outline: 'none',
  },
  sendBtn: {
    padding: '10px 24px',
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    cursor: 'pointer',
  },
  sendBtnDisabled: {
    padding: '10px 24px',
    background: '#a0c4ff',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    cursor: 'not-allowed',
  },
  thinking: {
    color: '#999',
    fontStyle: 'italic',
    fontSize: '14px',
  },
}

export default function ChatArea() {
  const [messages, setMessages] = useState([
    { text: '你好！我是你的知识库助手。有什么问题尽管问 👋', sender: 'ai', sources: [] }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [expandedSources, setExpandedSources] = useState({})
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    inputRef.current?.focus()
  }, [loading])

  const send = async () => {
    const q = input.trim()
    if (!q || loading) return

    setMessages(prev => [...prev, { text: q, sender: 'me', sources: [] }])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      })
      const data = await res.json()
      setMessages(prev => [...prev, {
        text: data.answer,
        sender: 'ai',
        sources: data.sources || []
      }])
    } catch {
      setMessages(prev => [...prev, {
        text: '⚠️ 请求失败，请确认后端服务已启动',
        sender: 'ai',
        sources: []
      }])
    } finally {
      setLoading(false)
    }
  }

  const toggleSource = (msgIdx, srcIdx) => {
    setExpandedSources(prev => ({
      ...prev,
      [`${msgIdx}-${srcIdx}`]: !prev[`${msgIdx}-${srcIdx}`]
    }))
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.headerTitle}>💬 对话</span>
        <span style={styles.headerBadge}>RAG</span>
      </div>

      <div style={styles.messages}>
        {messages.map((msg, mi) => (
          <div key={mi}>
            <div style={{
              ...styles.msgRow,
              ...(msg.sender === 'me' ? styles.msgRowMe : {})
            }}>
              <div style={{
                ...styles.bubble,
                ...(msg.sender === 'me' ? styles.bubbleMe : styles.bubbleAi)
              }}>
                {msg.text}
              </div>
            </div>

            {msg.sender === 'ai' && msg.sources.length > 0 && (
              <div style={styles.sourcesBox}>
                <div style={{ fontWeight: 600, marginBottom: '4px', fontSize: '12px' }}>
                  📖 参考资料
                </div>
                {msg.sources.map((src, si) => (
                  <div key={si}>
                    <div
                      style={si === msg.sources.length - 1 ? styles.sourceItemLast : styles.sourceItem}
                      onClick={() => toggleSource(mi, si)}
                    >
                      <span style={{ color: 'var(--accent)' }}>
                        {expandedSources[`${mi}-${si}`] ? '▼' : '▶'}
                      </span>
                      {' '}来源 {si + 1}
                    </div>
                    {expandedSources[`${mi}-${si}`] && (
                      <div style={styles.sourceExcerpt}>{src}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={styles.msgRow}>
            <div style={{ ...styles.bubble, ...styles.bubbleAi, ...styles.thinking }}>
              思考中...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={styles.inputArea}>
        <input
          ref={inputRef}
          style={styles.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="输入你的问题..."
          disabled={loading}
        />
        <button
          style={loading ? styles.sendBtnDisabled : styles.sendBtn}
          onClick={send}
          disabled={loading}
        >
          {loading ? '发送中' : '发送'}
        </button>
      </div>
    </div>
  )
}
