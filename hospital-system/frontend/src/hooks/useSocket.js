import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

/**
 * Connects to Socket.IO, joins the given doctor's room, and wires up
 * event listeners passed as { eventName: handler } pairs. Cleans up on unmount.
 */
export const useSocket = (doctorId, handlers = {}) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!doctorId) return undefined;

    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.emit('join_doctor_room', doctorId);

    Object.entries(handlers).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      socket.emit('leave_doctor_room', doctorId);
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId]);

  return socketRef;
};
