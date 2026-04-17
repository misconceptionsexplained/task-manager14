# Personal Task Manager — מדריך עבודה ל-Claude

אפליקציית ניהול משימות אישית (Kanban) לבנימין. מטרה: כלי כיפי ומוטיבציוני לשימוש אישי בדפדפן — לא מוצר מסחרי.

המסמכים המלאים: [PRD-task-manager.docx](PRD-task-manager.docx), [WORK-PLAN.md](WORK-PLAN.md).

## עקרונות-על
- **עברית ו-RTL בלבד** — אסור שיופיע טקסט אנגלי בממשק. `dir="rtl"` על ה-html, Tailwind עם `ms-`/`me-`.
- **סדר עמודות מימין לשמאל**: ״עדיין לא התחיל״ מימין → ״הושלם״ משמאל.
- **שלב 1 קדוש**: לא עוברים לשלב 2 עד שכל קריטריוני MVP עוברים. אחרי כל מיילסטון בשלב 2 — regression check על שלב 1.
- **לא over-engineering**: שימוש אישי, אין auth, אין טסטים רחבים, אין קהל רחב. החלטות מודעות — לא להוסיף הגנות/אבסטרקציות שלא נדרשו.

## Tech Stack
- Frontend: React 18 + Vite + TypeScript
- עיצוב: Tailwind CSS (RTL plugin)
- Drag & Drop: `@dnd-kit/core` + `@dnd-kit/sortable`
- DB + Realtime: Supabase (PostgreSQL)
- אנימציות: `framer-motion` + `canvas-confetti`
- גרפים: `recharts`
- ציטוטים: `src/data/quotes.json` (30+ ציטוטים בעברית)
- Deploy (עתידי): Vercel

## מבנה תיקיות
```
src/
  components/  Board, Column, TaskCard, TaskModal, StatsPanel, MotivationalQuote, ConfettiEffect
  lib/         supabase.ts (client), tasks.ts (CRUD), stats.ts (streak, daily count)
  hooks/       useTasks (realtime), useStats
  data/        quotes.json
```

## סכמת DB
- **`tasks`**: `id` (uuid), `title` (חובה), `description`, `priority` (high/medium/low), `status` (todo/in_progress/needs_approval/done), `tags` (text[]), `position` (int), `created_at`, `completed_at`.
- **`daily_stats`**: `date` (PK), `tasks_completed` (int) — מתעדכן ב-trigger בהשלמה. משמש ל-streak ולגרף שבועי.
- **RLS פתוחה** ל-anon (קריאה+כתיבה). החלטה מודעת — ה-anon key חשוף בקוד.

## משימה — שדות וצבעי עדיפות
- עדיפות: גבוה=אדום, בינוני=צהוב, נמוך=ירוק.
- תגיות: מערך פתוח (chips).
- מעבר בין עמודות: Drag & Drop בלבד (אין כפתור).

## שלב 1 — MVP (ליבה פונקציונלית)
CRUD מלא, 4 עמודות Kanban, Drag & Drop בין ובתוך עמודות, שמירה ב-Supabase, Realtime, RTL מלא. **בלי** confetti/ציטוטים/סטטיסטיקות/אנימציות.

קריטריוני סיום: יצירה בעמודה מופיעה מיד · גרירה נשמרת · **רענון דפדפן שומר מצב** · עריכה/מחיקה נשמרות · 100% עברית RTL.

## שלב 2 — שכבת מוטיבציה
1. **Confetti** בהשלמה (drop ל״הושלם״) + fade-in לכרטיס.
2. **ציטוט יומי** — נבחר deterministically לפי התאריך (אותו ציטוט כל היום).
3. **פאנל סטטיסטיקות**: progress bar כללי, מונה ״הושלמו היום״, streak שבועי 🔥, גרף עמודות 7-ימים (recharts).
4. **ליטוש**: פלטה כחול ראשי `#2E5BFF` + ורוד-אפרסק אקסנט, `rounded-2xl`, צללים רכים, פונט Heebo/Assistant/Rubik, אנימציות framer-motion, drop shadow+הטיה בגרירה.

## שלב 3 — Deploy
Vercel + Git auto-deploy. Env vars: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (ב-`.env.local` וב-Vercel).

## Out of Scope (אל תציע אלה)
מובייל native · שיתוף משתמשים · push/email · אינטגרציות חיצוניות (Calendar/Slack) · authentication.

## סגנון עיצוב
**עליז וצבעוני — לא מינימליסטי אפור.** פינות מעוגלות, צללים רכים, מעברים חלקים, תחושת ״ניצחון״ בכל השלמה.
