import { useState } from "react";
import "./App.css";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import WelcomePage from "./pages/WelcomePage";
import OrderDetailsPage from "./pages/OrderDetailsPage";

const STORAGE_USER_KEY = "dcp_user";
const STORAGE_TOKEN_KEY = "dcp_token";

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_USER_KEY) || "null");
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN_KEY) || "");
  const [page, setPage] = useState(() => (user && token ? "welcome" : "login"));

  const persistAuth = (u, t) => {
    setUser(u);
    setToken(t);
    try {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(u));
      localStorage.setItem(STORAGE_TOKEN_KEY, t);
    } catch {
      // ignore storage errors (e.g. private mode)
    }
  };

  const clearAuth = () => {
    setUser(null);
    setToken("");
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
      localStorage.removeItem(STORAGE_TOKEN_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {page === "login" && (
        <LoginPage
          onLogin={(u, t) => {
            persistAuth(u, t);
            setPage("welcome");
          }}
          onRegister={() => setPage("register")}
        />
      )}
      {page === "register" && <RegisterPage onBack={() => setPage("login")} />}
      {page === "welcome" && (
        <WelcomePage
          user={user}
          token={token}
          onLogout={() => {
            clearAuth();
            setPage("login");
          }}
          onViewOrders={() => setPage("orders")}
        />
      )}
      {page === "orders" && (
        <OrderDetailsPage
          user={user}
          onBack={() => setPage("welcome")}
        />
      )}
    </>
  );
}
