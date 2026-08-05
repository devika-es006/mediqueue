/**
 * Seed script: populates MongoDB with sample doctors, patients, an admin
 * account, and a handful of appointments so the app is usable immediately.
 * Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

const hash = async (pw) => bcrypt.hash(pw, 10);

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('[Seed] Connected to MongoDB');

  await User.deleteMany({});
  await Appointment.deleteMany({});
  console.log('[Seed] Cleared existing Users & Appointments');

  const password = await hash('password123');

  const admin = await User.create({
    name: 'System Admin',
    email: 'admin@hospital.com',
    password,
    role: 'admin',
  });

  const doctors = await User.insertMany([
    { name: 'Dr. Aisha Rao', email: 'aisha.rao@hospital.com', password, role: 'doctor', specialization: 'Cardiology' },
    { name: 'Dr. Vikram Shetty', email: 'vikram.shetty@hospital.com', password, role: 'doctor', specialization: 'Orthopedics' },
    { name: 'Dr. Meera Nair', email: 'meera.nair@hospital.com', password, role: 'doctor', specialization: 'Pediatrics' },
    { name: 'Dr. Rohan Das', email: 'rohan.das@hospital.com', password, role: 'doctor', specialization: 'Dermatology' },
  ]);

  const patients = await User.insertMany([
    { name: 'Anjali Kumar', email: 'anjali.kumar@example.com', password, role: 'patient', phone: '9000000001' },
    { name: 'Suresh Pillai', email: 'suresh.pillai@example.com', password, role: 'patient', phone: '9000000002' },
    { name: 'Fatima Sheikh', email: 'fatima.sheikh@example.com', password, role: 'patient', phone: '9000000003' },
    { name: 'Karan Malhotra', email: 'karan.malhotra@example.com', password, role: 'patient', phone: '9000000004' },
  ]);

  const today = new Date().toISOString().slice(0, 10);

  const sampleAppointments = [
    { patient_id: patients[0]._id, doctor_id: doctors[0]._id, appointment_date: today, time_slot: '10:00 AM', queue_number: 1, consultation_status: 'Pending' },
    { patient_id: patients[1]._id, doctor_id: doctors[0]._id, appointment_date: today, time_slot: '10:30 AM', queue_number: 2, consultation_status: 'Pending' },
    { patient_id: patients[2]._id, doctor_id: doctors[1]._id, appointment_date: today, time_slot: '11:00 AM', queue_number: 1, consultation_status: 'Pending' },
    { patient_id: patients[3]._id, doctor_id: doctors[2]._id, appointment_date: today, time_slot: '02:00 PM', queue_number: 1, consultation_status: 'Pending' },
  ];

  await Appointment.insertMany(sampleAppointments);

  console.log('[Seed] Created:');
  console.log(`  Admin:    admin@hospital.com / password123`);
  console.log(`  Doctors:  ${doctors.map((d) => d.email).join(', ')} (password123)`);
  console.log(`  Patients: ${patients.map((p) => p.email).join(', ')} (password123)`);
  console.log('[Seed] Note: Redis queues will auto-rebuild from MongoDB on first queue request.');

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
