import { useState, useEffect } from 'react'

const styles = {
  sidebar: {
    width: 'var(--sidebar-w)',
    background: '#1a1a2e',
    color: '#ccc',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
  },
  header: {
    padding: '20px',
    borderBottom: '1px solid #2a2a3e',
  },
  title: {
    color: '#fff',
    fontSize: '18px',
    fontWeight: 600,
    margin: 0,
  },
  subtitle: {
    fontSize: '12px',
    color: '#888',
    marginTop: '4px',
  },
  section: {
    padding: '12px 16px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  uploadBtn: {
    margin: '8px 16px',
    padding: '8px',
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  docItem: {
    padding: '8px 16px',
    fontSize: '13px',
    cursor: 'pointer',
    color: '#aaa',
    borderLeft: '3px solid transparent',
  },
  docItemHover: {
    background: 'rgba(255,255,255,0.05)',
    borderLeft: '3px solid var(--accent)',
    color: '#ddd',
  },
  scrollArea: {
    flex: 1,
    overflowY: 'auto',
  },
  empty: {
    padding: '16px',
    fontSize: '12px',
    color: '#666',
    textAlign: 'center',
  }
}

export default function Sidebar({ onUploadClick }) {
  const [docs, setDocs] = useState([])
  const [hoverIdx, setHoverIdx] = useState(-1)

  useEffect(() => {
    fetch('/documents')
      .then(r => r.json())
      .then(d => setDocs(d.documents || []))
      .catch(() => {})
  }, [])

  return (
    <div style={styles.sidebar}>
      <div style={styles.header}>
        <h1 style={styles.title}>📚 知识库</h1>
        <div style={styles.subtitle}>v2.0</div>
      </div>

      <div style={styles.section}>文档</div>
      <button style={styles.uploadBtn} onClick={onUploadClick}>
        + 上传文档
      </button>

      <div style={styles.scrollArea}>
        {docs.length === 0 && <div style={styles.empty}>暂无文档</div>}
        {docs.map((d, i) => (
          <div
            key={i}
            style={i === hoverIdx ? { ...styles.docItem, ...styles.docItemHover } : styles.docItem}
            onMouseEnter={() => setHoverIdx(i)}
            onMouseLeave={() => setHoverIdx(-1)}
          >
            📄 {d}
          </div>
        ))}
      </div>
    </div>
  )
}
