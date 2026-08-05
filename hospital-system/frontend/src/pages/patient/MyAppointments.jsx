import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import api from '../../api/axios';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1 });
  const [cancellingId, setCancellingId] = useState(null);

  const fetchAppointments = () => {
    setLoading(true);
    api.get('/appointments/my', { params: { date: dateFilter || undefined, page, limit: 6 } })
      .then((res) => {
        setAppointments(res.data.data.appointments);
        setPagination(res.data.data.pagination);
      })
      .finally(() => setLoading(false));
  };

  useEffect(fetchAppointments, [dateFilter, page]);

  const handleCancel = async (id) => {
    setCancellingId(id);
    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <DashboardLayout role="patient" title="My Appointments">
      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-semibold text-slate-800">All Appointments</h2>
          <input
            type="date" className="input-field max-w-xs"
            value={dateFilter}
            onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
          />
        </div>

        {loading ? <Loader /> : appointments.length === 0 ? (
          <EmptyState title="No appointments found" subtitle="Try adjusting the date filter or book a new appointment." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-slate-100">
                    <th className="py-2 pr-4">Doctor</th>
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Slot</th>
                    <th className="py-2 pr-4">Queue #</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4"></th>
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
                      <td className="py-3 pr-4">
                        {a.consultation_status === 'Pending' && (
                          <button
                            onClick={() => handleCancel(a._id)}
                            disabled={cancellingId === a._id}
                            className="btn-danger text-xs px-3 py-1.5"
                          >
                            {cancellingId === a._id ? 'Cancelling...' : 'Cancel'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between items-center mt-4 text-sm text-slate-500">
              <span>Page {page} of {pagination.pages || 1}</span>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary text-xs px-3 py-1.5">Prev</button>
                <button disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)} className="btn-secondary text-xs px-3 py-1.5">Next</button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyAppointments;
