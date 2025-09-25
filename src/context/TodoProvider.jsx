import { createContext, useState, useEffect, useContext, useCallback } from "react";
import { AuthContext } from "./AuthProvider";

const TodoContext = createContext();

const API_BASE_URL = 'http://localhost:3000';

function TodoProvider({ children, onGlobalNotification }) {
  const [todos, setTodos] = useState([]);
  const [editingTodo, setEditingTodo] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [pendingAudioBlob, setPendingAudioBlob] = useState(null);
  const { user } = useContext(AuthContext);

  // Charger les todos depuis l'API
  const fetchTodos = useCallback(async () => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/tasks`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const todosData = await response.json();
        setTodos(todosData);
      } else {
        console.error('Erreur API:', response.status, response.statusText);
        // Si le token est invalide, déconnecter l'utilisateur
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.reload();
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des todos:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Charger toutes les tâches de tous les utilisateurs
  const fetchAllUsersTodos = useCallback(async () => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/tasks/all-users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const todosData = await response.json();
        setTodos(todosData);
      } else {
        console.error('Erreur API:', response.status, response.statusText);
        // Si le token est invalide, déconnecter l'utilisateur
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.reload();
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des todos de tous les utilisateurs:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Récupérer les tâches catégorisées
  const getAllTasksCategorized = useCallback(async () => {
    if (!user) return null;

    const token = localStorage.getItem('token');
    if (!token) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/categorized`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const categorizedData = await response.json();
        return categorizedData;
      } else {
        console.error('Erreur API:', response.status, response.statusText);
        // Si le token est invalide, déconnecter l'utilisateur
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.reload();
        }
        return null;
      }
    } catch (error) {
      console.error('Erreur lors du chargement des tâches catégorisées:', error);
      return null;
    }
  }, [user]);

  // Charger les todos quand l'utilisateur change
  useEffect(() => {
    if (user) {
      // Load all tasks from all users by default when user connects
      fetchAllUsersTodos();
    } else {
      setTodos([]);
    }
  }, [user, fetchAllUsersTodos]); // Load all users' tasks by default

  // Méthodes pour l'archivage des tâches
  const archiveTask = async (id) => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${id}/archive`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Mettre à jour immédiatement l'état local
        setTodos(prevTodos => prevTodos.map(todo =>
          todo.id === id ? { ...todo, archived: true } : todo
        ));
        return { success: true };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.error };
      }
    } catch {
      return { success: false, error: "Erreur de connexion au serveur" };
    }
  };

  const unarchiveTask = async (id) => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${id}/unarchive`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Mettre à jour immédiatement l'état local
        setTodos(prevTodos => prevTodos.map(todo =>
          todo.id === id ? { ...todo, archived: false } : todo
        ));
        return { success: true };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.error };
      }
    } catch {
      return { success: false, error: "Erreur de connexion au serveur" };
    }
  };

  const getArchivedTasks = async () => {
    if (!user) return [];

    const token = localStorage.getItem('token');
    if (!token) return [];

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/archived/all`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        return await response.json();
      } else {
        console.error('Erreur lors du chargement des tâches archivées');
        return [];
      }
    } catch (error) {
      console.error('Erreur de connexion:', error);
      return [];
    }
  };

  const addTodo = async (taskData) => {
    // Support both old format (title, description) and new format (object)
    let dataToSend;
    if (typeof taskData === 'string') {
      // Old format: addTodo(title, description)
      const title = taskData;
      const description = arguments[1] || '';
      if (!title.trim() || !user) return;
      dataToSend = {
        title: title.trim(),
        description: description.trim()
      };
    } else {
      // New format: addTodo({ title, description, startDate, endDate, reminderEnabled })
      if (!taskData.title || !taskData.title.trim() || !user) return;
      dataToSend = {
        title: taskData.title.trim(),
        description: (taskData.description || '').trim(),
        startDate: taskData.startDate,
        endDate: taskData.endDate,
        reminderEnabled: taskData.reminderEnabled || false
      };
    }

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(dataToSend),
      });

      if (response.ok) {
        const newTodo = await response.json();

        // Si il y a un audio en attente, l'uploader automatiquement
        if (pendingAudioBlob) {
          try {
            const audioResult = await uploadAudio(newTodo.id, pendingAudioBlob);
            if (audioResult.success) {
              newTodo.audioUrl = audioResult.audioUrl;
              // Réinitialiser l'audio en attente
              setPendingAudioBlob(null);
            }
          } catch (audioError) {
            console.error('Erreur lors de l\'upload automatique de l\'audio:', audioError);
            // Ne pas échouer la création de tâche pour autant
          }
        }

        // Ajouter immédiatement la nouvelle tâche à l'état local
        setTodos(prevTodos => [newTodo, ...prevTodos]);
        return { success: true, todo: newTodo };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout du todo:', error);
      return { success: false, error: 'Erreur de connexion' };
    }
  };

  const updateTodo = async (id, data) => {
    if (!user) return;

    // Support both old format (id, title, description, completed) and new format (id, taskData)
    let dataToSend;
    if (typeof data === 'string') {
      // Old format: updateTodo(id, title, description, completed)
      const title = data;
      const description = arguments[2] || '';
      const completed = arguments[3] || false;
      dataToSend = { title, description, completed };
    } else {
      // New format: updateTodo(id, { title, description, startDate, endDate, reminderEnabled, completed })
      dataToSend = data;
    }

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(dataToSend),
      });

      if (response.ok) {
        const updatedTask = await response.json();
        // Mettre à jour immédiatement l'état local
        setTodos(prevTodos => prevTodos.map(todo =>
          todo.id === id ? { ...todo, ...updatedTask } : todo
        ));
        return { success: true, task: updatedTask };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du todo:', error);
      return { success: false, error: 'Erreur de connexion' };
    }
  };

  const toggleTodo = async (id) => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const updatedTask = await response.json();
        // Mettre à jour immédiatement l'état local sans recharger toutes les tâches
        setTodos(prevTodos => prevTodos.map(todo =>
          todo.id === id ? { ...todo, completed: updatedTask.completed } : todo
        ));
        return { success: true, task: updatedTask };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      console.error('Erreur lors du toggle du todo:', error);
    }
  };

  const deleteTodo = async (id) => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Supprimer immédiatement la tâche de l'état local
        setTodos(prevTodos => prevTodos.filter((t) => t.id !== id));
        return { success: true };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.error };
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du todo:', error);
    }
  };

  // Fonctions pour le partage de tâches
  const shareTask = async (taskId, userId, permission) => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, permission }),
      });

      if (response.ok) {
        const share = await response.json();
        return { success: true, share };
      } else {
        const error = await response.json();
        return { success: false, error: error.error };
      }
    } catch (error) {
      console.error('Erreur lors du partage de la tâche:', error);
      return { success: false, error: 'Erreur de connexion' };
    }
  };

  const getTaskShares = async (taskId) => {
    if (!user) return [];

    const token = localStorage.getItem('token');
    if (!token) return [];

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/shares`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error('Erreur lors de la récupération des partages:', error);
      return [];
    }
  };

  const getSharedTasks = async () => {
    if (!user) return [];

    const token = localStorage.getItem('token');
    if (!token) return [];

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/shared-with-me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error('Erreur lors de la récupération des tâches partagées:', error);
      return [];
    }
  };



  const uploadImage = async (taskId, imageFile) => {
    if (!user) return { success: false, error: 'Utilisateur non connecté' };

    const token = localStorage.getItem('token');
    if (!token) return { success: false, error: 'Token manquant' };

    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/upload-image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        // Mettre à jour immédiatement la tâche avec la nouvelle URL d'image
        setTodos(prevTodos => prevTodos.map(t =>
          t.id === taskId ? { ...t, imageUrl: result.imageUrl } : t
        ));
        return { success: true, imageUrl: result.imageUrl };
      } else {
        const error = await response.json();
        return { success: false, error: error.error };
      }
    } catch (error) {
      console.error('Erreur lors de l\'upload de l\'image:', error);
      return { success: false, error: 'Erreur de connexion' };
    }
  };

  const uploadAudio = async (taskId, audioBlob) => {
    if (!user) return { success: false, error: 'Utilisateur non connecté' };

    const token = localStorage.getItem('token');
    if (!token) return { success: false, error: 'Token manquant' };

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');

      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/upload-audio`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        // Mettre à jour immédiatement la tâche avec la nouvelle URL audio
        setTodos(prevTodos => prevTodos.map(t =>
          t.id === taskId ? { ...t, audioUrl: result.audioUrl } : t
        ));
        return { success: true, audioUrl: result.audioUrl };
      } else {
        const error = await response.json();
        return { success: false, error: error.error };
      }
    } catch (error) {
      console.error('Erreur lors de l\'upload de l\'audio:', error);
      return { success: false, error: 'Erreur de connexion' };
    }
  };

  // Fonction pour chercher un utilisateur par email
  const findUserByEmail = async (email) => {
    if (!user) return null;

    const token = localStorage.getItem('token');
    if (!token) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/user-by-email/${encodeURIComponent(email)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        return await response.json();
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Utilisateur non trouvé');
      }
    } catch (error) {
      console.error('Erreur lors de la recherche d\'utilisateur:', error);
      throw error;
    }
  };

  // Fonction pour vérifier les permissions d'un utilisateur sur une tâche
  const getUserPermissions = (task) => {
    if (!user) return { canEdit: false, canDelete: false, canShare: false, canArchive: false, isOwner: false };

    // Si l'utilisateur est le propriétaire de la tâche
    if (task.userId === user.id) {
      return { canEdit: true, canDelete: true, canShare: true, canArchive: true, isOwner: true };
    }

    // Si la tâche est partagée avec l'utilisateur, vérifier les permissions
    // Note: This function doesn't need to access the todos state directly
    // as it's just checking permissions based on the task object passed as parameter
    if (task.sharedWith) {
      const userShare = task.sharedWith.find(share => share.userId === user.id);
      if (userShare) {
        const permission = userShare.permission;
        return {
          canEdit: permission === 'WRITE' || permission === 'DELETE',
          canDelete: permission === 'DELETE',
          canShare: false, // Seul le propriétaire peut partager
          canArchive: permission === 'WRITE' || permission === 'DELETE',
          isOwner: false
        };
      }
    }

    // Si aucune permission, l'utilisateur ne peut rien faire
    return { canEdit: false, canDelete: false, canShare: false, canArchive: false, isOwner: false };
  };

  return (
    <TodoContext.Provider
      value={{
        todos,
        addTodo,
        updateTodo,
        toggleTodo,
        deleteTodo,
        editingTodo,
        setEditingTodo,
        filter,
        setFilter,
        loading,
        fetchTodos,
        fetchAllUsersTodos,
        shareTask,
        getTaskShares,
        getSharedTasks,
        getAllTasksCategorized,
        uploadImage,
        uploadAudio,
        findUserByEmail,
        archiveTask,
        unarchiveTask,
        getArchivedTasks,
        getUserPermissions,
        pendingAudioBlob,
        setPendingAudioBlob,
      }}
    >
      {children}
    </TodoContext.Provider>
  );
}

export { TodoContext, TodoProvider };
