import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/DashboardLayout';
import Loader from '../../components/Loader';
import api from '../../api/axios';

const emptyForm = { name: '', email: '', password: '', specialization: '' };

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchDoctors = () => {
    api.get('/admin/doctors').then((res) => setDoctors(res.data.data.doctors)).finally(() => setLoading(false));
  };
  useEffect(fetchDoctors, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/doctors', form);
      toast.success('Doctor added successfully');
      setForm(emptyForm);
      setShowForm(false);
      fetchDoctors();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add doctor');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.put(`/admin/doctors/${id}/toggle-status`);
      fetchDoctors();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <DashboardLayout role="admin" title="Manage Doctors">
      <div className="flex justify-end mb-4">
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary text-sm">
          {showForm ? 'Cancel' : '+ Add Doctor'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card mb-6 grid sm:grid-cols-2 gap-4">
          <div><label className="label">Name</label><input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label">Email</label><input required type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className="label">Password</label><input required type="password" minLength={6} className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <div><label className="label">Specialization</label><input required className="input-field" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} /></div>
          <div className="sm:col-span-2"><button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Doctor'}</button></div>
        </form>
      )}

      <div className="card">
        {loading ? <Loader /> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-400 border-b border-slate-100">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Specialization</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4"></th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((d) => (
                <tr key={d._id} className="border-b border-slate-50">
                  <td className="py-3 pr-4 font-medium text-slate-700">{d.name}</td>
                  <td className="py-3 pr-4 text-slate-500">{d.email}</td>
                  <td className="py-3 pr-4 text-slate-500">{d.specialization}</td>
                  <td className="py-3 pr-4">
                    <span className={`badge ${d.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {d.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <button onClick={() => toggleStatus(d._id)} className="btn-secondary text-xs px-3 py-1.5">
                      {d.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Doctors;
