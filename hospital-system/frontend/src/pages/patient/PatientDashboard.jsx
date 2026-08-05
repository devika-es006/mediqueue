import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import api from '../../api/axios';

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments/my?limit=5')
      .then((res) => setAppointments(res.data.data.appointments))
      .finally(() => setLoading(false));
  }, []);

  const upcoming = appointments.filter((a) => a.consultation_status === 'Pending' || a.consultation_status === 'In Progress');

  return (
    <DashboardLayout role="patient" title="Patient Dashboard">
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="card">
          <p className="text-sm text-slate-400">Upcoming Appointments</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{upcoming.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400">Total Appointments</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{appointments.length}</p>
        </div>
        <div className="card flex flex-col justify-between">
          <p className="text-sm text-slate-400">Quick Action</p>
          <Link to="/patient/book" className="btn-primary text-center mt-2 text-sm">Book Appointment</Link>
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-4">Recent Appointments</h2>
        {loading ? <Loader /> : appointments.length === 0 ? (
          <EmptyState title="No appointments yet" subtitle="Book your first appointment to get started." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100">
                  <th className="py-2 pr-4">Doctor</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Slot</th>
                  <th className="py-2 pr-4">Queue #</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a._id} className="border-b border-slate-50">
                    <td className="py-3 pr-4 font-medium text-slate-700">{a.doctor_id?.name}</td>
                    <td className="py-3 pr-4 text-slate-500">{a.appointment_date}</td>
                    <td className="py-3 pr-4 text-slate-500">{a.time_slot}</td>
                    <td className="py-3 pr-4 text-slate-500">#{a.queue_number}</td>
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

export default PatientDashboard;
