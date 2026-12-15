import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api, {
  extractErrorMessage,
  getStoredToken,
  setStoredToken,
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [profileError, setProfileError] = useState(null);

  const loadCurrentUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setProfileError(null);
      setLoading(false);
      return;
    }

    setProfileError(null);
    try {
      const response = await api.get("/api/auth/me");
      setUser(response.data);
    } catch (error) {
      setStoredToken(null);
      setUser(null);
      setProfileError(extractErrorMessage(error, "Session expired."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      return undefined;
    }

    api
      .get("/api/auth/me")
      .then((response) => {
        if (active) setUser(response.data);
      })
      .catch((error) => {
        if (active) {
          setStoredToken(null);
          setUser(null);
          setProfileError(extractErrorMessage(error, "Session expired."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setProfileError(null);
      setLoading(false);
    };

    window.addEventListener("unismart:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("unismart:unauthorized", handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    setProfileError(null);
    const response = await api.post("/api/auth/login", {
      email: email.trim().toLowerCase(),
      password,
    });
    const { access_token: accessToken, user: authenticatedUser } =
      response.data;
    setStoredToken(accessToken);
    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await api.post("/api/auth/logout");
      }
    } catch {
      // Clear local token even if server session already expired
    } finally {
      setStoredToken(null);
      setUser(null);
      setProfileError(null);
    }
  };

  const value = {
    session: user ? { user } : null,
    user,
    profile: user,
    role: user?.role ?? null,
    loading,
    profileError,
    login,
    logout,
    refreshUser: loadCurrentUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
