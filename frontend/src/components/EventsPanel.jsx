import { useEffect, useState } from "react";
import { Bell, X, CalendarDays, MapPin, ExternalLink, Loader2, Globe, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { fetchEvents } from "@/lib/api";

const PERM_KEY = "cc_notif_dismissed";

export const EventsPanel = ({ profileId, career, location }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifDismissed, setNotifDismissed] = useState(
    () => localStorage.getItem(PERM_KEY) === "1",
  );
  const [notifPerm, setNotifPerm] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported",
  );

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchEvents(profileId);
      setEvents(res.events || []);
      if (res.events?.length && notifPerm === "granted") {
        try {
          new Notification("Career Compass", {
            body: `${res.events.length} upcoming ${career} events near ${location || "you"}.`,
            icon: "/favicon.ico",
          });
        } catch (_) {}
      }
    } catch {
      toast.error("Could not load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profileId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId]);

  const askPermission = async () => {
    if (typeof Notification === "undefined") {
      toast.error("Notifications aren't supported in this browser");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === "granted") {
      toast.success("Notifications enabled");
      try {
        new Notification("Career Compass", {
          body: "You're all set. We'll ping you about nearby events and milestones.",
        });
      } catch (_) {}
    } else {
      toast.error("Notifications blocked. Enable them in your browser settings.");
    }
  };

  const dismissBanner = () => {
    localStorage.setItem(PERM_KEY, "1");
    setNotifDismissed(true);
  };

  const showBanner = !notifDismissed && notifPerm !== "granted" && notifPerm !== "unsupported";

  return (
    <div className="mt-6 space-y-4">
      {showBanner && (
        <div
          data-testid="notif-banner"
          className="bg-slate-900 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-lg"
        >
          <div className="w-11 h-11 rounded-xl bg-indigo-600/90 grid place-items-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="font-display font-semibold">Turn on notifications</p>
            <p className="text-sm text-slate-300 mt-0.5">
              Get pinged when new webinars & workshops open near {location || "you"} and when milestones are due.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              data-testid="notif-enable-btn"
              onClick={askPermission}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Enable
            </Button>
            <Button
              data-testid="notif-dismiss-btn"
              variant="ghost"
              onClick={dismissBanner}
              className="text-slate-300 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      <div
        className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
        data-testid="events-panel"
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-indigo-600" />
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Upcoming near {location || "you"}
              </h3>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Webinars, workshops and meetups tailored to your career goal.
            </p>
          </div>
          <Button
            variant="outline"
            data-testid="events-refresh-btn"
            onClick={load}
            disabled={loading}
            className="border-slate-200"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Refresh
          </Button>
        </div>

        {loading && events.length === 0 && (
          <div className="text-center py-10 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-600" />
            <p className="mt-3 text-sm">Finding events for you…</p>
          </div>
        )}

        {!loading && events.length === 0 && (
          <p className="text-sm text-slate-500 mt-6">No events yet. Try refreshing.</p>
        )}

        <ul className="mt-5 grid sm:grid-cols-2 gap-4" data-testid="events-list">
          {events.map((e, i) => (
            <li
              key={i}
              data-testid={`event-card-${i}`}
              className="border border-slate-200 rounded-xl p-4 hover:border-indigo-200 hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-display font-semibold text-slate-900 leading-tight">
                  {e.title}
                </h4>
                <Badge
                  className={
                    e.cost === "free"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                      : "bg-slate-100 text-slate-700 border-slate-200"
                  }
                >
                  {e.cost === "free" ? "Free" : "Paid"}
                </Badge>
              </div>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{e.description}</p>
              <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  {e.mode === "online" ? (
                    <Globe className="w-3.5 h-3.5" />
                  ) : e.mode === "hybrid" ? (
                    <Users className="w-3.5 h-3.5" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5" />
                  )}
                  {e.mode || "online"}
                </span>
                {e.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {e.location}
                  </span>
                )}
                {e.date_hint && (
                  <span className="flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5" />
                    {e.date_hint}
                  </span>
                )}
              </div>
              {e.register_url && (
                <a
                  href={e.register_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`event-register-${i}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Register <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default EventsPanel;
