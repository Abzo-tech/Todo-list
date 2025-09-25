import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';

const NotificationContext = createContext();

const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children, userId }) => {
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);

  // Supprimer une notification
  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  // Ajouter une notification
  const addNotification = useCallback((message, type = 'info', duration = 5000) => {
    const id = Date.now() + Math.random();
    const notification = {
      id,
      message,
      type, // 'success', 'error', 'warning', 'info'
      duration,
      timestamp: new Date(),
    };

    setNotifications(prev => [...prev, notification]);

    // Auto-suppression après la durée
    if (duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, duration);
    }

    return id;
  }, [removeNotification]);

  // Initialiser Socket.io
  useEffect(() => {
    if (!userId) return;

    const newSocket = io('http://localhost:3000', {
      transports: ['websocket', 'polling'],
      upgrade: true,
    });

    setSocket(newSocket);

    // Rejoindre la room de l'utilisateur
    newSocket.emit('join', userId);

    // Écouter les notifications temps réel
    newSocket.on('notification', (notification) => {
      addNotification(notification.message, notification.type, notification.duration);
    });

    // Écouter les mises à jour de tâches
    newSocket.on('taskUpdated', (data) => {
      addNotification(data.message, data.type || 'info');
    });

    newSocket.on('taskShared', (data) => {
      addNotification(data.message, data.type || 'success');
    });

    newSocket.on('taskCreated', (data) => {
      addNotification(data.message, data.type || 'success');
    });

    return () => {
      if (newSocket) {
        newSocket.emit('leave', userId);
        newSocket.disconnect();
      }
    };
  }, [userId, addNotification]);

  // Fonction globale pour compatibilité
  useEffect(() => {
    window.addGlobalNotification = addNotification;
  }, [addNotification]);

  // Émettre des événements via Socket
  const emitEvent = useCallback((event, data) => {
    if (socket) {
      socket.emit(event, data);
    }
  }, [socket]);

  const value = {
    notifications,
    addNotification,
    removeNotification,
    emitEvent,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export { useNotifications };
