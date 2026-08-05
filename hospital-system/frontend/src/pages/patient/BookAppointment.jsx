import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const todayStr = () => new Date().toISOString().slice(0, 10);

const BookAppointment = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [date, setDate] = useState(todayStr());
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    api.get('/doctors', { params: search ? { search } : {} }).then((res) => setDoctors(res.data.data.doctors));
  }, [search]);

  useEffect(() => {
    if (!selectedDoctor || !date) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    api.get('/slots', { params: { doctor_id: selectedDoctor, date } })
      .then((res) => setSlots(res.data.data.slots))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedDoctor, date]);

  const handleBook = async () => {
    if (!selectedDoctor || !selectedSlot) {
      toast.warning('Please select a doctor and a time slot');
      return;
    }
    setBooking(true);
    try {
      const res = await api.post('/appointments', {
        patient_id: user.id,
        doctor_id: selectedDoctor,
        date,
        time_slot: selectedSlot,
      });
      toast.success(`Appointment booked! Your queue number is #${res.data.data.queue_number}`);
      setSelectedSlot('');
      setSlots((prev) => prev.filter((s) => s !== selectedSlot));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  return (
    <DashboardLayout role="patient" title="Book Appointment">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="font-semibold text-slate-800 mb-4">1. Choose a Doctor</h2>
            <input
              className="input-field mb-4"
              placeholder="Search by name or specialization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="grid sm:grid-cols-2 gap-3">
              {doctors.map((d) => (
                <button
                  key={d._id}
                  onClick={() => { setSelectedDoctor(d._id); setSelectedSlot(''); }}
                  className={`text-left p-3 rounded-lg border transition-colors ${
                    selectedDoctor === d._id ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:border-brand-300'
                  }`}
                >
                  <p className="font-medium text-slate-800 text-sm">{d.name}</p>
                  <p className="text-xs text-slate-500">{d.specialization}</p>
                </button>
              ))}
              {doctors.length === 0 && <p className="text-sm text-slate-400 col-span-2">No doctors found.</p>}
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold text-slate-800 mb-4">2. Choose Date &amp; Time Slot</h2>
            <div className="mb-4">
              <label className="label">Date</label>
              <input
                type="date" className="input-field max-w-xs" value={date} min={todayStr()}
                onChange={(e) => { setDate(e.target.value); setSelectedSlot(''); }}
              />
            </div>
            {!selectedDoctor ? (
              <p className="text-sm text-slate-400">Select a doctor first to see available slots.</p>
            ) : loadingSlots ? (
              <Loader label="Fetching available slots..." />
            ) : slots.length === 0 ? (
              <p className="text-sm text-slate-400">No slots available for this date.</p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      selectedSlot === slot ? 'bg-brand-600 text-white border-brand-600' : 'border-slate-200 text-slate-600 hover:border-brand-300'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card h-fit sticky top-6">
          <h2 className="font-semibold text-slate-800 mb-4">Booking Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Doctor</span><span className="font-medium">{doctors.find((d) => d._id === selectedDoctor)?.name || '—'}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Date</span><span className="font-medium">{date}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Time Slot</span><span className="font-medium">{selectedSlot || '—'}</span></div>
          </div>
          <button onClick={handleBook} disabled={booking || !selectedSlot} className="btn-primary w-full mt-5">
            {booking ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BookAppointment;
