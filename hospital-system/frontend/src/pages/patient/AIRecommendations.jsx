import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import api from '../../api/axios';

const AIRecommendations = () => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/doctors').then((res) => {
      setDoctors(res.data.data.doctors);
      if (res.data.data.doctors.length) setSelectedDoctor(res.data.data.doctors[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!selectedDoctor) return;
    setLoading(true);
    api.get(`/ai/recommendation/${selectedDoctor}`)
      .then((res) => setRecommendations(res.data.data.recommended_slots))
      .finally(() => setLoading(false));
  }, [selectedDoctor]);

  return (
    <DashboardLayout role="patient" title="AI Recommended Slots">
      <div className="card mb-6">
        <p className="text-sm text-slate-500 mb-4">
          Our recommendation engine analyzes booking frequency, peak hours, and cancellation
          patterns to suggest the least congested slots for each doctor.
        </p>
        <label className="label">Select a doctor</label>
        <select className="input-field max-w-sm" value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)}>
          {doctors.map((d) => <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>)}
        </select>
      </div>

      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-4">Top 5 Recommended Slots</h2>
        {loading ? <Loader /> : recommendations.length === 0 ? (
          <EmptyState title="No recommendations available" />
        ) : (
          <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {recommendations.map((slot, idx) => (
              <div key={slot} className="p-4 rounded-xl border border-brand-100 bg-brand-50 text-center">
                <span className="badge bg-brand-600 text-white mb-2">#{idx + 1}</span>
                <p className="font-semibold text-slate-800 mt-2">{slot}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AIRecommendations;
