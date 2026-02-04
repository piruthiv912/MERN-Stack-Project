import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { applicationAPI, jobAPI, userAPI, companyAPI } from '../services/api';

import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const AdminDashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [users, setUsers] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedApp, setSelectedApp] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [statusNotes, setStatusNotes] = useState('');
    const [updatingStatus, setUpdatingStatus] = useState('');
    const { user: currentUser } = useAuth();

    const fetchData = useCallback(async () => {
        try {
            if (!loading) setRefreshing(true);

            const [jobsRes, appsRes, usersRes, companiesRes] = await Promise.all([
                jobAPI.getRecruiterJobs(),
                applicationAPI.getApplications(),
                userAPI.getAllUsers(),
                companyAPI.getCompanies()
            ]);

            setJobs(jobsRes.data);
            setApplications(appsRes.data);
            setUsers(usersRes.data);
            setCompanies(companiesRes.data);

            setLoading(false);
            setRefreshing(false);
        } catch (error) {
            console.error("Error fetching admin data:", error);
            setLoading(false);
            setRefreshing(false);
        }
    }, [loading]);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 60000);
        return () => clearInterval(interval);
    }, [fetchData]);



    const handleDeleteUser = async (id) => {
        if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            try {
                await userAPI.deleteUser(id);
                fetchData();
            } catch (error) {
                alert('Failed to delete user');
            }
        }
    };

    const handleDeleteJob = async (id) => {
        if (window.confirm('Are you sure you want to delete this job listing?')) {
            try {
                await jobAPI.deleteJob(id);
                fetchData();
            } catch (error) {
                alert('Failed to delete job');
            }
        }
    };

    const openStatusModal = (app) => {
        setSelectedApp(app);
        setUpdatingStatus(app.status);
        setStatusNotes(app.notes || '');
        setShowModal(true);
    };

    const handleStatusUpdate = async (e) => {
        e.preventDefault();
        try {
            await applicationAPI.updateStatus(selectedApp._id, updatingStatus, statusNotes);
            fetchData();
            setShowModal(false);
            setSelectedApp(null);
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    if (loading) return <div className="loading">Global Command Center Initializing...</div>;

    return (
        <div className="dashboard-container admin-theme">
            <div className="dashboard-header glass">
                <div className="welcome-text">
                    <h1>Admin Command Center</h1>
                    <p>Global oversight of the entire placement ecosystem.</p>
                </div>
                <div className="dashboard-actions">
                    <button
                        className={`refresh-btn ${refreshing ? 'spinning' : ''}`}
                        onClick={fetchData}
                        title="Sync Global Data"
                    >
                        🔄
                    </button>
                    <Link to="/post-job" className="btn btn-primary">Create System Job</Link>
                </div>
            </div>

            <div className="dashboard-stats-grid">
                <div className="stat-card total glass">
                    <div className="stat-icon">🌎</div>
                    <div className="stat-info">
                        <h3>{jobs.length}</h3>
                        <p>Active Jobs</p>
                    </div>
                </div>
                <div className="stat-card glass">
                    <div className="stat-icon">👥</div>
                    <div className="stat-info">
                        <h3>{users.length}</h3>
                        <p>System Users</p>
                    </div>
                </div>
                <div className="stat-card shortlisted glass">
                    <div className="stat-icon">🎓</div>
                    <div className="stat-info">
                        <h3>{applications.length}</h3>
                        <p>Applications</p>
                    </div>
                </div>
                <div className="stat-card interview glass">
                    <div className="stat-icon">🏢</div>
                    <div className="stat-info">
                        <h3>{companies.length}</h3>
                        <p>Registered Companies</p>
                    </div>
                </div>
            </div>

            <div className="admin-tabs">
                <button className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
                <button className={`tab-btn ${activeTab === 'applications' ? 'active' : ''}`} onClick={() => setActiveTab('applications')}>Applications</button>
                <button className={`tab-btn ${activeTab === 'jobs' ? 'active' : ''}`} onClick={() => setActiveTab('jobs')}>Jobs</button>
                <button className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>Users</button>
                <button className={`tab-btn ${activeTab === 'companies' ? 'active' : ''}`} onClick={() => setActiveTab('companies')}>Companies</button>
            </div>

            <div className="dashboard-content">
                <div className="main-section glass">
                    {activeTab === 'overview' && (
                        <div className="overview-section">
                            <div className="section-header">
                                <h2>System Snapshot</h2>
                            </div>
                            <div className="snapshot-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
                                <div className="snapshot-item glass" style={{ padding: '1.5rem', borderRadius: '1rem', textAlign: 'center' }}>
                                    <h4>Students</h4>
                                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                        {users.filter(u => u.role === 'student').length}
                                    </p>
                                </div>
                                <div className="snapshot-item glass" style={{ padding: '1.5rem', borderRadius: '1rem', textAlign: 'center' }}>
                                    <h4>Recruiters</h4>
                                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                                        {users.filter(u => u.role === 'recruiter').length}
                                    </p>
                                </div>
                                <div className="snapshot-item glass" style={{ padding: '1.5rem', borderRadius: '1rem', textAlign: 'center' }}>
                                    <h4>Placements</h4>
                                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--success)' }}>
                                        {applications.filter(a => a.status === 'Accepted').length}
                                    </p>
                                </div>
                            </div>
                            <div className="section-header" style={{ marginTop: '30px' }}>
                                <h2>Recent Global Activity</h2>
                            </div>
                            <div className="activity-list">
                                {applications.slice(0, 5).map(app => (
                                    <div key={app._id} className="activity-item glass" style={{ padding: '1rem', borderRadius: '0.8rem', marginBottom: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <strong>{app.student?.name}</strong> applied for <strong>{app.job?.title}</strong> at {app.job?.company?.name}
                                        </div>
                                        <span className={`status-badge ${app.status.toLowerCase()}`}>{app.status}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'applications' && (
                        <>
                            <div className="section-header">
                                <h2>System-Wide Applications</h2>
                            </div>
                            <div className="table-responsive">
                                <table className="applications-table">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Company & Role</th>
                                            <th>Status</th>
                                            <th>Manage</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {applications.map(app => (
                                            <tr key={app._id}>
                                                <td>
                                                    <strong>{app.student?.name}</strong><br />
                                                    <small>{app.student?.email}</small>
                                                </td>
                                                <td>
                                                    <strong>{app.job?.company?.name}</strong><br />
                                                    {app.job?.title}
                                                </td>
                                                <td>
                                                    <span className={`status-badge ${app.status.toLowerCase()}`}>
                                                        {app.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button className="view-btn" onClick={() => openStatusModal(app)}>
                                                        Review
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {activeTab === 'jobs' && (
                        <>
                            <div className="section-header">
                                <h2>Global Job Board</h2>
                            </div>
                            <div className="table-responsive">
                                <table className="applications-table">
                                    <thead>
                                        <tr>
                                            <th>Job Title</th>
                                            <th>Company</th>
                                            <th>Type</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {jobs.map(job => (
                                            <tr key={job._id}>
                                                <td><strong>{job.title}</strong></td>
                                                <td>{job.company?.name}</td>
                                                <td>{job.jobType}</td>
                                                <td>{job.active ? <span className="status-badge accepted">Live</span> : <span className="status-badge rejected">Closed</span>}</td>
                                                <td>
                                                    <button className="view-btn danger" style={{ background: 'var(--danger)' }} onClick={() => handleDeleteJob(job._id)}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {activeTab === 'users' && (
                        <>
                            <div className="section-header">
                                <h2>User Directory</h2>
                            </div>
                            <div className="table-responsive">
                                <table className="applications-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u._id}>
                                                <td><strong>{u.name}</strong></td>
                                                <td>{u.email}</td>
                                                <td><span className={`status-badge ${u.role}`}>{u.role}</span></td>
                                                <td>
                                                    {u._id !== currentUser?._id && (
                                                        <button className="view-btn danger" style={{ background: 'var(--danger)' }} onClick={() => handleDeleteUser(u._id)}>Delete</button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {activeTab === 'companies' && (
                        <>
                            <div className="section-header">
                                <h2>Partner Companies</h2>
                            </div>
                            <div className="table-responsive">
                                <table className="applications-table">
                                    <thead>
                                        <tr>
                                            <th>Company Name</th>
                                            <th>Industry</th>
                                            <th>Location</th>
                                            <th>Jobs</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {companies.map(c => (
                                            <tr key={c._id}>
                                                <td><strong>{c.name}</strong></td>
                                                <td>{c.industry}</td>
                                                <td>{c.location}</td>
                                                <td>{jobs.filter(j => j.company?._id === c._id).length}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {showModal && selectedApp && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content glass" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Admin System Review</h2>
                            <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="candidate-summary glass" style={{ padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
                                <p><strong>Candidate:</strong> {selectedApp.student?.name}</p>
                                <p><strong>Applying for:</strong> {selectedApp.job?.title} at {selectedApp.job?.company?.name}</p>
                            </div>

                            <form onSubmit={handleStatusUpdate}>
                                <div className="detail-group">
                                    <label>System-Wide Override Status</label>
                                    <select
                                        className="form-control"
                                        value={updatingStatus}
                                        onChange={(e) => setUpdatingStatus(e.target.value)}
                                    >
                                        <option value="Applied">Applied</option>
                                        <option value="Shortlisted">Shortlisted</option>
                                        <option value="Interview">Interview</option>
                                        <option value="Rejected">Rejected</option>
                                        <option value="Accepted">Accepted</option>
                                    </select>
                                </div>
                                <div className="detail-group">
                                    <label>Admin System Feedback</label>
                                    <textarea
                                        className="form-control"
                                        rows="4"
                                        placeholder="Enter official placement records notes..."
                                        value={statusNotes}
                                        onChange={(e) => setStatusNotes(e.target.value)}
                                    ></textarea>
                                </div>
                                <button type="submit" className="btn btn-primary btn-block">
                                    Save System Changes
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
