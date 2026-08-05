import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

import PatientDashboard from './pages/patient/PatientDashboard';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import QueueStatus from './pages/patient/QueueStatus';
import AIRecommendations from './pages/patient/AIRecommendations';

import DoctorDashboard from './pages/doctor/DoctorDashboard';
import TodayQueue from './pages/doctor/TodayQueue';
import AvailableSlots from './pages/doctor/AvailableSlots';
import ConsultationScreen from './pages/doctor/ConsultationScreen';

import AdminDashboard from './pages/admin/AdminDashboard';
import Doctors from './pages/admin/Doctors';
import Patients from './pages/admin/Patients';
import Analytics from './pages/admin/Analytics';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/patient" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />
      <Route path="/patient/book" element={<ProtectedRoute allowedRoles={['patient']}><BookAppointment /></ProtectedRoute>} />
      <Route path="/patient/appointments" element={<ProtectedRoute allowedRoles={['patient']}><MyAppointments /></ProtectedRoute>} />
      <Route path="/patient/queue" element={<ProtectedRoute allowedRoles={['patient']}><QueueStatus /></ProtectedRoute>} />
      <Route path="/patient/ai" element={<ProtectedRoute allowedRoles={['patient']}><AIRecommendations /></ProtectedRoute>} />

      <Route path="/doctor" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
      <Route path="/doctor/queue" element={<ProtectedRoute allowedRoles={['doctor']}><TodayQueue /></ProtectedRoute>} />
      <Route path="/doctor/slots" element={<ProtectedRoute allowedRoles={['doctor']}><AvailableSlots /></ProtectedRoute>} />
      <Route path="/doctor/consultation" element={<ProtectedRoute allowedRoles={['doctor']}><ConsultationScreen /></ProtectedRoute>} />

      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/doctors" element={<ProtectedRoute allowedRoles={['admin']}><Doctors /></ProtectedRoute>} />
      <Route path="/admin/patients" element={<ProtectedRoute allowedRoles={['admin']}><Patients /></ProtectedRoute>} />
      <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['admin']}><Analytics /></ProtectedRoute>} />

      <Route path="*" element={<Home />} />
    </Routes>
  );
}

export default App;
