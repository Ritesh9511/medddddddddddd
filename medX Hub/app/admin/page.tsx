'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AdminPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  
  const [years, setYears] = useState<any[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [topics, setTopics] = useState<any[]>([])

  // Form states
  const [formType, setFormType] = useState<'Subject' | 'Topic' | 'Content'>('Subject')
  const [formData, setFormData] = useState({
    year_id: '',
    subject_id: '',
    topic_id: '',
    name: '',
    description: '',
    type: 'video', 
    link: ''       
  })

  useEffect(() => {
    checkAdminRole()
    fetchData()
  }, [])

  const checkAdminRole = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/')
      return
    }
    const { data: user } = await supabase.auth.getUser()
    const role = user?.user?.user_metadata?.role || 'admin'
    
    if (role === 'admin') {
      setIsAdmin(true)
    } else {
      alert("Unauthorized Access. Admin only.")
      router.push('/dashboard')
    }
  }

  const fetchData = async () => {
    setLoading(true)
    const { data: y } = await supabase.from('years').select('*').order('ordering_index')
    const { data: s } = await supabase.from('subjects').select('*')
    const { data: t } = await supabase.from('topics').select('*')
    
    // Prevent overriding with mock if we don't naturally have data, but provide defaults for demo
    setYears(y || [{id: 'y1', name: '1st Year BAMS'}])
    setSubjects(s || [])
    setTopics(t || [])
    
    if (y && y.length > 0 && !formData.year_id) {
       setFormData(f => ({...f, year_id: y[0].id}))
    }
    setLoading(false)
  }

  const handleDelete = async (table: string, id: string) => {
    if (!confirm(`Are you sure you want to delete this ${table}? This will cascade and delete all associated child data.`)) return;
    
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) {
       alert("Error deleting record: " + error.message)
    } else {
       fetchData() // Refresh records
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (formType === 'Subject') {
        const { error } = await supabase.from('subjects').insert({
          year_id: formData.year_id, name: formData.name, description: formData.description
        })
        if (error) throw error;
        alert("Subject Created!")
      } else if (formType === 'Topic') {
        const { error } = await supabase.from('topics').insert({
          subject_id: formData.subject_id, name: formData.name, description: formData.description
        })
        if (error) throw error;
        alert("Topic Created!")
      } else if (formType === 'Content') {
        const { error } = await supabase.from('contents').insert({
          topic_id: formData.topic_id, type: formData.type, title: formData.name, description: formData.description, link: formData.link
        })
        if (error) throw error;
        alert("Content Linked!")
      }
      
      setFormData({...formData, name: '', description: '', link: ''})
      fetchData()
    } catch (err: any) {
      alert("Database Verification Failed: Make sure Supabase tables exist. Error: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  // Cascading dropdown filters
  const filteredSubjects = subjects.filter(s => formType === 'Subject' ? true : s.year_id === formData.year_id || !formData.year_id)
  const filteredTopics = topics.filter(t => t.subject_id === formData.subject_id)

  if (loading) return <div style={{padding: '3rem', textAlign: 'center'}}>Syncing with Database...</div>
  if (!isAdmin) return null

  return (
    <div className="dashboard-container">
      <div className="admin-header view-area" style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem'}}>
        <h2>Admin Management Panel</h2>
        <button onClick={() => router.push('/dashboard')} className="btn-primary" style={{background: '#6c757d'}}>View Dashboard</button>
      </div>

      <div className="view-area" style={{background: 'var(--card-bg)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '2rem'}}>
        <div className="tabs" style={{marginBottom: '2rem', borderBottom: '1px solid #ddd', paddingBottom: '0.5rem'}}>
          <button className={`tab ${formType === 'Subject' ? 'active' : ''}`} onClick={() => setFormType('Subject')}>Subjects</button>
          <button className={`tab ${formType === 'Topic' ? 'active' : ''}`} onClick={() => setFormType('Topic')}>Topics</button>
          <button className={`tab ${formType === 'Content' ? 'active' : ''}`} onClick={() => setFormType('Content')}>Content Entries</button>
        </div>

        <form onSubmit={handleSubmit} style={{maxWidth: '600px'}}>
          <div className="input-group">
            <label>{formType === 'Content' ? 'Content Title' : formType + ' Name'}</label>
            <input required type="text" placeholder={`Enter ${formType.toLowerCase()} title`} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>

          {(formType === 'Subject' || formType === 'Topic' || formType === 'Content') && (
            <div className="input-group">
              <label>Mapping: Year (Required)</label>
              <select required value={formData.year_id} onChange={e => setFormData({...formData, year_id: e.target.value, subject_id: '', topic_id: ''})}>
                <option value="" disabled>Select Year</option>
                {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
              </select>
            </div>
          )}

          {(formType === 'Topic' || formType === 'Content') && (
            <div className="input-group">
              <label>Mapping: Subject (Linked to Year)</label>
              <select required value={formData.subject_id} onChange={e => setFormData({...formData, subject_id: e.target.value, topic_id: ''})} disabled={!formData.year_id}>
                <option value="" disabled>Select Subject</option>
                {filteredSubjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}

          {formType === 'Content' && (
             <>
              <div className="input-group">
                <label>Mapping: Topic (Linked to Subject)</label>
                <select required value={formData.topic_id} onChange={e => setFormData({...formData, topic_id: e.target.value})} disabled={!formData.subject_id}>
                  <option value="" disabled>Select Topic</option>
                  {filteredTopics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              
              <div className="input-group">
                <label>Media Format Payload</label>
                <select required value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option value="video">Video URL (Bunny Stream iframe, YouTube, GDrive)</option>
                  <option value="audio">Audio Link (.mp3, .wav)</option>
                  <option value="pdf">Notes PDF URL</option>
                  <option value="pyq">PYQ PDF URL</option>
                  <option value="shortnotes">Short Notes Document URL</option>
                  <option value="image">Image Display URL</option>
                </select>
              </div>
              <div className="input-group">
                <label>File URL</label>
                <input required type="url" placeholder="https://" value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} />
              </div>
             </>
          )}

          <div className="input-group">
            <label>Optional Context / Description</label>
            <textarea rows={2} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
          </div>

          <button type="submit" className="btn-primary" style={{marginTop: '0.5rem', background: '#28a745'}}>+ Add New {formType}</button>
        </form>
      </div>

      {/* Delete and Admin functionality list! */}
      <div className="view-area admin-list">
        <h3 style={{padding: '1rem', background: '#f8f9fa', borderBottom: '1px solid var(--border-color)', margin: 0}}>Current Published {formType}s</h3>
        {formType === 'Subject' && subjects.map(s => (
            <div key={s.id} className="admin-list-item">
               <span><strong>{s.name}</strong> 
               <small style={{marginLeft: '1rem', color: '#888'}}>Year Ref: {years.find(y=>y.id===s.year_id)?.name}</small></span> 
               <button onClick={() => handleDelete('subjects', s.id)} className="btn-primary" style={{background: '#dc3545', width: 'auto', padding: '0.4rem 1rem'}}>Delete</button>
            </div>
        ))}
        {formType === 'Topic' && topics.map(t => (
            <div key={t.id} className="admin-list-item">
               <span><strong>{t.name}</strong> 
               <small style={{marginLeft: '1rem', color: '#888'}}>Subj. Ref: {subjects.find(s=>s.id===t.subject_id)?.name}</small></span> 
               <button onClick={() => handleDelete('topics', t.id)} className="btn-primary" style={{background: '#dc3545', width: 'auto', padding: '0.4rem 1rem'}}>Delete</button>
            </div>
        ))}
        {formType === 'Content' && <div className="admin-list-item"><span style={{color: '#888'}}>Content nodes are too abundant to list here. Run specific query in Supabase.</span></div>}
      </div>
    </div>
  )
}
