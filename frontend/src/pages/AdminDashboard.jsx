import { useState, useEffect } from 'react'
import useStore from '../store/useStore'

export default function AdminDashboard() {
  const { token } = useStore()
  const [users, setUsers] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('users') // 'users' or 'scans'

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:8080/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      console.log('Users API Response:', { status: res.status, data })
      if (res.ok) {
        setUsers(data.users || [])
      } else {
        setError(`Users API Error: ${res.status} - ${data.error}`)
      }
    } catch (err) {
      console.error('Fetch Users Error:', err)
      setError(`Failed to fetch users: ${err.message}`)
    }
  }

  const fetchRequests = async () => {
    try {
      const res = await fetch('http://localhost:8080/api/admin/requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      console.log('Requests API Response:', { status: res.status, data })
      if (res.ok) {
        setRequests(data.requests || [])
      } else {
        setError(`Requests API Error: ${res.status} - ${data.error}`)
      }
    } catch (err) {
      console.error('Fetch Requests Error:', err)
      setError(`Failed to fetch requests: ${err.message}`)
    }
  }

  const loadData = async () => {
    setLoading(true)
    setError(null)
    await Promise.all([fetchUsers(), fetchRequests()])
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return
    try {
      const res = await fetch(`http://localhost:8080/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ role: newRole })
      })
      if (res.ok) fetchUsers()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This cannot be undone.')) return
    try {
      const res = await fetch(`http://localhost:8080/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) fetchUsers()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteScan = async (requestId) => {
    if (!window.confirm('Are you sure you want to permanently delete this scan? This will also remove the image file from the server.')) return
    try {
      const res = await fetch(`http://localhost:8080/api/admin/requests/${requestId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        setRequests(prev => prev.filter(r => r.ID !== requestId))
      } else {
        alert('Failed to delete scan.')
      }
    } catch (err) {
      console.error(err)
      alert('Failed to delete scan.')
    }
  }

  if (loading) return <div className="p-8 text-center text-gray-500 font-bold uppercase tracking-widest animate-pulse">Loading Admin Data...</div>

  if (error) return <div className="p-8 text-center text-red-600 font-bold uppercase tracking-widest bg-red-50 rounded-lg m-8">⚠️ {error}</div>

  return (
    <div className="max-w-7xl mx-auto mt-8 p-6 animate-fade">
      {/* Premium Dashboard Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-2">Admin Control Center</h1>
          <p className="text-primary-600 font-bold uppercase tracking-widest text-[10px] md:text-xs">Manage system users, diagnostic scans, and upload folders</p>
          <div className="w-24 h-2 bg-amber-400 mt-6 rounded-full"></div>
        </div>
        
        {/* Quick Stats Grid */}
        <div className="flex gap-4">
          <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100 text-center">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">TOTAL USERS</p>
            <p className="text-xl font-black text-primary-700">{users.length}</p>
          </div>
          <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100 text-center">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">TOTAL SCANS</p>
            <p className="text-xl font-black text-amber-600">{requests.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs Selection Bar */}
      <div className="flex gap-4 bg-gray-100 p-1.5 rounded-2xl border border-gray-200/50 mb-8 max-w-2xl">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-300 ${
            activeTab === 'users' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>👥</span>
          <span>Manage Users</span>
        </button>
        <button
          onClick={() => setActiveTab('scans')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-300 ${
            activeTab === 'scans' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>📸</span>
          <span>Manage Scans</span>
        </button>
        <button
          onClick={() => setActiveTab('experts')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-300 ${
            activeTab === 'experts' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>👨‍🔬</span>
          <span>Expert Stats</span>
        </button>
      </div>

      {/* Tab Contents: Users */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl shadow-lift border border-gray-100 overflow-hidden animate-slide">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">ID</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Name</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Phone</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Role</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Location</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.ID} className="border-b border-gray-50 hover:bg-gray-50 transition-all duration-200">
                    <td className="py-4 px-6 text-gray-500 text-xs font-bold">#{user.ID}</td>
                    <td className="py-4 px-6 font-bold text-gray-800 text-sm">{user.name}</td>
                    <td className="py-4 px-6 text-gray-600 text-sm font-semibold">{user.phone}</td>
                    <td className="py-4 px-6">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.ID, e.target.value)}
                        className={`text-xs px-2.5 py-1.5 font-bold uppercase tracking-wider rounded-lg border-gray-200 outline-none cursor-pointer ${
                          user.role === 'admin' ? 'bg-red-50 text-red-700' :
                          user.role === 'expert' ? 'bg-blue-50 text-blue-700' :
                          'bg-green-50 text-green-700'
                        }`}
                      >
                        <option value="farmer">Farmer</option>
                        <option value="expert">Expert</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-4 px-6 text-gray-600 text-xs font-medium">{user.location || '-'}</td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDeleteUser(user.ID)}
                        className="text-red-500 hover:text-red-700 text-xs font-black uppercase tracking-wider transition hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="p-12 text-center text-gray-400 font-bold uppercase tracking-widest">No users registered yet.</div>
            )}
          </div>
        </div>
      )}

      {/* Tab Contents: Scans */}
      {activeTab === 'scans' && (
        <div className="bg-white rounded-3xl shadow-lift border border-gray-100 overflow-hidden animate-slide">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Scan ID</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Crop Image</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Farmer</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Crop</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Diagnosis</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px]">Status</th>
                  <th className="py-4 px-6 font-black text-gray-400 uppercase tracking-widest text-[9px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(req => (
                  <tr key={req.ID} className="border-b border-gray-50 hover:bg-gray-50 transition-all duration-200">
                    <td className="py-4 px-6 text-gray-500 text-xs font-bold">#{req.ID}</td>
                    <td className="py-4 px-6">
                      {req.image_url ? (
                        <a href={`http://localhost:8080${req.image_url}`} target="_blank" rel="noreferrer" title="Click to view full image">
                          <img 
                            src={`http://localhost:8080${req.image_url}`} 
                            alt="scan thumbnail" 
                            className="w-14 h-14 rounded-xl object-cover border border-gray-200/60 shadow-sm hover:scale-110 transition-transform duration-300 cursor-pointer"
                          />
                        </a>
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-2xl shadow-inner">🌾</div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-bold text-gray-800 text-sm">{req.user?.name || 'Unknown'}</p>
                      <p className="text-[10px] text-gray-400 font-semibold">{req.user?.phone || '-'}</p>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{req.crop?.emoji || '🌾'}</span>
                        <div>
                          <p className="text-sm font-bold text-gray-800">{req.crop?.name || 'Crop'}</p>
                          <p className="text-[9px] text-primary-600 font-bold uppercase tracking-wider">{new Date(req.CreatedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-sm font-black text-gray-900">{req.predicted_disease}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500" style={{ width: `${req.confidence}%` }}></div>
                        </div>
                        <span className="text-[10px] font-black text-primary-700">{req.confidence}%</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {req.status === 'detected' && (
                        <span className="px-2.5 py-1 text-[9px] font-black uppercase rounded-full bg-gray-100 text-gray-600 border border-gray-200">Auto Detected</span>
                      )}
                      {req.status === 'expert_needed' && (
                        <span className="px-2.5 py-1 text-[9px] font-black uppercase rounded-full bg-amber-100 text-amber-700 border border-amber-200">In Consultation</span>
                      )}
                      {req.status === 'resolved' && (
                        <span className="px-2.5 py-1 text-[9px] font-black uppercase rounded-full bg-green-100 text-green-700 border border-green-200">Expert Resolved</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDeleteScan(req.ID)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-black px-3.5 py-2 rounded-xl text-[10px] uppercase tracking-wider transition-all duration-200 active:scale-95 border border-red-200/40"
                      >
                        Delete Scan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {requests.length === 0 && (
              <div className="p-12 text-center text-gray-400 font-bold uppercase tracking-widest">No diagnostic scans found.</div>
            )}
          </div>
        </div>
      )}

      {/* Tab Contents: Experts */}
      {activeTab === 'experts' && (
        <div className="bg-white rounded-3xl shadow-lift border border-gray-100 overflow-hidden animate-slide p-6">
          <h2 className="text-lg font-black text-gray-900 mb-6 uppercase tracking-widest">Expert Performance Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.filter(u => u.role === 'expert').map(expert => {
               const expertRequests = requests.filter(r => (r.expert_id === expert.ID || r.ExpertID === expert.ID));
               const resolved = expertRequests.filter(r => r.status === 'resolved').length;
               const ongoing = expertRequests.filter(r => r.status === 'expert_accepted').length;
               
               return (
                 <div key={expert.ID} className="bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:border-primary-300 transition-all shadow-sm">
                   <div className="flex items-center gap-4 mb-4">
                     <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-black text-xl">👨‍🔬</div>
                     <div>
                       <p className="font-black text-gray-900 text-lg">{expert.name}</p>
                       <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{expert.phone}</p>
                     </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div className="bg-white rounded-xl p-3 border border-gray-200 text-center shadow-sm">
                       <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Resolved</p>
                       <p className="text-2xl font-black text-green-600">{resolved}</p>
                     </div>
                     <div className="bg-white rounded-xl p-3 border border-gray-200 text-center shadow-sm">
                       <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Ongoing</p>
                       <p className="text-2xl font-black text-amber-500">{ongoing}</p>
                     </div>
                   </div>
                   <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Total Handled</p>
                      <p className="font-black text-primary-700 text-lg">{resolved + ongoing}</p>
                   </div>
                 </div>
               )
            })}
            {users.filter(u => u.role === 'expert').length === 0 && (
              <div className="col-span-full p-12 text-center text-gray-400 font-bold uppercase tracking-widest">No experts registered yet.</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
