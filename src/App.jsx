import React, { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import TodoList from "./components/TodoList";
import NotificationContainer from "./components/NotificationContainer";
import { TodoProvider } from "./context/TodoProvider";
import { AuthProvider, AuthContext } from "./context/AuthProvider";
import { NotificationProvider } from "./context/NotificationProvider";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { LogOut, ClipboardList, Key, UserPlus } from "lucide-react";

// Composant pour gérer l'authentification avec routage
function AuthContainer() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Déterminer le mode actif basé sur l'URL
  const authMode = location.pathname === "/register" ? "register" : "login";

  // Fonction pour générer l'initiale
  const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : "?");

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
      <NotificationProviderWrapper />
    </AuthProvider>
  );
}

// Composant wrapper pour accéder au contexte d'authentification
function NotificationProviderWrapper() {
  const { user } = useContext(AuthContext);

  return (
    <NotificationProvider userId={user?.id}>
      <Router>
        <AuthContainer />
        <NotificationContainer />
      </Router>
    </NotificationProvider>
  );
}
