import { Link } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Home, Heart, Settings, CircleDot, Sprout } from "lucide-react";
import { useAppState } from "@/lib/store";
import { startReminderLoop } from "@/lib/reminders";
import { registerSW } from "@/lib/pwa";

const NAV = [
  { to: "/", label: "الرئيسية", Icon: Home },
  { to: "/tasbih", label: "التسبيح", Icon: CircleDot },
  { to: "/garden", label: "حديقتي", Icon: Sprout },
  { to: "/favorites", label: "المفضلة", Icon: Heart },
  { to: "/settings", label: "الإعدادات", Icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { settings } = useAppState();

  // الوضع الليلي + حجم الخط
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = settings.theme === "dark" || (settings.theme === "system" && mq.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [settings.theme]);

  useEffect(() => {
    document.documentElement.style.setProperty("--zikr-size", ["1.35rem", "1.6rem", "1.95rem"][settings.fontSize] ?? "1.6rem");
  }, [settings.fontSize]);

  useEffect(() => {
    registerSW();
    return startReminderLoop();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-2xl px-4 pt-safe pb-32">{children}</main>
      <nav aria-label="التنقل الرئيسي" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-safe">
        <ul className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-1 rounded-3xl border bg-card/90 p-1.5 shadow-soft backdrop-blur-xl">
          {NAV.map(({ to, label, Icon }) => (
            <li key={to} className="flex-1">
              <Link
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="group flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "bg-primary text-primary-foreground hover:text-primary-foreground", "aria-current": "page" }}
              >
                <Icon className="h-5 w-5" aria-hidden />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
