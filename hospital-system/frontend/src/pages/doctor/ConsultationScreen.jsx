import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/DashboardLayout';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import api from '../../api/axios';

const ConsultationScreen = () => {
  const { user } = useAuth();
  const [next, setNext] = useState(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const fetchNext = () => {
    api.get(`/queue/${user.id}/next`)
      .then((res) => setNext(res.data.data.next))
      .finally(() => setLoading(false));
  };

  useEffect(fetchNext, []);
  useSocket(user?.id, { queue_updated: fetchNext, next_patient_called: fetchNext });

  const completeConsultation = async () => {
    if (!next) return;
    setActing(true);
    try {
      await api.put(`/appointments/${next.appointmentId}/status`, { status: 'Completed' });
      toast.success('Consultation marked complete');
      fetchNext();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setActing(false);
    }
  };

  return (
    <DashboardLayout role="doctor" title="Consultation Screen">
      <div className="max-w-xl mx-auto">
        <div className="card text-center">
          {loading ? (
            <p className="text-slate-400 py-10">Loading...</p>
          ) : !next ? (
            <EmptyState title="No patients waiting" subtitle="You're all caught up for now." />
          ) : (
            <>
              <p className="text-sm text-slate-400 mb-2">Now Consulting</p>
              <div className="w-16 h-16 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                {next.patientName?.[0]?.toUpperCase()}
              </div>
              <h2 className="text-xl font-semibold text-slate-800">{next.patientName}</h2>
              <p className="text-sm text-slate-500 mt-1">Queue #{next.queueNumber} · {next.appointmentTime}</p>
              <button onClick={completeConsultation} disabled={acting} className="btn-primary mt-6 px-8">
                {acting ? 'Updating...' : 'Complete & Call Next Patient'}
              </button>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ConsultationScreen;
