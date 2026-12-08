# קיט הטמעה – יומן מסע דיגיטלי, ZIM Leading Forward

הקיט הזה מכיל את כל מה ש-Claude Code צריך כדי לבנות את היומן ולפרוס אותו ב-GitHub Pages.

## מה יש בתיקייה
- `CLAUDE.md` – הוראות קבע ל-Claude Code (נקרא אוטומטית).
- `docs/SPEC.md` – אפיון מלא: מסכים, נתונים, שמירה כתמונה, אחסון, אבני דרך.
- `docs/DESIGN.md` – שפה ויזואלית, טוקנים, מוטיבים ימיים.
- `docs/ACCEPTANCE.md` – רשימת בדיקות לסיום.
- `docs/DEPLOY.md` – פריסה ל-GitHub Pages.
- `content/program.json` – כל התוכן של התוכנית (מפגשים, משימות, ערכים, טקסטים). פתיחת מפגש חדש = עריכה של הקובץ הזה.
- `assets/` – לוגו צים (לבן שקוף + המקורי).
- `reference/` – צילומי 8 המסכים מהמוקאפ + קוד המוקאפ לעיון.
- `.github/workflows/deploy.yml` – פריסה אוטומטית בכל push ל-main.

## שלבים
1. ב-GitHub: **New repository** ← שם מוצע `ZimJourney` (תחת NGG-Global) ← Private או Public ← **Create repository**.
2. בעמוד הריפו הריק: **uploading an existing file** ← לגרור את **כל התוכן** של התיקייה הזו (כולל התיקייה `.github`) ← **Commit changes**.
   - אם התיקייה `.github` לא עולה בגרירה (תיקייה מוסתרת), Claude Code ייצור אותה – הקובץ מופיע גם ב-`docs/DEPLOY.md`.
3. לפתוח את הריפו ב-Claude Code (בענן) ולהדביק את פרומפט הפתיחה שבהמשך.
4. אחרי שאבן הדרך הראשונה נדחפה: **Settings ← Pages ← Source: GitHub Actions**. בלשונית **Actions** לחכות לריצה ירוקה – הקישור לאתר מופיע שם.
5. כשמפת החום תהיה באוויר: להחליף את ה-`url` של `heatmap` ב-`content/program.json`.

## פרומפט פתיחה ל-Claude Code
```
Read CLAUDE.md, then everything in docs/, content/program.json, reference/README.md and the screenshots in reference/screens/.
Write PLAN.md with your implementation checklist, mapped to the milestones in docs/SPEC.md §8, and list anything unclear in QUESTIONS.md.
Then build milestone by milestone. After each one: run the build, take Playwright screenshots at 390×844, compare them with reference/screens/, fix the differences, and commit.
Stop after milestone 1 (scaffold + empty deploy) and tell me so I can enable GitHub Pages; then continue through milestone 8 and finish by checking every item in docs/ACCEPTANCE.md.
```

## לתשומת לב
- שמות המפגשים בעברית הם טיוטה – לאשר מול גיל.
- העיצוב בנוי על מערכת העיצוב של ZIM (צבעים, טיפוגרפיה, רכיבים, אייקונים ופס הערכים). הפונטים הרשמיים (Magistral ו-FB RoniBe) מחייבים רישיון, ולכן האפליקציה משתמשת כרגע ב-Assistant, פונט החלופה שהמערכת מגדירה.
- הנתונים נשמרים רק בטלפון. באייפון, דפדפן עלול למחוק נתונים של אתר שלא בשימוש – לכן יש באפליקציה המלצה להוסיף למסך הבית ותזכורת לשמור כתמונה בסוף כל מפגש.
