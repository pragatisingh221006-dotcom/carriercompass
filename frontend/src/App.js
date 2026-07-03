import "@/App.css";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Toaster, toast } from "sonner";
import axios from "axios";
import Landing from "@/pages/Landing";
import Onboarding from "@/pages/Onboarding";
import Dashboard from "@/pages/Dashboard";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
function AuthCallback() {
  const navigate = useNavigate();
  useEffect(() => {
    const hash = window.location.hash || "";
    const m = hash.match(/session_id=([^&]+)/);
    if (!m) { navigate("/", { replace: true }); return; }
    (async () => {
      try {
        await axios.post(`${API}/auth/session`, { session_id: m[1] }, { withCredentials: true });
        toast.success("Signed in with Google");
        window.location.replace("/dashboard");
      } catch {
        toast.error("Sign-in failed");
        navigate("/", { replace: true });
      }
    })();
  }, [navigate]);
  return <div className="min-h-screen grid place-items-center text-slate-500">Signing you in…</div>;
}

function AppRouter() {
  const location = useLocation();
  // Detect Emergent auth fragment synchronously (playbook requirement)
  if (location.hash?.includes("session_id=")) return <AuthCallback />;
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        <AppRouter />
      </BrowserRouter>
    </div>
  );
}

export default App;
