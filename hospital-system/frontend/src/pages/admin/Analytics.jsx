import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import api from '../../api/axios';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics').then((res) => setStats(res.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout role="admin" title="Analytics"><Loader /></DashboardLayout>;

  const maxCount = Math.max(...stats.busiestDoctors.map((d) => d.count), 1);

  return (
    <DashboardLayout role="admin" title="Appointment Analytics">
      <div className="grid sm:grid-cols-4 gap-4 mb-6">
        <div className="card"><p className="text-sm text-slate-400">Total Appointments</p><p className="text-2xl font-bold mt-1">{stats.totalAppointments}</p></div>
        <div className="card"><p className="text-sm text-slate-400">Pending</p><p className="text-2xl font-bold mt-1 text-amber-600">{stats.statusBreakdown.Pending}</p></div>
        <div className="card"><p className="text-sm text-slate-400">Completed</p><p className="text-2xl font-bold mt-1 text-green-600">{stats.statusBreakdown.Completed}</p></div>
        <div className="card"><p className="text-sm text-slate-400">Cancelled</p><p className="text-2xl font-bold mt-1 text-red-600">{stats.statusBreakdown.Cancelled}</p></div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-6">Busiest Doctors (by appointment volume)</h2>
        <div className="space-y-4">
          {stats.busiestDoctors.map((d) => (
            <div key={d.name}>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-slate-700">{d.name} <span className="text-slate-400 font-normal">· {d.specialization}</span></span>
                <span className="text-slate-500">{d.count}</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-500 rounded-full" style={{ width: `${(d.count / maxCount) * 100}%` }} />
              </div>
            </div>
          ))}
          {stats.busiestDoctors.length === 0 && <p className="text-sm text-slate-400">No appointment data yet.</p>}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
