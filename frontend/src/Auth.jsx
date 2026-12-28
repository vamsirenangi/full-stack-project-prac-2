import { createContext, useContext, useEffect, useState } from "react";
import { login, me } from "./api/service";

const AuthContext = createContext(null);
export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(
    Boolean(sessionStorage.getItem("opsdesk-token")),
  );
  function logout() {
    sessionStorage.removeItem("opsdesk-token");
    setUser(null);
  }
  useEffect(() => {
    let alive = true;
    window.addEventListener("opsdesk-expired", logout);
    if (sessionStorage.getItem("opsdesk-token")) {
      me()
        .then((data) => {
          if (alive) setUser(data);
        })
        .catch(() => {
          if (alive) logout();
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
    }
    return () => {
      alive = false;
      window.removeEventListener("opsdesk-expired", logout);
    };
  }, []);
  async function signIn(payload) {
    const result = await login(payload);
    sessionStorage.setItem("opsdesk-token", result.access_token);
    setUser(result.user);
  }
  return (
    <AuthContext.Provider value={{ user, loading, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
