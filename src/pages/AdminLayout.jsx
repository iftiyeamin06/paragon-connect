import { useState, useEffect } from 'react';

function AdminLayout() {
  // Login State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Current Page
  const [currentPage, setCurrentPage] = useState('dashboard');

  // Data States
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  // Modals
  const [showUserModal, setShowUserModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);

  const [editingUser, setEditingUser] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState({ id: null, type: '' });

  // Default Admin
  const DEFAULT_ADMIN = {
    email: 'admin@paragonconnect.com',
    password: 'admin123'
  };

  const DEFAULT_USERS = [
    { id: 1, name: 'Admin User', email: 'admin@paragonconnect.com', role: 'Admin', status: 'Active', joined: '2024-01-15' },
    { id: 2, name: 'Sarah Chen', email: 'sarah.chen@paragonconnect.com', role: 'Admin', status: 'Active', joined: '2024-02-20' },
    { id: 3, name: 'John Doe', email: 'john.doe@paragonconnect.com', role: 'Editor', status: 'Active', joined: '2024-03-10' },
    { id: 4, name: 'Emily Rodriguez', email: 'emily.r@paragonconnect.com', role: 'Admin', status: 'Active', joined: '2024-04-05' },
    { id: 5, name: 'Rafiqul Islam', email: 'rafiq@paragonconnect.com', role: 'Editor', status: 'Active', joined: '2024-05-12' },
    { id: 6, name: 'David Thompson', email: 'david.t@paragonconnect.com', role: 'Viewer', status: 'Active', joined: '2024-06-18' },
    { id: 7, name: 'Nusrat Jahan', email: 'nusrat@paragonconnect.com', role: 'Editor', status: 'Inactive', joined: '2024-07-22' }
  ];

  // Load data from localStorage
  useEffect(() => {
    const savedUsers = JSON.parse(localStorage.getItem('paragon_users') || '[]');
    const savedServices = JSON.parse(localStorage.getItem('paragon_services') || '[]');
    const savedSubmissions = JSON.parse(localStorage.getItem('paragon_submissions') || '[]');

    setUsers(savedUsers.length > 0 ? savedUsers : DEFAULT_USERS);

    setServices(savedServices.length > 0 ? savedServices : [
      { id: 'software', icon: '💻', title: 'Software Development', description: 'Production-ready code across web, mobile, and backend — built to your specs.', features: ['Full-Stack', 'Mobile Apps'] },
      { id: 'infrastructure', icon: '☁️', title: 'Infrastructure & Cloud', description: 'Design, deploy, and manage infrastructure — cloud, on-premise, or hybrid.', features: ['AWS', 'Azure'] }
    ]);

    setSubmissions(savedSubmissions);
  }, []);

  const saveUsers = (newUsers) => {
    setUsers(newUsers);
    localStorage.setItem('paragon_users', JSON.stringify(newUsers));
  };

  const saveServices = (newServices) => {
    setServices(newServices);
    localStorage.setItem('paragon_services', JSON.stringify(newServices));
  };

  const saveSubmissions = (newSubmissions) => {
    setSubmissions(newSubmissions);
    localStorage.setItem('paragon_submissions', JSON.stringify(newSubmissions));
  };

  // Helpers
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Login
  const handleLogin = (e) => {
    e.preventDefault();
    if (loginEmail === DEFAULT_ADMIN.email && loginPassword === DEFAULT_ADMIN.password) {
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Invalid credentials');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginEmail('');
    setLoginPassword('');
  };

  // Actions
  const deleteUser = (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      const updated = users.filter(u => u.id !== id);
      saveUsers(updated);
    }
  };

  const deleteSubmission = (id) => {
    if (window.confirm('Delete this submission?')) {
      const updated = submissions.filter(s => s.id !== id);
      saveSubmissions(updated);
    }
  };

  const markAsRead = (id) => {
    const updated = submissions.map(s => s.id === id ? { ...s, status: 'Read' } : s);
    saveSubmissions(updated);
    setShowSubmissionModal(false);
  };

  const openSubmission = (sub) => {
    setSelectedSubmission(sub);
    setShowSubmissionModal(true);
  };

  const handleUserSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const userData = {
      name: formData.get('userName'),
      email: formData.get('userEmail'),
      role: formData.get('userRole'),
      status: formData.get('userStatus'),
    };

    if (editingUser) {
      const updated = users.map(u => u.id === editingUser.id ? { ...u, ...userData } : u);
      saveUsers(updated);
    } else {
      const newUser = {
        ...userData,
        id: Date.now(),
        joined: new Date().toISOString().split('T')[0]
      };
      saveUsers([...users, newUser]);
    }
    setShowUserModal(false);
    setEditingUser(null);
  };

  const deleteService = (id) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      const updated = services.filter(s => s.id !== id);
      saveServices(updated);
    }
  };

  const handleServiceSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const serviceData = {
      icon: formData.get('serviceIcon'),
      title: formData.get('serviceTitle'),
      description: formData.get('serviceDesc'),
      whyUs: formData.get('serviceWhyUs'),
      features: formData.get('serviceFeatures').split('\n').map(f => f.trim()).filter(f => f.length > 0)
    };

    if (editingService) {
      const updated = services.map(s => s.id === editingService.id ? { ...s, ...serviceData } : s);
      saveServices(updated);
    } else {
      const id = serviceData.title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now();
      const newService = { ...serviceData, id };
      saveServices([...services, newService]);
    }
    setShowServiceModal(false);
    setEditingService(null);
  };

  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-logo">Paragon Connect</div>
            <p>Admin Panel</p>
          </div>
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email" 
                value={loginEmail} 
                onChange={(e) => setLoginEmail(e.target.value)} 
                placeholder="admin@paragonconnect.com" 
                required 
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                value={loginPassword} 
                onChange={(e) => setLoginPassword(e.target.value)} 
                placeholder="Enter password" 
                required 
              />
            </div>
            {loginError && <div className="login-error">{loginError}</div>}
            <button type="submit" className="btn-login">Sign In →</button>
          </form>
          <div className="login-footer">
            <p>Default: admin@paragonconnect.com / admin123</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">Paragon Connect</div>
        </div>

        <nav className="sidebar-nav">
          <button className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`} 
             onClick={() => setCurrentPage('dashboard')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            <span>Dashboard</span>
          </button>
          <button className={`nav-item ${currentPage === 'users' ? 'active' : ''}`} 
             onClick={() => setCurrentPage('users')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <span>Users</span>
          </button>
          <button className={`nav-item ${currentPage === 'services' ? 'active' : ''}`} 
             onClick={() => setCurrentPage('services')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            <span>Services</span>
          </button>
          <button className={`nav-item ${currentPage === 'submissions' ? 'active' : ''}`} 
             onClick={() => setCurrentPage('submissions')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            <span>Submissions</span>
          </button>
          <button className={`nav-item ${currentPage === 'settings' ? 'active' : ''}`} 
             onClick={() => setCurrentPage('settings')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
            <span>Settings</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <a href="/" className="view-site-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            <span>View Site</span>
          </a>
          <button className="logout-btn" onClick={handleLogout}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-left">
            <h1>
              {currentPage === 'dashboard' && 'Dashboard'}
              {currentPage === 'users' && 'User Management'}
              {currentPage === 'services' && 'Service Management'}
              {currentPage === 'submissions' && 'Form Submissions'}
              {currentPage === 'settings' && 'Settings'}
            </h1>
          </div>
          <div className="topbar-right">
            <div className="user-menu">
              <div className="user-avatar">A</div>
              <div className="user-info">
                <span className="user-name">Admin</span>
                <span className="user-role">Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        <div className="admin-page">
          {currentPage === 'dashboard' && (
            <div>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon users-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                  </div>
                  <div className="stat-info">
                    <span className="stat-value">{users.length}</span>
                    <span className="stat-label">Total Users</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon submissions-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <div className="stat-info">
                    <span className="stat-value">{submissions.length}</span>
                    <span className="stat-label">Submissions</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon services-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                  </div>
                  <div className="stat-info">
                    <span className="stat-value">{services.length}</span>
                    <span className="stat-label">Services</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon active-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                  </div>
                  <div className="stat-info">
                    <span className="stat-value">{users.filter(u => u.status === 'Active').length}</span>
                    <span className="stat-label">Active Users</span>
                  </div>
                </div>
              </div>

              <div className="recent-activity">
                <h2>Recent Activity</h2>
                <div className="activity-list">
                  <div className="activity-item">
                    <div className="activity-dot"></div>
                    <div className="activity-content">
                      <p><strong>System Ready</strong> - Paragon Connect Admin Panel v1.0</p>
                      <span className="activity-time">Just now</span>
                    </div>
                  </div>
                  {submissions.slice(0, 3).map(sub => (
                    <div key={sub.id} className="activity-item">
                      <div className="activity-dot" style={{ background: '#22c55e' }}></div>
                      <div className="activity-content">
                        <p><strong>New submission</strong> - {sub.name} inquired about {sub.service}</p>
                        <span className="activity-time">{formatDate(sub.date)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentPage === 'users' && (
            <div>
              <div className="page-actions">
                <button className="btn-add-user" onClick={() => setShowUserModal(true)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Add User
                </button>
              </div>
              <div className="table-container">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td>
                          <div className="user-cell">
                            <div className="user-cell-avatar">
                              {user.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <span>{user.name}</span>
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td><span className={`role-badge role-${user.role.toLowerCase()}`}>{user.role}</span></td>
                        <td><span className={`status-badge status-${user.status.toLowerCase()}`}>{user.status}</span></td>
                        <td>{formatDate(user.joined)}</td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-icon btn-edit" onClick={() => { setEditingUser(user); setShowUserModal(true); }}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button className="btn-icon btn-delete-user" onClick={() => deleteUser(user.id)}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {currentPage === 'submissions' && (
            <div>
              {submissions.length === 0 ? (
                <p className="empty-state">No submissions yet.</p>
              ) : (
                <div className="table-container">
                  <table className="users-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Company</th>
                        <th>Service</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissions.map(sub => (
                        <tr key={sub.id}>
                          <td>
                            <div className="user-cell">
                              <div className="user-cell-avatar">
                                {(sub.name || '?').split(' ').map(n => n[0]).join('')}
                              </div>
                              <span>{sub.name}</span>
                            </div>
                          </td>
                          <td>{sub.email}</td>
                          <td>{sub.company || 'N/A'}</td>
                          <td>{sub.service}</td>
                          <td>{formatDate(sub.date)}</td>
                          <td>
                            <span className={`status-badge ${sub.status === 'New' ? 'status-active' : 'status-inactive'}`}>
                              {sub.status || 'New'}
                            </span>
                          </td>
                          <td>
                            <div className="action-btns">
                              <button className="btn-icon btn-edit" onClick={() => openSubmission(sub)}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                              </button>
                              <button className="btn-icon btn-delete-user" onClick={() => deleteSubmission(sub.id)}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {currentPage === 'services' && (
            <div>
              <div className="page-actions">
                <button className="btn-add-user" onClick={() => setShowServiceModal(true)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Add Service
                </button>
              </div>
              <div className="table-container">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>Icon</th>
                      <th>Title</th>
                      <th>Description</th>
                      <th>Features</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map(service => (
                      <tr key={service.id}>
                        <td style={{ fontSize: '1.5rem' }}>{service.icon}</td>
                        <td><strong>{service.title}</strong></td>
                        <td style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {service.description}
                        </td>
                        <td>{service.features.length} features</td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-icon btn-edit" onClick={() => { setEditingService(service); setShowServiceModal(true); }}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button className="btn-icon btn-delete-user" onClick={() => deleteService(service.id)}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {currentPage === 'settings' && <p>Settings Page - Coming soon</p>}
        </div>
      </main>

      {/* Submission Detail Modal */}
      {showSubmissionModal && selectedSubmission && (
        <div className="modal-overlay modal-open" onClick={() => setShowSubmissionModal(false)}>
          <div className="modal-content submission-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowSubmissionModal(false)}>✕</button>
            <h2>Submission Details</h2>
            <div className="submission-detail">
              <div className="submission-field"><label>Full Name</label><span>{selectedSubmission.name}</span></div>
              <div className="submission-field"><label>Email</label><span>{selectedSubmission.email}</span></div>
              <div className="submission-field"><label>Company</label><span>{selectedSubmission.company || 'N/A'}</span></div>
              <div className="submission-field"><label>Service</label><span>{selectedSubmission.service}</span></div>
              <div className="submission-field"><label>Message</label><span>{selectedSubmission.message}</span></div>
              <div className="submission-field"><label>Submitted</label><span>{new Date(selectedSubmission.date).toLocaleString()}</span></div>
              
              <div className="submission-actions">
                <button className="btn-mark-read" onClick={() => markAsRead(selectedSubmission.id)}>Mark as Read</button>
                <button className="btn-reply" onClick={() => window.location.href = `mailto:${selectedSubmission.email}`}>Reply via Email</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Add/Edit Modal */}
      {showUserModal && (
        <div className="modal-overlay modal-open" onClick={() => { setShowUserModal(false); setEditingUser(null); }}>
          <div className="modal-content user-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => { setShowUserModal(false); setEditingUser(null); }}>✕</button>
            <h2>{editingUser ? 'Edit User' : 'Add User'}</h2>
            <form onSubmit={handleUserSubmit} className="user-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input name="userName" defaultValue={editingUser?.name} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="userEmail" defaultValue={editingUser?.email} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Role</label>
                  <select name="userRole" defaultValue={editingUser?.role || 'Admin'}>
                    <option value="Admin">Admin</option>
                    <option value="Editor">Editor</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="userStatus" defaultValue={editingUser?.status || 'Active'}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => { setShowUserModal(false); setEditingUser(null); }}>Cancel</button>
                <button type="submit" className="btn-submit">Save User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Service Add/Edit Modal */}
      {showServiceModal && (
        <div className="modal-overlay modal-open" onClick={() => { setShowServiceModal(false); setEditingService(null); }}>
          <div className="modal-content service-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => { setShowServiceModal(false); setEditingService(null); }}>✕</button>
            <h2>{editingService ? 'Edit Service' : 'Add Service'}</h2>
            <form onSubmit={handleServiceSubmit} className="service-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Icon (Emoji)</label>
                  <input name="serviceIcon" defaultValue={editingService?.icon} placeholder="💻" required />
                </div>
                <div className="form-group">
                  <label>Title</label>
                  <input name="serviceTitle" defaultValue={editingService?.title} required />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="serviceDesc" defaultValue={editingService?.description} rows="2" required />
              </div>
              <div className="form-group">
                <label>Why Choose Us?</label>
                <textarea name="serviceWhyUs" defaultValue={editingService?.whyUs} rows="2" required />
              </div>
              <div className="form-group">
                <label>Features (one per line)</label>
                <textarea name="serviceFeatures" defaultValue={editingService?.features?.join('\n')} rows="5" placeholder="Feature 1&#10;Feature 2" required />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => { setShowServiceModal(false); setEditingService(null); }}>Cancel</button>
                <button type="submit" className="btn-submit">Save Service</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminLayout;