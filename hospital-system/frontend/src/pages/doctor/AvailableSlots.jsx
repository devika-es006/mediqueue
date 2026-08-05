import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const todayStr = () => new Date().toISOString().slice(0, 10);

const AvailableSlots = () => {
  const { user } = useAuth();
  const [date, setDate] = useState(todayStr());
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cached, setCached] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get('/slots', { params: { doctor_id: user.id, date } })
      .then((res) => { setSlots(res.data.data.slots); setCached(res.data.data.cached); })
      .finally(() => setLoading(false));
  }, [date]);

  return (
    <DashboardLayout role="doctor" title="Available Slots">
      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-semibold text-slate-800">Remaining Slots</h2>
          <input type="date" className="input-field max-w-xs" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        {loading ? <Loader /> : (
          <>
            <p className="text-xs text-slate-400 mb-3">{cached ? 'Served from Redis cache' : 'Freshly computed and cached'}</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {slots.map((s) => (
                <div key={s} className="p-3 rounded-lg border border-green-100 bg-green-50 text-center text-sm font-medium text-green-700">
                  {s}
                </div>
              ))}
              {slots.length === 0 && <p className="text-sm text-slate-400 col-span-full">No slots remaining for this date — fully booked.</p>}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AvailableSlots;
