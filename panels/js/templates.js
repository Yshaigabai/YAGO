// תבניות ברירת מחדל: טפסים סטנדרטיים ותבנית בדיקת לוח
// (משמשות גם את מצב ההדגמה וגם ליצירת seed.sql ל-Supabase)
(function (root) {
  const FORM_TEMPLATES = [
    {
      code: 'F01_ORDER', name: 'טופס אישור הזמנה', stage_no: 1,
      fields: [
        { key: 'order_no', label: 'מספר הזמנת לקוח', type: 'text', required: true },
        { key: 'order_date', label: 'תאריך הזמנה', type: 'date', required: true },
        { key: 'requested_date', label: 'מועד אספקה מבוקש', type: 'date' },
        { key: 'standard', label: 'תקן ייצור', type: 'select', options: ['IEC 61439-1/2', 'ת"י 61439', 'IEC 61439-3', 'IEC 62271-200 (MV)'] },
        { key: 'drawings_approved', label: 'תוכניות אושרו מול הלקוח', type: 'checkbox' },
        { key: 'spec_received', label: 'התקבל מפרט טכני / כתב כמויות', type: 'checkbox' },
        { key: 'notes', label: 'הערות', type: 'textarea' },
        { key: 'sig', label: 'חתימת מנהל מכירות', type: 'signature', required: true },
      ],
    },
    {
      code: 'F03_ECO', name: 'טופס שינוי הנדסי (ECO)', stage_no: 3,
      fields: [
        { key: 'change_desc', label: 'תיאור השינוי', type: 'textarea', required: true },
        { key: 'reason', label: 'סיבת השינוי', type: 'select', options: ['בקשת לקוח', 'טעות תכנון', 'זמינות ציוד', 'דרישת תקן/בודק', 'אחר'] },
        { key: 'impact_days', label: 'השפעה על לו"ז (ימים)', type: 'number' },
        { key: 'client_approval', label: 'נדרש אישור לקוח', type: 'checkbox' },
        { key: 'drawing_rev', label: 'מהדורת תוכנית מעודכנת', type: 'text' },
        { key: 'sig', label: 'חתימת מתכנן', type: 'signature', required: true },
      ],
    },
    {
      code: 'F04_PURCHASE', name: 'טופס בקרת רכש וקבלת ציוד', stage_no: 4,
      fields: [
        { key: 'enclosure_ok', label: 'מבנה (Rittal) התקבל ונבדק', type: 'checkbox' },
        { key: 'breakers_ok', label: 'מפסקים ראשיים התקבלו (Eaton/ABB)', type: 'checkbox' },
        { key: 'busbar_ok', label: 'נחושת / פסי צבירה התקבלו', type: 'checkbox' },
        { key: 'missing', label: 'פריטים חסרים (פירוט)', type: 'textarea' },
        { key: 'eta', label: 'צפי השלמת חוסרים', type: 'date' },
        { key: 'sig', label: 'חתימת רכש', type: 'signature', required: true },
      ],
    },
    {
      code: 'F05_PRODUCTION', name: 'טופס פתיחת ייצור ובקרת הרכבה', stage_no: 5,
      fields: [
        { key: 'drawing_rev', label: 'מהדורת תוכנית לייצור', type: 'text', required: true },
        { key: 'assembler', label: 'אחראי הרכבה', type: 'text', required: true },
        { key: 'start_date', label: 'תאריך התחלה', type: 'date' },
        { key: 'torque', label: 'הידוק במומנט לפי יצרן וסימון', type: 'checkbox' },
        { key: 'wiring_marked', label: 'חיווט ומוליכים מסומנים', type: 'checkbox' },
        { key: 'labels', label: 'שלטים ושילוט רכיבים הותקנו', type: 'checkbox' },
        { key: 'notes', label: 'הערות', type: 'textarea' },
        { key: 'sig', label: 'חתימת מנהל ייצור', type: 'signature', required: true },
      ],
    },
    {
      code: 'F07_PACKING', name: 'טופס אריזה ומוכנות למשלוח', stage_no: 7,
      fields: [
        { key: 'clean', label: 'הלוח נוקה ונבדק חזותית', type: 'checkbox', required: true },
        { key: 'keys', label: 'מפתחות וידיות נמסרו', type: 'checkbox' },
        { key: 'docs', label: 'תיק לוח (תוכניות, דוח בדיקה) צורף', type: 'checkbox' },
        { key: 'packing', label: 'סוג אריזה', type: 'select', options: ['ניילון נצמד + קרטון', 'משטח עץ', 'ארגז עץ סגור', 'ימי / ייצוא'] },
        { key: 'weight', label: 'משקל (ק"ג)', type: 'number' },
        { key: 'dims', label: 'מידות (ס"מ)', type: 'text' },
        { key: 'shipping', label: 'אופן משלוח', type: 'select', options: ['הובלה של יאגו', 'איסוף עצמי', 'מוביל חיצוני'] },
        { key: 'sig', label: 'חתימת אחראי אריזה', type: 'signature', required: true },
      ],
    },
  ];

  // בדיקה שגרתית לפי IEC 61439-1 סעיף 11 + בדיקות מקובלות ביאגו
  const TEST_TEMPLATE = {
    name: 'בדיקה שגרתית ללוח חלוקה — IEC 61439-1 §11',
    items: [
      { id: 'A1', section: 'א. תיעוד וזיהוי', text: 'התאמת הלוח לתוכנית חד-קווית ומהדורה מאושרת', type: 'check' },
      { id: 'A2', section: 'א. תיעוד וזיהוי', text: 'שלט יצרן: יצרן, מס׳ קטלוג, In, Icw, IP, תקן, שנת ייצור', type: 'check' },
      { id: 'A3', section: 'א. תיעוד וזיהוי', text: 'שילוט מעגלים, רכיבים ומהדקים', type: 'check' },
      { id: 'A4', section: 'א. תיעוד וזיהוי', text: 'סימון וצבעי מוליכים (L1/L2/L3/N/PE)', type: 'check' },
      { id: 'B1', section: 'ב. מבנה ודרגת הגנה (11.2)', text: 'שלמות המבנה, דלתות, צירים ונעילות', type: 'check' },
      { id: 'B2', section: 'ב. מבנה ודרגת הגנה (11.2)', text: 'דרגת הגנה IP בהתאם למפרט (אטמים, כניסות כבלים)', type: 'check' },
      { id: 'B3', section: 'ב. מבנה ודרגת הגנה (11.2)', text: 'מחסומים וכיסויים לחלקים חיים — IPXXB לפחות', type: 'check' },
      { id: 'C1', section: 'ג. מרווחי אוויר וזחילה (11.3)', text: 'מרווחי אוויר ומרחקי זחילה בין פאזות ולגוף', type: 'check' },
      { id: 'D1', section: 'ד. הגנה מפני חשמול (11.4)', text: 'רציפות מוליך הגנה — גוף/דלתות לפס PE', type: 'value', unit: 'Ω', max: 0.1 },
      { id: 'D2', section: 'ד. הגנה מפני חשמול (11.4)', text: 'גשרי הארקה לדלתות ולחלקים מתכתיים נשלפים', type: 'check' },
      { id: 'D3', section: 'ד. הגנה מפני חשמול (11.4)', text: 'חתך פס PE/PEN בהתאם לתכנון', type: 'check' },
      { id: 'E1', section: 'ה. שילוב רכיבים (11.5)', text: 'התאמת רכיבים לתוכנית: סוג, In, Icu/Ics, מספר קטבים', type: 'check' },
      { id: 'E2', section: 'ה. שילוב רכיבים (11.5)', text: 'כיול הגנות (Ir, tr, Isd, Ii) לפי טבלת כיולים/סלקטיביות', type: 'check' },
      { id: 'F1', section: 'ו. מעגלים פנימיים וחיבורים (11.6)', text: 'הידוק פסי צבירה וחיבורים במומנט יצרן + סימון', type: 'check' },
      { id: 'F2', section: 'ו. מעגלים פנימיים וחיבורים (11.6)', text: 'חתכי מוליכים פנימיים והתאמתם להגנות', type: 'check' },
      { id: 'F3', section: 'ו. מעגלים פנימיים וחיבורים (11.6)', text: 'תמיכת פסי צבירה ומבודדים', type: 'check' },
      { id: 'G1', section: 'ז. מהדקים לחיבור חיצוני (11.7)', text: 'מהדקים מתאימים לחתך ולסוג הכבל המתוכנן', type: 'check' },
      { id: 'H1', section: 'ח. תפעול מכני (11.8)', text: 'הפעלה מכנית של מפסקים, ידיות ומנגנונים', type: 'check' },
      { id: 'H2', section: 'ח. תפעול מכני (11.8)', text: 'נעילות מכניות/חשמליות (Interlock) ומחליפי מקור', type: 'check' },
      { id: 'I1', section: 'ט. תכונות דיאלקטריות (11.9)', text: 'מבחן מתח עמידה בתדר רשת (1 שנ׳)', type: 'value', unit: 'kV', min: 1.89 },
      { id: 'I2', section: 'ט. תכונות דיאלקטריות (11.9)', text: 'התנגדות בידוד פאזות-גוף (מגר 1000V DC)', type: 'value', unit: 'MΩ', min: 1 },
      { id: 'I3', section: 'ט. תכונות דיאלקטריות (11.9)', text: 'התנגדות בידוד בין פאזות ובין פאזות לאפס', type: 'value', unit: 'MΩ', min: 1 },
      { id: 'J1', section: 'י. חיווט ותפקוד (11.10)', text: 'בדיקת פיקוד ובקרה בהפעלה במתח', type: 'check' },
      { id: 'J2', section: 'י. חיווט ותפקוד (11.10)', text: 'מכשירי מדידה, נוריות סימון ומוני אנרגיה', type: 'check' },
      { id: 'J3', section: 'י. חיווט ותפקוד (11.10)', text: 'זמן ניתוק ממסר פחת / RCD ב-IΔn', type: 'value', unit: 'ms', max: 300 },
      { id: 'J4', section: 'י. חיווט ותפקוד (11.10)', text: 'בקר קבלים / APFC — תפקוד דרגות (אם קיים)', type: 'check' },
      { id: 'K1', section: 'כ. גמר', text: 'ניקיון הלוח, הסרת שבבים, כלים וחומרי עזר', type: 'check' },
      { id: 'K2', section: 'כ. גמר', text: 'תיק לוח מלא: תוכניות AS-MADE, דפי נתונים, דוח בדיקה', type: 'check' },
    ],
  };

  // רשימת משימות עבודה קבועה לכל שלב (ניתנת לעריכה בלשונית "תבנית משימות" בגיליון)
  const WORK_TEMPLATE = [
    [1, 'קבלת הזמנה חתומה מהלקוח'], [1, 'בדיקת מפרט / כתב כמויות'], [1, 'פתיחת תיק פרויקט ותיקייה בדרייב'],
    [2, 'תוכנית חד-קווית'], [2, 'תוכנית חזיתות ומבנה'], [2, 'רשימת ציוד (BOM)'], [2, 'טבלת כיולים וסלקטיביות'], [2, 'אישור לקוח לתוכניות'],
    [3, 'עדכון תוכניות למהדורה חדשה'], [3, 'אישור לקוח לשינוי'],
    [4, 'הזמנת מבנה Rittal'], [4, 'הזמנת מפסקים וציוד (Eaton / ABB)'], [4, 'הזמנת נחושת ופסי צבירה'], [4, 'קבלת ציוד ובדיקת התאמה להזמנה'],
    [5, 'הרכבת מבנה, פלטות ומסילות'], [5, 'ייצור והתקנת פסי צבירה'], [5, 'התקנת מפסקים וציוד'], [5, 'חיווט כוח'], [5, 'חיווט פיקוד ובקרה'],
    [5, 'הידוק במומנט וסימון ברגים'], [5, 'שילוט רכיבים ומעגלים'], [5, 'בקרה עצמית של המרכיב'],
    [6, 'בדיקה חזותית ותיעוד'], [6, 'רציפות הארקה'], [6, 'בדיקת בידוד ומבחן מתח'], [6, 'בדיקה תפקודית במתח'], [6, 'תיקון ליקויים ואימות'],
    [7, 'ניקיון הלוח'], [7, 'צילום הלוח המוגמר'], [7, 'תיק לוח: תוכניות AS-MADE + דוח בדיקה'], [7, 'אריזה ושילוט חבילה'],
    [8, 'תיאום הובלה עם הלקוח'], [8, 'תעודת משלוח'], [8, 'העמסה ויציאה'],
  ];

  const out = { FORM_TEMPLATES, TEST_TEMPLATE, WORK_TEMPLATE };
  if (typeof module !== 'undefined' && module.exports) module.exports = out;
  else root.YAGO_TEMPLATES = out;
})(typeof window !== 'undefined' ? window : globalThis);
