export const JOURNEY_START = "2026-12-11";
export const RAMADAN_START = "2027-02-08";

export type PreparationTask = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  href?: "/category/$id";
  categoryId?: string;
};

export const TASKS: PreparationTask[] = [
  { id: "morning", title: "أذكار الصباح", description: "ابدأ يومك بذكر الله", emoji: "📿", href: "/category/$id", categoryId: "morning" },
  { id: "evening", title: "أذكار المساء", description: "اختم يومك بذكر الله", emoji: "🌙", href: "/category/$id", categoryId: "evening" },
  { id: "istighfar", title: "100 استغفار", description: "زد لسانك استغفارًا خلال اليوم", emoji: "🤲", href: "/category/$id", categoryId: "istighfar" },
  { id: "quran", title: "حزب من القرآن", description: "ورد ثابت تقرؤه كل يوم", emoji: "📖" },
];

export const WEEKS = [
  { title: "ثبّت أذكارك", description: "ابدأ بخطوتين بسيطتين: أذكار الصباح والمساء.", taskIds: ["morning", "evening"] },
  { title: "زد ذكرك", description: "ثبّت الأذكار وأضف 100 استغفار يوميًا.", taskIds: ["morning", "evening", "istighfar"] },
  { title: "ابدأ ورد القرآن", description: "أضف حزب من القرآن إلى وردك اليومي.", taskIds: ["morning", "evening", "istighfar", "quran"] },
  { title: "ثبّت وردك", description: "حافظ على نفس الورد حتى يصبح عادة ثابتة.", taskIds: ["morning", "evening", "istighfar", "quran"] },
  { title: "استمر بدون انقطاع", description: "الهدف الآن هو الاستمرار لا زيادة الحمل.", taskIds: ["morning", "evening", "istighfar", "quran"] },
  { title: "رمضان يقترب", description: "حافظ على وردك واستعد لدخول الشهر بعادة ثابتة.", taskIds: ["morning", "evening", "istighfar", "quran"] },
  { title: "أيام قليلة على رمضان", description: "أنت الآن أقرب للثبات. أكمل وردك يوميًا.", taskIds: ["morning", "evening", "istighfar", "quran"] },
];

const toDate = (value: string) => new Date(`${value}T00:00:00`);

export function dateKey(date = new Date()) {
  return date.toLocaleDateString("en-CA");
}

export function daysUntilRamadan(date = new Date()) {
  const diff = toDate(RAMADAN_START).getTime() - new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.max(0, Math.ceil(diff / 86400000));
}

export function journeyWeek(date = new Date()) {
  const diff = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() - toDate(JOURNEY_START).getTime();
  return Math.min(WEEKS.length - 1, Math.max(0, Math.floor(diff / 604800000)));
}

export function isBeforeJourney(date = new Date()) {
  return date < toDate(JOURNEY_START);
}

export function journeyProgress(history: Record<string, string[]>) {
  const start = toDate(JOURNEY_START);
  const today = new Date();
  const end = new Date(toDate(RAMADAN_START).getTime() - 86400000);
  const lastDay = today < end ? today : end;
  if (lastDay < start) return 0;
  const totalDays = Math.floor((lastDay.getTime() - start.getTime()) / 86400000) + 1;
  let completedDays = 0;
  for (let i = 0; i < totalDays; i += 1) {
    const d = new Date(start.getTime() + i * 86400000);
    const key = dateKey(d);
    const week = journeyWeek(d);
    const needed = WEEKS[week]!.taskIds;
    if (needed.every((id) => (history[key] ?? []).includes(id))) completedDays += 1;
  }
  return Math.round((completedDays / totalDays) * 100);
}
