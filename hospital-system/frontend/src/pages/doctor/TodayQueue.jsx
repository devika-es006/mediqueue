import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import api from '../../api/axios';

const todayStr = () => new Date().toISOString().slice(0, 10);

const TodayQueue = () => {
  const { user } = useAuth();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);

  const fetchQueue = () => {
    api.get(`/queue/${user.id}`, { params: { date: todayStr() } })
      .then((res) => setQueue(res.data.data.queue))
      .finally(() => setLoading(false));
  };

  useEffect(fetchQueue, []);
  useSocket(user?.id, { queue_updated: fetchQueue });

  const markComplete = async (appointmentId) => {
    setActingId(appointmentId);
    try {
      await api.put(`/appointments/${appointmentId}/status`, { status: 'Completed' });
      toast.success('Marked as completed. Next patient notified.');
      fetchQueue();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setActingId(null);
    }
  };

  const startConsultation = async (appointmentId) => {
    setActingId(appointmentId);
    try {
      await api.put(`/appointments/${appointmentId}/status`, { status: 'In Progress' });
      toast.info('Consultation started');
      fetchQueue();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setActingId(null);
    }
  };

  return (
    <DashboardLayout role="doctor" title="Today's Live Queue">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800">Queue ({queue.length})</h2>
          <span className="badge bg-green-100 text-green-700">● Live</span>
        </div>
        {loading ? <Loader /> : queue.length === 0 ? (
          <EmptyState title="Queue is empty" subtitle="No patients waiting right now." />
        ) : (
          <ul className="divide-y divide-slate-50">
            {queue.map((q, idx) => (
              <li key={q.appointmentId} className="flex items-center justify-between py-4">
                <div className="flex items-center gap-4">
                  <span className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${idx === 0 ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {q.position}
                  </span>
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{q.patient.name}</p>
                    <p className="text-xs text-slate-400">Slot: {q.timeSlot} · Queue #{q.queueNumber}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {idx === 0 && (
                    <button
                      onClick={() => startConsultation(q.appointmentId)}
                      disabled={actingId === q.appointmentId}
                      className="btn-secondary text-xs px-3 py-1.5"
                    >
                      Start
                    </button>
                  )}
                  <button
                    onClick={() => markComplete(q.appointmentId)}
                    disabled={actingId === q.appointmentId}
                    className="btn-primary text-xs px-3 py-1.5"
                  >
                    {actingId === q.appointmentId ? 'Updating...' : 'Mark Complete'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TodayQueue;
