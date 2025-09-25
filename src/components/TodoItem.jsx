import { useContext, useState } from "react";
import { TodoContext } from "../context/TodoProvider";
import { Edit, Trash2, Share2, Image as ImageIcon, Archive, ArchiveRestore } from "lucide-react";
import TaskShare from "./TaskShare";
import ImageUpload from "./ImageUpload";

export default function TodoItem({ todo, onToggle }) {
  const { deleteTodo, setEditingTodo, archiveTask, unarchiveTask, getUserPermissions } = useContext(TodoContext);
  const toggleTodo = onToggle;
  const [showShareModal, setShowShareModal] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [toggling, setToggling] = useState(false);

  // Vérifier les permissions de l'utilisateur pour cette tâche
  const permissions = getUserPermissions(todo);

  const handleToggle = async () => {
    if (toggling) return; // Prevent multiple clicks

    setToggling(true);
    try {
      const result = await toggleTodo(todo.id);
      if (!result.success) {
        console.error('Erreur lors du toggle:', result.error);
        // You could add a toast notification here
      }
    } catch (error) {
      console.error('Erreur lors du toggle:', error);
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    await deleteTodo(todo.id);
  };

  const handleEdit = () => {
    setEditingTodo(todo.id);
  };

  const handleShare = () => {
    setShowShareModal(true);
  };

  const handleImageUpload = (e) => {
    if (e) e.stopPropagation();
    setShowImageUpload(!showImageUpload);
  };

  const handleArchive = async () => {
    setArchiving(true);
    try {
      if (todo.archived) {
        await unarchiveTask(todo.id);
      } else {
        await archiveTask(todo.id);
      }
    } catch (error) {
      console.error('Erreur lors de l\'archivage:', error);
    } finally {
      setArchiving(false);
    }
  };

  return (
    <>
      <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl p-5 shadow-xl border border-slate-700/50 hover:shadow-2xl transition-all duration-300 group h-full">
        {/* Owner indicator */}
        <div className="mb-3 flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-white text-xs font-bold shadow-md">
            {todo.user?.name ? todo.user.name.charAt(0).toUpperCase() : todo.user?.email?.charAt(0).toUpperCase() || '?'}
          </div>
          <span className="text-sm text-slate-400">
            {todo.user?.name || 'Utilisateur inconnu'}
          </span>
        </div>

        <div className="flex flex-col justify-between h-full gap-4">
          <div
            onClick={permissions.canEdit && !toggling ? handleToggle : undefined}
            className={`flex-1 transition-all duration-200 relative z-10 ${
              toggling
                ? "opacity-70 cursor-wait"
                : todo.completed
                  ? "line-through text-slate-400"
                  : permissions.canEdit
                    ? "text-white hover:text-blue-400 cursor-pointer"
                    : "text-white cursor-default"
            }`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                toggling
                  ? "border-blue-400 bg-blue-400 animate-pulse"
                  : todo.completed
                    ? "bg-green-500 border-green-500"
                    : "border-slate-400 hover:border-blue-400"
              }`}>
                {toggling ? (
                  <div className="w-2 h-2 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : todo.completed ? (
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                ) : null}
              </div>
              <h3 className="font-semibold text-lg capitalize flex-1">{todo.title}</h3>
            </div>
            {todo.description && (
              <p className="text-sm text-slate-300 mb-3">{todo.description}</p>
            )}

            {/* Date Information */}
            <div className="flex flex-col gap-1 mb-3 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="font-medium">Début:</span>
                <span>{new Date(todo.startDate).toLocaleString('fr-FR')}</span>
              </div>
              {todo.endDate && (
                <div className="flex items-center gap-2">
                  <span className="font-medium">Fin:</span>
                  <span>{new Date(todo.endDate).toLocaleString('fr-FR')}</span>
                </div>
              )}
              {todo.reminderEnabled && (
                <div className="flex items-center gap-2 text-blue-400">
                  <span>🔔 Rappel activé</span>
                </div>
              )}
            </div>
            {todo.imageUrl && (
              <div className="mb-3">
                <img
                  src={todo.imageUrl.startsWith('http') ? todo.imageUrl : `http://localhost:3000${todo.imageUrl}`}
                  alt={todo.title}
                  className="w-20 h-20 object-cover rounded-xl shadow-lg"
                />
              </div>
            )}
            {todo.audioUrl && (
              <div className="mb-3">
                <audio
                  controls
                  src={todo.audioUrl.startsWith('http') ? todo.audioUrl : `http://localhost:3000${todo.audioUrl}`}
                  className="w-full max-w-xs rounded-lg"
                >
                  Votre navigateur ne supporte pas l'élément audio.
                </audio>
              </div>
            )}

          </div>

          {/* Image Upload Component - Moved outside the clickable area */}
          {showImageUpload && (
            <ImageUpload
              taskId={todo.id}
              currentImageUrl={todo.imageUrl}
              onClose={() => setShowImageUpload(false)}
            />
          )}

          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 relative z-20">
            {permissions.canShare && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleShare();
                }}
                className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                title="Partager"
              >
                <Share2 size={16} />
              </button>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleImageUpload();
              }}
              className={`p-2 rounded-lg transition-colors ${
                permissions.canEdit
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
              title={permissions.canEdit ? "Ajouter une image" : "Permission insuffisante"}
              disabled={!permissions.canEdit}
            >
              <ImageIcon size={16} />
            </button>
            {permissions.canArchive && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleArchive();
                }}
                disabled={archiving}
                className={`p-2 rounded-lg transition-colors disabled:opacity-50 ${
                  todo.archived
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                }`}
                title={todo.archived ? "Désarchiver" : "Archiver"}
              >
                {archiving ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                ) : todo.archived ? (
                  <ArchiveRestore size={16} />
                ) : (
                  <Archive size={16} />
                )}
              </button>
            )}
            {permissions.canEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit();
                }}
                className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                title="Modifier"
              >
                <Edit size={16} />
              </button>
            )}
            {permissions.canDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete();
                }}
                className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                title="Supprimer"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showShareModal && (
        <TaskShare
          taskId={todo.id}
          taskTitle={todo.title}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </>
  );
}
