import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { jobAPI, applicationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './JobListing.css';

const JobListing = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await jobAPI.getAllJobs();
      setJobs(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setLoading(false);
    }
  };

  const handleApply = async (jobId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await applicationAPI.applyForJob({
        jobId,
        coverletter: coverLetter
      });
      alert('Application submitted successfully!');
      setCoverLetter('');
      setSelectedJob(null);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to apply');
    }
  };

  if (loading) return <div className="loading">Loading jobs...</div>;

  return (
    <div className="job-listing-container">
      <h1>Available Placements</h1>
      <div className="jobs-grid">
        {jobs.map(job => (
          <div key={job._id} className="job-card">
            <div className="job-header">
              <h3>{job.title}</h3>
              {new Date(job.postedDate) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) && (
                <span className="new-badge">New</span>
              )}
            </div>
            <Link to={`/companies/${job.company?._id}`} className="company-link">
              <p className="company">{job.company?.name}</p>
            </Link>
            <p className="description">{job.description}</p>
            <div className="job-details">
              <span>📍 {job.location}</span>
              <span>💼 {job.jobType}</span>
              <span>🎓 {job.experienceLevel}</span>
              <span>💰 ₹{job.salary?.min.toLocaleString()} - ₹{job.salary?.max.toLocaleString()}</span>
              <span className="posted-date">🕒 Posted {new Date(job.postedDate).toLocaleDateString()}</span>
            </div>
            <div className="skills">
              {job.skills?.map((skill, idx) => (
                <span key={idx} className="skill-tag">{skill}</span>
              ))}
            </div>
            <button
              className="apply-btn"
              onClick={() => setSelectedJob(job._id)}
            >
              Apply Now
            </button>

            {selectedJob === job._id && (
              <div className="apply-form">
                <textarea
                  placeholder="Write your cover letter..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
                <div className="form-actions">
                  <button className="submit-btn" onClick={() => handleApply(job._id)}>
                    Submit Application
                  </button>
                  <button className="cancel-btn" onClick={() => setSelectedJob(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default JobListing;

