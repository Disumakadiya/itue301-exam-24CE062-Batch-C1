import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function DoctorPanel() {
  const { role, token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [appointmentId, setAppointmentId] = useState('');
  const [targetStatus, setTargetStatus] = useState('checked-in');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'doctor') return;
    fetch(`${API_URL}/doctors`)
      .then((r) => r.json())
      .then((json) => setDoctors(json.data || []))
      .catch(() => {});
  }, [role]);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleToggleAvailability = async (id) => {
    setFeedback('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/doctors/${id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Failed to update availability');
        return;
      }
      setDoctors((prev) => prev.map((d) => (d._id === id ? json.data : d)));
      setFeedback(`Updated availability for ${json.data.name} (cache invalidated).`);
    } catch {
      setError('Network error while updating doctor availability.');
    }
  };

  const handleAdvanceStatus = async (e) => {
    e.preventDefault();
    setFeedback('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: targetStatus }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Failed to advance status');
        return;
      }
      setFeedback(
        `Appointment ${json.data.appointmentNo} moved to '${json.data.status}'.`
      );
    } catch {
      setError('Network error while updating appointment status.');
    }
  };

  return (
    <section className="page-container">
      <div className="card">
        <h1 className="page-title">Doctor Panel</h1>
        <p className="page-subtitle">
          Manage consultation status updates and doctor availability.
        </p>

        {feedback && <div className="alert alert-success">{feedback}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <div className="doctor-tools-grid">
          <div className="tool-panel">
            <h2>Appointment Status Updates</h2>
            <p className="muted-text">
              Move a patient visit forward sequentially: booked → checked-in →
              in-consultation → completed.
            </p>
            <form onSubmit={handleAdvanceStatus} className="form-stack">
              <label className="form-field">
                <span>Appointment ID</span>
                <input
                  type="text"
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                  placeholder="Paste MongoDB Appointment _id"
                  required
                />
              </label>
              <label className="form-field">
                <span>Next Status</span>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value)}
                >
                  <option value="checked-in">checked-in</option>
                  <option value="in-consultation">in-consultation</option>
                  <option value="completed">completed</option>
                </select>
              </label>
              <button type="submit" className="btn btn-primary">
                Advance Status
              </button>
            </form>
          </div>

          <div className="tool-panel">
            <h2>Doctor Availability (Cache Invalidation)</h2>
            <ul className="doctor-availability-list">
              {doctors.map((doc) => (
                <li key={doc._id} className="doctor-availability-item">
                  <div>
                    <strong>{doc.name}</strong>
                    <div className="muted-text">
                      {doc.specialization} · ₹{doc.consultationFee}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      doc.isAvailable ? 'btn-secondary' : 'btn-primary'
                    }`}
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    {doc.isAvailable ? 'Available (Toggle Off)' : 'Unavailable (Toggle On)'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
