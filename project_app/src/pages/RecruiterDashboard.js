import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { applicationAPI, jobAPI, companyAPI } from '../services/api';
import './Dashboard.css'; // Reuse dashboard styles

const RecruiterDashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [company, setCompany] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedApp, setSelectedApp] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [statusNotes, setStatusNotes] = useState('');
    const [updatingStatus, setUpdatingStatus] = useState('');

    const fetchData = useCallback(async () => {
        try {
            if (!loading) setRefreshing(true);

            // Fetch company first
            try {
                const companyRes = await companyAPI.getMyCompany();
                setCompany(companyRes.data);
            } catch (err) {
                console.log("No company found for recruiter");
                setCompany(null);
            }

            // Fetch jobs posted by recruiter
            const jobsRes = await jobAPI.getRecruiterJobs();
            setJobs(jobsRes.data);

            // Fetch all applications for these jobs
            const appsRes = await applicationAPI.getApplications();
            setApplications(appsRes.data);

            setLoading(false);
            setRefreshing(false);
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
            setLoading(false);
            setRefreshing(false);
        }
    }, [loading]);

    useEffect(() => {
        fetchData();
        // Auto-refresh applications for recruiter too
        const interval = setInterval(fetchData, 20000);
        return () => clearInterval(interval);
    }, [fetchData]);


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
            // Refresh data
            const appsRes = await applicationAPI.getApplications();
            setApplications(appsRes.data);
            setShowModal(false);
            setSelectedApp(null);
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    if (loading) return <div className="loading">Loading Recruitment Portal...</div>;

    return (
        <div className="dashboard-container recruiter-theme">
            <div className="dashboard-header">
                <div className="welcome-text">
                    <h1>Recruiter Portal</h1>
                    {company && <div className="badge accepted" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>{company.name}</div>}
                    <p>Manage your job postings and reviewing applicants.</p>
                </div>
                <div className="dashboard-actions">
                    <button
                        className={`refresh-btn ${refreshing ? 'spinning' : ''}`}
                        onClick={fetchData}
                        title="Sync Data"
                    >
                        🔄
                    </button>
                    {!company ? (
                        <Link to="/create-company" className="btn btn-primary pulse">Set Up Company Profile</Link>
                    ) : (
                        <Link to="/post-job" className="btn btn-primary">+ Post New Job</Link>
                    )}
                </div>
            </div>

            {!company && (
                <div className="alert-banner" style={{
                    background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
                    border: '1px solid #fde68a',
                    padding: '1.5rem',
                    borderRadius: '16px',
                    marginBottom: '2rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    animation: 'fadeInDown 0.5s ease'
                }}>
                    <span style={{ fontSize: '2rem' }}>🏢</span>
                    <div style={{ flex: 1 }}>
                        <h3 style={{ margin: 0, color: '#92400e' }}>Company Profile Required</h3>
                        <p style={{ margin: '0.25rem 0 0', color: '#b45309' }}>
                            You need to create a company profile before you can post jobs and receive applications.
                        </p>
                    </div>
                    <Link to="/create-company" className="btn btn-primary" style={{ background: '#d97706' }}>
                        Create Now
                    </Link>
                </div>
            )}


            <div className="dashboard-stats-grid">
                <div className="stat-card total">
                    <div className="stat-icon">💼</div>
                    <div className="stat-info">
                        <h3>{jobs.length}</h3>
                        <p>Active Jobs</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">📄</div>
                    <div className="stat-info">
                        <h3>{applications.length}</h3>
                        <p>Total Applicants</p>
                    </div>
                </div>
                <div className="stat-card interview">
                    <div className="stat-icon">⏳</div>
                    <div className="stat-info">
                        <h3>{applications.filter(a => a.status === 'Applied').length}</h3>
                        <p>Pending Review</p>
                    </div>
                </div>
            </div>

            <div className="dashboard-content">
                <div className="main-section">
                    <div className="section-header">
                        <h2>Your Job Postings</h2>
                    </div>

                    <div className="table-responsive">
                        <table className="applications-table">
                            <thead>
                                <tr>
                                    <th>Job Title</th>
                                    <th>Posted Date</th>
                                    <th>Applicants</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jobs.map(job => {
                                    const appCount = applications.filter(a => a.job?._id === job._id).length;
                                    return (
                                        <tr key={job._id}>
                                            <td>{job.title}</td>
                                            <td>{new Date(job.postedDate).toLocaleDateString()}</td>
                                            <td>
                                                <span className="applicant-count-badge">
                                                    {appCount}
                                                </span>
                                            </td>
                                            <td>{job.active ? 'Active' : 'Closed'}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="section-header" style={{ marginTop: '40px' }}>
                        <h2>Recent Applications</h2>
                    </div>

                    <div className="table-responsive">
                        <table className="applications-table">
                            <thead>
                                <tr>
                                    <th>Candidate</th>
                                    <th>Job Role</th>
                                    <th>Skills</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applications.map(app => (
                                    <tr key={app._id}>
                                        <td>
                                            <div className="candidate-info">
                                                <strong>{app.student?.name}</strong>
                                                <br />
                                                <small>{app.student?.email}</small>
                                            </div>
                                        </td>
                                        <td>{app.job?.title}</td>
                                        <td>{app.student?.skills?.slice(0, 3).join(', ')}</td>
                                        <td>
                                            <span className={`status-badge ${app.status.toLowerCase()}`}>
                                                {app.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="view-btn"
                                                onClick={() => openStatusModal(app)}
                                            >
                                                Review & Update
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            {showModal && selectedApp && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Review Application</h2>
                            <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
                        </div>

                        <div className="modal-body">
                            <div className="candidate-summary">
                                <h3>{selectedApp.student?.name}</h3>
                                <p><strong>Email:</strong> {selectedApp.student?.email}</p>
                                <p><strong>Applying for:</strong> {selectedApp.job?.title}</p>
                                {selectedApp.student?.skills && (
                                    <p><strong>Skills:</strong> {selectedApp.student.skills.join(', ')}</p>
                                )}
                            </div>

                            <div className="detail-group">
                                <label>Cover Letter</label>
                                <div className="cover-letter-box">
                                    {selectedApp.coverletter || "No cover letter provided."}
                                </div>
                            </div>

                            <form onSubmit={handleStatusUpdate} className="status-update-form">
                                <div className="detail-group">
                                    <label>Actionable Status</label>
                                    <select
                                        className="form-control"
                                        value={updatingStatus}
                                        onChange={(e) => setUpdatingStatus(e.target.value)}
                                    >
                                        <option value="Applied">Keep as Applied</option>
                                        <option value="Shortlisted">Shortlist Candidate</option>
                                        <option value="Interview">Invite to Interview</option>
                                        <option value="Rejected">Reject Application</option>
                                        <option value="Accepted">Extend Offer (Accept)</option>
                                    </select>
                                </div>

                                <div className="detail-group">
                                    <label>Recruiter Feedback / Notes (Seen by student)</label>
                                    <textarea
                                        className="form-control"
                                        rows="4"
                                        placeholder="Add comments or instructions for the student..."
                                        value={statusNotes}
                                        onChange={(e) => setStatusNotes(e.target.value)}
                                    ></textarea>
                                </div>

                                <div className="modal-footer">
                                    <button type="submit" className="btn btn-primary btn-block">
                                        Update Application & Notify Student
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecruiterDashboard;

