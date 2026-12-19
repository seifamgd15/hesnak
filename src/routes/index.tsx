import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AZKAR, CATEGORIES, byCategory, getCategory } from "@/data/azkar";
import { useAppState } from "@/lib/store";
import { InstallBanner } from "@/components/InstallBanner";
import { daysUntilRamadan, journeyProgress, RAMADAN_START } from "@/lib/preparation";
import { Moon, Sprout } from "lucide-react";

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

function Index() {
  const { progress, last, preparation } = useAppState();
  const [dayIdx, setDayIdx] = useState(0);
  useEffect(() => {
    const d = Math.floor(Date.now() / 86400000);
    setDayIdx(d % AZKAR.length);
  }, []);
  const daily = AZKAR[dayIdx]!;
  const lastCat = last ? getCategory(last.category) : undefined;
  const isRamadan = new Date() >= new Date(RAMADAN_START + "T00:00:00");

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <h1 className="text-2xl font-bold text-primary">حصنك</h1>
        <p className="text-sm text-muted-foreground">﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾</p>
      </header>

      <section aria-labelledby="daily" className="rounded-3xl bg-hero p-5 text-primary-foreground shadow-soft dark:text-foreground">
        <h2 id="daily" className="mb-2 text-sm font-semibold opacity-90">✨ ذكر اليوم</h2>
        <p className="font-quran text-xl leading-loose line-clamp-5">{daily.text}</p>
        <p className="mt-2 text-xs opacity-80">{daily.source}</p>
      </section>

      {lastCat && last && (
        <Link
          to="/category/$id"
          params={{ id: lastCat.id }}
          search={{ i: last.index }}
          className="flex min-h-14 items-center justify-between rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-[0.98]"
        >
          <span>
            <span className="block text-xs text-muted-foreground">تابع من حيث توقفت</span>
            <span className="font-bold">
              {lastCat.emoji} {lastCat.title}
            </span>
          </span>
          <span className="text-sm text-primary">الذكر {last.index + 1} ←</span>
        </Link>
      )}

      <Link to="/preparation" className="block overflow-hidden rounded-[2rem] bg-hero p-5 text-primary-foreground shadow-soft transition-transform active:scale-[0.99] dark:text-foreground">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold opacity-80">{isRamadan ? "رمضان بدأ 🌙" : `باقي على رمضان ${daysUntilRamadan()} يوم`}</p>
            <h2 className="mt-1 text-xl font-bold">{isRamadan ? "🌙 ورد رمضان" : "🌙 رحلة الاستعداد لرمضان"}</h2>
            <p className="mt-1 text-sm opacity-85">{isRamadan ? "حافظ على وردك اليومي طوال الشهر." : "ابنِ عاداتك الآن بخطوات بسيطة كل يوم."}</p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10"><Moon className="h-6 w-6" /></span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-white" style={{ width: `${journeyProgress(preparation.history)}%` }} /></div>
        <div className="mt-2 flex items-center justify-between text-xs opacity-80"><span>ورد اليوم + هدف الأسبوع</span><span>ابدأ الرحلة ←</span></div>
      </Link>

      <Link to="/garden" className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-soft transition-transform active:scale-[0.98] dark:border-emerald-900 dark:bg-emerald-950/40">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200"><Sprout className="h-8 w-8" /></span>
        <span className="min-w-0 flex-1"><span className="block font-bold text-emerald-900 dark:text-emerald-100">حديقتي في حصنك 🌿</span><span className="mt-1 block text-sm text-emerald-800/80 dark:text-emerald-200/80">سجّل أذكارك وشوف حديقتك وهي بتكبر</span></span>
        <span aria-hidden className="text-xl text-emerald-700">←</span>
      </Link>

      <InstallBanner />

      <section aria-labelledby="cats">
        <h2 id="cats" className="mb-3 font-bold">الأقسام</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CATEGORIES.map((c) => {
            const items = byCategory(c.id);
            const done = items.filter((z) => (progress.counts[z.id] ?? 0) >= z.repeat).length;
            return (
              <li key={c.id}>
                <Link
                  to="/category/$id"
                  params={{ id: c.id }}
                  search={{ i: 0 }}
                  className="flex h-full min-h-28 flex-col justify-between rounded-2xl border bg-card p-4 shadow-soft transition-transform active:scale-95"
                >
                  <span className="text-3xl" aria-hidden>{c.emoji}</span>
                  <span className="mt-2 text-sm font-bold leading-snug">{c.title}</span>
                  <span className="mt-1 text-xs text-muted-foreground">
                    {done} / {items.length} {done === items.length && items.length > 0 ? "✓" : ""}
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
