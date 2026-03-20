'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import ContentRenderer from '@/components/ContentRenderer'

import ProtectedRoute from '@/components/ProtectedRoute'
import { useAuth } from '@/context/AuthContext'

type EntityLevel = 'Year' | 'Subject' | 'Topic' | 'Content'

interface PathNode {
  id: string;
  name: string;
}

export default function DashboardPage() {
  const router = useRouter()
  const { logout, user } = useAuth()
  const [loading, setLoading] = useState(true)
  
  const [level, setLevel] = useState<EntityLevel>('Year')
  const [path, setPath] = useState<PathNode[]>([])
  
  const [items, setItems] = useState<any[]>([])
  const [contents, setContents] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('video')
  
  const [searchQuery, setSearchQuery] = useState('')

  const AVAILABLE_TABS = [
    { id: 'video', label: 'Video' },
    { id: 'audio', label: 'Audio' },
    { id: 'pdf', label: 'Notes (PDF)' },
    { id: 'pyq', label: 'PYQ' },
    { id: 'shortnotes', label: 'Short Notes' },
    { id: 'image', label: 'Images' }
  ]

  useEffect(() => {
    fetchYears()
  }, [])

  const fetchYears = async () => {
    setLoading(true)
    const { data } = await supabase.from('years').select('*').order('ordering_index')
    setItems(data?.length ? data : [
      { id: 'y1', name: '1st Year BAMS' },
      { id: 'y2', name: '2nd Year BAMS' },
      { id: 'y3', name: '3rd Year BAMS' },
      { id: 'y4', name: 'Final Year BAMS' }
    ])
    setLevel('Year')
    setPath([])
    setLoading(false)
  }

  // Explicit targetLevel argument fixes the React asynchronous stale state bug
  const navigateForward = async (id: string, name: string, currentLevel: EntityLevel = level, historyPath: PathNode[] = path) => {
    setLoading(true)
    const newPath = [...historyPath, { id, name }]
    setPath(newPath)
    setSearchQuery('')

    if (currentLevel === 'Year') {
      const { data } = await supabase.from('subjects').select('*').eq('year_id', id)
      setItems(data || [])
      setLevel('Subject')
    } 
    else if (currentLevel === 'Subject') {
      const { data } = await supabase.from('topics').select('*').eq('subject_id', id)
      setItems(data || [])
      setLevel('Topic')
    }
    else if (currentLevel === 'Topic') {
      const { data } = await supabase.from('contents').select('*').eq('topic_id', id)
      const contentList = data || []
      
      setContents(contentList)
      if (contentList.length > 0) {
        setActiveTab(contentList[0].type)
      } else {
        setActiveTab('video')
      }
      setLevel('Content')
    }
    setLoading(false)
  }

  const navigateBreadcrumb = (index: number) => {
    // If clicking home
    if (index === -1) {
      fetchYears()
      return
    }
    
    // Evaluate the target node we want to jump to
    const target = path[index]
    const newPath = path.slice(0, index) // Cut the path right before the target
    
    // Determine the level the target is supposed to act on (e.g., Year node clicks should fetch Subjects again)
    const targetLevelMap: EntityLevel[] = ['Year', 'Subject', 'Topic']
    const executeLevel = targetLevelMap[index]
    
    // Pass everything dynamically avoiding stale closure variables
    navigateForward(target.id, target.name, executeLevel, newPath)
  }

  const handleLogout = async () => {
    logout()
  }

  const filteredItems = items.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <ProtectedRoute>
    <div className="dashboard-container">
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
        <h2 style={{color: 'var(--primary-color)'}}>Student Dashboard</h2>
        <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
          <span style={{color: '#666', fontSize: '0.9rem'}}>Welcome, {(user as any)?.name || 'Student'}</span>
          <button onClick={handleLogout} style={{background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', padding: '0.6rem 1.2rem', cursor: 'pointer', fontWeight: 'bold'}}>Logout</button>
        </div>
      </div>

      <div className="breadcrumbs">
        <span className="breadcrumb-link" onClick={() => navigateBreadcrumb(-1)}>Home</span>
        {path.map((p, index) => (
          <span key={p.id}>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-link" onClick={() => navigateBreadcrumb(index)}>{p.name}</span>
          </span>
        ))}
        {path.length > 0 && <span className="breadcrumb-separator">/</span>}
        <span className="breadcrumb-active">{level} Selection</span>
      </div>

      <div className="content-area view-area">
        {loading ? (
          <div style={{textAlign: 'center', padding: '3rem', color: '#666', fontSize: '1.2rem', animation: 'fadeIn 1s infinite alternate'}}>Fetching data...</div>
        ) : level !== 'Content' ? (
          <div>
            <div style={{display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem'}}>
              <h3 style={{color: 'var(--primary-color)', margin: 0}}>Select a {level}</h3>
              {level !== 'Year' && (
                <input 
                  type="search" 
                  placeholder={`Search ${level}s...`}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', width: '100%', maxWidth: '300px'}}
                />
              )}
            </div>

            {items.length === 0 ? (
              <div style={{textAlign: 'center', padding: '4rem 0', color: '#999'}}>No {level}s configured yet.</div>
            ) : filteredItems.length === 0 ? (
              <div style={{textAlign: 'center', padding: '2rem 0', color: '#999'}}>No matches found for "{searchQuery}".</div>
            ) : (
              <div className="item-grid">
                {filteredItems.map((item) => (
                  <div key={item.id} className="item-card" onClick={() => navigateForward(item.id, item.name)}>
                    <h3>{item.name}</h3>
                    {item.description && <p>{item.description}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="tabs">
              {AVAILABLE_TABS.map(tab => {
                const hasContent = contents.some(c => c.type === tab.id)
                return (
                  <button 
                    key={tab.id}
                    className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                    disabled={!hasContent}
                    style={{opacity: hasContent ? 1 : 0.5}}
                    title={hasContent ? '' : 'No content uploaded yet'}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div className="media-container view-area">
              {contents.filter(c => c.type === activeTab).length === 0 ? (
                <div style={{textAlign: 'center', padding: '3rem', color: '#888'}}>
                  No content available for {AVAILABLE_TABS.find(t=>t.id === activeTab)?.label} in this topic.
                </div>
              ) : (
                contents.filter(c => c.type === activeTab).map((contentItem, idx) => (
                  <div key={idx} style={{marginBottom: '3rem', borderBottom: '1px solid #eee', paddingBottom: '2rem'}}>
                    <h4 style={{marginBottom: '0.5rem', color: 'var(--text-color)', fontSize: '1.2rem'}}>{contentItem.title}</h4>
                    {contentItem.description && <p style={{marginBottom: '1rem', color: '#666', fontSize: '0.95rem'}}>{contentItem.description}</p>}
                    <ContentRenderer type={contentItem.type as any} link={contentItem.link} title={contentItem.title} />
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
    </ProtectedRoute>
  )
}
