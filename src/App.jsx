import React, { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import TodoList from "./components/TodoList";
import { TodoProvider } from "./context/TodoProvider";
import { AuthProvider, AuthContext } from "./context/AuthProvider";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { LogOut, ClipboardList, Key, UserPlus, Bell } from "lucide-react";

// Composant pour gérer l'authentification avec routage
function AuthContainer() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [globalNotifications, setGlobalNotifications] = React.useState([]);
  const [showNotificationDropdown, setShowNotificationDropdown] = React.useState(false);

  // Déterminer le mode actif basé sur l'URL
  const authMode = location.pathname === "/register" ? "register" : "login";

  // Fonction pour générer l'initiale
  const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : "?");

  // Fonction pour ajouter une notification globale
  const addGlobalNotification = (message, type = 'info') => {
    const id = Date.now();
    const notification = { id, message, type, timestamp: new Date() };
    setGlobalNotifications(prev => [notification, ...prev]);

    // Garder seulement les 10 dernières notifications
    setTimeout(() => {
      setGlobalNotifications(prev => prev.filter(n => n.id !== id));
    }, 10000); // 10 secondes pour les notifications globales
  };

  // Marquer toutes les notifications comme lues
  const markAllAsRead = () => {
    setGlobalNotifications([]);
  };

  // Exposer la fonction globalement pour que TodoList puisse l'utiliser
  React.useEffect(() => {
    window.addGlobalNotification = addGlobalNotification;
    return () => {
      delete window.addGlobalNotification;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-50 w-full px-6 py-4 border-b border-gray-700 bg-gray-900/95 backdrop-blur-sm">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl text-white font-bold flex items-center gap-2">
            <ClipboardList size={32} className="text-indigo-400" />
            Todo-list
          </h1>

          {user && (
            <div className="flex items-center gap-4">
              {/* Icône de notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
                  className="relative p-2 text-slate-300 hover:text-white transition-colors"
                >
                  <Bell size={20} />
                  {globalNotifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {globalNotifications.length > 9 ? '9+' : globalNotifications.length}
                    </span>
                  )}
                </button>

                {/* Dropdown des notifications */}
                {showNotificationDropdown && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-slate-800/95 backdrop-blur-sm rounded-xl shadow-2xl border border-slate-700/50 z-50">
                    <div className="p-4 border-b border-slate-700/50">
                      <div className="flex items-center justify-between">
                        <h3 className="text-white font-semibold">Notifications</h3>
                        {globalNotifications.length > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-sm text-blue-400 hover:text-blue-300"
                          >
                            Tout marquer comme lu
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-64 overflow-y-auto">
                      {globalNotifications.length > 0 ? (
                        globalNotifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-3 border-b border-slate-700/30 last:border-b-0 ${
                              notification.type === 'success'
                                ? 'bg-green-900/20'
                                : notification.type === 'error'
                                ? 'bg-red-900/20'
                                : 'bg-blue-900/20'
                            }`}
                          >
                            <p className="text-sm text-white">{notification.message}</p>
                            <p className="text-xs text-slate-400 mt-1">
                              {notification.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-slate-400">
                          <Bell size={24} className="mx-auto mb-2 opacity-50" />
                          <p>Aucune notification</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Avatar avec initiale */}
              <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold shadow-md">
                {getInitial(user.name || user.email)}
              </div>

              {/* Nom ou email */}
              <span className="bg-gray-800 px-3 py-1 rounded-lg text-gray-200 font-medium shadow">
                 User:{" "}
                <span className="text-white font-semibold">
                  {user.name || user.email}
                </span>
              </span>

              {/* Bouton Déconnexion */}
              <button
                onClick={logout}
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg shadow-md transition"
              >
                <LogOut size={18} />
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-6 py-6">
        {!user ? (
          <div className="max-w-md mx-auto">
            {/* Boutons de bascule */}
            <div className="flex mb-6 bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => navigate("/")}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition flex items-center justify-center gap-2 ${
                  authMode === "login"
                    ? "bg-indigo-500 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Key size={16} />
                Connexion
              </button>
              <button
                onClick={() => navigate("/register")}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition flex items-center justify-center gap-2 ${
                  authMode === "register"
                    ? "bg-indigo-500 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <UserPlus size={16} />
                Inscription
              </button>
            </div>

            {/* Affichage du formulaire actif basé sur la route */}
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </div>
        ) : (
          <TodoProvider>
            <Routes>
              <Route path="/" element={<TodoList />} />
              <Route path="/todos" element={<TodoList />} />
              <Route path="/todos/:page" element={<TodoList />} />
            </Routes>
          </TodoProvider>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AuthContainer />
      </Router>
    </AuthProvider>
  );
}
