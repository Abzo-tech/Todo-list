
import { useState, useContext } from "react";
import { TodoContext } from "../context/TodoProvider";
import { Users, Eye, EyeOff } from "lucide-react";
import TodoItem from "./TodoItem";

export default function SharedTasks() {
  const { getSharedTasks } = useContext(TodoContext);
  const [sharedTasks, setSharedTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showShared, setShowShared] = useState(false);

  const loadSharedTasks = async () => {
    setLoading(true);
    try {
      const tasks = await getSharedTasks();
      setSharedTasks(tasks);
    } catch (error) {
      console.error('Erreur lors du chargement des tâches partagées:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSharedView = () => {
    setShowShared(!showShared);
    if (!showShared) {
      loadSharedTasks();
    }
  };

  return (
    <div className="mb-6">
      <button
        onClick={toggleSharedView}
        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition mb-4"
      >
        <Users size={20} />
        {showShared ? "Masquer les tâches partagées" : "Voir les tâches partagées"}
        {showShared ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>

      {showShared && (
        <div className="bg-gray-800 rounded-lg p-4">
          <h2 className="text-xl font-bold text-white mb-4">Tâches partagées avec moi</h2>

          {loading ? (
            <div className="text-center text-gray-400 py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto"></div>
              <p className="mt-2">Chargement...</p>
            </div>
          ) : sharedTasks.length > 0 ? (
            <div className="space-y-3">
              {sharedTasks.map((task) => (
                <div key={task.id} className="bg-gray-700 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-white">{task.title}</h3>
                    <span className="text-xs text-gray-400 bg-gray-600 px-2 py-1 rounded">
                      Partagée par: {task.user?.name || 'Utilisateur inconnu'}
                    </span>
                  </div>
                  {task.description && (
                    <p className="text-gray-300 text-sm mb-2">{task.description}</p>
                  )}
                  {task.imageUrl && (
                    <img
                      src={task.imageUrl.startsWith('http') ? task.imageUrl : `http://localhost:3000${task.imageUrl}`}
                      alt={task.title}
                      className="w-16 h-16 object-cover rounded-lg mt-2"
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-8">
              <Users size={48} className="mx-auto mb-2 opacity-50" />
              <p>Aucune tâche partagée pour le moment</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
