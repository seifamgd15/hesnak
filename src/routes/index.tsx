import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AZKAR, CATEGORIES, byCategory, getCategory } from "@/data/azkar";
import { useAppState } from "@/lib/store";
import { InstallBanner } from "@/components/InstallBanner";
import { daysUntilRamadan, journeyProgress, RAMADAN_START } from "@/lib/preparation";
import { ChevronLeft, Moon, Sprout } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "حصنك — أذكار الصباح والمساء وحصن المسلم" },
      { name: "description", content: "تطبيق أذكار عربي: أذكار الصباح والمساء، بعد الصلاة، النوم، السفر وغيرها، مع عداد تسبيح ومفضلة وتذكير يومي." },
      { property: "og:title", content: "حصنك" },
      { property: "og:description", content: "أذكار صحيحة من حصن المسلم مع عداد تسبيح وتذكير يومي." },
    ],
  }),
  component: Index,
});

function greeting(h: number) {
  if (h >= 4 && h < 12) return "صباح الخير";
  if (h >= 12 && h < 17) return "نهارك سعيد";
  if (h >= 17 && h < 21) return "مساء الخير";
  return "تصبح على خير";
}

function Index() {
  const { progress, last, preparation } = useAppState();
  const [dayIdx, setDayIdx] = useState(0);
  const [hello, setHello] = useState("السلام عليكم");
  const [ramadan, setRamadan] = useState<{ started: boolean; days: number } | null>(null);
  useEffect(() => {
    const now = new Date();
    setDayIdx(Math.floor(Date.now() / 86400000) % AZKAR.length);
    setHello(greeting(now.getHours()));
    setRamadan({ started: now >= new Date(RAMADAN_START + "T00:00:00"), days: daysUntilRamadan(now) });
  }, []);
  const daily = AZKAR[dayIdx]!;
  const lastCat = last ? getCategory(last.category) : undefined;
  const stat = (id: string) => {
    const items = byCategory(id);
    const done = items.filter((z) => (progress.counts[z.id] ?? 0) >= z.repeat).length;
    return { total: items.length, done, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
  };

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-3 pt-3">
        <div>
          <p className="text-sm text-muted-foreground">{hello}</p>
          <h1 className="font-brand text-3xl font-bold leading-tight text-primary">حصنك</h1>
        </div>
        <p className="font-quran max-w-[14rem] text-end text-sm leading-7 text-muted-foreground">﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾</p>
      </header>

      <section aria-labelledby="daily" className="rounded-[1.75rem] bg-hero p-6 text-primary-foreground shadow-soft dark:text-foreground">
        <h2 id="daily" className="mb-3 text-sm font-semibold opacity-80">ذكر اليوم</h2>
        <p className="font-quran line-clamp-5 text-[1.45rem] leading-[2.1]">{daily.text}</p>
        <p className="mt-3 text-xs opacity-70">{daily.source}</p>
      </section>

      {lastCat && last && (
        <Link
          to="/category/$id"
          params={{ id: lastCat.id }}
          search={{ i: last.index }}
          className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-[0.98]"
        >
          <span className="min-w-0">
            <span className="block text-xs text-muted-foreground">تابع من حيث توقفت</span>
            <span className="block truncate font-bold">{lastCat.emoji} {lastCat.title}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">الذكر {last.index + 1}<ChevronLeft className="h-4 w-4" aria-hidden /></span>
        </Link>
      )}

      <section aria-label="أذكار اليوم" className="grid grid-cols-2 gap-3">
        {(["morning", "evening"] as const).map((id) => {
          const c = getCategory(id)!;
          const st = stat(id);
          return (
            <Link key={id} to="/category/$id" params={{ id }} search={{ i: 0 }} className="rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-[0.97]">
              <span className="text-3xl" aria-hidden>{c.emoji}</span>
              <span className="mt-3 block font-bold">{c.title}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{st.done} من {st.total}{st.pct === 100 ? " ✓" : ""}</span>
              <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-gold transition-all" style={{ width: `${st.pct}%` }} /></span>
            </Link>
          );
        })}
      </section>

      <Link to="/preparation" className="block overflow-hidden rounded-[1.75rem] bg-hero p-5 text-primary-foreground shadow-soft transition-transform active:scale-[0.99] dark:text-foreground">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold opacity-80">{ramadan?.started ? "رمضان بدأ" : ramadan ? `باقي على رمضان ${ramadan.days} يوم` : "رمضان"}</p>
            <h2 className="mt-1 text-xl font-bold">{ramadan?.started ? "ورد رمضان" : "رحلة الاستعداد لرمضان"}</h2>
            <p className="mt-1 text-sm opacity-85">{ramadan?.started ? "حافظ على وردك اليومي طوال الشهر." : "ابنِ عاداتك الآن بخطوات بسيطة كل يوم."}</p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10"><Moon className="h-6 w-6" aria-hidden /></span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-gold" style={{ width: `${journeyProgress(preparation.history)}%` }} /></div>
        <div className="mt-2 flex items-center justify-between text-xs opacity-80"><span>ورد اليوم + هدف الأسبوع</span><span>ابدأ الرحلة</span></div>
      </Link>

      <Link to="/garden" className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-[0.98]">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary"><Sprout className="h-7 w-7" aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">حديقتي في حصنك</span>
          <span className="mt-0.5 block text-sm text-muted-foreground">سجّل أذكارك وشوف حديقتك وهي بتكبر</span>
        </span>
        <ChevronLeft className="h-5 w-5 text-muted-foreground" aria-hidden />
      </Link>

      <InstallBanner />

      <section aria-labelledby="cats">
        <h2 id="cats" className="mb-3 text-lg font-bold">كل الأقسام</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CATEGORIES.map((c) => {
            const st = stat(c.id);
            return (
              <li key={c.id}>
                <Link
                  to="/category/$id"
                  params={{ id: c.id }}
                  search={{ i: 0 }}
                  className="flex h-full min-h-28 flex-col justify-between rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-95"
                >
                  <span className="text-2xl" aria-hidden>{c.emoji}</span>
                  <span className="mt-2 text-sm font-bold leading-snug">{c.title}</span>
                  <span className="mt-2 block">
                    <span className="block h-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary/70" style={{ width: `${st.pct}%` }} /></span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">{st.done} / {st.total}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
