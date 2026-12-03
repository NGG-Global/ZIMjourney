/**
 * Generic UI strings (Hebrew). Program-specific copy lives in content/program.json.
 * Keeping every user-facing string here or in the JSON means an English version
 * is a content change, not a code change.
 */
export const t = {
  logoAlt: 'ZIM',
  displayNameFallback: 'משתתף/ת',
  doneLabel: 'הושלם',
  filledLabel: 'מולא',
  save: 'שמירה',
  cancel: 'ביטול',
  close: 'סגירה',

  // Welcome
  nameRequired: 'נא לכתוב שם פרטי כדי להמשיך',
  storageLostTitle: 'נראה שהנתונים נמחקו מהדפדפן',
  storageLostBody:
    'דפדפנים מוחקים לפעמים נתונים של אתרים שלא נפתחו זמן מה. אם שמרתם את כרטיס המסע כתמונה, הוא נמצא בגלריה. אפשר להתחיל מחדש כאן.',

  // Journey
  greeting: (name: string) => `שלום, ${name}`,
  journeyTitle: 'המסע שלי',
  sessionLabelHe: (n: number) => `מפגש ${n}`,
  sessionLabelEn: (n: number, en: string) => `Session ${n} · ${en}`,
  progressLabel: (n: number) => `התקדמות במפגש ${n}`,
  routeLabel: (count: number) => `המסלול · ${count} נמלים`,
  ctaStart: 'להפליג',
  ctaContinue: 'להמשיך',
  ctaDone: 'הושלם · לצפייה',
  lockedLabel: 'נעול',
  passCardTitle: 'כרטיס המסע שלי',
  passCardSub: 'כל התוצרים, לשמירה כתמונה',
  settingsOpen: 'הגדרות',

  // Install tip (SPEC §5)
  installTitle: 'כדאי להוסיף את היומן למסך הבית',
  installBodyIos: 'כך הנתונים נשמרים בצורה בטוחה יותר. בספארי: הקישו על',
  installBodyIosShare: 'שיתוף',
  installBodyIosThen: 'ואז על',
  installBodyIosAdd: 'הוספה למסך הבית',
  installBodyAndroid: 'כך הנתונים נשמרים בצורה בטוחה יותר, והיומן נפתח כמו אפליקציה.',
  installBodyGeneric: 'כך הנתונים נשמרים בצורה בטוחה יותר. בתפריט הדפדפן: "הוספה למסך הבית".',
  installCta: 'הוספה למסך הבית',
  installDismiss: 'הבנתי',

  // Session hub
  sessionTasksLine: (count: number) => `${count} משימות אישיות. אפשר לחזור ולערוך בכל שלב.`,
  backToJourney: 'חזרה למסע',
  backToSession: 'חזרה למפגש',
  groupActivitiesLabel: 'פעילות קבוצתית בחדר',
  opensInNewTab: '(נפתח בלשונית חדשה)',
  activityComingSoon: 'הקישור יתווסף בקרוב',
  allDoneTitle: 'כל המשימות הושלמו',
  allDoneBody: 'כדאי לשמור עכשיו את כרטיס המסע כתמונה בגלריה.',
  allDoneCta: 'לכרטיס המסע',

  // Task screens
  taskOf: (i: number, total: number) => `משימה ${i} מתוך ${total}`,

  // Photo
  photoPick: 'צילום או בחירה מהגלריה',
  photoDeviceOnly: 'התמונה נשמרת במכשיר בלבד',
  photoReplace: 'החלפת תמונה',
  photoInputLabel: 'העלאת תמונה',
  photoAlt: 'התמונה שבחרתי',
  photoProcessing: 'מכינים את התמונה…',
  photoError: 'לא הצלחנו לקרוא את התמונה. נסו תמונה אחרת.',

  // Values
  valueSlotLabel: (i: number) => `ערך ${i}`,
  valuesFull: 'כבר נבחרו 3 ערכים. מחקו אחד כדי להחליף.',

  // Focus
  focusTabsLabel: 'בחירת תחום מיקוד',
  focusTab: (i: number) => `מיקוד ${i}`,
  focusNext: 'לתחום הבא',
  focusFinish: 'סיום וצפייה בכרטיס המסע',
  valuesNone: 'עוד לא נבחרו ערכים',
  valuesWillAppear: (taskNo: number) => `הערכים ממשימה ${taskNo} יופיעו כאן`,

  // Journey pass
  passEyebrow: (programName: string) => `${programName} · Journey pass`,
  passPort: 'נמל',
  passDestination: 'יעד',
  passPortValue: (n: number, he: string) => `מפגש ${n} · ${he}`,
  passValuesNone: 'עוד לא נבחרו',
  passNotFilled: 'עוד לא מולא',
  passFirstStep: (step: string) => `צעד ראשון: ${step}`,
  passSave: 'שמירה כתמונה בגלריה',
  passSaving: 'מכינים את התמונה…',
  passShareAgain: 'התמונה מוכנה. הקישו שוב כדי לשמור.',
  passSaveNote: 'כך התוצרים יישארו איתך גם אם הדפדפן יתנקה.',
  passShareTitle: 'כרטיס המסע שלי',
  passShared: 'הכרטיס נשלח לשמירה.',
  passDownloaded: 'התמונה נשמרה בהורדות.',
  passSaveError: 'לא הצלחנו ליצור את התמונה. נסו שוב.',
  passFileName: (n: number) => `ZIM-Journey-Session${n}.png`,

  // Settings
  settingsTitle: 'הגדרות',
  settingsNameLabel: 'השם שלי',
  settingsPrivacy: 'כל מה שכתבתם נשמר רק בטלפון הזה. אין חשבון, אין שרת ואין מעקב.',
  deleteAll: 'מחיקת כל הנתונים',
  deleteConfirmTitle: 'למחוק את כל הנתונים?',
  deleteConfirmBody: 'השם, התמונה, הערכים, התובנות ותחומי המיקוד יימחקו מהטלפון. אי אפשר לשחזר אותם. כדאי לשמור קודם את כרטיס המסע כתמונה.',
  deleteConfirmCta: 'כן, למחוק הכול',
  deleted: 'כל הנתונים נמחקו.',

  // Not found / locked
  notFoundTitle: 'הדף לא נמצא',
  sessionLocked: 'המפגש הזה עוד לא נפתח.',
} as const
