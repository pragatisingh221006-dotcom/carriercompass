import { Link, useNavigate } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProfileId, clearProfileId } from "@/lib/api";

export const Header = ({ minimal = false }) => {
  const navigate = useNavigate();
  const profileId = getProfileId();

  return (
    <header
      data-testid="app-header"
      className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-slate-200"
    >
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
            {profileId ? (
              <>
                <Button
                  variant="ghost"
                  data-testid="header-dashboard-btn"
                  onClick={() => navigate("/dashboard")}
                  className="text-slate-700"
                >
                  Dashboard
                </Button>
                <Button
                  variant="outline"
                  data-testid="header-reset-btn"
                  onClick={() => {
                    clearProfileId();
                    navigate("/");
                  }}
                  className="border-slate-200"
                >
                  Reset
                </Button>
              </>
            ) : (
              <Button
                data-testid="header-start-btn"
                onClick={() => navigate("/onboarding")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Get Started
              </Button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
