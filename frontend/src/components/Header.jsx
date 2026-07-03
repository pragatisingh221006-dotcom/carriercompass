import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Compass, LogOut } from "lucide-react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { getProfileId, clearProfileId } from "@/lib/api";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Header = ({ minimal = false }) => {
  const navigate = useNavigate();
  const profileId = getProfileId();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (window.location.hash?.includes("session_id=")) return;
    axios.get(`${API}/auth/me`, { withCredentials: true })
      .then((r) => setUser(r.data))
      .catch(() => setUser(null));
  }, []);

  // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
  const signInGoogle = () => {
    const redirectUrl = window.location.origin + "/dashboard";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };
  const signOut = async () => {
    try { await axios.post(`${API}/auth/logout`, {}, { withCredentials: true }); } catch (_) {}
    setUser(null);
    clearProfileId();
    navigate("/");
  };

  return (
    <header data-testid="app-header" className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" data-testid="header-logo" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-lg bg-slate-900 text-white grid place-items-center group-hover:bg-indigo-600 transition-colors">
            <Compass className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-lg text-slate-900">
            Career<span className="text-indigo-600">Compass</span>
          </span>
        </Link>
        {!minimal && (
          <div className="flex items-center gap-2">
            {profileId && (
              <Button variant="ghost" data-testid="header-dashboard-btn" onClick={() => navigate("/dashboard")} className="text-slate-700">
                Dashboard
              </Button>
            )}
            {user ? (
              <>
                <div className="flex items-center gap-2 pl-2 pr-1">
                  {user.picture && <img src={user.picture} alt="" className="w-7 h-7 rounded-full" />}
                  <span className="text-sm text-slate-700 hidden sm:inline" data-testid="header-user-name">{user.name}</span>
                </div>
                <Button variant="outline" data-testid="header-signout-btn" onClick={signOut} className="border-slate-200">
                  <LogOut className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Sign out</span>
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" data-testid="header-signin-btn" onClick={signInGoogle} className="border-slate-200">
                  Sign in with Google
                </Button>
                {!profileId && (
                  <Button data-testid="header-start-btn" onClick={() => navigate("/onboarding")} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                    Get Started
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
