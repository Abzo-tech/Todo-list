import React, { useContext, useState } from "react";
import TodoList from "./components/TodoList";
import { TodoProvider } from "./context/TodoProvider";
import { AuthProvider, AuthContext } from "./context/AuthProvider";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { LogOut, ClipboardList, Hand, Key, UserPlus } from "lucide-react";


function AuthenticatedApp() {
  const { user, logout } = useContext(AuthContext);
  const [authMode, setAuthMode] = useState("login"); // "login" ou "register"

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
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold shadow-md">
                {getInitial(user.username || user.email)}
              </div>

              {/* Nom ou email */}
              <span className="bg-gray-800 px-3 py-1 rounded-lg text-gray-200 font-medium shadow">
                 User:{" "}
                <span className="text-white font-semibold">
                  {user.username || user.email}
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
                onClick={() => setAuthMode("login")}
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
                onClick={() => setAuthMode("register")}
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

            {/* Affichage du formulaire actif */}
            {authMode === "login" ? <Login /> : <Register />}
          </div>
        ) : (
          <TodoProvider>
            <TodoList />
          </TodoProvider>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}
