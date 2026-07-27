import { useState } from 'react'
import Sidebar from './components/Sidebar'
import ChatArea from './components/ChatArea'
import UploadModal from './components/UploadModal'
import './App.css'

function App() {
  const [showUpload, setShowUpload] = useState(false)

  return (
    <div className="app-layout">
      <Sidebar onUploadClick={() => setShowUpload(true)} />
      <ChatArea />
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </div>
  )
}

export default App
