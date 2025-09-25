import { useContext, useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { TodoContext } from "../context/TodoProvider";
import { AuthContext } from "../context/AuthProvider";
import TodoItem from "./TodoItem";
import TodoStats from "./TodoStats";
import VoiceInput from "./VoiceInput";
import { Check, Archive, Users, User, Plus, Filter, Calendar, Target, Share2, Mic, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from "lucide-react";

export default function TodoList() {
  const { user } = useContext(AuthContext);
  const { page } = useParams();
  const navigate = useNavigate();
  const {
    todos,
    addTodo,
    updateTodo,
    toggleTodo: originalToggleTodo,
    editingTodo,
    setEditingTodo,
    filter,
    setFilter,
    getAllTasksCategorized,
    fetchAllUsersTodos,
    uploadAudio,
  } = useContext(TodoContext);

  // Wrapper pour toggleTodo avec notifications
  const toggleTodo = async (id) => {
    const result = await originalToggleTodo(id);
    if (result?.success) {
      const task = todos.find(t => t.id === id);
      if (task && result.task.completed) {
        // Utiliser les notifications globales au lieu des toasts locaux
        if (window.addGlobalNotification) {
          window.addGlobalNotification(`✅ Tâche "${task.title}" terminée !`, 'success');
        }
      }
    }
    return result;
  };

  const [categorizedTasks, setCategorizedTasks] = useState(null);
  const [loadingCategorized, setLoadingCategorized] = useState(false);
  const [activeTab, setActiveTab] = useState("all"); // "all", "owned", "shared"
  const [showArchived, setShowArchived] = useState(false);
  const [archivedTodos, setArchivedTodos] = useState([]);
  const [loadingArchived, setLoadingArchived] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showVoiceInput, setShowVoiceInput] = useState(false);
  const [showFiltersDropdown, setShowFiltersDropdown] = useState(false);
  const [pendingAudioBlob, setPendingAudioBlob] = useState(null);

  // Get current page from URL params, default to 1
  const currentPage = parseInt(page) || 1;
  const itemsPerPage = 12;

  // Voice input handlers
  const handleVoiceResult = (transcript) => {
    // Try to parse the voice input to separate title and description
    const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 0);

    if (sentences.length > 0) {
      // First sentence as title, rest as description
      const titleText = sentences[0].trim();
      const descriptionText = sentences.slice(1).join('. ').trim();

      setTitle(titleText);
      if (descriptionText) {
        setDescription(descriptionText);
      }
    } else {
      setTitle(transcript);
    }
  };

  const handleAudioRecorded = (audioData) => {
    // audioData can be a blob (from AudioRecorder) or url (from upload)
    if (audioData instanceof Blob) {
      // Store the blob temporarily for later upload when task is created
      setPendingAudioBlob(audioData);
      console.log('Audio blob recorded:', audioData);
      alert('Audio enregistré! Il sera associé à la tâche lors de la création.');
    } else {
      // It's a url from upload
      console.log('Audio uploaded:', audioData);
      alert('Audio uploadé avec succès!');
    }
  };

  const toggleVoiceInput = () => {
    setShowVoiceInput(!showVoiceInput);
  };

  // Load categorized tasks (for owned/shared tabs)
  const loadCategorizedTasks = useCallback(async () => {
    setLoadingCategorized(true);
    try {
      const categorized = await getAllTasksCategorized();
      setCategorizedTasks(categorized);
    } catch (error) {
      console.error('Erreur lors du chargement des tâches:', error);
    } finally {
      setLoadingCategorized(false);
    }
  }, [getAllTasksCategorized]);

  // Load all tasks from all users
  const loadAllUsersTasks = useCallback(async () => {
    setLoadingCategorized(true);
    try {
      await fetchAllUsersTodos();
    } catch (error) {
      console.error('Erreur lors du chargement des tâches:', error);
    } finally {
      setLoadingCategorized(false);
    }
  }, [fetchAllUsersTodos]);

  // Load on component mount
  useEffect(() => {
    if (user) {
      loadCategorizedTasks();
      // Notification pour les nouvelles tâches partagées
      const sharedTasks = todos.filter(task => task.userId !== user.id);
      if (sharedTasks.length > 0 && window.addGlobalNotification) {
        window.addGlobalNotification(`🤝 ${sharedTasks.length} tâche(s) partagée(s) avec vous !`, 'info');
      }
    }
  }, [loadCategorizedTasks, user, todos.length]);

  // Reload archived tasks when todos change
  useEffect(() => {
    if (showArchived) {
      loadArchivedTasks();
    }
  }, [todos, showArchived]);

  // Handle tab changes separately to avoid infinite loops
  useEffect(() => {
    if (user) {
      if (activeTab === "all") {
        loadAllUsersTasks();
      } else {
        loadCategorizedTasks();
      }
    }
  }, [activeTab, user, loadAllUsersTasks, loadCategorizedTasks]);

  // Remonter la tâche à éditer dans le formulaire
  useEffect(() => {
    if (editingTodo) {
      const todo = todos.find((t) => t.id === editingTodo);
      if (todo) {
        setTitle(todo.title);
        setDescription(todo.description || "");
      }
    } else {
      setTitle("");
      setDescription("");
    }
  }, [editingTodo, todos]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingTodo) {
      await updateTodo(editingTodo, title, description, todos.find(t => t.id === editingTodo)?.completed || false);
      setEditingTodo(null);
    } else {
      const result = await addTodo(title, description);
      // Si une tâche a été créée et qu'il y a un audio en attente, l'uploader
      if (result?.success && pendingAudioBlob) {
        await uploadAudio(result.todo.id, pendingAudioBlob);
        setPendingAudioBlob(null);
      }
    }

    setTitle("");
    setDescription("");
  };

  const loadArchivedTasks = async () => {
    setLoadingArchived(true);
    try {
      // Filter archived tasks from the current todos
      const archived = todos.filter(task => task.archived === true);
      setArchivedTodos(archived);
    } catch (error) {
      console.error('Erreur lors du chargement des tâches archivées:', error);
      setArchivedTodos([]);
    } finally {
      setLoadingArchived(false);
    }
  };



  // Get current tasks based on active tab and filter
  const getCurrentTasks = () => {
    let tasks = todos;

    // If we have todos loaded, use them directly
    if (tasks.length > 0) {
      // For "all" tab, we already have all tasks from all users in todos state
      // For other tabs, we need to filter the todos based on ownership
      if (activeTab === "owned") {
        tasks = tasks.filter(task => task.userId === user.id);
      } else if (activeTab === "shared") {
        tasks = tasks.filter(task => task.userId !== user.id);
      }
      // For "all" tab, keep all tasks as they are
    } else if (categorizedTasks) {
      // Fallback to categorizedTasks if todos is empty
      switch (activeTab) {
        case "owned":
          tasks = showArchived ? categorizedTasks.ownedArchived : categorizedTasks.ownedActive;
          break;
        case "shared":
          tasks = showArchived ? categorizedTasks.sharedArchived : categorizedTasks.sharedActive;
          break;
        default: {
          const allTasks = [
            ...categorizedTasks.ownedActive,
            ...categorizedTasks.sharedActive
          ];
          tasks = showArchived
            ? [...categorizedTasks.ownedArchived, ...categorizedTasks.sharedArchived]
            : allTasks;
          break;
        }
      }
    }

    // Apply filter
    switch (filter) {
      case "active":
        return tasks.filter(task => !task.completed);
      case "completed":
        return tasks.filter(task => task.completed);
      default:
        return tasks;
    }
  };

  const currentTasks = getCurrentTasks();

  // Pagination logic
  const totalPages = Math.ceil(currentTasks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedTasks = currentTasks.slice(startIndex, endIndex);

  // Reset to page 1 when filter or tab changes
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    if (currentPage !== 1) {
      navigate('/todos/1');
    }
  };

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    if (currentPage !== 1) {
      navigate('/todos/1');
    }
  };

  const handleArchivedToggle = () => {
    setShowArchived(!showArchived);
    if (currentPage !== 1) {
      navigate('/todos/1');
    }
  };

  if (loadingCategorized) {
    return (
      <div className="w-full flex justify-center items-center py-16">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg font-medium">Chargement des tâches...</p>
          <p className="text-sm text-slate-400 mt-2">Veuillez patienter</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Sticky Header Section */}
      <div className="sticky top-0 z-40 bg-gray-900/95 backdrop-blur-sm pb-6">
        {/* Modern Task Creation Form */}
        <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-700/50 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Target className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nouvelle tâche..."
                  className="w-full pl-10 pr-12 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  required
                />
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-blue-400 transition-colors duration-200"
                  title="Utiliser la reconnaissance vocale"
                >
                  <Mic size={18} />
                </button>
              </div>
              <div className="flex-1 relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Description (optionnel)"
                  className="w-full pl-10 pr-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              <button
                type="submit"
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Plus size={18} />
                {editingTodo ? "Modifier" : "Ajouter"}
              </button>
            </div>

            {/* Voice Input Section */}
            {showVoiceInput && (
              <div className="mt-4 p-4 bg-slate-700/30 rounded-xl border border-slate-600/50">
                <VoiceInput
                  onResult={handleVoiceResult}
                  onAudioRecorded={handleAudioRecorded}
                  placeholder="Dites votre tâche à voix haute (ex: 'Acheter du pain. Pour le petit-déjeuner demain matin')"
                  className="w-full"
                />
              </div>
            )}
          </form>
        </div>

        {/* Modern Navigation Tabs */}
        <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-700/50">
          {/* Main Category Tabs */}
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={() => handleTabChange("all")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                activeTab === "all"
                  ? "bg-blue-600 text-white shadow-lg transform scale-105"
                  : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white"
              }`}
            >
              <Users size={18} />
              Toutes les tâches
            </button>
            <button
              onClick={() => handleTabChange("owned")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                activeTab === "owned"
                  ? "bg-green-600 text-white shadow-lg transform scale-105"
                  : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white"
              }`}
            >
              <User size={18} />
              Mes tâches
            </button>
            <button
              onClick={() => handleTabChange("shared")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                activeTab === "shared"
                  ? "bg-orange-600 text-white shadow-lg transform scale-105"
                  : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white"
              }`}
            >
              <Share2 size={18} />
              Tâches partagées
            </button>
          </div>

          {/* Filters and Stats Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowFiltersDropdown(!showFiltersDropdown)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 hover:text-white rounded-lg transition-all duration-200"
            >
              <Filter size={18} />
              Filtres & Statistiques
              {showFiltersDropdown ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showFiltersDropdown && (
              <div className="absolute top-full left-0 mt-2 bg-slate-800/95 backdrop-blur-sm rounded-xl p-4 shadow-2xl border border-slate-700/50 min-w-[300px] z-50">
                {/* Filter Controls */}
                <div className="mb-4">
                  <h4 className="text-white font-medium mb-3 flex items-center gap-2">
                    <Filter size={16} />
                    Filtres
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <button
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        filter === "all"
                          ? "bg-blue-600 text-white"
                          : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                      }`}
                      onClick={() => handleFilterChange("all")}
                    >
                      Toutes
                    </button>
                    <button
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        filter === "active"
                          ? "bg-green-600 text-white"
                          : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                      }`}
                      onClick={() => handleFilterChange("active")}
                    >
                      Actives
                    </button>
                    <button
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        filter === "completed"
                          ? "bg-purple-600 text-white"
                          : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                      }`}
                      onClick={() => handleFilterChange("completed")}
                    >
                      Terminées
                    </button>
                    <button
                      onClick={handleArchivedToggle}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-all duration-200 ${
                        showArchived
                          ? "bg-yellow-600 text-white"
                          : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                      }`}
                    >
                      <Archive size={14} />
                      {showArchived ? "Masquer" : "Archivées"}
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div>
                  <h4 className="text-white font-medium mb-3">Statistiques</h4>
                  <TodoStats />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable Task List Section */}
      <div className="px-6 pb-6">
        <div className="space-y-4">
          {paginatedTasks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {paginatedTasks.map((todo) => (
                <div key={todo.id} className="relative group">
                  <div className="transform transition-all duration-200 hover:scale-[1.02] hover:shadow-lg">
                    <TodoItem todo={todo} onToggle={toggleTodo} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-12 border border-slate-700/50">
                <div className="text-8xl mb-6 opacity-50">
                  {activeTab === "owned" ? "📝" : activeTab === "shared" ? "🤝" : "📋"}
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {activeTab === "owned"
                    ? "Aucune tâche personnelle"
                    : activeTab === "shared"
                    ? "Aucune tâche partagée"
                    : "Aucune tâche"}
                </h3>
                {currentTasks.length > itemsPerPage && (
                  <p className="text-sm text-slate-400 mb-2">
                    {currentTasks.length} tâche{currentTasks.length > 1 ? 's' : ''} au total
                  </p>
                )}
                <p className="text-slate-400">
                  {activeTab === "owned"
                    ? "Créez votre première tâche pour commencer !"
                    : activeTab === "shared"
                    ? "Les tâches partagées avec vous apparaîtront ici"
                    : "Créez une tâche ou attendez qu'on vous en partage"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8 mb-6">
            <button
              onClick={() => navigate(`/todos/${Math.max(currentPage - 1, 1)}`)}
              disabled={currentPage === 1}
              className="flex items-center gap-1 px-3 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 hover:text-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
              Précédent
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => navigate(`/todos/${pageNum}`)}
                    className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                      currentPage === pageNum
                        ? "bg-blue-600 text-white"
                        : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => navigate(`/todos/${Math.min(currentPage + 1, totalPages)}`)}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-3 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 hover:text-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Suivant
              <ChevronRight size={16} />
            </button>
          </div>
        )}

        {/* Modern Archived Tasks Section */}
        {showArchived && (
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 mt-6">
            <h3 className="text-white text-lg font-semibold mb-4 flex items-center gap-2">
              <Archive size={20} />
              Tâches archivées
            </h3>
            {loadingArchived ? (
              <div className="text-center text-slate-400 py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <p>Chargement des tâches archivées...</p>
              </div>
            ) : archivedTodos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {archivedTodos.map((todo) => (
                  <div key={todo.id} className="opacity-60 hover:opacity-80 transition-opacity duration-200">
                    <TodoItem todo={todo} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-slate-400 py-8">
                <Archive size={48} className="mx-auto mb-2 opacity-50" />
                <p>Aucune tâche archivée</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
