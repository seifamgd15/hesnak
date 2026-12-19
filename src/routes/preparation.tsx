import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronLeft, Leaf, Moon, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { actions, useAppState } from "@/lib/store";
import { dateKey, daysUntilRamadan, isBeforeJourney, JOURNEY_START, journeyProgress, journeyWeek, RAMADAN_START, TASKS, WEEKS } from "@/lib/preparation";

export const Route = createFileRoute("/preparation")({
  head: () => ({
    meta: [
      { title: "رحلة الاستعداد لرمضان — حصنك" },
      { name: "description", content: "ورد يومي وخطة أسبوعية تساعدك على بناء عاداتك قبل رمضان." },
    ],
  }),
  component: Preparation,
});

const formatDate = (date: Date) => new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long" }).format(date);

function Preparation() {
  const { preparation } = useAppState();
  const [today, setToday] = useState(() => new Date());
  useEffect(() => setToday(new Date()), []);
  const todayKey = dateKey(today);
  const weekIndex = journeyWeek(today);
  const week = WEEKS[weekIndex]!;
  const completedToday = preparation.history[todayKey] ?? [];
  const progressToday = Math.round((completedToday.filter((id) => week.taskIds.includes(id)).length / week.taskIds.length) * 100);
  const progressJourney = journeyProgress(preparation.history);
  const beforeStart = isBeforeJourney(today);
  const days = daysUntilRamadan(today);
  const isRamadan = today >= new Date(RAMADAN_START + "T00:00:00");

  const weekStart = new Date(new Date(JOURNEY_START + "T00:00:00").getTime() + weekIndex * 7 * 86400000);
  const weekDays = Array.from({ length: 7 }, (_, i) => new Date(weekStart.getTime() + i * 86400000));
  const completedWeekDays = weekDays.filter((day) => day <= today && week.taskIds.every((id) => (preparation.history[dateKey(day)] ?? []).includes(id))).length;
  const activeDays = Math.max(1, weekDays.filter((day) => day <= today && day < new Date(RAMADAN_START + "T00:00:00")).length);
  const weekProgress = Math.round((completedWeekDays / activeDays) * 100);

  const toggle = (id: string) => actions.togglePreparationTask(todayKey, id);

  return (
    <div className="space-y-5 pt-2 pb-4">
      <header className="flex items-start gap-3">
        <Link to="/" aria-label="العودة للرئيسية" className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-card">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">رحلة يومية بسيطة</p>
          <h1 className="mt-1 text-2xl font-bold text-primary">🌙 {isRamadan ? "ورد رمضان" : "الاستعداد لرمضان"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{formatDate(today)}</p>
        </div>
      </header>

      <section className="overflow-hidden rounded-[2rem] bg-hero p-5 text-primary-foreground shadow-soft dark:text-foreground">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold opacity-90">{isRamadan ? "رمضان بدأ 🌙" : "باقي على رمضان"}</p>
            <p className="mt-1 text-4xl font-extrabold">{isRamadan ? "🌙" : days} {!isRamadan && <span className="text-base font-semibold">يوم</span>}</p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <Moon className="h-7 w-7" aria-hidden />
          </div>
        </div>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-white transition-all" style={{ width: `${progressJourney}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-xs opacity-80">
          <span>تقدم الرحلة</span><span>{progressJourney}%</span>
        </div>
      </section>

      {beforeStart ? (
        <section className="rounded-2xl border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-3">
            <Leaf className="h-6 w-6 text-primary" />
            <div>
              <h2 className="font-bold">رحلتك ستبدأ قريبًا</h2>
              <p className="mt-1 text-sm text-muted-foreground">البداية المخططة: {new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long" }).format(new Date(JOURNEY_START + "T00:00:00"))}.</p>
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="rounded-3xl border bg-card p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">الأسبوع {weekIndex + 1} من {WEEKS.length}</p>
                <h2 className="mt-1 text-xl font-bold text-primary">{week.title}</h2>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{week.description}</p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Target className="h-5 w-5" /></span>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground"><span>تقدم الأسبوع</span><span>{weekProgress}%</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${weekProgress}%` }} /></div>
              <p className="mt-2 text-xs text-muted-foreground">{completedWeekDays} من {activeDays} أيام مكتملة حتى الآن</p>
            </div>
          </section>

          <section className="rounded-3xl border bg-card p-5 shadow-soft" aria-labelledby="today-ward">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">اليوم</p>
                <h2 id="today-ward" className="mt-1 text-xl font-bold">ورد اليوم</h2>
              </div>
              <span className="text-sm font-bold text-primary">{completedToday.filter((id) => week.taskIds.includes(id)).length} / {week.taskIds.length}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressToday}%` }} /></div>

            <div className="mt-4 space-y-3">
              {week.taskIds.map((id) => {
                const task = TASKS.find((item) => item.id === id)!;
                const done = completedToday.includes(id);
                const isLinked = Boolean(task.href && task.categoryId);
                const button = (
                  <button
                    type="button"
                    onClick={() => toggle(id)}
                    className={`flex min-h-[72px] w-full items-center gap-3 rounded-2xl border p-3 text-right transition-all active:scale-[0.99] ${done ? "border-primary/30 bg-secondary/50" : "bg-background"}`}
                    aria-pressed={done}
                  >
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${done ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                      {done ? <Check className="h-5 w-5" /> : task.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block font-bold ${done ? "line-through opacity-70" : ""}`}>{task.title}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{task.description}</span>
                    </span>
                  </button>
                );
                return isLinked ? (
                  <div key={id} className="relative">
                    {button}
                    <Link
                      to="/category/$id"
                      params={{ id: task.categoryId! }}
                      search={{ i: 0 }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-primary"
                      onClick={(event) => event.stopPropagation()}
                    >
                      ابدأ ←
                    </Link>
                  </div>
                ) : (
                  <div key={id}>{button}</div>
                );
              })}
            </div>

            {progressToday === 100 && (
              <div className="mt-4 rounded-2xl bg-secondary p-4 text-center">
                <p className="font-bold text-primary">أحسنت 🌱</p>
                <p className="mt-1 text-sm text-muted-foreground">أتممت ورد اليوم. استمر بخطوة صغيرة كل يوم.</p>
              </div>
            )}
          </section>
        </>
      )}

      <section className="rounded-2xl border bg-card p-5 shadow-soft">
        <h2 className="font-bold">رحلتك إلى رمضان</h2>
        <div className="mt-4 space-y-3">
          {WEEKS.map((item, index) => {
            const active = index === weekIndex && !beforeStart;
            const past = index < weekIndex;
            return (
              <div key={item.title} className={`flex items-center gap-3 rounded-2xl p-3 ${active ? "bg-secondary" : ""}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${past ? "bg-primary text-primary-foreground" : active ? "border-2 border-primary text-primary" : "bg-muted text-muted-foreground"}`}>
                  {past ? <Check className="h-4 w-4" /> : index + 1}
                </span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{item.title}</span><span className="mt-0.5 block text-xs text-muted-foreground">{item.taskIds.length} مهام يومية</span></span>
                {active && <span className="text-xs font-bold text-primary">أنت هنا</span>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
