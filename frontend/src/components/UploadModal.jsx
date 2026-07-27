import { useState, useRef } from 'react'

const overlay = {
  position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
  background: 'rgba(0,0,0,0.5)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 1000,
}

const modal = {
  background: '#fff', borderRadius: '12px',
  width: '480px', maxWidth: '90vw',
  padding: '24px',
}

const dropzone = {
  border: '2px dashed #d9d9d9',
  borderRadius: '8px',
  padding: '40px',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'border-color 0.2s, background 0.2s',
}

const dropzoneActive = {
  border: '2px dashed var(--accent)',
  borderRadius: '8px',
  padding: '40px',
  textAlign: 'center',
  cursor: 'pointer',
  background: 'rgba(22,119,255,0.05)',
}

export default function UploadModal({ onClose }) {
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [done, setDone] = useState('')
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith('.md')) {
      setError('仅支持 .md 文件')
      return
    }
    setError('')
    setUploading(true)
    setDone('')

    const form = new FormData()
    form.append('file', file)

    try {
      const res = await fetch('/upload', { method: 'POST', body: form })
      const data = await res.json()
      if (res.ok) {
        setDone(`${file.name} 已保存，正在后台导入...`)
      } else {
        setError(data.detail || '上传失败')
      }
    } catch {
      setError('请求失败，请确认后端已启动')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div style={overlay} onClick={onClose}>
      <div style={modal} onClick={e => e.stopPropagation()}>
        <h3 style={{ marginBottom: '16px', fontSize: '16px' }}>📄 上传文档</h3>

        <div
          style={dragOver ? dropzoneActive : dropzone}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".md"
            hidden
            onChange={e => handleFile(e.target.files[0])}
          />
          <div style={{ fontSize: '36px', marginBottom: '8px' }}>📤</div>
          <div style={{ fontSize: '14px', color: '#666' }}>
            {dragOver ? '松开以上传' : '拖拽 .md 文件到此处，或点击选择'}
          </div>
        </div>

        {uploading && <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--accent)' }}>⏳ 正在导入...</p>}
        {done && <p style={{ marginTop: '12px', fontSize: '13px', color: '#52c41a' }}>✅ {done}</p>}
        {error && <p style={{ marginTop: '12px', fontSize: '13px', color: '#ff4d4f' }}>❌ {error}</p>}

        <button
          onClick={onClose}
          style={{
            marginTop: '16px', width: '100%', padding: '8px',
            background: '#f5f5f5', border: '1px solid var(--border)',
            borderRadius: '6px', cursor: 'pointer', fontSize: '14px'
          }}
        >
          关闭
        </button>
      </div>
    </div>
  )
}
