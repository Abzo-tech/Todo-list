import { useState, useContext } from "react";
import { TodoContext } from "../context/TodoProvider";
import { Share2, Users, X, Search, User } from "lucide-react";

export default function TaskShare({ taskId, taskTitle, onClose }) {
  const { shareTask, getTaskShares, findUserByEmail } = useContext(TodoContext);
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState("READ");
  const [loading, setLoading] = useState(false);
  const [shares, setShares] = useState([]);
  const [showShares, setShowShares] = useState(false);
  const [searchingUser, setSearchingUser] = useState(false);
  const [foundUser, setFoundUser] = useState(null);
  const [searchError, setSearchError] = useState("");

  const searchUser = async (emailToSearch) => {
    if (!emailToSearch.trim()) {
      setFoundUser(null);
      setSearchError("");
      return;
    }

    setSearchingUser(true);
    setSearchError("");

    try {
      const user = await findUserByEmail(emailToSearch.trim());
      setFoundUser(user);
      setSearchError("");
    } catch (error) {
      setFoundUser(null);
      setSearchError(error.message);
    } finally {
      setSearchingUser(false);
    }
  };

  const handleEmailChange = (e) => {
    const newEmail = e.target.value;
    setEmail(newEmail);

    // Rechercher l'utilisateur en temps réel
    const timeoutId = setTimeout(() => {
      searchUser(newEmail);
    }, 500);

    return () => clearTimeout(timeoutId);
  };

  const handleShare = async (e) => {
    e.preventDefault();
    if (!email.trim() || !foundUser) return;

    setLoading(true);
    try {
      // Correction : envoyer userId au lieu de id
      const result = await shareTask(taskId, foundUser.id, permission);

      if (result.success) {
        if (window.addGlobalNotification) {
          window.addGlobalNotification("Tâche partagée avec succès !", 'success');
        }
        setEmail("");
        setFoundUser(null);
        loadShares();
      } else {
        if (window.addGlobalNotification) {
          window.addGlobalNotification(`Erreur : ${result.error}`, 'error');
        }
      }
    } catch {
      if (window.addGlobalNotification) {
        window.addGlobalNotification("Erreur lors du partage", 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadShares = async () => {
    const taskShares = await getTaskShares(taskId);
    setShares(taskShares);
  };

  const toggleSharesView = () => {
    setShowShares(!showShares);
    if (!showShares) {
      loadShares();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-1">
      <div className="bg-white rounded-lg p-2 w-full max-w-[280px] mx-1 max-h-[80vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="flex justify-between items-center mb-1 flex-shrink-0">
          <h2 className="text-sm font-bold text-gray-800 truncate pr-1">
            Partager: {taskTitle}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 flex-shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1">
          {/* Formulaire de partage */}
          <form onSubmit={handleShare} className="space-y-1.5 flex-shrink-0">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-0.5">
                Email de l'utilisateur
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  className="w-full px-1.5 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-6"
                  placeholder="email@exemple.com"
                  required
                />
                <div className="absolute inset-y-0 right-0 pr-1 flex items-center">
                  {searchingUser ? (
                    <div className="w-2 h-2 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Search size={10} className="text-gray-400" />
                  )}
                </div>
              </div>

              {/* Résultat de la recherche */}
              {foundUser && (
                <div className="mt-0.5 p-1 bg-green-50 border border-green-200 rounded flex items-center gap-1">
                  <User size={10} className="text-green-600" />
                  <span className="text-xs text-green-800">
                    {foundUser.name} ({foundUser.email})
                  </span>
                </div>
              )}

              {searchError && (
                <div className="mt-0.5 p-1 bg-red-50 border border-red-200 rounded flex items-center gap-1">
                  <X size={10} className="text-red-600" />
                  <span className="text-xs text-red-800">{searchError}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-0.5">
                Permission
              </label>
              <select
                value={permission}
                onChange={(e) => setPermission(e.target.value)}
                className="w-full px-1.5 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="READ">Lecture seule</option>
                <option value="WRITE">Modification</option>
                <option value="DELETE">Suppression</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !foundUser}
              className="w-full bg-indigo-600 text-white py-1 px-1.5 text-xs rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
            >
              <Share2 size={12} />
              {loading ? "Partage..." : "Partager"}
            </button>
          </form>

          {/* Bouton pour voir les partages existants */}
          <button
            onClick={toggleSharesView}
            className="w-full bg-gray-100 text-gray-700 py-1 px-1.5 text-xs rounded hover:bg-gray-200 flex items-center justify-center gap-1 flex-shrink-0"
          >
            <Users size={12} />
            {showShares ? "Masquer les partages" : "Voir les partages"}
          </button>

          {/* Liste des partages */}
          {showShares && (
            <div className="mt-1 flex-shrink-0">
              <h3 className="font-medium text-gray-700 mb-1 text-xs">Partages actuels :</h3>
              <div className="max-h-24 overflow-y-auto border border-gray-200 rounded bg-gray-50">
                {shares.length > 0 ? (
                  <div className="space-y-0.5 p-1">
                    {shares.map((share) => (
                      <div
                        key={share.id}
                        className="flex items-center gap-1 p-1 bg-white rounded-sm"
                      >
                        <div className="flex items-center gap-1 flex-1 min-w-0">
                          <div className="w-4 h-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                            {share.sharedWith?.email?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-gray-900 truncate">
                              {share.sharedWith?.name || share.sharedWith?.email || 'Utilisateur inconnu'}
                            </div>
                            <div className="text-xs text-gray-500 truncate">
                              {share.sharedWith?.email}
                            </div>
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          <span className={`text-xs px-0.5 py-0.5 rounded-full ${
                            share.permission === 'READ'
                              ? 'bg-blue-100 text-blue-800'
                              : share.permission === 'WRITE'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {share.permission === 'READ' ? 'L' :
                             share.permission === 'WRITE' ? 'M' : 'S'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 p-1">Aucun partage pour le moment</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
