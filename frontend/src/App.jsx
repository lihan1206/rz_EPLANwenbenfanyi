import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./hooks/useAuth.js";
import { ErrorPanel } from "./components/ErrorPanel.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";

function GuardRoute({ children }) {
  const { tokenReady, token } = useAuth();

  if (!tokenReady) {
    return null;
  }

  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <ErrorPanel>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <GuardRoute>
              <HomePage />
            </GuardRoute>
          }
        />
      </Routes>
    </ErrorPanel>
  );
}

