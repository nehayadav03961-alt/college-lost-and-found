import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/reports';

function App() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    location: '',
    date: '',
    reportType: 'Lost',
  });

  const fetchReports = async (searchQuery = '') => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}?search=${encodeURIComponent(searchQuery)}`);
      setReports(res.data);
    } catch (error) {
      showMessage('Error loading reports. Check if backend is running.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports(search);
  }, [search]);

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.itemName.trim() ||
      !formData.description.trim() ||
      !formData.location.trim() ||
      !formData.date ||
      !formData.reportType
    ) {
      showMessage('Please fill in all required fields.', 'error');
      return;
    }

    try {
      await axios.post(API_URL, formData);
      showMessage('Report submitted successfully!', 'success');
      setFormData({
        itemName: '',
        description: '',
        location: '',
        date: '',
        reportType: 'Lost',
      });
      fetchReports(search);
    } catch (error) {
      showMessage(error.response?.data?.message || 'Failed to submit report.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Mark this item as returned and remove the report?')) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      showMessage('Report removed successfully.', 'success');
      fetchReports(search);
    } catch (error) {
      showMessage('Failed to delete report.', 'error');
    }
  };

  return (
    <div className="container">
      <header>
        <h1>College Lost & Found Portal</h1>
        <p>Report lost items or list items found on campus</p>
      </header>

      {message.text && <div className={`alert ${message.type}`}>{message.text}</div>}

      <div className="card-box">
        <h2 style={{ marginBottom: '15px' }}>Submit a Report</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Item Name *</label>
              <input
                type="text"
                name="itemName"
                placeholder="e.g., Blue Water Bottle, ID Card"
                value={formData.itemName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Report Type *</label>
              <select name="reportType" value={formData.reportType} onChange={handleChange}>
                <option value="Lost">Lost</option>
                <option value="Found">Found</option>
              </select>
            </div>

            <div className="form-group">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                placeholder="e.g., Library 2nd Floor, Canteen"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Date *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label>Description *</label>
              <textarea
                name="description"
                rows="2"
                placeholder="Provide color, brand, or identifying details..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" className="submit-btn">
            Submit Report
          </button>
        </form>
      </div>

      <input
        type="text"
        className="search-bar"
        placeholder="Search reports by item name..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p>Loading reports...</p>
      ) : reports.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#64748b' }}>No reports found.</p>
      ) : (
        <div className="reports-grid">
          {reports.map((report) => (
            <div className="report-card" key={report._id}>
              <div>
                <div className="card-header">
                  <h3>{report.itemName}</h3>
                  <span className={`badge ${report.reportType}`}>{report.reportType}</span>
                </div>
                <div className="report-details">
                  <p><strong>Description:</strong> {report.description}</p>
                  <p><strong>Location:</strong> {report.location}</p>
                  <p><strong>Date:</strong> {report.date}</p>
                </div>
              </div>
              <button className="delete-btn" onClick={() => handleDelete(report._id)}>
                Delete / Item Returned
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
