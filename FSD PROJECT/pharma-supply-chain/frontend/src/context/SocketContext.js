import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      const s = io('http://localhost:5000');
      s.emit('join_room', user.role);

      s.on('counterfeit_alert', (data) => {
        setNotifications(prev => [{
          id: Date.now(), type: 'danger', icon: '🚨',
          message: `COUNTERFEIT DETECTED: ${data.drugName} (Batch: ${data.batch}) - Score: ${data.score}`,
          time: new Date().toLocaleTimeString()
        }, ...prev.slice(0, 19)]);
      });

      s.on('batch_created', (data) => {
        setNotifications(prev => [{
          id: Date.now(), type: 'success', icon: '✅',
          message: `New batch registered: ${data.drugName} by ${data.manufacturer}`,
          time: new Date().toLocaleTimeString()
        }, ...prev.slice(0, 19)]);
      });

      s.on('batch_transferred', (data) => {
        setNotifications(prev => [{
          id: Date.now(), type: 'info', icon: '🚚',
          message: `Batch ${data.batchId} (${data.drugName}) transferred to ${data.toLocation}`,
          time: new Date().toLocaleTimeString()
        }, ...prev.slice(0, 19)]);
      });

      s.on('expiry_warning', (data) => {
        setNotifications(prev => [{
          id: Date.now(), type: 'warning', icon: '⚠️',
          message: data.message,
          time: new Date().toLocaleTimeString()
        }, ...prev.slice(0, 19)]);
      });

      setSocket(s);
      return () => s.disconnect();
    }
  }, [user]);

  const clearNotification = (id) => setNotifications(prev => prev.filter(n => n.id !== id));
  const clearAll = () => setNotifications([]);

  return (
    <SocketContext.Provider value={{ socket, notifications, clearNotification, clearAll }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
