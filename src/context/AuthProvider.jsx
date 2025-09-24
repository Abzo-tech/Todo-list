import { createContext, useState, useEffect } from "react";
import { z } from "zod";

const AuthContext = createContext();

const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Mot de passe trop court"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Nom trop court"),
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Mot de passe trop court"),
});

const API_BASE_URL = 'http://localhost:3000';

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Vérifier si l'utilisateur est déjà connecté (localStorage pour compatibilité)
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    return savedUser && savedToken ? JSON.parse(savedUser) : null;
  });

  const login = async (email, password) => {
    try {
      const result = loginSchema.safeParse({ email, password });
      if (!result.success) {
        const errors = {};
        result.error.errors.forEach((err) => {
          errors[err.path[0]] = err.message;
        });
        return { success: false, errors };
      }

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const userData = data.user;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        return { success: false, errors: { general: data.error || "Erreur lors de la connexion" } };
      }
    } catch {
      return { success: false, errors: { general: "Erreur de connexion au serveur" } };
    }
  };

  const register = async (name, email, password) => {
    try {
      const result = registerSchema.safeParse({ name, email, password });
      if (!result.success) {
        const errors = {};
        result.error.errors.forEach((err) => {
          errors[err.path[0]] = err.message;
        });
        return { success: false, errors };
      }

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const userData = data.user;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        return { success: false, errors: { general: data.error || "Erreur lors de l'inscription" } };
      }
    } catch {
      return { success: false, errors: { general: "Erreur de connexion au serveur" } };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  // Vérifier le token au chargement
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Vérifier si le token est encore valide
      fetch(`${API_BASE_URL}/tasks`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      .then(response => {
        if (!response.ok) {
          // Token invalide, déconnecter l'utilisateur
          logout();
        }
      })
      .catch(() => {
        // Erreur de connexion, déconnecter l'utilisateur
        logout();
      });
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthProvider };
