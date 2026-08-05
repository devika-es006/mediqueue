import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import api from '../../api/axios';

const todayStr = () => new Date().toISOString().slice(0, 10);

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchToday = () => {
    api.get('/appointments/doctor', { params: { date: todayStr() } })
      .then((res) => setAppointments(res.data.data.appointments))
      .finally(() => setLoading(false));
  };

  useEffect(fetchToday, []);
  useSocket(user?.id, {
    queue_updated: fetchToday,
    appointment_created: fetchToday,
    appointment_cancelled: fetchToday,
    consultation_completed: fetchToday,
  });

  const pending = appointments.filter((a) => a.consultation_status === 'Pending').length;
  const completed = appointments.filter((a) => a.consultation_status === 'Completed').length;

  return (
    <DashboardLayout role="doctor" title="Doctor Dashboard">
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="card"><p className="text-sm text-slate-400">Today's Total</p><p className="text-2xl font-bold text-slate-800 mt-1">{appointments.length}</p></div>
        <div className="card"><p className="text-sm text-slate-400">Waiting</p><p className="text-2xl font-bold text-amber-600 mt-1">{pending}</p></div>
        <div className="card"><p className="text-sm text-slate-400">Completed</p><p className="text-2xl font-bold text-green-600 mt-1">{completed}</p></div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-4">Today's Appointments</h2>
        {loading ? <Loader /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100">
                  <th className="py-2 pr-4">Queue #</th>
                  <th className="py-2 pr-4">Patient</th>
                  <th className="py-2 pr-4">Slot</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a._id} className="border-b border-slate-50">
                    <td className="py-3 pr-4 font-medium text-slate-700">#{a.queue_number}</td>
                    <td className="py-3 pr-4 text-slate-600">{a.patient_id?.name}</td>
                    <td className="py-3 pr-4 text-slate-500">{a.time_slot}</td>
                    <td className="py-3 pr-4"><StatusBadge status={a.consultation_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
