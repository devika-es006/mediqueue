import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import api from '../../api/axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics').then((res) => setStats(res.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout role="admin" title="Admin Dashboard"><Loader /></DashboardLayout>;

  const cards = [
    { label: 'Total Doctors', value: stats.totalDoctors },
    { label: 'Total Patients', value: stats.totalPatients },
    { label: "Today's Appointments", value: stats.todaysAppointments },
    { label: 'Total Appointments', value: stats.totalAppointments },
  ];

  return (
    <DashboardLayout role="admin" title="Admin Dashboard">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <p className="text-sm text-slate-400">{c.label}</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Status Breakdown</h2>
          <div className="space-y-3">
            {Object.entries(stats.statusBreakdown).map(([status, count]) => (
              <div key={status}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">{status}</span>
                  <span className="text-slate-400">{count}</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full"
                    style={{ width: `${stats.totalAppointments ? (count / stats.totalAppointments) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Busiest Doctors</h2>
          <ul className="divide-y divide-slate-50">
            {stats.busiestDoctors.map((d) => (
              <li key={d.name} className="flex justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium text-slate-700">{d.name}</p>
                  <p className="text-xs text-slate-400">{d.specialization}</p>
                </div>
                <span className="font-semibold text-brand-600">{d.count}</span>
              </li>
            ))}
            {stats.busiestDoctors.length === 0 && <p className="text-sm text-slate-400 py-4">No data yet.</p>}
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
