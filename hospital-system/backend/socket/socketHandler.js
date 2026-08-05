const { Server } = require('socket.io');
const { appEvents, EVENTS } = require('../events/appointmentEvents');

let ioInstance;

/**
 * Initializes Socket.IO on top of the HTTP server, and wires the internal
 * event bus (appEvents) to broadcast real-time updates to connected clients.
 * Rooms are namespaced per doctor so patients/doctors only get relevant updates:
 *   - `doctor:<doctorId>` room -> queue/consultation updates for that doctor
 */
const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    socket.on('join_doctor_room', (doctorId) => {
      socket.join(`doctor:${doctorId}`);
    });

    socket.on('leave_doctor_room', (doctorId) => {
      socket.leave(`doctor:${doctorId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  // Bridge internal domain events -> real-time Socket.IO broadcasts
  appEvents.on(EVENTS.APPOINTMENT_CREATED, (payload) => {
    ioInstance.to(`doctor:${payload.doctorId}`).emit(EVENTS.APPOINTMENT_CREATED, payload);
  });

  appEvents.on(EVENTS.APPOINTMENT_CANCELLED, (payload) => {
    ioInstance.to(`doctor:${payload.doctorId}`).emit(EVENTS.APPOINTMENT_CANCELLED, payload);
  });

  appEvents.on(EVENTS.CONSULTATION_COMPLETED, (payload) => {
    ioInstance.to(`doctor:${payload.doctorId}`).emit(EVENTS.CONSULTATION_COMPLETED, payload);
  });

  appEvents.on(EVENTS.NEXT_PATIENT_CALLED, (payload) => {
    ioInstance.to(`doctor:${payload.doctorId}`).emit(EVENTS.NEXT_PATIENT_CALLED, payload);
  });

  appEvents.on(EVENTS.QUEUE_UPDATED, (payload) => {
    ioInstance.to(`doctor:${payload.doctorId}`).emit(EVENTS.QUEUE_UPDATED, payload);
  });

  return ioInstance;
};

const getIO = () => {
  if (!ioInstance) throw new Error('Socket.IO not initialized');
  return ioInstance;
};

module.exports = { initSocket, getIO };
