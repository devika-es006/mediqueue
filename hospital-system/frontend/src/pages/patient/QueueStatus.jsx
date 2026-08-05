import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import api from '../../api/axios';

const todayStr = () => new Date().toISOString().slice(0, 10);

const QueueStatus = () => {
  const { user } = useAuth();
  const [myAppointment, setMyAppointment] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActiveAppointment = async () => {
    const res = await api.get('/appointments/my', { params: { status: 'Pending', limit: 1 } });
    return res.data.data.appointments[0] || null;
  };

  const fetchQueue = async (doctorId, date) => {
    const res = await api.get(`/queue/${doctorId}`, { params: { date } });
    setQueue(res.data.data.queue);
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      const appt = await fetchActiveAppointment();
      setMyAppointment(appt);
      if (appt) await fetchQueue(appt.doctor_id._id || appt.doctor_id, appt.appointment_date);
      setLoading(false);
    })();
  }, []);

  useSocket(myAppointment?.doctor_id?._id || myAppointment?.doctor_id, {
    queue_updated: () => {
      if (myAppointment) fetchQueue(myAppointment.doctor_id._id || myAppointment.doctor_id, myAppointment.appointment_date);
    },
  });

  const myPosition = queue.findIndex((q) => q.appointmentId === myAppointment?._id) + 1;

  return (
    <DashboardLayout role="patient" title="Queue Status">
      {loading ? <Loader /> : !myAppointment ? (
        <div className="card"><EmptyState title="No active appointment" subtitle="You don't have a pending appointment to track right now." /></div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="card lg:col-span-1 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-slate-400 mb-2">Your Position in Queue</p>
            <p className="text-5xl font-bold text-brand-600">{myPosition > 0 ? myPosition : '—'}</p>
            <p className="text-sm text-slate-400 mt-2">Queue Number #{myAppointment.queue_number}</p>
            <p className="text-xs text-slate-400 mt-4">Updates live — no need to refresh</p>
          </div>
          <div className="card lg:col-span-2">
            <h2 className="font-semibold text-slate-800 mb-4">Live Queue</h2>
            {queue.length === 0 ? <EmptyState title="Queue is empty" /> : (
              <ul className="divide-y divide-slate-50">
                {queue.map((q) => (
                  <li key={q.appointmentId} className={`flex items-center justify-between py-3 ${q.appointmentId === myAppointment._id ? 'bg-brand-50 -mx-2 px-2 rounded-lg' : ''}`}>
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center">{q.position}</span>
                      <span className="text-sm font-medium text-slate-700">{q.appointmentId === myAppointment._id ? 'You' : q.patient.name}</span>
                    </div>
                    <span className="text-xs text-slate-400">{q.timeSlot}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default QueueStatus;
