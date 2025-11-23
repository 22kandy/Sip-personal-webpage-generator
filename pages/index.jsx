import { useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, OrbitControls } from '@react-three/drei'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion, AnimatePresence } from 'framer-motion'

import { supabase } from '../lib/supabase'

// Remove all the mock functions - we'll use real Supabase calls instead

// Mock PDF parsing function
const mockParsePDF = (file) => {
  // MOCK: This would normally use OCR to extract data from PDF
  // For now, return standardized JSON structure immediately
  return {
    userId: "mock-user-12345",
    name: "Alexandria J. Chen",
    title: "Senior Product Manager | AI & SaaS",
    sections: [
      { id: 's1', type: 'summary', title: 'Summary', content: 'Visionary leader with 8+ years experience driving product innovation in AI and SaaS platforms. Proven track record of scaling products from concept to market leadership, with expertise in cross-functional team management and data-driven decision making.' },
      { id: 's2', type: 'experience', title: 'Experience', content: [
        { id: 'e1', company: 'Tech Innovate', role: 'Sr. Product Manager', dates: '2021-Present', desc: 'Led development of AI features that increased user engagement by 40%. Managed a team of 8 engineers and designers.' },
        { id: 'e2', company: 'Startup XYZ', role: 'Product Analyst', dates: '2018-2021', desc: 'Managed feature backlog and prioritized roadmap based on user feedback and business metrics. Increased conversion rate by 25%.' }
      ]},
      { id: 's3', type: 'education', title: 'Education', content: [
        { id: 'ed1', institution: 'Stanford University', degree: 'MBA' },
        { id: 'ed2', institution: 'MIT', degree: 'B.S. Computer Science' }
      ]},
      { id: 's4', type: 'skills', title: 'Key Skills', content: ['TypeScript', 'Tailwind CSS', 'AWS', 'Agile', 'MLOps', 'Product Strategy', 'User Research'] }
    ]
  }
}

// Particle Background Component for 3D Creative template
function ParticleBackground() {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])
  
  if (!mounted) return null
  
  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 1] }}>
        <Stars radius={300} depth={60} count={2000} factor={7} saturation={0} fade speed={1} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  )
}

// Sortable Section Item Component
function SortableSectionItem({ section, onEdit }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-lg shadow-md p-4 mb-3 cursor-move border-2 ${isDragging ? 'border-primary-500' : 'border-transparent'}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1">
          <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">{section.title}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {section.type === 'summary' && section.content.substring(0, 50) + '...'}
              {section.type === 'experience' && `${section.content.length} position(s)`}
              {section.type === 'education' && `${section.content.length} degree(s)`}
              {section.type === 'skills' && `${section.content.length} skill(s)`}
            </p>
          </div>
        </div>
        <button
          onClick={() => onEdit(section)}
          className="ml-2 px-3 py-1 text-sm bg-primary-500 text-white rounded hover:bg-primary-600 transition-colors"
        >
          Edit
        </button>
      </div>
    </div>
  )
}

// Template Preview Components
function MinimalistTemplate({ profileData, sectionOrder }) {
  const orderedSections = sectionOrder.map(id => profileData.sections.find(s => s.id === id)).filter(Boolean)
  
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-light text-gray-900 mb-2">{profileData.name}</h1>
          <p className="text-xl text-gray-600">{profileData.title}</p>
        </div>
        
        {orderedSections.map((section) => (
          <div key={section.id} className="mb-8">
            <h2 className="text-2xl font-light text-gray-800 mb-4 border-b border-gray-200 pb-2">{section.title}</h2>
            
            {section.type === 'summary' && (
              <p className="text-gray-700 leading-relaxed">{section.content}</p>
            )}
            
            {section.type === 'experience' && (
              <div className="space-y-6">
                {section.content.map((exp) => (
                  <div key={exp.id} className="border-l-2 border-gray-300 pl-4">
                    <h3 className="text-lg font-medium text-gray-900">{exp.role}</h3>
                    <p className="text-gray-600">{exp.company} • {exp.dates}</p>
                    <p className="text-gray-700 mt-2">{exp.desc}</p>
                  </div>
                ))}
              </div>
            )}
            
            {section.type === 'education' && (
              <div className="space-y-4">
                {section.content.map((edu) => (
                  <div key={edu.id} className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{edu.degree}</h3>
                      <p className="text-gray-600">{edu.institution}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {section.type === 'skills' && (
              <div className="flex flex-wrap gap-2">
                {section.content.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function ExecutiveTemplate({ profileData, sectionOrder }) {
  const orderedSections = sectionOrder.map(id => profileData.sections.find(s => s.id === id)).filter(Boolean)
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <div className="border-l-4 border-primary-600 pl-6">
            <h1 className="text-5xl font-bold text-gray-900 mb-3">{profileData.name}</h1>
            <p className="text-xl text-primary-600 font-semibold">{profileData.title}</p>
          </div>
        </div>
        
        {orderedSections.map((section) => (
          <div key={section.id} className="bg-white rounded-lg shadow-lg p-8 mb-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-primary-500">
              {section.title}
            </h2>
            
            {section.type === 'summary' && (
              <p className="text-gray-700 text-lg leading-relaxed">{section.content}</p>
            )}
            
            {section.type === 'experience' && (
              <div className="space-y-8">
                {section.content.map((exp) => (
                  <div key={exp.id} className="border-l-4 border-primary-500 pl-6">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{exp.role}</h3>
                        <p className="text-primary-600 font-semibold text-lg">{exp.company}</p>
                      </div>
                      <span className="text-gray-500 font-medium">{exp.dates}</span>
                    </div>
                    <p className="text-gray-700 mt-3">{exp.desc}</p>
                  </div>
                ))}
              </div>
            )}
            
            {section.type === 'education' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {section.content.map((edu) => (
                  <div key={edu.id} className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="text-lg font-bold text-gray-900">{edu.degree}</h3>
                    <p className="text-primary-600 font-semibold">{edu.institution}</p>
                  </div>
                ))}
              </div>
            )}
            
            {section.type === 'skills' && (
              <div className="flex flex-wrap gap-3">
                {section.content.map((skill, idx) => (
                  <span key={idx} className="px-4 py-2 bg-primary-100 text-primary-800 rounded-lg font-semibold">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function Creative3DTemplate({ profileData, sectionOrder }) {
  const orderedSections = sectionOrder.map(id => profileData.sections.find(s => s.id === id)).filter(Boolean)
  
  return (
    <div className="min-h-screen relative overflow-hidden">
      <ParticleBackground />
      <div className="relative z-10 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12 bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent mb-3">
              {profileData.name}
            </h1>
            <p className="text-xl text-gray-700 font-medium">{profileData.title}</p>
          </div>
          
          {orderedSections.map((section) => (
            <div key={section.id} className="mb-8 bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">{section.title}</h2>
              
              {section.type === 'summary' && (
                <p className="text-gray-700 text-lg leading-relaxed">{section.content}</p>
              )}
              
              {section.type === 'experience' && (
                <div className="space-y-6">
                  {section.content.map((exp) => (
                    <div key={exp.id} className="border-l-4 border-primary-500 pl-6">
                      <h3 className="text-xl font-bold text-gray-900">{exp.role}</h3>
                      <p className="text-primary-600 font-semibold">{exp.company} • {exp.dates}</p>
                      <p className="text-gray-700 mt-2">{exp.desc}</p>
                    </div>
                  ))}
                </div>
              )}
              
              {section.type === 'education' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.content.map((edu) => (
                    <div key={edu.id} className="bg-gradient-to-br from-primary-50 to-purple-50 p-4 rounded-lg">
                      <h3 className="text-lg font-bold text-gray-900">{edu.degree}</h3>
                      <p className="text-primary-600">{edu.institution}</p>
                    </div>
                  ))}
                </div>
              )}
              
              {section.type === 'skills' && (
                <div className="flex flex-wrap gap-3">
                  {section.content.map((skill, idx) => (
                    <span key={idx} className="px-4 py-2 bg-gradient-to-r from-primary-500 to-purple-500 text-white rounded-full font-semibold shadow-lg">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Main Component
export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [profileData, setProfileData] = useState(null)
  const [selectedTemplate, setSelectedTemplate] = useState('minimalist')
  const [sectionOrder, setSectionOrder] = useState([])
  const [editingSection, setEditingSection] = useState(null)
  const [publishedUrl, setPublishedUrl] = useState(null)
  const [isDragging, setIsDragging] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      if (isSignUp) {
        // Sign up new user
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
        if (data.user) {
          setIsAuthenticated(true)
          // Update profileData with the new user ID
          if (profileData) {
            setProfileData({ ...profileData, userId: data.user.id })
          }
        }
      } else {
        // Sign in existing user
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        if (data.user) {
          setIsAuthenticated(true)
          // Load user's profile if it exists
          await loadUserProfile(data.user.id)
        }
      }
    } catch (error) {
      console.error('Authentication error:', error)
      alert(error.message || 'Authentication failed. Please try again.')
    }
  }
  
  // Add this new function to load user profile
  const loadUserProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('data')
        .eq('user_id', userId)
        .single()
      
      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error
      }
      
      if (data && data.data) {
        setProfileData({ ...data.data, userId })
        setSectionOrder(data.data.sections.map(s => s.id))
      }
    } catch (error) {
      console.error('Error loading profile:', error)
    }
  }

  // Function to save profile to Supabase
  const saveProfileToSupabase = async (userId, profileData) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          user_id: userId,
          data: profileData,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id'
        })
      
      if (error) throw error
    } catch (error) {
      console.error('Error saving profile:', error)
      throw error
    }
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (active.id !== over.id) {
      setSectionOrder(arrayMove(sectionOrder, sectionOrder.indexOf(active.id), sectionOrder.indexOf(over.id)))
    }
    setIsDragging(false)
  }

  const handleDragStart = () => {
    setIsDragging(true)
  }

  const handleEdit = (section) => {
    setEditingSection(JSON.parse(JSON.stringify(section)))
  }

  const handleSaveEdit = async () => {
    if (!editingSection) return
    
    const updatedProfileData = {
      ...profileData,
      sections: profileData.sections.map(s => s.id === editingSection.id ? editingSection : s)
    }
    
    setProfileData(updatedProfileData)
    setEditingSection(null)
    
    // Save to Supabase
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await saveProfileToSupabase(user.id, updatedProfileData)
    }
  }

  const handlePublish = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        alert('You must be logged in to publish')
        return
      }
      
      const url = `myprofile.com/${crypto.randomUUID()}`
      
      // Save to published_profiles table
      const { data, error } = await supabase
        .from('published_profiles')
        .insert({
          user_id: user.id,
          profile_data: profileData,
          url: url,
          created_at: new Date().toISOString(),
        })
        .select()
        .single()
      
      if (error) throw error
      
      setPublishedUrl(url)
      console.log('Portfolio published successfully')
    } catch (error) {
      console.error('Error publishing portfolio:', error)
      alert('Failed to publish portfolio. Please try again.')
    }
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://${publishedUrl}`)
    alert('Link copied to clipboard!')
  }

  const renderPreview = () => {
    if (!profileData) return null

    const props = { profileData, sectionOrder }
    
    switch (selectedTemplate) {
      case 'minimalist':
        return <MinimalistTemplate {...props} />
      case 'executive':
        return <ExecutiveTemplate {...props} />
      case '3d-creative':
        return <Creative3DTemplate {...props} />
      default:
        return <MinimalistTemplate {...props} />
    }
  }

  // Authentication Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md"
        >
          <h1 className="text-3xl font-bold text-center mb-2 text-gray-900">
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-center text-gray-600 mb-8">
            {isSignUp ? 'Sign up to get started' : 'Sign in to continue'}
          </p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="you@example.com"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="••••••••"
                required
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              {isSignUp ? 'Sign Up' : 'Login'}
            </button>
          </form>
          
          <p className="text-center mt-6 text-sm text-gray-600">
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-primary-600 hover:text-primary-700 font-semibold"
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </motion.div>
      </div>
    )
  }

  // Main Application
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Portfolio Builder</h1>
          <button
            onClick={() => setIsAuthenticated(false)}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {!profileData ? (
          // PDF Upload Screen
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Upload Your LinkedIn Profile</h2>
            <p className="text-gray-600 mb-6">Drag and drop your LinkedIn PDF profile or click to browse</p>
            
            <div
              onDragOver={(e) => {
                e.preventDefault()
                e.currentTarget.classList.add('border-primary-500', 'bg-primary-50')
              }}
              onDragLeave={(e) => {
                e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50')
              }}
              onDrop={(e) => {
                e.preventDefault()
                e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50')
                const file = e.dataTransfer.files[0]
                if (file && file.type === 'application/pdf') {
                  handleFileUpload(file)
                }
              }}
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-primary-400 transition-colors cursor-pointer"
            >
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  const file = e.target.files[0]
                  if (file) handleFileUpload(file)
                }}
                className="hidden"
                id="pdf-upload"
              />
              <label htmlFor="pdf-upload" className="cursor-pointer">
                <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-lg font-medium text-gray-700 mb-2">Drop your PDF here</p>
                <p className="text-sm text-gray-500">or click to browse</p>
              </label>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - Editor */}
            <div className="lg:col-span-1 space-y-6">
              {/* Profile Info */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Profile Info</h2>
                <div className="space-y-2">
                  <p className="text-lg font-semibold text-gray-900">{profileData.name}</p>
                  <p className="text-gray-600">{profileData.title}</p>
                </div>
              </div>

              {/* Template Picker */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Choose Template</h2>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {[
                    { id: 'minimalist', name: 'Minimalist', color: 'bg-gray-100' },
                    { id: 'executive', name: 'Executive', color: 'bg-blue-100' },
                    { id: '3d-creative', name: '3D Creative', color: 'bg-gradient-to-br from-purple-100 to-pink-100' },
                  ].map((template) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      className={`flex-shrink-0 w-32 h-32 rounded-lg ${template.color} border-2 ${
                        selectedTemplate === template.id ? 'border-primary-500 ring-2 ring-primary-200' : 'border-transparent'
                      } flex items-center justify-center font-semibold text-gray-800 hover:scale-105 transition-transform`}
                    >
                      {template.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sections Editor */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Sections</h2>
                <p className="text-sm text-gray-500 mb-4">Drag to reorder sections</p>
                
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext items={sectionOrder} strategy={verticalListSortingStrategy}>
                    {sectionOrder.map((sectionId) => {
                      const section = profileData.sections.find(s => s.id === sectionId)
                      return section ? (
                        <SortableSectionItem
                          key={section.id}
                          section={section}
                          onEdit={handleEdit}
                        />
                      ) : null
                    })}
                  </SortableContext>
                </DndContext>
              </div>

              {/* Publish Button */}
              <button
                onClick={handlePublish}
                className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors shadow-lg"
              >
                Publish Portfolio
              </button>
            </div>

            {/* Right Panel - Preview */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-lg p-4 mb-4">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Live Preview</h2>
                <p className="text-sm text-gray-500">See how your portfolio looks in real-time</p>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="border border-gray-200 rounded-lg overflow-auto max-h-[800px]">
                  {renderPreview()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingSection && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Edit {editingSection.title}</h2>
              
              {editingSection.type === 'summary' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                  <textarea
                    value={editingSection.content}
                    onChange={(e) => setEditingSection({ ...editingSection, content: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent h-32"
                    rows={5}
                  />
                </div>
              )}

              {editingSection.type === 'experience' && (
                <div className="space-y-4">
                  {editingSection.content.map((exp, idx) => (
                    <div key={exp.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) => {
                              const newContent = [...editingSection.content]
                              newContent[idx].company = e.target.value
                              setEditingSection({ ...editingSection, content: newContent })
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                          <input
                            type="text"
                            value={exp.role}
                            onChange={(e) => {
                              const newContent = [...editingSection.content]
                              newContent[idx].role = e.target.value
                              setEditingSection({ ...editingSection, content: newContent })
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Dates</label>
                        <input
                          type="text"
                          value={exp.dates}
                          onChange={(e) => {
                            const newContent = [...editingSection.content]
                            newContent[idx].dates = e.target.value
                            setEditingSection({ ...editingSection, content: newContent })
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                          value={exp.desc}
                          onChange={(e) => {
                            const newContent = [...editingSection.content]
                            newContent[idx].desc = e.target.value
                            setEditingSection({ ...editingSection, content: newContent })
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 h-24"
                          rows={3}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {editingSection.type === 'education' && (
                <div className="space-y-4">
                  {editingSection.content.map((edu, idx) => (
                    <div key={edu.id} className="border border-gray-200 rounded-lg p-4 grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Institution</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => {
                            const newContent = [...editingSection.content]
                            newContent[idx].institution = e.target.value
                            setEditingSection({ ...editingSection, content: newContent })
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => {
                            const newContent = [...editingSection.content]
                            newContent[idx].degree = e.target.value
                            setEditingSection({ ...editingSection, content: newContent })
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {editingSection.type === 'skills' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={editingSection.content.join(', ')}
                    onChange={(e) => {
                      const skills = e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                      setEditingSection({ ...editingSection, content: skills })
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="TypeScript, Tailwind CSS, AWS"
                  />
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleSaveEdit}
                  className="flex-1 bg-primary-600 text-white py-2 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setEditingSection(null)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Publish Modal */}
      <AnimatePresence>
        {publishedUrl && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Portfolio Published!</h2>
              <p className="text-gray-600 mb-6">Your portfolio is now live at:</p>
              <div className="bg-gray-100 rounded-lg p-4 mb-6">
                <p className="text-primary-600 font-mono text-lg break-all">https://{publishedUrl}</p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={handleCopyLink}
                  className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Copy Link
                </button>
                
                <div className="flex gap-3">
                  <a
                    href={`https://twitter.com/intent/tweet?text=Check out my portfolio!&url=https://${publishedUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors text-center"
                  >
                    Share on Twitter
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=https://${publishedUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-blue-700 text-white py-3 rounded-lg font-semibold hover:bg-blue-800 transition-colors text-center"
                  >
                    Share on LinkedIn
                  </a>
                </div>
                
                <button
                  onClick={() => setPublishedUrl(null)}
                  className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

