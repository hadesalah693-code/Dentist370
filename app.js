/* ═══════════════════════════════════════════════════════════════
   المختصر دنتال — Mukhtasar Dental v1.9.0
   + ClinicalNLP engine wired into Voice flow (offline Arabic extraction → smart fill, review-before-apply)
   + FIX: planIds hoisted in QF.save() so post-save tray (Rx/Appt/WA/Note) links newly-created plans
   UX fixes:
   + Removed "quick Rx/Appt" buttons from step 3 (they were closing QF entirely)
   + Save button now hints: "💾 حفظ ← وصفة وموعد" so flow is clear
   + Dashboard notice slimmer + no duplicate Start button (relies on golden FAB)
   + Removed redundant tagline banner from dashboard
   + FAB gets pulsing glow animation to make it the obvious primary action
   + All post-save commits (Rx/Appt/WA/Staff/Note) stay in step 4 tray (verified)
   Post-save flow + Multi-session + Audit log:
   + After QF.save → step 4 "post-save tray" instead of closing
     • 💊 Rx (with treatment-specific medications + bilingual advice)
     • 🖨 Print (enabled after Rx saved)
     • 📅 Follow-up appointment (quick chips +2d/+1w/+2w/+1m/+3m)
     • 📱 WhatsApp reminder (send-now OR schedule-on-date)
     • 👨‍⚕️ Staff reminder (task + timing 1h to 1w)
     • 📝 Extra note for the record
   + ✏️ Edit after save → back to step 3, re-save adds audit entry
   + ⏸ Park session → ActiveSessions list, resume later
   + ▶ Resume parked sessions from the top bar (multi-patient workflow)
   + 📋 Audit tab in patient profile — full history of all actions
   + RX_TEMPLATES: 13 treatment-specific Rx + tips (AR/EN)
   Author: د. أحمد عبيد المحمدي · مؤسسة الإبداع الرقمي للحلول البرمجية
   Fallujah, Iraq · 2026-05-20
   ═══════════════════════════════════════════════════════════════ */
'use strict';

// ════════════════════════════════════════════════════════════════
// 1) i18n — TWO LANGUAGES, FULL COVERAGE
// ════════════════════════════════════════════════════════════════
const I18N = {
  ar: {
    appName: 'المختصر دنتال',
    loginTagline: 'نظام إدارة عيادة الأسنان',
    loginAs: 'دخول بصفة',
    loginName: 'الاسم',
    loginNamePh: 'اكتب اسمك',
    loginPin: 'رمز الدخول (4 أرقام)',
    loginPinHint: 'أدخل رمز الدخول للكادر',
    loginEnter: 'دخول',
    roleOwner: 'المدير',
    roleDoctor: 'طبيب',
    roleReception: 'استقبال',
    roleSecretary: 'سكرتير',
    rolePatient: 'مريض',
    roleAsst: 'مساعد',
    roleMarketer: 'مسوق',
    switchLang: 'English',
    switchTheme: 'المظهر',
    searchPh: 'بحث سريع…',

    // nav groups
    navMain: 'الرئيسية',
    navClinical: 'الجانب السريري',
    navFinancial: 'الجانب المالي',
    navMgmt: 'الإدارة',
    navOther: 'أخرى',

    // pages
    dashTitle: 'لوحة التحكم',
    patientsTitle: 'المرضى',
    apptsTitle: 'المواعيد',
    staffTitle: 'الكادر',
    financeTitle: 'المالية',
    reportsTitle: 'التقارير',
    rxTitle: 'الوصفات',
    plansTitle: 'خطط العلاج',
    inventoryTitle: 'المخزون',
    vendorsTitle: 'المختبرات والموردون',
    servicesTitle: 'قائمة الخدمات',
    backupTitle: 'النسخ الاحتياطي',
    settingsTitle: 'الإعدادات',
    aboutTitle: 'عن التطبيق',
    myFileTitle: 'ملفي الطبي',
    myApptsTitle: 'مواعيدي',
    myRxTitle: 'وصفاتي الطبية',

    // dashboard
    todayAppts: 'مواعيد اليوم',
    recentPatients: 'أحدث المرضى',
    weekRevenue: 'الإيرادات — آخر 7 أيام',
    statPatients: 'إجمالي المرضى',
    statTodayAppts: 'مواعيد اليوم',
    statRevToday: 'وارد اليوم',
    statRevMonth: 'وارد الشهر',
    statActivePlans: 'خطط نشطة',
    statDebts: 'إجمالي الديون',
    statExpenses: 'مصاريف الشهر',
    statProfit: 'صافي الشهر',
    totalPatients: 'إجمالي المرضى',
    activePlans: 'خطط نشطة',
    monthRevenue: 'وارد الشهر',
    monthExpenses: 'مصاريف الشهر',
    netProfit: 'صافي الشهر',
    noTodayAppts: 'لا توجد مواعيد اليوم',
    noPatients: 'لا يوجد مرضى بعد',
    noPatientsFound: 'لا يوجد مرضى بهذا البحث',
    unknownPatient: 'مريض غير معروف',
    tagline10s: '⚡ أنجز كل شيء بـ 10 ثوانٍ',
    tagline10sNote: '(للحالات البسيطة — العلاجات المعقدة كالزراعة والتقويم تستحق التوثيق الكامل)',

    // CASES — توثيق الحالات
    casesTitle: 'توثيق الحالات',
    casesAdd: '+ حالة جديدة',
    casesCat: 'تصنيف',
    catImplant: 'زراعة',
    catOrtho: 'تقويم',
    catSmile: 'ابتسامة',
    catGeneral: 'حالات عامة',
    caseAll: 'كل التصنيفات',
    casePatient: 'المريض',
    caseType: 'نوع العلاج',
    caseDate: 'التاريخ',
    caseNotes: 'ملاحظات',
    casePhotosBefore: 'صور قبل العلاج',
    casePhotosAfter: 'صور بعد العلاج',
    caseAddBefore: '+ صورة قبل',
    caseAddAfter: '+ صورة بعد',
    caseFlagshipBefore: 'أقوى صورة قبل',
    caseFlagshipAfter: 'أقوى صورة بعد',
    caseGenDesign: '✨ توليد تصميم للنشر',
    caseEditPhoto: '✏️ تعديل',
    caseDeletePhoto: '🗑️ حذف',
    caseMarkFlagship: '⭐ اجعلها الأقوى',
    casePickFlagship: 'اختر الصورة الأقوى',
    caseDesignTemplate: 'القالب',
    tplClassic: 'كلاسيكي',
    tplSplit: 'تقسيم',
    tplPolaroid: 'بولارويد',
    tplLuxury: 'فاخر',
    caseDownload: '⬇️ تنزيل التصميم',
    caseShareWa: '📱 مشاركة واتساب',
    caseNoFlagship: 'يجب اختيار صورة قبل وصورة بعد للتصميم',
    caseNoPhotos: 'لا توجد صور بعد',
    caseEmpty: 'لا توجد حالات في هذا التصنيف',

    // Photo editor
    photoEdit: 'تحرير الصورة',
    peRotate: 'تدوير',
    peCrop: 'قص',
    peFilter: 'فلاتر',
    peBrightness: 'سطوع',
    peContrast: 'تباين',
    peSaturate: 'تشبع',
    peText: 'كتابة نص',
    peTextPh: 'اكتب النص…',
    peSticker: 'ملصق',
    peWatermark: 'علامة مائية',
    peReset: 'إعادة',
    peApply: 'حفظ',
    peFilterNone: 'أصلي',
    peFilterBw: 'أبيض وأسود',
    peFilterWarm: 'دافئ',
    peFilterCool: 'بارد',
    peFilterVintage: 'قديم',
    peFilterSharp: 'حاد',
    peColor: 'اللون',
    peSize: 'الحجم',

    // Quick Flow — تدفق الإنجاز السريع
    qfStart: '⚡ ابدأ',
    qfStartTitle: 'الإنجاز السريع',
    qfStartSub: '10 ثوانٍ من اختيار المريض إلى الحفظ',
    qfStep1: 'الخطوة 1: اختر المريض',
    qfStep2: 'الخطوة 2: ماذا تريد أن تفعل؟',
    qfStep3: 'الخطوة 3: التفاصيل',
    qfTodayAppts: 'مواعيد اليوم',
    qfSuggestions: 'مرضى مقترحون',
    qfSearch: 'ابحث بسرعة بالاسم أو الهاتف…',
    qfNewPt: '+ مريض جديد',
    qfNewPtName: 'اسم المريض الجديد',
    qfPickAction: 'اختر الإجراء',
    qfActionContinue: '🔄 إكمال علاج جاري',
    qfActionContinueSub: 'متابعة معالجة بدأت سابقاً',
    qfActionNew: '✨ علاج جديد',
    qfActionNewSub: 'تشخيص وفتح خطة جديدة',
    qfActionComplex: '🦷 حالة معقدة',
    qfActionComplexSub: 'زراعة / تقويم / ابتسامة - توثيق كامل',
    qfActionRxOnly: '💊 وصفة فقط',
    qfActionApptOnly: '📅 موعد فقط',
    qfNoPending: 'لا توجد علاجات جارية لهذا المريض',
    qfPending: 'علاجات غير مكتملة',
    qfAddSession: '+ إضافة جلسة',
    qfMarkDone: '✓ تم إنجازه',
    qfUndo: '↩ تراجع',
    qfAmountPaid: 'المبلغ المسدد',
    qfAmountTotal: 'الكلفة الإجمالية',
    qfAmountExtra: '+ مبلغ إضافي',
    qfAmountQuick: 'مبالغ سريعة',
    qfSessionsExpected: 'عدد الجلسات المتوقع',
    qfNote: 'ملاحظة',
    qfVoiceNote: '🎤 ملاحظة صوتية',
    qfVoiceRec: 'جارٍ التسجيل…',
    qfVoiceStop: '⏹ إيقاف',
    qfVoiceListen: '▶ تشغيل',
    qfVoiceDelete: '🗑 حذف',
    qfVoiceText: 'النص المُحوّل',
    qfVoiceNotSupported: 'المتصفح لا يدعم التسجيل الصوتي',
    qfTooth: 'السن',
    qfPickTeeth: 'انقر على الأسنان التي عملت عليها',
    qfPickedTeeth: 'الأسنان المختارة',
    qfPickTreatment: 'اختر العلاج لـ السن',
    qfTreatments: 'العلاجات',
    qfReminder: '🔔 تذكير متابعة',
    qfReminderTime: 'متى',
    qf24h: 'بعد 24 ساعة',
    qf48h: 'بعد 48 ساعة',
    qf72h: 'بعد 72 ساعة',
    qf1w: 'بعد أسبوع',
    qfReminderCustom: 'وقت مخصص',
    qfReminderText: 'محتوى التذكير',
    qfReminderRecipient: 'يُرسل إلى',
    qfReminderInApp: 'في التطبيق',
    qfReminderWa: 'واتساب الكادر',
    qfReminderNotif: 'إشعار متصفح',
    qfPrintRx: '💊 وصفة طبية',
    qfBookNext: '📅 موعد التالي',
    qfSave: '💾 حفظ كل ما سبق',
    qfQuickAmounts: ['5,000', '10,000', '25,000', '50,000', '100,000', '250,000', '500,000', '1,000,000'],
    qfSavedOk: '✓ تم الحفظ بـ 10 ثوانٍ',
    qfStartSession: 'بدء الجلسة',
    qfDone: 'منجز',
    qfNotDone: 'لم يُنجز',
    qfPaidPrev: 'مسدد سابقاً (للتوثيق فقط)',
    qfTreatmentPlan: 'خطة العلاج',
    qfInstallments: 'الأقساط',
    qfFollowupFees: 'أجور المراجعات بعد التسديد الكلي',
    qfCaseClass: 'تصنيف الحالة (Angle/Kennedy)',
    qfRemindersList: 'التذكيرات المعلقة',
    qfNoReminders: 'لا توجد تذكيرات',

    // Reminders global
    remindersTitle: 'التذكيرات',
    remDue: 'مستحق',
    remUpcoming: 'قادم',
    remDone: 'منجز',
    remMarkDone: '✓',
    remDelete: '🗑',
    remTime: 'الوقت',
    remPatient: 'المريض',
    remContent: 'المحتوى',

    // patients
    newPatient: '+ مريض جديد',
    searchPtPh: 'بحث بالاسم أو الهاتف…',
    filterAll: 'الكل',
    filterActive: 'نشط',
    filterDebt: 'عليه دين',
    filterDone: 'مكتمل',
    ptName: 'الاسم الكامل',
    ptPhone: 'رقم الهاتف',
    ptAge: 'العمر',
    ptGender: 'الجنس',
    ptBlood: 'فصيلة الدم',
    ptAddress: 'العنوان',
    ptMedHistory: 'التاريخ المرضي / الحساسية',
    ptNotes: 'ملاحظات',
    genderM: 'ذكر',
    genderF: 'أنثى',

    // appts
    newAppt: '+ موعد جديد',
    apDate: 'التاريخ',
    apTime: 'الوقت',
    apDoctor: 'الطبيب',
    apType: 'نوع الموعد',
    apNotes: 'ملاحظات',
    apTypeExam: 'فحص',
    apTypeTreat: 'علاج',
    apTypeFollow: 'متابعة',
    apTypeClean: 'تنظيف',
    apTypeOrtho: 'تقويم',
    apTypeEmerg: 'طارئ',
    statusSched: 'مجدول',
    statusDone: 'منجز',
    statusCancel: 'ملغى',
    st_scheduled: 'مجدول',
    st_confirmed: 'مؤكد',
    st_completed: 'منجز',
    st_cancelled: 'ملغى',
    'st_no-show': 'لم يحضر',
    plan_active: 'نشط',
    plan_completed: 'مكتمل',
    plan_cancelled: 'ملغى',
    all: 'الكل',
    markDone: 'إنجاز',
    markCancel: 'إلغاء',

    // staff
    newStaff: '+ موظف',
    stName: 'الاسم',
    stRole: 'الدور',
    stCommission: 'نسبة العمولة %',
    stPhone: 'الهاتف',
    stPin: 'رمز الدخول',

    // plans
    newPlan: '+ خطة علاج',
    newPlanTitle: 'خطة علاج جديدة',
    plType: 'نوع العلاج',
    plTeeth: 'الأسنان (FDI)',
    plDoctor: 'الطبيب',
    plSessions: 'عدد الجلسات',
    plCost: 'التكلفة الإجمالية',
    plNotes: 'ملاحظات / تفاصيل',
    sessionDone: 'إنجاز جلسة',
    ssPaid: 'المبلغ المدفوع اليوم',
    ssNotes: 'ملاحظات الجلسة',
    confirmDone: '✓ تأكيد الإنجاز',

    // finance
    newPayment: '+ دفعة',
    newPayTitle: 'دفعة جديدة',
    payAmt: 'المبلغ',
    payDate: 'التاريخ',
    payMethod: 'طريقة الدفع',
    payNote: 'ملاحظة',
    payCash: 'نقداً',
    payCard: 'بطاقة',
    payTransfer: 'تحويل',
    payZain: 'زين كاش',
    tabPays: 'الدفعات',
    tabExpenses: 'المصاريف',
    tabDebtors: 'المدينون',
    tabComm: 'العمولات',
    newExpTitle: 'مصروف جديد',
    expCategory: 'الفئة',
    expAmt: 'المبلغ',
    expDate: 'التاريخ',
    expDesc: 'الوصف',
    expMat: 'مواد',
    expRent: 'إيجار',
    expSal: 'رواتب',
    expUtil: 'خدمات',
    expLab: 'مختبر',
    expMark: 'تسويق',
    expOther: 'أخرى',

    // reports
    periodWeek: 'أسبوع',
    periodMonth: 'شهر',
    periodYear: 'سنة',
    periodAll: 'الكل',
    revenueChart: 'الإيرادات',
    serviceChart: 'حسب الخدمة',
    topPatients: 'أعلى المرضى دفعاً',
    repTotalRev: 'إجمالي الوارد',
    repTotalExp: 'إجمالي المصاريف',
    repNetProfit: 'صافي الربح',
    repApptCount: 'عدد المواعيد',
    export: '⤓ تصدير',
    print: '🖨 طباعة',

    // rx
    newRx: '+ وصفة',
    newRxTitle: 'وصفة طبية جديدة',
    rxMeds: 'الأدوية',
    rxTips: 'النصائح',
    rxTipsPh: 'نصائح ما بعد العلاج…',
    addMed: 'إضافة دواء',
    printRx: '🖨 طباعة',
    medName: 'اسم الدواء',
    medDose: 'الجرعة',
    medFreq: 'التكرار',
    medDuration: 'المدة',

    // vendors
    newVendor: '+ مورد',
    newVendorTitle: 'مورد جديد',
    vdName: 'اسم المورد / المختبر',
    vdType: 'النوع',
    vdPhone: 'الهاتف',
    vdAddress: 'العنوان',
    vdNotes: 'ملاحظات',
    vdLab: 'مختبر',
    vdSup: 'مورد مواد',
    vdEq: 'معدات',

    // inventory
    newItem: '+ مادة',
    newItemTitle: 'مادة مخزنية',
    itName: 'اسم المادة',
    itQty: 'الكمية',
    itUnit: 'الوحدة',
    itMin: 'حد الإنذار',
    itPrice: 'سعر الوحدة',
    itVendor: 'المورد',
    itLow: 'كمية منخفضة',

    // services
    newService: '+ خدمة',
    newSvcTitle: 'خدمة جديدة',
    svName: 'اسم الخدمة',
    svNameEn: 'الاسم بالإنجليزية',
    svPrice: 'السعر الافتراضي',
    svSessions: 'الجلسات',

    // tabs (profile)
    tabInfo: 'المعلومات',
    tabPlans: 'خطط العلاج',
    tabAppts: 'المواعيد',
    tabRx: 'الوصفات',
    tabChart: 'مخطط الأسنان',

    // common
    save: '💾 حفظ',
    cancel: 'إلغاء',
    delete: '🗑 حذف',
    edit: 'تعديل',
    back: 'رجوع',
    viewAll: 'عرض الكل ←',
    confirmTitle: 'تأكيد',
    confirmYes: 'نعم، متأكد',
    bookAppt: '+ حجز موعد',
    callPt: '📞 اتصال',
    waPt: '💬 واتساب',

    // backup
    recordsCount: 'عدد السجلات',
    storageUsed: 'المساحة المستخدمة',
    lastBackup: 'آخر نسخة',
    downloadBk: '⤓ تنزيل نسخة',
    restoreBk: '⤒ استعادة من ملف',
    resetAll: '🗑 مسح كل البيانات',

    // about
    aboutLine1: 'نظام إدارة عيادة الأسنان — نسخة محكمة ومبسطة',
    aboutLine2: 'من تطوير: مؤسسة الإبداع الرقمي للحلول البرمجية',

    // empty
    emptyPatients: 'لا يوجد مرضى بعد',
    emptyPatientsSub: 'ابدأ بإضافة أول مريض',
    emptyAppts: 'لا توجد مواعيد',
    emptyApptsSub: 'لا توجد مواعيد في هذا التاريخ',
    emptyStaff: 'لا يوجد موظفون',
    emptyData: 'لا توجد بيانات',
    emptyPlans: 'لا توجد خطط علاج',
    emptyRx: 'لا توجد وصفات',
    emptyFin: 'لا توجد دفعات',
    emptyExp: 'لا توجد مصاريف',
    emptyVendors: 'لا يوجد موردون',
    emptyInv: 'لا توجد مواد في المخزون',
    emptySvc: 'لا توجد خدمات',

    // toasts
    saved: 'تم الحفظ بنجاح',
    deleted: 'تم الحذف',
    errFill: 'الرجاء تعبئة الحقول المطلوبة',
    errPin: 'رمز خاطئ',
    errPtExists: 'هذا المريض موجود بالفعل',
    errAuth: 'لا تملك صلاحية الوصول',
    bkDownloaded: 'تم تنزيل النسخة',
    bkRestored: 'تم استعادة النسخة',
    bkBadFile: 'ملف غير صالح',
    resetWarning: 'سيتم حذف كل البيانات نهائياً — لا يمكن التراجع. متأكد؟',
    confirmDelete: 'هل أنت متأكد من الحذف؟',
    sessionCompleted: 'تم إنجاز الجلسة',
    rxPrintReady: 'الوصفة جاهزة للطباعة',
    settingsSaved: 'تم حفظ الإعدادات',

    // misc
    today: 'اليوم',
    tomorrow: 'غداً',
    yesterday: 'أمس',
    age: 'سنة',
    years: 'سنة',
    iqd: 'د.ع',
    visits: 'زيارة',
    sessions: 'جلسات',
    remaining: 'متبقي',
    paid: 'مدفوع',
    debt: 'دين',
    debts: 'ديون',
    total: 'إجمالي',
    revenue: 'الوارد',
    expenses: 'المصاريف',
    profit: 'الصافي',
    selectPatient: 'اختر المريض',
    selectDoctor: 'اختر الطبيب',
    none: 'لا يوجد',
    sun: 'الأحد', mon: 'الإثنين', tue: 'الثلاثاء', wed: 'الأربعاء',
    thu: 'الخميس', fri: 'الجمعة', sat: 'السبت',
    jan: 'يناير', feb: 'فبراير', mar: 'مارس', apr: 'أبريل',
    may: 'مايو', jun: 'يونيو', jul: 'يوليو', aug: 'أغسطس',
    sep: 'سبتمبر', oct: 'أكتوبر', nov: 'نوفمبر', dec: 'ديسمبر',

    // settings labels
    setLang: 'لغة الواجهة',
    setTheme: 'المظهر',
    setLight: 'فاتح',
    setDark: 'داكن',
    setClinic: 'معلومات العيادة',
    setClinicName: 'اسم العيادة',
    setClinicAddr: 'العنوان',
    setClinicPhone: 'رقم الهاتف',
    setOwnerName: 'اسم المالك',
    setOwnerPin: 'تغيير رمز المالك',
    setSession: 'الجلسة',
    setLogout: 'تسجيل الخروج',
    // ── Completeness patch: previously-missing keys ──
    aboutText: 'برنامج إدارة عيادات الأسنان — يعمل بلا إنترنت', allSessionsDone: 'كل الجلسات منجزة', amountRequired: 'المبلغ مطلوب',
    appearance: 'المظهر', backupDownloaded: 'تم تنزيل النسخة الاحتياطية', balance: 'الرصيد', cannotDeleteOwner: 'لا يمكن حذف المالك',
    chartHint: 'انقر على السن لتغيير حالته', clinicInfo: 'معلومات العيادة', commission: 'العمولة',
    confirmDeletePatient: 'هل تريد حذف هذا المريض وكل بياناته؟', confirmReset: '⚠️ تحذير: سيتم حذف كل البيانات نهائياً. متابعة؟',
    confirmRestore: 'الاستعادة ستستبدل كل البيانات الحالية. متابعة؟', developer: 'المطوّر', doctor: 'الطبيب', doctorName: 'اسم الطبيب',
    editAppt: 'تعديل الموعد', editPatient: 'تعديل المريض', fullName: 'الاسم الكامل', general: 'عام',
    phone: 'الهاتف', gender: 'الجنس', address: 'العنوان', allergies: 'الحساسية', notes: 'ملاحظات', cost: 'التكلفة', date: 'التاريخ', amount: 'المبلغ', method: 'الطريقة', category: 'الفئة', name: 'الاسم', role: 'الدور', commissionPct: 'نسبة العمولة %', open: 'مفتوح', qty: 'الكمية', unit: 'الوحدة', minQty: 'الحد الأدنى', patients: 'المرضى', appointments: 'المواعيد', plans: 'الخطط', payments: 'الدفعات', prescriptions: 'الوصفات', tooth: 'السن', clinicName: 'اسم العيادة', clinicNameEn: 'اسم العيادة (EN)', clinicPhone: 'هاتف العيادة', clinicAddress: 'عنوان العيادة', ownerPin: 'رمز المدير', receptionPin: 'رمز الاستقبال', dose: 'الجرعة', duration: 'المدة', completed: 'منجز',
    invalidBackup: 'ملف النسخة الاحتياطية غير صالح', item: 'عنصر', logout: 'تسجيل الخروج', markCompleted: 'تعيين كمنجز',
    medicalHistory: 'التاريخ الطبي', medicineName: 'اسم الدواء', nameRequired: 'الاسم مطلوب', noAppts: 'لا توجد مواعيد',
    noApptsThisDay: 'لا مواعيد في هذا اليوم', noCommissions: 'لا توجد عمولات', noData: 'لا توجد بيانات', noDebtors: 'لا يوجد مدينون',
    noExpenses: 'لا توجد مصروفات', noFile: 'لا يوجد ملف', noItems: 'لا توجد عناصر', noPayments: 'لا توجد دفعات',
    noPlans: 'لا توجد خطط علاج', noRx: 'لا توجد وصفات', noStaff: 'لا يوجد كادر', noVendors: 'لا توجد جهات', numDebtors: 'عدد المدينين',
    numTransactions: 'عدد الدفعات', ownerOnly: 'متاح للمالك فقط', patientNotFound: 'المريض غير موجود', paymentRecorded: 'تم تسجيل الدفعة',
    pinsSaved: 'تم حفظ الرموز', plan: 'الخطة', plansCount: 'عدد الخطط', rate: 'النسبة', restored: 'تمت الاستعادة', security: 'الأمان',
    session: 'الجلسة', sessionPayment: 'دفعة جلسة', sessionRecorded: 'تم تسجيل الجلسة', signature: 'التوقيع', totalAppts: 'إجمالي المواعيد',
    totalDebt: 'إجمالي الديون', totalExpenses: 'إجمالي المصروفات', totalPaid: 'إجمالي المدفوع', totalPlans: 'إجمالي الخطط',
    updated: 'تم التحديث', version: 'الإصدار', visit: 'زيارة', totalRevenue: 'إجمالي الواردات',
    // payment methods
    pm_cash: 'نقد', pm_card: 'بطاقة', pm_transfer: 'تحويل', pm_zaincash: 'زين كاش',
    // staff roles
    role_owner: 'مدير', role_doctor: 'طبيب', role_reception: 'استقبال', role_assistant: 'مساعد', role_secretary: 'سكرتير',
    // tooth chart legend
    t_healthy: 'سليم', t_filling: 'حشوة', t_decay: 'تسوّس', t_missing: 'مفقود', t_crown: 'تاج', t_rct: 'علاج عصب',
    // extra appointment statuses
    st_pending: 'معلّق', st_parked: 'مؤجّل', st_active: 'نشط',
  },
  en: {
    appName: 'Mukhtasar Dental',
    loginTagline: 'Dental Clinic Management',
    loginAs: 'Login as',
    loginName: 'Name',
    loginNamePh: 'Type your name',
    loginPin: 'PIN (4 digits)',
    loginPinHint: 'Enter the staff access code',
    loginEnter: 'Enter',
    roleOwner: 'Manager',
    roleDoctor: 'Doctor',
    roleReception: 'Reception',
    roleSecretary: 'Secretary',
    rolePatient: 'Patient',
    roleAsst: 'Assistant',
    roleMarketer: 'Marketer',
    switchLang: 'العربية',
    switchTheme: 'Theme',
    searchPh: 'Quick search…',

    navMain: 'Main',
    navClinical: 'Clinical',
    navFinancial: 'Financial',
    navMgmt: 'Management',
    navOther: 'Other',

    dashTitle: 'Dashboard',
    patientsTitle: 'Patients',
    apptsTitle: 'Appointments',
    staffTitle: 'Staff',
    financeTitle: 'Finance',
    reportsTitle: 'Reports',
    rxTitle: 'Prescriptions',
    plansTitle: 'Treatment Plans',
    inventoryTitle: 'Inventory',
    vendorsTitle: 'Labs & Vendors',
    servicesTitle: 'Services Catalog',
    backupTitle: 'Backup & Restore',
    settingsTitle: 'Settings',
    aboutTitle: 'About',
    myFileTitle: 'My Medical File',
    myApptsTitle: 'My Appointments',
    myRxTitle: 'My Prescriptions',

    todayAppts: "Today's Appointments",
    recentPatients: 'Recent Patients',
    weekRevenue: 'Weekly Revenue',
    statPatients: 'Total Patients',
    statTodayAppts: "Today's Appts",
    statRevToday: "Today's Revenue",
    statRevMonth: "Month Revenue",
    statActivePlans: 'Active Plans',
    statDebts: 'Total Debts',
    statExpenses: 'Month Expenses',
    statProfit: 'Net Profit',
    totalPatients: 'Total Patients',
    activePlans: 'Active Plans',
    monthRevenue: 'Month Revenue',
    monthExpenses: 'Month Expenses',
    netProfit: 'Net Profit',
    noTodayAppts: 'No appointments today',
    noPatients: 'No patients yet',
    noPatientsFound: 'No patients match this search',
    unknownPatient: 'Unknown Patient',
    tagline10s: '⚡ Get everything done in 10 seconds',
    tagline10sNote: '(For simple cases — complex treatments like implants and orthodontics deserve full documentation)',

    casesTitle: 'Case Documentation',
    casesAdd: '+ New Case',
    casesCat: 'Category',
    catImplant: 'Implant',
    catOrtho: 'Orthodontics',
    catSmile: 'Smile Design',
    catGeneral: 'General Cases',
    caseAll: 'All Categories',
    casePatient: 'Patient',
    caseType: 'Treatment Type',
    caseDate: 'Date',
    caseNotes: 'Notes',
    casePhotosBefore: 'Before Photos',
    casePhotosAfter: 'After Photos',
    caseAddBefore: '+ Before Photo',
    caseAddAfter: '+ After Photo',
    caseFlagshipBefore: 'Best Before',
    caseFlagshipAfter: 'Best After',
    caseGenDesign: '✨ Generate Design',
    caseEditPhoto: '✏️ Edit',
    caseDeletePhoto: '🗑️ Delete',
    caseMarkFlagship: '⭐ Mark as Best',
    casePickFlagship: 'Pick the best photo',
    caseDesignTemplate: 'Template',
    tplClassic: 'Classic',
    tplSplit: 'Split',
    tplPolaroid: 'Polaroid',
    tplLuxury: 'Luxury',
    caseDownload: '⬇️ Download',
    caseShareWa: '📱 Share via WhatsApp',
    caseNoFlagship: 'You must pick one before and one after photo',
    caseNoPhotos: 'No photos yet',
    caseEmpty: 'No cases in this category',

    photoEdit: 'Edit Photo',
    peRotate: 'Rotate',
    peCrop: 'Crop',
    peFilter: 'Filter',
    peBrightness: 'Brightness',
    peContrast: 'Contrast',
    peSaturate: 'Saturation',
    peText: 'Add Text',
    peTextPh: 'Type text…',
    peSticker: 'Sticker',
    peWatermark: 'Watermark',
    peReset: 'Reset',
    peApply: 'Save',
    peFilterNone: 'Original',
    peFilterBw: 'B&W',
    peFilterWarm: 'Warm',
    peFilterCool: 'Cool',
    peFilterVintage: 'Vintage',
    peFilterSharp: 'Sharp',
    peColor: 'Color',
    peSize: 'Size',

    // Quick Flow
    qfStart: '⚡ Start',
    qfStartTitle: 'Quick Flow',
    qfStartSub: '10 seconds from patient to saved',
    qfStep1: 'Step 1: Pick Patient',
    qfStep2: 'Step 2: What to do?',
    qfStep3: 'Step 3: Details',
    qfTodayAppts: "Today's Appointments",
    qfSuggestions: 'Suggested Patients',
    qfSearch: 'Quick search by name or phone…',
    qfNewPt: '+ New Patient',
    qfNewPtName: 'New patient name',
    qfPickAction: 'Pick Action',
    qfActionContinue: '🔄 Continue Treatment',
    qfActionContinueSub: 'Resume an ongoing case',
    qfActionNew: '✨ New Treatment',
    qfActionNewSub: 'Diagnose & open a new plan',
    qfActionComplex: '🦷 Complex Case',
    qfActionComplexSub: 'Implant / Ortho / Smile - full documentation',
    qfActionRxOnly: '💊 Prescription only',
    qfActionApptOnly: '📅 Appointment only',
    qfNoPending: 'No ongoing treatments',
    qfPending: 'Incomplete Treatments',
    qfAddSession: '+ Add Session',
    qfMarkDone: '✓ Mark Done',
    qfUndo: '↩ Undo',
    qfAmountPaid: 'Amount Paid',
    qfAmountTotal: 'Total Cost',
    qfAmountExtra: '+ Extra Amount',
    qfAmountQuick: 'Quick Amounts',
    qfSessionsExpected: 'Sessions Expected',
    qfNote: 'Note',
    qfVoiceNote: '🎤 Voice Note',
    qfVoiceRec: 'Recording…',
    qfVoiceStop: '⏹ Stop',
    qfVoiceListen: '▶ Play',
    qfVoiceDelete: '🗑 Delete',
    qfVoiceText: 'Transcript',
    qfVoiceNotSupported: 'Voice recording not supported',
    qfTooth: 'Tooth',
    qfPickTeeth: 'Tap the teeth you worked on',
    qfPickedTeeth: 'Selected Teeth',
    qfPickTreatment: 'Pick treatment for tooth',
    qfTreatments: 'Treatments',
    qfReminder: '🔔 Follow-up Reminder',
    qfReminderTime: 'When',
    qf24h: 'In 24 hours',
    qf48h: 'In 48 hours',
    qf72h: 'In 72 hours',
    qf1w: 'In 1 week',
    qfReminderCustom: 'Custom time',
    qfReminderText: 'Reminder content',
    qfReminderRecipient: 'Send to',
    qfReminderInApp: 'In App',
    qfReminderWa: 'Staff WhatsApp',
    qfReminderNotif: 'Browser Notification',
    qfPrintRx: '💊 Prescription',
    qfBookNext: '📅 Next Appointment',
    qfSave: '💾 Save All Above',
    qfQuickAmounts: ['5,000', '10,000', '25,000', '50,000', '100,000', '250,000', '500,000', '1,000,000'],
    qfSavedOk: '✓ Saved in 10 seconds',
    qfStartSession: 'Start Session',
    qfDone: 'Done',
    qfNotDone: 'Not done',
    qfPaidPrev: 'Previously paid (documentation only)',
    qfTreatmentPlan: 'Treatment Plan',
    qfInstallments: 'Installments',
    qfFollowupFees: 'Follow-up Fees',
    qfCaseClass: 'Case Class (Angle/Kennedy)',
    qfRemindersList: 'Pending Reminders',
    qfNoReminders: 'No reminders',

    remindersTitle: 'Reminders',
    remDue: 'Due',
    remUpcoming: 'Upcoming',
    remDone: 'Done',
    remMarkDone: '✓',
    remDelete: '🗑',
    remTime: 'Time',
    remPatient: 'Patient',
    remContent: 'Content',

    newPatient: '+ New Patient',
    searchPtPh: 'Search by name or phone…',
    filterAll: 'All',
    filterActive: 'Active',
    filterDebt: 'Has Debt',
    filterDone: 'Completed',
    ptName: 'Full Name',
    ptPhone: 'Phone',
    ptAge: 'Age',
    ptGender: 'Gender',
    ptBlood: 'Blood Type',
    ptAddress: 'Address',
    ptMedHistory: 'Medical History / Allergies',
    ptNotes: 'Notes',
    genderM: 'Male',
    genderF: 'Female',

    newAppt: '+ New Appointment',
    apDate: 'Date',
    apTime: 'Time',
    apDoctor: 'Doctor',
    apType: 'Type',
    apNotes: 'Notes',
    apTypeExam: 'Examination',
    apTypeTreat: 'Treatment',
    apTypeFollow: 'Follow-up',
    apTypeClean: 'Cleaning',
    apTypeOrtho: 'Orthodontics',
    apTypeEmerg: 'Emergency',
    statusSched: 'Scheduled',
    statusDone: 'Done',
    statusCancel: 'Cancelled',
    st_scheduled: 'Scheduled',
    st_confirmed: 'Confirmed',
    st_completed: 'Done',
    st_cancelled: 'Cancelled',
    'st_no-show': 'No-Show',
    plan_active: 'Active',
    plan_completed: 'Completed',
    plan_cancelled: 'Cancelled',
    all: 'All',
    markDone: 'Done',
    markCancel: 'Cancel',

    newStaff: '+ Staff',
    stName: 'Name',
    stRole: 'Role',
    stCommission: 'Commission %',
    stPhone: 'Phone',
    stPin: 'Login PIN',

    newPlan: '+ Plan',
    newPlanTitle: 'New Treatment Plan',
    plType: 'Treatment Type',
    plTeeth: 'Teeth (FDI)',
    plDoctor: 'Doctor',
    plSessions: 'Sessions',
    plCost: 'Total Cost',
    plNotes: 'Notes / Details',
    sessionDone: 'Complete Session',
    ssPaid: 'Amount Paid Today',
    ssNotes: 'Session Notes',
    confirmDone: '✓ Confirm',

    newPayment: '+ Payment',
    newPayTitle: 'New Payment',
    payAmt: 'Amount',
    payDate: 'Date',
    payMethod: 'Method',
    payNote: 'Note',
    payCash: 'Cash',
    payCard: 'Card',
    payTransfer: 'Transfer',
    payZain: 'ZainCash',
    tabPays: 'Payments',
    tabExpenses: 'Expenses',
    tabDebtors: 'Debtors',
    tabComm: 'Commissions',
    newExpTitle: 'New Expense',
    expCategory: 'Category',
    expAmt: 'Amount',
    expDate: 'Date',
    expDesc: 'Description',
    expMat: 'Materials',
    expRent: 'Rent',
    expSal: 'Salaries',
    expUtil: 'Utilities',
    expLab: 'Lab',
    expMark: 'Marketing',
    expOther: 'Other',

    periodWeek: 'Week',
    periodMonth: 'Month',
    periodYear: 'Year',
    periodAll: 'All',
    revenueChart: 'Revenue',
    serviceChart: 'By Service',
    topPatients: 'Top Patients',
    repTotalRev: 'Total Revenue',
    repTotalExp: 'Total Expenses',
    repNetProfit: 'Net Profit',
    repApptCount: 'Appointments',
    export: '⤓ Export',
    print: '🖨 Print',

    newRx: '+ Rx',
    newRxTitle: 'New Prescription',
    rxMeds: 'Medications',
    rxTips: 'Tips',
    rxTipsPh: 'Post-treatment advice…',
    addMed: 'Add Med',
    printRx: '🖨 Print',
    medName: 'Medication Name',
    medDose: 'Dose',
    medFreq: 'Frequency',
    medDuration: 'Duration',

    newVendor: '+ Vendor',
    newVendorTitle: 'New Vendor',
    vdName: 'Vendor / Lab Name',
    vdType: 'Type',
    vdPhone: 'Phone',
    vdAddress: 'Address',
    vdNotes: 'Notes',
    vdLab: 'Lab',
    vdSup: 'Supplier',
    vdEq: 'Equipment',

    newItem: '+ Item',
    newItemTitle: 'Inventory Item',
    itName: 'Item Name',
    itQty: 'Quantity',
    itUnit: 'Unit',
    itMin: 'Min Alert',
    itPrice: 'Unit Price',
    itVendor: 'Vendor',
    itLow: 'Low Stock',

    newService: '+ Service',
    newSvcTitle: 'New Service',
    svName: 'Service Name (AR)',
    svNameEn: 'Service Name (EN)',
    svPrice: 'Default Price',
    svSessions: 'Sessions',

    tabInfo: 'Info',
    tabPlans: 'Plans',
    tabAppts: 'Appointments',
    tabRx: 'Prescriptions',
    tabChart: 'Dental Chart',

    save: '💾 Save',
    cancel: 'Cancel',
    delete: '🗑 Delete',
    edit: 'Edit',
    back: 'Back',
    viewAll: 'View all →',
    confirmTitle: 'Confirm',
    confirmYes: 'Yes, sure',
    bookAppt: '+ Book',
    callPt: '📞 Call',
    waPt: '💬 WhatsApp',

    recordsCount: 'Records',
    storageUsed: 'Storage Used',
    lastBackup: 'Last Backup',
    downloadBk: 'Download Backup',
    restoreBk: 'Restore from File',
    resetAll: '🗑 Reset All',

    aboutLine1: 'Dental clinic management — refined and simplified',
    aboutLine2: 'By: Digital Innovation Foundation for Software Solutions',

    emptyPatients: 'No patients yet',
    emptyPatientsSub: 'Start by adding your first patient',
    emptyAppts: 'No appointments',
    emptyApptsSub: 'No appointments on this date',
    emptyStaff: 'No staff members',
    emptyData: 'No data',
    emptyPlans: 'No treatment plans',
    emptyRx: 'No prescriptions',
    emptyFin: 'No payments',
    emptyExp: 'No expenses',
    emptyVendors: 'No vendors',
    emptyInv: 'No inventory items',
    emptySvc: 'No services',

    saved: 'Saved successfully',
    deleted: 'Deleted',
    errFill: 'Please fill required fields',
    errPin: 'Wrong PIN',
    errPtExists: 'Patient already exists',
    errAuth: 'No access permission',
    bkDownloaded: 'Backup downloaded',
    bkRestored: 'Backup restored',
    bkBadFile: 'Invalid file',
    resetWarning: 'All data will be permanently deleted. Are you sure?',
    confirmDelete: 'Are you sure you want to delete?',
    sessionCompleted: 'Session completed',
    rxPrintReady: 'Prescription ready to print',
    settingsSaved: 'Settings saved',

    today: 'Today',
    tomorrow: 'Tomorrow',
    yesterday: 'Yesterday',
    age: 'y',
    years: 'years',
    iqd: 'IQD',
    visits: 'visits',
    sessions: 'sessions',
    remaining: 'remaining',
    paid: 'paid',
    debt: 'debt',
    debts: 'debts',
    total: 'total',
    revenue: 'Revenue',
    expenses: 'Expenses',
    profit: 'Profit',
    selectPatient: 'Select patient',
    selectDoctor: 'Select doctor',
    none: 'None',
    sun: 'Sun', mon: 'Mon', tue: 'Tue', wed: 'Wed',
    thu: 'Thu', fri: 'Fri', sat: 'Sat',
    jan: 'Jan', feb: 'Feb', mar: 'Mar', apr: 'Apr',
    may: 'May', jun: 'Jun', jul: 'Jul', aug: 'Aug',
    sep: 'Sep', oct: 'Oct', nov: 'Nov', dec: 'Dec',

    setLang: 'Interface Language',
    setTheme: 'Appearance',
    setLight: 'Light',
    setDark: 'Dark',
    setClinic: 'Clinic Info',
    setClinicName: 'Clinic Name',
    setClinicAddr: 'Address',
    setClinicPhone: 'Phone',
    setOwnerName: 'Owner Name',
    setOwnerPin: 'Change Owner PIN',
    setSession: 'Session',
    setLogout: 'Logout',
    // ── Completeness patch: previously-missing keys ──
    aboutText: 'Offline-first dental clinic management', allSessionsDone: 'All sessions completed', amountRequired: 'Amount is required',
    appearance: 'Appearance', backupDownloaded: 'Backup downloaded', balance: 'Balance', cannotDeleteOwner: 'Cannot delete the owner',
    chartHint: 'Tap a tooth to change its status', clinicInfo: 'Clinic Info', commission: 'Commission',
    confirmDeletePatient: 'Delete this patient and all their data?', confirmReset: '⚠️ Warning: all data will be permanently deleted. Continue?',
    confirmRestore: 'Restoring will replace all current data. Continue?', developer: 'Developer', doctor: 'Doctor', doctorName: 'Doctor Name',
    editAppt: 'Edit Appointment', editPatient: 'Edit Patient', fullName: 'Full Name', general: 'General',
    phone: 'Phone', gender: 'Gender', address: 'Address', allergies: 'Allergies', notes: 'Notes', cost: 'Cost', date: 'Date', amount: 'Amount', method: 'Method', category: 'Category', name: 'Name', role: 'Role', commissionPct: 'Commission %', open: 'Open', qty: 'Qty', unit: 'Unit', minQty: 'Min Qty', patients: 'Patients', appointments: 'Appointments', plans: 'Plans', payments: 'Payments', prescriptions: 'Prescriptions', tooth: 'Tooth', clinicName: 'Clinic Name', clinicNameEn: 'Clinic Name (EN)', clinicPhone: 'Clinic Phone', clinicAddress: 'Clinic Address', ownerPin: 'Owner PIN', receptionPin: 'Reception PIN', dose: 'Dose', duration: 'Duration', completed: 'Completed',
    invalidBackup: 'Invalid backup file', item: 'Item', logout: 'Logout', markCompleted: 'Mark completed',
    medicalHistory: 'Medical History', medicineName: 'Medicine name', nameRequired: 'Name is required', noAppts: 'No appointments',
    noApptsThisDay: 'No appointments this day', noCommissions: 'No commissions', noData: 'No data', noDebtors: 'No debtors',
    noExpenses: 'No expenses', noFile: 'No file', noItems: 'No items', noPayments: 'No payments',
    noPlans: 'No treatment plans', noRx: 'No prescriptions', noStaff: 'No staff', noVendors: 'No contacts', numDebtors: 'Debtors',
    numTransactions: 'Transactions', ownerOnly: 'Owner only', patientNotFound: 'Patient not found', paymentRecorded: 'Payment recorded',
    pinsSaved: 'PINs saved', plan: 'Plan', plansCount: 'Plans', rate: 'Rate', restored: 'Restored', security: 'Security',
    session: 'Session', sessionPayment: 'Session payment', sessionRecorded: 'Session recorded', signature: 'Signature', totalAppts: 'Total appointments',
    totalDebt: 'Total debt', totalExpenses: 'Total expenses', totalPaid: 'Total paid', totalPlans: 'Total plans',
    updated: 'Updated', version: 'Version', visit: 'Visit', totalRevenue: 'Total Revenue',
    pm_cash: 'Cash', pm_card: 'Card', pm_transfer: 'Transfer', pm_zaincash: 'ZainCash',
    role_owner: 'Manager', role_doctor: 'Doctor', role_reception: 'Reception', role_assistant: 'Assistant', role_secretary: 'Secretary',
    t_healthy: 'Healthy', t_filling: 'Filling', t_decay: 'Decay', t_missing: 'Missing', t_crown: 'Crown', t_rct: 'Root canal',
    st_pending: 'Pending', st_parked: 'Parked', st_active: 'Active',
  }
};

// Helper for translation
function T(key) {
  return (I18N[State.lang] && I18N[State.lang][key]) || I18N.ar[key] || key;
}

// ════════════════════════════════════════════════════════════════
// 2) DEFAULT TREATMENT TYPES & SEED SERVICES
// ════════════════════════════════════════════════════════════════
const TREATMENT_TYPES = [
  { id: 'filling',     ar: 'حشوة',           en: 'Filling',           defaultCost: 25000,  sessions: 1 },
  { id: 'extraction',  ar: 'قلع',            en: 'Extraction',        defaultCost: 25000,  sessions: 1 },
  { id: 'root_canal',  ar: 'علاج عصب',       en: 'Root Canal',        defaultCost: 75000,  sessions: 2 },
  { id: 'cleaning',    ar: 'تنظيف وتلميع',   en: 'Cleaning & Polish', defaultCost: 35000,  sessions: 1 },
  { id: 'crown',       ar: 'تركيب تاج',      en: 'Crown',             defaultCost: 150000, sessions: 2 },
  { id: 'bridge',      ar: 'جسر',            en: 'Bridge',            defaultCost: 250000, sessions: 3 },
  { id: 'implant',     ar: 'زراعة',          en: 'Implant',           defaultCost: 750000, sessions: 4 },
  { id: 'ortho',       ar: 'تقويم',          en: 'Orthodontics',      defaultCost: 1500000, sessions: 24 },
  { id: 'whitening',   ar: 'تبييض',          en: 'Whitening',         defaultCost: 100000, sessions: 1 },
  { id: 'veneer',      ar: 'فينير (ابتسامة)', en: 'Veneer',           defaultCost: 200000, sessions: 2 },
  { id: 'pediatric',   ar: 'علاج أطفال',     en: 'Pediatric',         defaultCost: 30000,  sessions: 1 },
  { id: 'denture',     ar: 'طقم',            en: 'Denture',           defaultCost: 350000, sessions: 3 },
  { id: 'exam',        ar: 'فحص واستشارة',   en: 'Examination',       defaultCost: 10000,  sessions: 1 },
  { id: 'other',       ar: 'أخرى',           en: 'Other',             defaultCost: 0,      sessions: 1 }
];

// Maps ClinicalNLP procedure ids -> Mukhtasar TREATMENT_TYPES ids
const NLP_PROC_MAP = {
  'rct': 'root_canal',
  'filling-permanent': 'filling', 'filling-temp': 'filling', 'filling-amalgam': 'filling',
  'cleaning': 'cleaning',
  'extraction': 'extraction', 'extraction-surgical': 'extraction',
  'crown': 'crown', 'post-core': 'crown',
  'bridge': 'bridge',
  'denture-full': 'denture', 'denture-partial': 'denture',
  'implant': 'implant',
  'ortho': 'ortho',
  'whitening': 'whitening',
  'veneer': 'veneer',
  'pulpotomy': 'root_canal', 'apicoectomy': 'root_canal',
  'gum-treatment': 'cleaning',
  'fluoride': 'pediatric', 'sealant': 'pediatric',
  'xray': 'exam', 'consultation': 'exam'
};

const SEED_MEDS = [
  { ar: 'أموكسيسيلين 500ملغم', en: 'Amoxicillin 500mg', dose: '1 كبسولة', freq: 'كل 8 ساعات', duration: '5 أيام' },
  { ar: 'إيبوبروفين 400ملغم',  en: 'Ibuprofen 400mg',   dose: '1 قرص',    freq: 'كل 8 ساعات', duration: '3 أيام' },
  { ar: 'باراسيتامول 500ملغم', en: 'Paracetamol 500mg', dose: '1-2 قرص',  freq: 'عند الحاجة', duration: '3-5 أيام' },
  { ar: 'كلورهكسيدين غسول',    en: 'Chlorhexidine MW',  dose: '15مل',     freq: 'مرتين يومياً', duration: '7 أيام' },
  { ar: 'ميترونيدازول 500ملغم', en: 'Metronidazole 500mg', dose: '1 قرص', freq: 'كل 8 ساعات', duration: '5 أيام' }
];

// ═══════════════════════════════════════════════════════════════
// Rx Templates per treatment type — Iraq-friendly common protocols
// Each template has: meds[] + tips (bilingual)
// ═══════════════════════════════════════════════════════════════
const RX_TEMPLATES = {
  filling: {
    meds: [
      { ar: 'إيبوبروفين 400ملغم', en: 'Ibuprofen 400mg', dose: '1 قرص', freq: 'عند الحاجة', duration: '1-2 يوم' },
    ],
    tips: {
      ar: '• تجنّب مضغ الطعام على السن المعالج لمدة 24 ساعة\n• قد تشعر بحساسية خفيفة للبارد/الحار لعدة أيام — هذا طبيعي\n• اتصل بالعيادة إذا استمر الألم أكثر من 3 أيام',
      en: '• Avoid chewing on the treated tooth for 24 hours\n• Mild cold/heat sensitivity for a few days is normal\n• Call the clinic if pain persists beyond 3 days'
    }
  },
  extraction: {
    meds: [
      { ar: 'أموكسيسيلين 500ملغم', en: 'Amoxicillin 500mg', dose: '1 كبسولة', freq: 'كل 8 ساعات', duration: '5 أيام' },
      { ar: 'إيبوبروفين 400ملغم', en: 'Ibuprofen 400mg', dose: '1 قرص', freq: 'كل 8 ساعات', duration: '3 أيام' },
      { ar: 'باراسيتامول 500ملغم', en: 'Paracetamol 500mg', dose: '1 قرص', freq: 'عند الحاجة', duration: '3 أيام' },
    ],
    tips: {
      ar: '• اعضّ على القطنة لمدة 30-45 دقيقة\n• لا تبصق ولا تمضمض اليوم الأول\n• تجنّب التدخين والمشروبات الساخنة لمدة 24 ساعة\n• كمادات باردة على الخدّ في أول يوم\n• اتصل فوراً إذا حصل نزيف شديد أو ألم متزايد بعد اليوم الثالث',
      en: '• Bite on gauze for 30-45 minutes\n• Do not spit or rinse for 24 hours\n• Avoid smoking and hot drinks for 24 hours\n• Cold compress on cheek for the first day\n• Call immediately if heavy bleeding or worsening pain after day 3'
    }
  },
  root_canal: {
    meds: [
      { ar: 'أموكسيسيلين 500ملغم', en: 'Amoxicillin 500mg', dose: '1 كبسولة', freq: 'كل 8 ساعات', duration: '5 أيام' },
      { ar: 'إيبوبروفين 400ملغم', en: 'Ibuprofen 400mg', dose: '1 قرص', freq: 'كل 8 ساعات', duration: '3-5 أيام' },
    ],
    tips: {
      ar: '• تجنّب مضغ الطعام على السن المعالج حتى التركيب النهائي\n• ألم خفيف لـ 2-3 أيام طبيعي\n• يجب تركيب تاج بأسرع وقت لحماية السن من الكسر\n• اتصل إذا حصل ألم شديد أو انتفاخ',
      en: '• Avoid chewing on the treated tooth until final restoration\n• Mild pain for 2-3 days is normal\n• Crown placement ASAP to prevent fracture\n• Call if severe pain or swelling occurs'
    }
  },
  cleaning: {
    meds: [
      { ar: 'كلورهكسيدين غسول', en: 'Chlorhexidine MW', dose: '15مل', freq: 'مرتين يومياً', duration: '7 أيام' },
    ],
    tips: {
      ar: '• حساسية خفيفة لـ 2-3 أيام طبيعية\n• استخدم فرشاة ناعمة\n• تجنّب الأطعمة الملوّنة (شاي، قهوة، كركم) لمدة 24 ساعة بعد التلميع\n• زيارة منتظمة كل 6 أشهر',
      en: '• Mild sensitivity for 2-3 days is normal\n• Use a soft brush\n• Avoid stain-causing foods (tea, coffee, turmeric) for 24h post-polish\n• Recall every 6 months'
    }
  },
  crown: {
    meds: [
      { ar: 'إيبوبروفين 400ملغم', en: 'Ibuprofen 400mg', dose: '1 قرص', freq: 'عند الحاجة', duration: '1-3 أيام' },
    ],
    tips: {
      ar: '• تجنّب الأطعمة اللزجة والصلبة على التاج (خاصة في أول 24 ساعة)\n• إذا شعرت بـ "ارتفاع" بالعضّة، راجعنا فوراً للتعديل\n• اعتنِ بنظافة حدود اللثة حول التاج',
      en: '• Avoid sticky/hard foods on crown (especially first 24h)\n• If bite feels "high", contact us immediately for adjustment\n• Maintain gum-line hygiene around the crown'
    }
  },
  implant: {
    meds: [
      { ar: 'أموكسيسيلين 500ملغم', en: 'Amoxicillin 500mg', dose: '1 كبسولة', freq: 'كل 8 ساعات', duration: '7 أيام' },
      { ar: 'ميترونيدازول 500ملغم', en: 'Metronidazole 500mg', dose: '1 قرص', freq: 'كل 8 ساعات', duration: '5 أيام' },
      { ar: 'إيبوبروفين 600ملغم', en: 'Ibuprofen 600mg', dose: '1 قرص', freq: 'كل 8 ساعات', duration: '5 أيام' },
      { ar: 'باراسيتامول 1غم', en: 'Paracetamol 1g', dose: '1 قرص', freq: 'عند الحاجة', duration: '5 أيام' },
      { ar: 'كلورهكسيدين 0.12% غسول', en: 'Chlorhexidine 0.12% MW', dose: '15مل', freq: 'مرتين يومياً', duration: '14 يوم' },
    ],
    tips: {
      ar: '• لا تبصق ولا تمضمض بقوة لـ 48 ساعة\n• الغسول بعد 24 ساعة فقط ولطيف\n• كمادات باردة لـ 24 ساعة الأولى\n• تجنّب التدخين تماماً لـ أسبوعين (الأهم لنجاح الزراعة)\n• طعام لين وبارد لـ 3 أيام\n• ممنوع الرياضة الشاقة لـ أسبوع\n• اتصل فوراً إذا: نزيف شديد، انتفاخ متزايد بعد اليوم 3، حرارة',
      en: '• No spitting or vigorous rinsing for 48 hours\n• Gentle rinses after 24h only\n• Cold compress for first 24 hours\n• ABSOLUTELY no smoking for 2 weeks (most critical for implant success)\n• Soft, cold food for 3 days\n• No vigorous exercise for 1 week\n• Call immediately if: heavy bleeding, worsening swelling after day 3, fever'
    }
  },
  ortho: {
    meds: [
      { ar: 'إيبوبروفين 400ملغم', en: 'Ibuprofen 400mg', dose: '1 قرص', freq: 'عند الحاجة', duration: '2-3 أيام' },
      { ar: 'شمع تقويم', en: 'Orthodontic wax', dose: '—', freq: 'عند الحاجة', duration: 'حسب الراحة' },
    ],
    tips: {
      ar: '• ألم خفيف لـ 2-3 أيام بعد كل جلسة شدّ طبيعي\n• استخدم الشمع على أي سلك يجرح الخدّ\n• تجنّب: الأطعمة الصلبة، اللزجة، المضغ المباشر للتفاح/الذرة\n• فرشاة بعد كل وجبة + خيط/فرشاة بين الأسنان\n• الالتزام بالمراجعات شهرياً ضروري — التأخير يطيل العلاج',
      en: '• Mild discomfort for 2-3 days after each tightening is normal\n• Use wax on any wire irritating the cheek\n• Avoid: hard foods, sticky foods, direct biting (apples/corn)\n• Brush after every meal + interdental floss/brush\n• Monthly visits are essential — delays prolong treatment'
    }
  },
  whitening: {
    meds: [],
    tips: {
      ar: '• تجنّب: الشاي، القهوة، الصلصة الحمراء، الكركم، النبيذ لـ 48 ساعة\n• حساسية مؤقتة طبيعية ليوم أو يومين\n• استخدم معجون للأسنان الحساسة\n• تكرار التبييض كل 6-12 شهر حسب نمط الحياة',
      en: '• Avoid: tea, coffee, red sauce, turmeric, wine for 48 hours\n• Temporary sensitivity for 1-2 days is normal\n• Use sensitive-teeth toothpaste\n• Repeat whitening every 6-12 months depending on lifestyle'
    }
  },
  veneer: {
    meds: [
      { ar: 'إيبوبروفين 400ملغم', en: 'Ibuprofen 400mg', dose: '1 قرص', freq: 'عند الحاجة', duration: '1-2 يوم' },
    ],
    tips: {
      ar: '• تجنّب الأطعمة الصلبة جداً (مكسرات، ثلج) — قد تكسر القشرة\n• اقطع الطعام بدل العضّ المباشر\n• تجنّب صرير الأسنان — استخدم واقي ليلي إذا لزم\n• حافظ على لون القشور: قلّل الشاي والقهوة والتدخين',
      en: '• Avoid very hard foods (nuts, ice) — may fracture veneers\n• Cut food rather than biting directly\n• Avoid teeth grinding — use a night guard if needed\n• Preserve veneer color: limit tea, coffee, smoking'
    }
  },
  pediatric: {
    meds: [
      { ar: 'باراسيتامول للأطفال شراب', en: 'Paracetamol pediatric syrup', dose: 'حسب الوزن', freq: 'كل 6 ساعات', duration: 'عند الحاجة' },
    ],
    tips: {
      ar: '• مدح الطفل على شجاعته\n• مراقبة الطفل في الساعة الأولى بعد التخدير لتجنّب عض الشفة/الخد\n• طعام بارد ولين\n• زيارة متابعة كل 6 أشهر'
    , en: '• Praise the child for their bravery\n• Watch the child in the first hour after anesthesia to avoid biting lip/cheek\n• Cold, soft food\n• Follow-up visit every 6 months'
    }
  },
  denture: {
    meds: [],
    tips: {
      ar: '• اخلع الطقم ليلاً وضعه في ماء\n• نظّفه يومياً بفرشاة خاصة\n• راجعنا فوراً إذا حصل تقرّحات أو ألم\n• فحص دوري كل سنة لتعديل الإطباق',
      en: '• Remove denture at night, store in water\n• Clean daily with denture brush\n• Contact us immediately if sores or pain develop\n• Annual check-up for bite adjustment'
    }
  },
  exam: {
    meds: [],
    tips: {
      ar: '• مواعيد الفحص الدورية كل 6 أشهر\n• نظّف بالفرشاة مرتين يومياً + خيط مرة واحدة\n• اتصل بالعيادة فور ظهور أي ألم أو حساسية',
      en: '• Routine exam every 6 months\n• Brush twice daily + floss once daily\n• Contact the clinic immediately if pain or sensitivity occurs'
    }
  }
};
// Add 'bridge' (same as crown but slightly more meds), 'other' fallback
RX_TEMPLATES.bridge = JSON.parse(JSON.stringify(RX_TEMPLATES.crown));
RX_TEMPLATES.other = {
  meds: [
    { ar: 'إيبوبروفين 400ملغم', en: 'Ibuprofen 400mg', dose: '1 قرص', freq: 'عند الحاجة', duration: '3 أيام' },
  ],
  tips: {
    ar: '• اتبع تعليمات الطبيب\n• اتصل بالعيادة عند أي مشكلة',
    en: '• Follow doctor instructions\n• Contact the clinic if any issue arises'
  }
};

// ════════════════════════════════════════════════════════════════
// 3) STATE & STORAGE
// ════════════════════════════════════════════════════════════════
const STORAGE_KEY = 'mukhtasar_v1';

const State = {
  lang: 'ar',
  theme: 'light',
  user: null,            // { id, name, role }
  currentPage: 'dashboard',
  currentPtId: null,
  ptFilter: '',
  apptStatusFilter: 'all',
  apptDate: '',
  planFilter: 'all',
  finTab: 'payments',
  profTab: 'info',
  reportPeriod: 'week',
  selectedRole: 'owner',
};

const DB = {
  meta: {
    clinicName: 'سوران دنتال',
    clinicNameEn: 'Soran Dental',
    clinicAddress: 'الفلوجة — العراق',
    clinicPhone: '009647810151042',
    ownerPin: '1234',
    receptionPin: '5678',
    secretaryPin: '4321',
    idleLockMin: 5,
    // AI vision (X-ray assist) — each clinic uses its OWN API key, so the
    // running cost is borne by the clinic, not the app vendor.
    ai: { enabled: false, provider: 'gemini', endpoint: '', model: 'gemini-2.0-flash', apiKey: '' },
    // Patient portal config (separate portal.html reads these) — per-clinic configurable
    portal: { doctorWa: '07506306003', clinicWa: '07810151042', mapsUrl: '', hours: '9 صباحاً - 9 مساءً', bookingTo: 'clinic' },
    // License tier sold by the implementer. Gates which roles/features the clinic gets.
    //   solo   = single doctor-manager  |  duo = manager + secretary  |  clinic = manager + doctors + secretary
    license: { tier: 'clinic', key: '', activatedAt: null },
    // Cloud sync config (points to the deployed backend; empty = offline-only)
    cloud: { apiUrl: '', email: '', passphrase: '', autoSync: false },
    lastBackup: null,
    ads: [
      { type: 'office', enabled: false, name: '', phone: '', address: '', note: '' },
      { type: 'lab',    enabled: false, name: '', phone: '', address: '', note: '' },
      { type: 'xray',   enabled: false, name: '', phone: '', address: '', note: '' },
    ],
  },
  patients: [],
  appointments: [],
  staff: [
    { id: 'owner', name: 'د. أحمد عبيد', role: 'doctor', phone: '009647810151042', commissionPct: 100, pin: '1234', isOwner: true }
  ],
  plans: [],         // { id, ptId, type, teeth, doctorId, sessions:[{idx,done,date,paid,notes}], totalCost, notes, createdAt, status }
  prescriptions: [], // { id, ptId, doctorId, meds:[{name,dose,freq,duration}], tips, createdAt }
  payments: [],      // { id, ptId, amount, date, method, note, planId?, sessionIdx? }
  expenses: [],      // { id, category, amount, date, description }
  vendors: [],
  inventory: [],
  services: [],      // user-defined service catalog (override TREATMENT_TYPES if same id)
  cases: [],         // { id, ptId, ptName, category:'implant|ortho|smile|general', treatmentType, date, notes, photosBefore:[{id,dataUrl,note,isFlagship}], photosAfter:[...], createdAt }
  reminders: [],     // { id, ptId, ptName, content, dueAt, recipients:['inApp','wa','notif'], done, createdAt, doneAt }
  voiceNotes: [],    // { id, ptId, planId?, sessionIdx?, dataUrl, transcript, duration, createdAt }
  auditLog: [],      // { id, at, who, action, entity, entityId, ptId?, before?, after?, note? }
  settlements: [],   // { id, doctorId, doctorName, at, by, sinceAt, gross, doctorShare, clinicShare, commissionPct, mode, note }
  archives: [],      // { id, at, by, reason, settlements:[...], outstanding:[...], totals }
};

// Undo history: keep last N snapshots in memory only
const UndoStack = {
  stack: [],
  MAX: 10,
  push(label) {
    try {
      this.stack.push({
        label: label || 'Action',
        snapshot: JSON.stringify(DB),
        ts: Date.now()
      });
      if (this.stack.length > this.MAX) this.stack.shift();
    } catch (e) { console.warn('Undo push failed:', e); }
  },
  undo() {
    if (!this.stack.length) {
      if (window.Toast) Toast.show(State.lang === 'en' ? 'Nothing to undo' : 'لا يوجد ما يُتراجع عنه', 'warn');
      return false;
    }
    const last = this.stack.pop();
    try {
      const restored = JSON.parse(last.snapshot);
      // Replace all DB fields
      Object.keys(DB).forEach(k => delete DB[k]);
      Object.assign(DB, restored);
      localStorage.setItem(STORAGE_KEY, last.snapshot);
      if (window.Toast) Toast.show(State.lang === 'en' ? '↶ Undone: ' + last.label : '↶ تم التراجع: ' + last.label, 'success');
      if (window.App && App.renderCurrent) App.renderCurrent();
      return true;
    } catch (e) {
      console.error('Undo failed:', e);
      return false;
    }
  }
};
window.UndoStack = UndoStack;

// ─────────────────────────────────────────────────────────────
// Audit log: who did what when, for each entity
// ─────────────────────────────────────────────────────────────
const Audit = {
  log(action, entity, entityId, ptId, before, after, note) {
    try {
      DB.auditLog = DB.auditLog || [];
      DB.auditLog.push({
        id: uid('aud_'),
        at: Date.now(),
        who: (State.user && State.user.name) || '—',
        whoRole: (State.user && State.user.role) || '',
        action: action || 'update',
        entity: entity || '',
        entityId: entityId || '',
        ptId: ptId || null,
        before: before ? JSON.stringify(before).slice(0, 2000) : null,
        after: after ? JSON.stringify(after).slice(0, 2000) : null,
        note: note || ''
      });
      // Cap audit log size to prevent runaway storage
      if (DB.auditLog.length > 2000) {
        DB.auditLog = DB.auditLog.slice(-1500);
      }
    } catch (e) { console.warn('Audit log failed:', e); }
  },
  forEntity(entity, entityId) {
    return (DB.auditLog || []).filter(a => a.entity === entity && a.entityId === entityId)
      .sort((a, b) => b.at - a.at);
  },
  forPatient(ptId) {
    return (DB.auditLog || []).filter(a => a.ptId === ptId).sort((a, b) => b.at - a.at);
  }
};
window.Audit = Audit;

// ─────────────────────────────────────────────────────────────
// ActiveSessions: multi-patient workflow (tabs / parking lot)
// Each session = a Quick-Flow-state for a different patient,
// living simultaneously. User can switch between them.
// ─────────────────────────────────────────────────────────────
const ActiveSessions = {
  list: [],         // [{ id, ptId, ptName, qfState, savedPlanIds, status, startedAt }]
  current: null,    // currently focused session id

  // Park current QF state as an active session (when switching away)
  park(qfState, savedPlanIds) {
    if (!qfState || !qfState.ptId) return null;
    // Find or create session entry
    let entry = this.list.find(s => s.ptId === qfState.ptId && s.status !== 'finalized');
    if (!entry) {
      entry = {
        id: uid('sess_'),
        ptId: qfState.ptId,
        ptName: qfState.ptName,
        startedAt: Date.now(),
        status: 'parked',
        qfState: null,
        savedPlanIds: []
      };
      this.list.push(entry);
    }
    entry.qfState = JSON.parse(JSON.stringify(qfState)); // deep clone
    if (savedPlanIds) entry.savedPlanIds = entry.savedPlanIds.concat(savedPlanIds);
    entry.status = 'parked';
    entry.parkedAt = Date.now();
    return entry;
  },

  resume(sessionId) {
    const s = this.list.find(x => x.id === sessionId);
    if (!s) return null;
    s.status = 'active';
    s.resumedAt = Date.now();
    this.current = sessionId;
    return s;
  },

  finalize(sessionId) {
    const s = this.list.find(x => x.id === sessionId);
    if (!s) return;
    s.status = 'finalized';
    s.finalizedAt = Date.now();
    // Remove from list after a moment (keep last 5 finalized for history)
    const finalized = this.list.filter(x => x.status === 'finalized')
      .sort((a, b) => (b.finalizedAt || 0) - (a.finalizedAt || 0));
    if (finalized.length > 5) {
      const toRemove = finalized.slice(5).map(x => x.id);
      this.list = this.list.filter(x => !toRemove.includes(x.id));
    }
  },

  remove(sessionId) {
    this.list = this.list.filter(x => x.id !== sessionId);
    if (this.current === sessionId) this.current = null;
  },

  activeOnly() {
    return this.list.filter(s => s.status !== 'finalized');
  },

  count() { return this.activeOnly().length; }
};
window.ActiveSessions = ActiveSessions;

function dbSave(label) {
  // Auto-push undo snapshot if label provided
  if (label && UndoStack && typeof UndoStack.push === 'function') {
    // Don't double-snapshot on rapid saves
    const last = UndoStack.stack[UndoStack.stack.length - 1];
    if (!last || (Date.now() - last.ts > 500)) {
      // Push the BEFORE state — but we're already AFTER, so this is for next save
      // Actually we need to snapshot the previous state. Restructure:
    }
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
    return true;
  } catch (e) {
    console.error('Save failed:', e);
    const quota = e && (e.name === 'QuotaExceededError' || e.code === 22 || /quota/i.test(e.message || ''));
    if (quota) {
      // Free space: trim audit log, then retry once
      try {
        if (DB.auditLog && DB.auditLog.length > 300) DB.auditLog = DB.auditLog.slice(-300);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
        if (window.Toast) Toast.show(State.lang === 'en' ? '⚠️ Storage almost full — trimmed and saved' : '⚠️ مساحة التخزين شبه ممتلئة — تم التوفير وحفظ البيانات', 'warn');
        return true;
      } catch (e2) {
        if (window.Toast) Toast.show(State.lang === 'en' ? '⛔ Storage full! Data not saved. Delete large photos/X-rays or take a backup.' : '⛔ مساحة التخزين ممتلئة! لم تُحفَظ البيانات. احذف الصور/الأشعة الكبيرة أو خذ نسخة احتياطية.', 'error');
        return false;
      }
    }
    if (window.Toast) Toast.show('Save error: ' + e.message, 'error');
    return false;
  }
}

// Helper to use before mutations: captures current state for undo
function snapshotForUndo(label) {
  try {
    UndoStack.push(label);
  } catch (e) {}
}

// ────────────────────────────────────────────────────────────────
// DEMO DATA — realistic sample patients so the UI can be evaluated.
// Runs once when the clinic has no patients yet (guarded by
// DB.meta.demoSeeded). Safe to remove later via Settings → reset.
// ────────────────────────────────────────────────────────────────
function seedDemoData() {
  // Date N days from today as YYYY-MM-DD (negative = past)
  const off = (n) => {
    const d = new Date(); d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const mkPt = (o) => {
    const p = Object.assign({
      id: uid('pt_'), phone: '', age: null, gender: 'male',
      address: '', allergies: '', medical: '', notes: '', chart: {},
      createdAt: Date.now(),
    }, o);
    DB.patients.push(p);
    return p;
  };
  const mkSessions = (n, doneCount, firstOff) => {
    const arr = [];
    for (let i = 0; i < n; i++) {
      const done = i < doneCount;
      arr.push({
        id: uid('s_'), idx: i, completed: done, done,
        date: done ? off(firstOff + i * 7) : '',
        paid: 0, notes: done ? 'تمت الجلسة بنجاح' : '',
      });
    }
    return arr;
  };
  const mkPlan = (o) => {
    DB.plans.push(Object.assign({
      id: uid('pl_'), doctorId: 'owner', tooth: '', teeth: [],
      notes: '', status: 'active', createdAt: Date.now(),
    }, o));
  };
  const mkAppt = (ptId, dayOff, time, purpose, status) => {
    DB.appointments.push({
      id: uid('a_'), ptId, date: off(dayOff), time,
      purpose, status, note: '', createdAt: Date.now(),
    });
  };
  const mkPay = (ptId, amount, dayOff, note, planId) => {
    DB.payments.push({
      id: uid('py_'), ptId, planId: planId || null, amount,
      method: 'cash', date: off(dayOff), notes: note || 'دفعة', createdAt: Date.now(),
    });
  };

  // ─── Patients ───
  const p1 = mkPt({ name: 'أحمد خالد العبيدي', phone: '07701234567', age: 34, gender: 'male', address: 'الفلوجة — حي الجمهورية', medical: 'سكري نوع 2', allergies: 'بنسلين', notes: 'يراجع لإكمال علاج العصب' });
  const p2 = mkPt({ name: 'فاطمة حسن محمود', phone: '07512345678', age: 22, gender: 'female', address: 'الفلوجة — الأندلس', notes: 'تقويم أسنان — مراجعة شهرية' });
  const p3 = mkPt({ name: 'عمر صباح الجميلي', phone: '07809876543', age: 47, gender: 'male', address: 'الكرمة', medical: 'ضغط دم مرتفع', notes: 'زراعة سنّين أماميين' });
  const p4 = mkPt({ name: 'زينب علي كريم', phone: '07701112233', age: 26, gender: 'female', address: 'الفلوجة — العسكري', notes: 'تبييض + فينير علوي' });
  const p5 = mkPt({ name: 'مصطفى وليد', phone: '07705556677', age: 8, gender: 'male', address: 'الصقلاوية', notes: 'مرافق: الوالد — علاج أطفال' });
  const p6 = mkPt({ name: 'نور الهدى عماد', phone: '07814443322', age: 31, gender: 'female', address: 'الفلوجة — الشهداء', allergies: 'لاتكس', notes: 'تنظيف دوري كل 6 أشهر' });
  const p7 = mkPt({ name: 'حسين كريم لطيف', phone: '07707778899', age: 58, gender: 'male', address: 'عامرية الفلوجة', medical: 'هشاشة عظام', notes: 'طقم سفلي كامل' });
  const p8 = mkPt({ name: 'سارة عماد ناجي', phone: '07502223344', age: 19, gender: 'female', address: 'الفلوجة — الرسالة', notes: 'حشوة + فحص دوري' });

  // ─── Treatment plans (drive balances) ───
  // p1: root canal — 1/2 sessions done, partially paid → debt 35,000
  mkPlan({ ptId: p1.id, type: 'root_canal', tooth: '36', teeth: ['36'], totalCost: 75000, sessions: mkSessions(2, 1, -7), notes: 'علاج عصب الضرس السفلي' });
  mkPay(p1.id, 40000, -7, 'دفعة أولى');
  // p2: ortho — long plan, 4/24 done, paid 500k of 1.5M → big debt
  mkPlan({ ptId: p2.id, type: 'ortho', tooth: 'كامل', teeth: [], totalCost: 1500000, sessions: mkSessions(24, 4, -90), notes: 'تقويم معدني — الفكين' });
  mkPay(p2.id, 300000, -90, 'دفعة بدء التقويم');
  mkPay(p2.id, 200000, -30, 'قسط شهري');
  // p3: implant — 2/4 done, paid 400k of 750k → debt 350k
  mkPlan({ ptId: p3.id, type: 'implant', tooth: '11,21', teeth: ['11', '21'], totalCost: 750000, sessions: mkSessions(4, 2, -45), notes: 'زراعة ثنائية أمامية' });
  mkPay(p3.id, 400000, -45, 'دفعة مقدمة الزراعة');
  // p4: whitening (done, fully paid) + veneer (active)
  mkPlan({ ptId: p4.id, type: 'whitening', totalCost: 100000, sessions: mkSessions(1, 1, -20), status: 'completed', completedAt: Date.now(), notes: 'تبييض بالليزر' });
  mkPlan({ ptId: p4.id, type: 'veneer', tooth: '13,12,11,21,22,23', teeth: ['13','12','11','21','22','23'], totalCost: 200000, sessions: mkSessions(2, 1, -10), notes: 'فينير أمامي علوي' });
  mkPay(p4.id, 300000, -20, 'تسديد كامل التبييض + دفعة الفينير');
  // p5: pediatric filling — done & fully paid
  mkPlan({ ptId: p5.id, type: 'pediatric', tooth: '74', teeth: ['74'], totalCost: 30000, sessions: mkSessions(1, 1, -5), status: 'completed', completedAt: Date.now(), notes: 'حشوة سن لبني' });
  mkPay(p5.id, 30000, -5, 'تسديد كامل');
  // p6: cleaning — done & fully paid
  mkPlan({ ptId: p6.id, type: 'cleaning', totalCost: 35000, sessions: mkSessions(1, 1, -3), status: 'completed', completedAt: Date.now(), notes: 'تنظيف وإزالة جير' });
  mkPay(p6.id, 35000, -3, 'تسديد كامل');
  // p7: denture — 1/3 done, unpaid → full debt 350k
  mkPlan({ ptId: p7.id, type: 'denture', totalCost: 350000, sessions: mkSessions(3, 1, -14), notes: 'طقم سفلي كامل — أخذ القياسات' });
  // p8: filling — done & fully paid
  mkPlan({ ptId: p8.id, type: 'filling', tooth: '26', teeth: ['26'], totalCost: 25000, sessions: mkSessions(1, 1, -2), status: 'completed', completedAt: Date.now(), notes: 'حشوة ضوئية' });
  mkPay(p8.id, 25000, -2, 'تسديد كامل');

  // ─── Appointments (past / today / upcoming) ───
  mkAppt(p1.id, 0, '10:30', 'إكمال علاج العصب — الجلسة 2', 'scheduled');
  mkAppt(p3.id, 0, '12:00', 'متابعة الزراعة', 'confirmed');
  mkAppt(p2.id, 0, '16:00', 'شدّ التقويم الشهري', 'scheduled');
  mkAppt(p7.id, 1, '11:00', 'تجربة الطقم', 'scheduled');
  mkAppt(p4.id, 2, '13:30', 'تركيب الفينير', 'confirmed');
  mkAppt(p6.id, 7, '09:30', 'تنظيف دوري', 'scheduled');
  mkAppt(p8.id, -1, '15:00', 'فحص دوري', 'no-show');
  mkAppt(p5.id, -5, '10:00', 'حشوة سن لبني', 'completed');
  mkAppt(p1.id, -7, '11:30', 'فتح العصب — الجلسة 1', 'completed');

  // ─── Prescriptions ───
  DB.prescriptions.push({
    id: uid('rx_'), ptId: p1.id, date: off(-7),
    meds: [
      { name: 'أموكسيسيلين 500ملغم', dose: '1 كبسولة كل 8 ساعات', duration: '5 أيام' },
      { name: 'إيبوبروفين 400ملغم', dose: '1 قرص عند الألم', duration: '3 أيام' },
    ],
    notes: 'تجنب المضغ على السن المعالج', createdAt: Date.now(),
  });
  DB.prescriptions.push({
    id: uid('rx_'), ptId: p3.id, date: off(-45),
    meds: [
      { name: 'أموكسيسيلين/كلافولانيك 1غم', dose: '1 قرص كل 12 ساعة', duration: '7 أيام' },
      { name: 'باراسيتامول 500ملغم', dose: '1-2 قرص عند الحاجة', duration: '5 أيام' },
      { name: 'غسول كلورهيكسيدين', dose: 'مضمضة مرتين يومياً', duration: '10 أيام' },
    ],
    notes: 'كمادات باردة أول 24 ساعة بعد الزراعة', createdAt: Date.now(),
  });

  // ─── Case documentation ───
  DB.cases.push({
    id: uid('case_'), ptId: p4.id, ptName: p4.name, category: 'smile',
    treatmentType: 'فينير + تبييض', date: off(-10), notes: 'ابتسامة هوليوود — 6 فينير أمامي مع تبييض',
    photosBefore: [], photosAfter: [], createdAt: Date.now(),
  });
  DB.cases.push({
    id: uid('case_'), ptId: p3.id, ptName: p3.name, category: 'implant',
    treatmentType: 'زراعة أمامية', date: off(-45), notes: 'زراعة سنّين أماميين علويين',
    photosBefore: [], photosAfter: [], createdAt: Date.now(),
  });

  // ─── Expenses (finance page) ───
  DB.expenses.push({ id: uid('e_'), category: 'إيجار', amount: 500000, date: off(-15), description: 'إيجار العيادة الشهري' });
  DB.expenses.push({ id: uid('e_'), category: 'مواد', amount: 250000, date: off(-12), description: 'مواد حشو ومخدر' });
  DB.expenses.push({ id: uid('e_'), category: 'رواتب', amount: 400000, date: off(-10), description: 'راتب مساعدة الطبيب' });
  DB.expenses.push({ id: uid('e_'), category: 'خدمات', amount: 90000, date: off(-8), description: 'كهرباء ومولّدة' });

  DB.meta.demoSeeded = true;
}

// Remove every record created by seedDemoData() (by exact demo names),
// cascading to their linked plans/appointments/payments/Rx/cases.
function purgeDemoData() {
  const demoNames = [
    'أحمد خالد العبيدي', 'فاطمة حسن محمود', 'عمر صباح الجميلي', 'زينب علي كريم',
    'مصطفى وليد', 'نور الهدى عماد', 'حسين كريم لطيف', 'سارة عماد ناجي'
  ];
  const demoIds = new Set((DB.patients || []).filter(p => demoNames.includes(p.name)).map(p => p.id));
  if (demoIds.size) {
    DB.patients = DB.patients.filter(p => !demoIds.has(p.id));
    DB.plans = (DB.plans || []).filter(x => !demoIds.has(x.ptId));
    DB.appointments = (DB.appointments || []).filter(x => !demoIds.has(x.ptId));
    DB.payments = (DB.payments || []).filter(x => !demoIds.has(x.ptId));
    DB.prescriptions = (DB.prescriptions || []).filter(x => !demoIds.has(x.ptId));
    DB.cases = (DB.cases || []).filter(x => !demoIds.has(x.ptId));
  }
  // Demo expenses (seeded with these exact descriptions)
  const demoExp = ['إيجار العيادة الشهري', 'مواد حشو ومخدر', 'راتب مساعدة الطبيب', 'كهرباء ومولّدة'];
  DB.expenses = (DB.expenses || []).filter(e => !demoExp.includes(e.description));
}

function dbLoad() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // First run: seed services
      DB.services = TREATMENT_TYPES.map(t => ({
        id: t.id,
        nameAr: t.ar,
        nameEn: t.en,
        price: t.defaultCost,
        sessions: t.sessions,
        builtIn: true,
      }));
      DB.meta.demoSeeded = false; // start clean — no demo data
      DB.meta.migrations = { eylaf: true }; // fresh installs skip clinic-specific seeds
      dbSave();
      return;
    }
    const loaded = JSON.parse(raw);
    // Merge defensively
    Object.keys(DB).forEach(k => {
      if (loaded[k] !== undefined) {
        if (Array.isArray(DB[k])) DB[k] = Array.isArray(loaded[k]) ? loaded[k] : DB[k];
        else if (typeof DB[k] === 'object') DB[k] = Object.assign({}, DB[k], loaded[k] || {});
        else DB[k] = loaded[k];
      }
    });
    // Make sure owner staff always exists
    if (!DB.staff.find(s => s.isOwner)) {
      DB.staff.unshift({ id: 'owner', name: 'د. أحمد عبيد', role: 'doctor', phone: '009647810151042', commissionPct: 100, pin: DB.meta.ownerPin || '1234', isOwner: true });
    }
    // Make sure services exist
    if (!DB.services.length) {
      DB.services = TREATMENT_TYPES.map(t => ({
        id: t.id, nameAr: t.ar, nameEn: t.en, price: t.defaultCost, sessions: t.sessions, builtIn: true,
      }));
    }
    // One-time cleanup: purge any previously-seeded demo records
    if (DB.meta.demoSeeded) {
      purgeDemoData();
      DB.meta.demoSeeded = false;
      dbSave();
    }
    // One-time staff seed (clinic-specific) — idempotent, runs once on existing installs
    DB.meta.migrations = DB.meta.migrations || {};
    if (!DB.meta.migrations.eylaf) {
      const exists = DB.staff.some(s => (s.phone || '').replace(/\D/g, '').includes('7763775841'));
      if (!exists) {
        DB.staff.push({ id: uid('st_'), name: 'ايلاف', role: 'reception', phone: '07763775841', pin: '', commissionPct: 0, createdAt: Date.now() });
      }
      DB.meta.migrations.eylaf = true;
      dbSave();
    }
  } catch (e) {
    console.error('Load failed:', e);
  }
}

function uid(prefix) {
  return (prefix || '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ════════════════════════════════════════════════════════════════
// 4) FORMATTERS / HELPERS
// ════════════════════════════════════════════════════════════════
function fmtMoney(n) {
  n = Number(n) || 0;
  return n.toLocaleString('en-US') + ' ' + T('iqd');
}
function fmtNumber(n) { return (Number(n) || 0).toLocaleString('en-US'); }

function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function nowTime() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function fmtDate(s) {
  if (!s) return '—';
  const d = new Date(s);
  if (isNaN(d)) return s;
  const days = ['sun','mon','tue','wed','thu','fri','sat'];
  const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  return `${d.getDate()} ${T(months[d.getMonth()])} · ${T(days[d.getDay()])}`;
}
function fmtDateShort(s) {
  if (!s) return '—';
  const d = new Date(s);
  if (isNaN(d)) return s;
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function fmtTime(t) { return t || '—'; }
function relativeDay(s) {
  if (!s) return '';
  const today = new Date(todayStr());
  const d = new Date(s);
  const diff = Math.round((d - today) / 86400000);
  if (diff === 0) return T('today');
  if (diff === 1) return T('tomorrow');
  if (diff === -1) return T('yesterday');
  return '';
}
function initials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  return (parts[0][0] || '') + (parts[1] ? parts[1][0] : '');
}
function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// ════════════════════════════════════════════════════════════════
// 5) TOAST
// ════════════════════════════════════════════════════════════════
const Toast = {
  show(msg, type) {
    const zone = document.getElementById('toast');
    if (!zone) return;
    const t = document.createElement('div');
    t.className = 'toast' + (type ? ' ' + type : '');
    const icon = type === 'success' ? '✓' : type === 'warn' ? '⚠' : type === 'error' ? '✕' : 'ℹ';
    t.innerHTML = `<span class="toast-icon">${icon}</span><span>${esc(msg)}</span>`;
    zone.appendChild(t);
    setTimeout(() => {
      t.style.transition = 'opacity .3s, transform .3s';
      t.style.opacity = '0';
      t.style.transform = 'translateY(-8px)';
      setTimeout(() => t.remove(), 300);
    }, 3000);
  }
};

// ════════════════════════════════════════════════════════════════
// Icon set — inline SVG (stroke, currentColor) replacing emoji glyphs
// throughout the sidebar/topbar/dashboard for a consistent, crisp look.
// ════════════════════════════════════════════════════════════════
const ICO = (path, extra = '') => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}${extra}</svg>`;
const ICON = {
  home:        ICO('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9a1 1 0 0 0 1 1H10v-5.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V20h3.5a1 1 0 0 0 1-1v-9"/>'),
  users:       ICO('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M15.5 5.2a3.2 3.2 0 0 1 0 6.2"/><path d="M17 14.7c2.4.5 4 2.4 4 5.3"/>'),
  calendar:    ICO('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
  clipboard:   ICO('<rect x="5" y="4.5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="3" rx="1"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4"/>'),
  camera:      ICO('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1-2h7l1 2h2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.4"/>'),
  pill:        ICO('<rect x="4.5" y="9.5" width="15" height="7" rx="3.5" transform="rotate(-45 12 13)"/><path d="M9.6 10.4 13.6 14.4" stroke-width="1.6"/>'),
  wallet:      ICO('<rect x="3" y="6.5" width="18" height="12" rx="2.2"/><path d="M3 10h18"/><circle cx="16.6" cy="14.2" r="1.1" fill="currentColor" stroke="none"/>'),
  chart:       ICO('<path d="M4 20V10M10 20V4M16 20v-7M20.5 20H3.5"/>'),
  trending:    ICO('<path d="M3.5 16 9 10.5l4 4 7-7"/><path d="M16.5 7.5H20V11"/>'),
  bell:        ICO('<path d="M6 10.5a6 6 0 0 1 12 0c0 4 1.3 5.3 1.8 6H4.2c.5-.7 1.8-2 1.8-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/>'),
  stethoscope: ICO('<path d="M6 4v6a4 4 0 0 0 8 0V4"/><path d="M6 4H4.5M14 4h1.5"/><path d="M18 11v2.5a6 6 0 0 1-12 0V11"/><circle cx="19" cy="10" r="1.6"/>'),
  tooth:       ICO('<path d="M8 4c-2.6 0-4.2 1.9-4.2 4.5 0 2.7 1 4.6 1.5 7.4.3 1.7.7 3.1 1.9 3.1 1.4 0 1.4-2.6 2-4.3.3-.9.5-1.5.8-1.5s.5.6.8 1.5c.6 1.7.6 4.3 2 4.3 1.2 0 1.6-1.4 1.9-3.1.5-2.8 1.5-4.7 1.5-7.4C16.2 5.9 14.6 4 12 4c-1 0-1.6.4-2 .8-.4-.4-1-.8-2-.8Z"/>'),
  box:         ICO('<path d="M3.5 8 12 3.5 20.5 8 12 12.5 3.5 8Z"/><path d="M3.5 8v9L12 21.5 20.5 17V8"/><path d="M12 12.5V21.5"/>'),
  building:    ICO('<rect x="4" y="3.5" width="10" height="17" rx="1"/><path d="M14 9h6v11.5H14M7 7h.01M11 7h.01M7 10.5h.01M11 10.5h.01M7 14h.01M11 14h.01" stroke-width="2.2"/>'),
  save:        ICO('<path d="M5 4h11l3 3v13H5Z"/><path d="M8 4v5h8V4M8 14h8v6H8Z"/>'),
  gear:        ICO('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H4a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.3H10a1.7 1.7 0 0 0 1-1.6V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.3 1.9V10a1.7 1.7 0 0 0 1.6 1H20a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'),
  info:        ICO('<circle cx="12" cy="12" r="9"/><path d="M12 11v6" stroke-width="2.2"/><circle cx="12" cy="7.7" r="1.1" fill="currentColor" stroke="none"/>'),
  user:        ICO('<circle cx="12" cy="8.5" r="3.5"/><path d="M4.5 20c0-3.6 3-6.5 7.5-6.5s7.5 2.9 7.5 6.5"/>'),
  logout:      ICO('<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 8l4 4-4 4"/><path d="M19 12H9"/>'),
  eye:         ICO('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'),
  menu:        ICO('<path d="M4 6.5h16M4 12h16M4 17.5h16"/>'),
  back:        ICO('<path d="M15 5 8 12l7 7"/>'),
  undo:        ICO('<path d="M8 7 4 11l4 4"/><path d="M4 11h11a5 5 0 0 1 0 10h-2"/>'),
  finish:      ICO('<path d="M5 12.5 9.5 17 19 6.5"/>'),
  revert:      ICO('<path d="M8 7 4 11l4 4"/><path d="M4 11h11a5 5 0 0 1 0 10h-2"/>'),
};

// ════════════════════════════════════════════════════════════════
// 6) NAVIGATION MAP — role-based
// ════════════════════════════════════════════════════════════════
const NAV_MAP = {
  // owner / doctor / reception side
  staff: {
    main: [
      { id: 'dashboard', icon: ICON.home, ar: 'لوحة التحكم', en: 'Dashboard' },
    ],
    clinical: [
      { id: 'patients',      icon: ICON.users,     ar: 'المرضى',         en: 'Patients' },
      { id: 'appointments',  icon: ICON.calendar,   ar: 'المواعيد',       en: 'Appointments' },
      { id: 'plans',         icon: ICON.clipboard,  ar: 'خطط العلاج',     en: 'Treatment Plans' },
      { id: 'cases',         icon: ICON.camera,     ar: 'توثيق الحالات',  en: 'Case Documentation' },
      { id: 'prescriptions', icon: ICON.pill,       ar: 'الوصفات',        en: 'Prescriptions' },
      { id: 'tasks',         icon: ICON.clipboard,  ar: 'المهام',          en: 'Tasks' },
    ],
    financial: [
      { id: 'finance', icon: ICON.wallet,   ar: 'المالية',  en: 'Finance', ownerOnly: true },
      { id: 'reports', icon: ICON.chart,    ar: 'التقارير', en: 'Reports', ownerOnly: true },
      { id: 'insights', icon: ICON.trending, ar: 'مؤشرات الأداء', en: 'Insights', ownerOnly: true },
      { id: 'recall',  icon: ICON.bell,     ar: 'المتابعة والتذكير', en: 'Recall &amp; Reminders', ownerOnly: true },
    ],
    mgmt: [
      { id: 'staff',     icon: ICON.stethoscope, ar: 'الكادر',           en: 'Staff',     ownerOnly: true },
      { id: 'services',  icon: ICON.tooth,       ar: 'قائمة الخدمات',     en: 'Services',  ownerOnly: true },
      { id: 'inventory', icon: ICON.box,         ar: 'المخزون',           en: 'Inventory' },
      { id: 'vendors',   icon: ICON.building,    ar: 'جهات نتعامل معها',  en: 'Contacts' },
    ],
    other: [
      { id: 'backup',   icon: ICON.save,  ar: 'النسخ الاحتياطي',    en: 'Backup',   ownerOnly: true },
      { id: 'settings', icon: ICON.gear,  ar: 'الإعدادات',          en: 'Settings' },
      { id: 'about',    icon: ICON.info,  ar: 'عن التطبيق',         en: 'About' },
    ]
  },
  // patient side
  patient: {
    main: [
      { id: 'myfile',   icon: ICON.user,     ar: 'ملفي الطبي',     en: 'My File' },
      { id: 'myappts',  icon: ICON.calendar, ar: 'مواعيدي',        en: 'My Appointments' },
      { id: 'myrx',     icon: ICON.pill,     ar: 'وصفاتي',         en: 'My Prescriptions' },
    ],
    other: [
      { id: 'settings', icon: ICON.gear, ar: 'الإعدادات', en: 'Settings' },
      { id: 'about',    icon: ICON.info, ar: 'عن التطبيق', en: 'About' },
    ]
  }
};

// Secretary role: appointments organizer who can add & message patients only
const SECRETARY_PAGES = ['dashboard', 'appointments', 'patients', 'profile', 'vendors', 'settings', 'about'];

// ── Licensing: implementer sells tiers; each tier unlocks a set of roles ──
const TIER_ROLES = {
  solo:   ['owner'],                          // single doctor-manager
  duo:    ['owner', 'secretary'],             // manager + secretary
  clinic: ['owner', 'doctor', 'secretary'],   // manager + multiple doctors + secretary
};
const TIER_LABELS = {
  solo:   { ar: 'طبيب منفرد', en: 'Solo Doctor' },
  duo:    { ar: 'طبيب + سكرتير', en: 'Doctor + Secretary' },
  clinic: { ar: 'عيادة (مدير + أطباء)', en: 'Clinic (Manager + Doctors)' },
};
// Master code known ONLY to the implementer (you) — reveals the key generator.
// Change this before distributing builds.
const IMPLEMENTER_CODE = 'MUKHTASAR-DEV-2026';
const LIC = {
  SALT: 'mukhtasar-license-v1',
  codes: { solo: 'SOLO', duo: 'DUO', clinic: 'CLINIC' },
  _sum(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h.toString(36).slice(0, 4).toUpperCase().padStart(4, '0'); },
  generate(tier) {
    const code = this.codes[tier]; if (!code) return '';
    const rnd = (Date.now().toString(36) + Math.random().toString(36).slice(2)).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4).padEnd(4, '0');
    return `MX-${code}-${rnd}-${this._sum(this.SALT + code + rnd)}`;
  },
  parse(key) {
    const m = /^MX-(SOLO|DUO|CLINIC)-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(String(key || '').trim().toUpperCase());
    if (!m) return { valid: false };
    if (this._sum(this.SALT + m[1] + m[2]) !== m[3]) return { valid: false };
    const tier = Object.keys(this.codes).find(k => this.codes[k] === m[1]);
    return { valid: true, tier };
  }
};

// Returns title bilingual for current page
function navItemFor(pageId) {
  const role = State.user && State.user.role === 'patient' ? 'patient' : 'staff';
  const groups = NAV_MAP[role];
  for (const g of Object.keys(groups)) {
    const found = groups[g].find(i => i.id === pageId);
    if (found) return found;
  }
  return null;
}

// ════════════════════════════════════════════════════════════════
//   IdleLock — auto-lock the session on inactivity (shared device)
// ════════════════════════════════════════════════════════════════
const IdleLock = {
  timer: null,
  bound: false,
  defaultMinutes: 5,
  reset() {
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    if (!State.user) return;
    const mins = (DB.meta && DB.meta.idleLockMin != null) ? +DB.meta.idleLockMin : this.defaultMinutes;
    if (!mins || mins <= 0) return; // 0 disables auto-lock
    this.timer = setTimeout(() => { if (window.App) App.lockNow(); }, mins * 60 * 1000);
  },
  start() {
    if (!this.bound) {
      ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'].forEach(ev =>
        window.addEventListener(ev, () => this.reset(), { passive: true }));
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.reset(); });
      this.bound = true;
    }
    this.reset();
  },
  stop() { if (this.timer) { clearTimeout(this.timer); this.timer = null; } }
};

// ════════════════════════════════════════════════════════════════
// 7) App — main controller
// ════════════════════════════════════════════════════════════════
const App = {
  // ─── INIT ───────────────────────────────────────────────
  init() {
    // Load DB + prefs
    dbLoad();
    try {
      State.lang  = localStorage.getItem('mkh_lang')  || 'ar';
      State.theme = localStorage.getItem('mkh_theme') || 'light';
    } catch (e) {}
    this.applyLang();
    this.applyTheme();

    // Wire up keyboard
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.overlay.open').forEach(o => o.classList.remove('open'));
      }
    });

    // Click outside modal closes
    document.querySelectorAll('.overlay').forEach(ov => {
      ov.addEventListener('click', e => {
        if (e.target === ov) ov.classList.remove('open');
      });
    });

    // Topbar search
    const ts = document.getElementById('topbar-search-input');
    if (ts) ts.addEventListener('input', e => this.topbarSearch(e.target.value));

    // Personal PIN (role step): numbers only
    const pin2 = document.getElementById('login-pin-2');
    if (pin2) {
      pin2.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
      });
      pin2.addEventListener('keydown', e => {
        if (e.key === 'Enter') this.tryLogin();
      });
    }

    // Try auto-login if previously remembered (none for now — always show login)
    this.showLogin();
    // Service worker is registered once (with update detection) on window 'load' — see bottom of file.
  },

  // ─── LANG / THEME ─────────────────────────────────────────
  applyLang() {
    document.documentElement.lang = State.lang;
    document.documentElement.dir = State.lang === 'ar' ? 'rtl' : 'ltr';
    document.body.dir = State.lang === 'ar' ? 'rtl' : 'ltr';
    document.body.setAttribute('data-lang', State.lang);
    document.body.classList.toggle('lang-en', State.lang === 'en');

    // Update topbar lang indicator
    const li = document.getElementById('lang-indicator');
    if (li) li.textContent = State.lang === 'ar' ? 'AR' : 'EN';
    const ti = document.getElementById('theme-icon');
    if (ti) ti.textContent = State.theme === 'dark' ? '☀' : '🌙';
  },
  toggleLang() {
    State.lang = State.lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('mkh_lang', State.lang); } catch (e) {}
    this.applyLang();
    // Re-render whatever is visible
    if (State.user) {
      this.buildNav();
      this.renderCurrent();
    }
  },
  applyTheme() {
    document.body.classList.toggle('theme-dark', State.theme === 'dark');
  },
  toggleTheme() {
    State.theme = State.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('mkh_theme', State.theme); } catch (e) {}
    this.applyTheme();
  },

  // ─── LOGIN ────────────────────────────────────────────────
  showLogin() {
    document.getElementById('app').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    const emailEl = document.getElementById('login-email');
    if (emailEl) emailEl.value = '';
    const passEl = document.getElementById('login-password');
    if (passEl) passEl.value = '';
    const p2 = document.getElementById('login-pin-2');
    if (p2) p2.value = '';
    const nameEl = document.getElementById('login-name');
    if (nameEl) nameEl.value = '';
    document.getElementById('login-error').textContent = '';
    // Show the email/password gate (initial), hide role picker and role-pin form
    const gate = document.getElementById('email-gate');
    const picker = document.getElementById('role-picker');
    const form = document.getElementById('login-form');
    if (gate) gate.classList.remove('hidden');
    if (picker) picker.classList.add('hidden');
    if (form) form.classList.add('hidden');
    State.selectedRole = null;
    setTimeout(() => {
      const e = document.getElementById('login-email');
      e && e.focus();
    }, 80);
  },

  // TEMPORARY: fixed local username/password gate (no backend/DB involved at all).
  // Change TEST_LOGIN_EMAIL/TEST_LOGIN_PASSWORD below when real accounts come back.
  TEST_LOGIN_EMAIL: 'admin',
  TEST_LOGIN_PASSWORD: 'admin123',
  tryEmailLogin() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const errEl = document.getElementById('login-error');
    errEl.textContent = '';
    const email = (document.getElementById('login-email').value || '').trim();
    const password = document.getElementById('login-password').value;
    if (!email || !password) { errEl.textContent = T('errFill'); return; }
    if (email !== this.TEST_LOGIN_EMAIL || password !== this.TEST_LOGIN_PASSWORD) {
      errEl.textContent = L('اسم المستخدم أو كلمة المرور غير صحيحة', 'Invalid username or password');
      return;
    }
    this._enterRolePicker();
  },

  _enterRolePicker() {
    document.getElementById('email-gate').classList.add('hidden');
    document.getElementById('role-picker').classList.remove('hidden');
    this._applyTierToRolePicker();
  },

  // Current license tier (defaults to full 'clinic' for older installs)
  tier() {
    const t = DB.meta && DB.meta.license && DB.meta.license.tier;
    return TIER_ROLES[t] ? t : 'clinic';
  },
  // Show only the roles the purchased tier unlocks
  _applyTierToRolePicker() {
    const allowed = TIER_ROLES[this.tier()] || TIER_ROLES.clinic;
    document.querySelectorAll('#role-picker .role-btn[data-role]').forEach(b => {
      b.style.display = allowed.includes(b.dataset.role) ? '' : 'none';
    });
  },

  selectRole(role) {
    State.selectedRole = role;
    document.getElementById('role-picker').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
    const nameField = document.getElementById('login-name-field');
    const pinField  = document.getElementById('login-pin-field');
    if (role === 'doctor') {
      nameField.style.display = '';
      pinField.style.display  = '';
    } else {
      // owner & reception: PIN only (already past gate, now their personal PIN)
      nameField.style.display = 'none';
      pinField.style.display  = '';
    }
    const p2sr = document.getElementById('login-pin-2');
    if (p2sr) p2sr.value = '';
    if (nameField.style.display !== 'none') document.getElementById('login-name').value = '';
    setTimeout(() => {
      const focusEl = nameField.style.display === 'none'
        ? document.getElementById('login-pin-2')
        : document.getElementById('login-name');
      focusEl && focusEl.focus();
    }, 60);
  },

  backToRoles() {
    document.getElementById('role-picker').classList.remove('hidden');
    document.getElementById('login-form').classList.add('hidden');
    State.selectedRole = null;
  },

  backToGate() {
    this.showLogin();
  },

  tryLogin() {
    const role = State.selectedRole;
    const pin = (document.getElementById('login-pin-2').value || '').trim();
    const nameEl = document.getElementById('login-name');
    const name = nameEl ? nameEl.value.trim() : '';
    const errEl = document.getElementById('login-form-error');
    errEl.textContent = '';
    const showErr = (msg) => { errEl.textContent = msg; };

    if (!role) { showErr(T('errPin')); return; }
    // License tier enforcement (defense-in-depth beyond hidden buttons)
    if (role !== 'patient' && !(TIER_ROLES[this.tier()] || []).includes(role)) {
      showErr(State.lang === 'en' ? 'This role is not included in your license' : 'هذا الدور غير مشمول في ترخيصك');
      return;
    }

    if (role === 'owner') {
      const ownerPin = (DB.meta.pins && DB.meta.pins.owner) || DB.meta.ownerPin || '1234';
      if (pin !== ownerPin) { showErr(T('errPin')); return; }
      State.user = { id: 'owner', name: DB.meta.doctorName || T('roleOwner'), role: 'owner' };
    } else if (role === 'reception') {
      const recPin = (DB.meta.pins && DB.meta.pins.reception) || DB.meta.receptionPin || '5678';
      if (pin !== recPin) { showErr(T('errPin')); return; }
      State.user = { id: 'reception', name: T('roleReception'), role: 'reception' };
    } else if (role === 'secretary') {
      const secPin = (DB.meta.pins && DB.meta.pins.secretary) || DB.meta.secretaryPin || '4321';
      if (pin !== secPin) { showErr(T('errPin')); return; }
      State.user = { id: 'secretary', name: T('roleSecretary'), role: 'secretary' };
    } else if (role === 'doctor') {
      if (!name) { showErr(T('errFill')); return; }
      if (!pin) { showErr(T('errPin')); return; } // never allow empty-PIN login
      const nm = name.trim().toLowerCase();
      const found = DB.staff.find(s =>
        (s.role === 'doctor' || s.role === 'owner') &&
        (s.name || '').trim().toLowerCase() === nm &&   // exact name (not partial)
        !!s.pin && s.pin === pin                         // PIN must be set and match
      );
      if (!found) { showErr(T('errPin')); return; }
      State.user = { id: found.id, name: found.name, role: 'doctor', staffId: found.id };
    } else if (role === 'patient') {
      if (!name) { showErr(T('errFill')); return; }
      let pt = DB.patients.find(p =>
        (p.name && p.name.toLowerCase() === name.toLowerCase()) ||
        (p.phone && p.phone === name)
      );
      if (!pt) {
        pt = { id: uid('pt_'), name, phone: '', createdAt: Date.now(), chart: {} };
        DB.patients.push(pt);
        dbSave();
      }
      State.user = { id: pt.id, name: pt.name, role: 'patient', ptId: pt.id };
      State.currentPtId = pt.id;
    }

    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    this.afterLogin();
  },
  afterLogin() {
    // Topbar user
    document.getElementById('user-name').textContent = State.user.name || '—';
    document.getElementById('user-role').textContent = T('role' + State.user.role.charAt(0).toUpperCase() + State.user.role.slice(1));
    document.getElementById('user-avatar').textContent = initials(State.user.name);

    // FAB visible only for staff
    const fab = document.getElementById('fab-start');
    // Hide QuickFlow (creates treatments/payments) from patient & secretary
    if (fab) fab.classList.toggle('hidden', State.user.role === 'patient' || State.user.role === 'secretary');

    // Build nav
    this.buildNav();

    // Check reminders due
    setTimeout(() => Reminders.checkDue(), 1500);

    // Default page
    const defaultPage = State.user.role === 'patient' ? 'myfile' : 'dashboard';
    this.go(defaultPage);

    // Start idle auto-lock (shared clinic device protection)
    IdleLock.start();
  },
  logout() {
    IdleLock.stop();
    State.user = null;
    State.currentPtId = null;
    const fab = document.getElementById('fab-start');
    if (fab) fab.classList.add('hidden');
    this.showLogin();
  },
  lockNow() {
    if (!State.user) return;
    IdleLock.stop();
    State.user = null;
    State.currentPtId = null;
    const fab = document.getElementById('fab-start');
    if (fab) fab.classList.add('hidden');
    this.showLogin();
    if (window.Toast) Toast.show(State.lang === 'en' ? '🔒 Locked due to inactivity' : '🔒 تم القفل بسبب الخمول', 'warn');
  },

  // ─── NAV ──────────────────────────────────────────────────
  buildNav() {
    const role = State.user.role === 'patient' ? 'patient' : 'staff';
    const isOwner = State.user.role === 'owner';
    const groups = NAV_MAP[role];
    const navList = document.getElementById('sidebar-nav');
    let html = '';

    const groupLabels = {
      main: T('navMain'),
      clinical: T('navClinical'),
      financial: T('navFinancial'),
      mgmt: T('navMgmt'),
      other: T('navOther'),
    };

    const isSecretary = State.user.role === 'secretary';
    Object.keys(groups).forEach(gKey => {
      const items = groups[gKey].filter(it => {
        if (it.ownerOnly && !isOwner) return false;
        if (isSecretary && !SECRETARY_PAGES.includes(it.id)) return false;
        return true;
      });
      if (!items.length) return;
      html += `<div class="nav-group">`;
      html += `<div class="nav-group-label">${esc(groupLabels[gKey] || '')}</div>`;
      items.forEach(item => {
        const label = State.lang === 'en' ? item.en : item.ar;
        const sub   = State.lang === 'en' ? item.ar : item.en;
        html += `<button class="nav-item" data-page="${esc(item.id)}" onclick="App.go('${esc(item.id)}')">
          <span class="nav-item-icon">${item.icon}</span>
          <span class="nav-item-text">
            <span class="nav-item-ar">${esc(label)}</span>
            <span class="nav-item-en">${esc(sub)}</span>
          </span>
        </button>`;
      });
      html += `</div>`;
    });

    // Logout button at bottom
    html += `<div class="nav-group" style="margin-top:18px;border-top:1px solid rgba(255,255,255,.1);padding-top:14px;">
      <button class="nav-item" onclick="App.logout()">
        <span class="nav-item-icon">${ICON.logout}</span>
        <span class="nav-item-text">
          <span class="nav-item-ar">${T('setLogout')}</span>
          <span class="nav-item-en">Logout</span>
        </span>
      </button>
    </div>`;

    navList.innerHTML = html;
  },

  go(pageId, isBack) {
    // Always close the mobile drawer on any nav tap (even if access is denied below),
    // so the user never gets stuck behind a blurred, open menu.
    this.closeMenu();
    // Auth check for owner-only pages
    const item = navItemFor(pageId);
    if (State.user.role === 'secretary' && !SECRETARY_PAGES.includes(pageId)) {
      Toast.show(T('errAuth'), 'error');
      return;
    }
    if (item && item.ownerOnly && State.user.role !== 'owner') {
      Toast.show(T('errAuth'), 'error');
      return;
    }

    // Track navigation history for the Back button
    if (!State.navHistory) State.navHistory = [];
    if (!isBack && State.currentPage && State.currentPage !== pageId) {
      State.navHistory.push(State.currentPage);
      if (State.navHistory.length > 50) State.navHistory.shift();
    }

    State.currentPage = pageId;
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById('pg-' + pageId);
    if (page) page.classList.add('active');

    // Highlight nav
    document.querySelectorAll('.nav-item[data-page]').forEach(n => {
      n.classList.toggle('active', n.dataset.page === pageId);
    });

    // Update topbar title
    if (item) {
      document.getElementById('topbar-title').textContent = State.lang === 'en' ? item.en : item.ar;
    }

    // Close mobile menu
    this.closeMenu();

    // Scroll up
    window.scrollTo(0, 0);
    const main = document.querySelector('.content');
    if (main) main.scrollTop = 0;

    // Render page contents
    this.renderCurrent();
  },

  back() {
    if (State.navHistory && State.navHistory.length) {
      const prev = State.navHistory.pop();
      this.go(prev, true);
    } else {
      // Nothing to go back to → return to the dashboard
      if (State.currentPage !== 'dashboard') this.go('dashboard', true);
    }
  },

  renderCurrent() {
    const pageId = State.currentPage;
    const normalized = pageId.replace(/-/g, '_');
    const renderer = this['render_' + normalized];
    if (typeof renderer === 'function') {
      try { renderer.call(this); }
      catch (e) { console.error('Render error:', e); Toast.show('Error: ' + e.message, 'error'); }
    }
    // Update parked sessions bar
    if (typeof this.renderActiveSessionsBar === 'function') {
      try { this.renderActiveSessionsBar(); } catch (e) {}
    }
  },

  toggleMenu() {
    const sb = document.getElementById('sidebar');
    if (!sb) return;
    const willOpen = !(sb.classList.contains('open') || document.body.classList.contains('menu-open'));
    sb.classList.toggle('open', willOpen);
    document.body.classList.toggle('menu-open', willOpen);
    // One persistent backdrop; the `.show` class controls BOTH opacity and pointer-events
    // (see .menu-backdrop CSS). Toggled synchronously — no create/remove timer races that
    // could leave an invisible click-blocking layer over the screen.
    let bd = document.getElementById('menu-backdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'menu-backdrop';
      bd.className = 'menu-backdrop';
      bd.onclick = () => App.closeMenu();
      (document.getElementById('app') || document.body).appendChild(bd);
    }
    bd.classList.toggle('show', willOpen);
  },

  closeMenu() {
    const sb = document.getElementById('sidebar');
    const open = (sb && sb.classList.contains('open')) || document.body.classList.contains('menu-open');
    if (open) this.toggleMenu();
  },

  // ─── MODAL HELPERS ────────────────────────────────────────
  openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
  },
  closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
  },
  closeAllModals() {
    document.querySelectorAll('.overlay.open').forEach(o => o.classList.remove('open'));
  },
  confirm(msg, onOk) {
    document.getElementById('confirm-msg').textContent = msg;
    const okBtn = document.getElementById('confirm-ok');
    // Clone to remove previous handlers
    const newOk = okBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOk, okBtn);
    newOk.addEventListener('click', () => {
      this.closeModal('mo-confirm');
      if (typeof onOk === 'function') onOk();
    });
    this.openModal('mo-confirm');
  },

  // ─── TOPBAR SEARCH ────────────────────────────────────────
  topbarSearch(q) {
    q = (q || '').trim().toLowerCase();
    if (!q) return;
    // Quick: jump to patients filtered
    if (State.user.role === 'patient') return;
    State.currentPage = 'patients';
    document.getElementById('pt-search').value = q;
    this.go('patients');
  },

  openSettings() { this.go('settings'); },
  openUserMenu() { this.go('settings'); },

// (continued in next part)

  // ─── DASHBOARD ────────────────────────────────────────────
  render_dashboard() {
    const lang = State.lang;
    const hr = new Date().getHours();
    const greetAr = hr < 12 ? 'صباح الخير' : hr < 17 ? 'مساء الخير' : 'مساء الخير';
    const greetEn = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    const uname = (State.user && State.user.name) ? State.user.name : '';
    document.getElementById('dash-date').innerHTML =
      `<b style="color:var(--ink-800)">${lang === 'ar' ? greetAr : greetEn}${uname ? '، ' + esc(uname) : ''}</b>` +
      ` <span style="opacity:.65">· ${lang === 'ar' ? App.dayAr() : App.dayEn()} • ${todayStr()}</span>`;

    // Stats
    const today = todayStr();
    const todayAppts = DB.appointments.filter(a => a.date === today && a.status !== 'cancelled').length;
    const totalPts = DB.patients.length;
    const pendingPlans = DB.plans.filter(p => p.status === 'active').length;

    let revenue = 0, expenses = 0;
    DB.payments.forEach(p => { if (p.date && p.date.startsWith(today.slice(0, 7))) revenue += +p.amount || 0; });
    DB.expenses.forEach(e => { if (e.date && e.date.startsWith(today.slice(0, 7))) expenses += +e.amount || 0; });

    const isOwner = State.user.role === 'owner';
    const card = (cls, icon, label, value) => `
      <div class="stat-card ${cls}">
        <div class="stat-icon">${icon}</div>
        <div class="stat-body">
          <div class="stat-label">${label}</div>
          <div class="stat-value">${value}</div>
        </div>
      </div>`;
    const statsHtml =
      card('teal', ICON.calendar, T('todayAppts'), fmtNumber(todayAppts)) +
      card('violet', ICON.users, T('totalPatients'), fmtNumber(totalPts)) +
      card('amber', ICON.clipboard, T('activePlans'), fmtNumber(pendingPlans)) +
      (isOwner ?
        card('green', ICON.wallet, T('monthRevenue'), fmtMoney(revenue)) +
        card('rose', ICON.trending, T('monthExpenses'), fmtMoney(expenses)) +
        card('brass', ICON.chart, T('netProfit'), fmtMoney(revenue - expenses))
        : '');
    document.getElementById('dash-stats').innerHTML = statsHtml;
    this._renderDashAds();

    // Today's appointments
    const todayAppts2 = DB.appointments
      .filter(a => a.date === today && a.status !== 'cancelled')
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const todayEl = document.getElementById('dash-today-appts');
    if (todayAppts2.length === 0) {
      todayEl.innerHTML = `<div class="empty-state">${T('noTodayAppts')}</div>`;
    } else {
      todayEl.innerHTML = todayAppts2.slice(0, 8).map(a => {
        const pt = DB.patients.find(p => p.id === a.ptId);
        const isDone = a.status === 'completed';
        const actions = isDone
          ? `<button class="appt-act-btn revert" onclick="event.stopPropagation();App.revertAppt('${a.id}')" title="${State.lang === 'en' ? 'Revert' : 'تراجع'}">${ICON.revert}</button>`
          : `<button class="appt-act-btn finish" onclick="event.stopPropagation();App.openFinishAppt('${a.id}')" title="${State.lang === 'en' ? 'Finish session' : 'إنهاء الجلسة'}">${ICON.finish} ${State.lang === 'en' ? 'Finish' : 'إنهاء'}</button>`;
        return `<div class="appt-card" onclick="App.openProfile('${a.ptId}')">
          <div class="appt-time">${esc(a.time || '--')}</div>
          <div class="appt-info">
            <div class="appt-pt">${esc(pt ? pt.name : T('unknownPatient'))}</div>
            <div class="appt-note">${esc(a.note || a.purpose || '')}</div>
          </div>
          <div class="appt-card-actions">
            <span class="badge ${App.apptStatusClass(a.status)}">${T('st_' + (a.status || 'scheduled'))}</span>
            ${actions}
          </div>
        </div>`;
      }).join('');
    }

    // Recent patients
    const recent = [...DB.patients].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 5);
    const recentEl = document.getElementById('dash-recent-pts');
    if (recent.length === 0) {
      recentEl.innerHTML = `<div class="empty-state">${T('noPatients')}</div>`;
    } else {
      recentEl.innerHTML = recent.map(p => `
        <div class="patient-card" onclick="App.openProfile('${p.id}')">
          <div class="pt-avatar">${esc(initials(p.name))}</div>
          <div class="pt-info">
            <div class="pt-name">${esc(p.name)}</div>
            <div class="pt-meta">${esc(p.phone || '')}</div>
          </div>
        </div>
      `).join('');
    }

    // Revenue chart (owner only)
    if (isOwner) {
      this.drawRevenueChart();
    }
  },

  dayAr() {
    const days = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    return days[new Date().getDay()];
  },
  dayEn() {
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    return days[new Date().getDay()];
  },

  apptStatusClass(s) {
    return ({
      scheduled: 'badge-info',
      confirmed: 'badge-success',
      completed: 'badge-success',
      cancelled: 'badge-error',
      'no-show': 'badge-warn',
    })[s] || 'badge-info';
  },

  drawRevenueChart() {
    const canvas = document.getElementById('revenue-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.offsetWidth;
    const H = canvas.height = 200;
    ctx.clearRect(0, 0, W, H);

    // Last 7 days
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().slice(0, 10);
      const total = DB.payments
        .filter(p => p.date === ds)
        .reduce((s, p) => s + (+p.amount || 0), 0);
      days.push({ date: ds, total, label: d.getDate() + '/' + (d.getMonth() + 1) });
    }
    const max = Math.max(1, ...days.map(d => d.total));
    const padX = 30, padTop = 18, padBot = 26, n = days.length;
    const plotW = W - padX * 2, plotH = H - padTop - padBot;
    const xAt = (i) => padX + (plotW / (n - 1)) * i;
    const yAt = (v) => padTop + plotH - (v / max) * plotH;

    // Grid lines
    ctx.strokeStyle = 'rgba(125,145,160,0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = padTop + (plotH / 3) * i;
      ctx.beginPath(); ctx.moveTo(padX, y); ctx.lineTo(W - padX, y); ctx.stroke();
    }

    const pts = days.map((d, i) => ({ x: xAt(i), y: yAt(d.total) }));
    // Gradient area fill
    ctx.beginPath();
    ctx.moveTo(pts[0].x, H - padBot);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[n - 1].x, H - padBot);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, padTop, 0, H - padBot);
    g.addColorStop(0, 'rgba(8,145,178,0.32)');
    g.addColorStop(1, 'rgba(8,145,178,0.02)');
    ctx.fillStyle = g; ctx.fill();
    // Line
    ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.strokeStyle = '#0891b2'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    // Dots + labels
    ctx.font = '11px Tajawal, sans-serif'; ctx.textAlign = 'center';
    pts.forEach((p, i) => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2); ctx.fillStyle = '#0891b2'; ctx.fill();
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.fillStyle = '#7d91a0'; ctx.fillText(days[i].label, p.x, H - 8);
    });
  },

  // ─── PATIENTS ─────────────────────────────────────────────
  render_patients() {
    this.renderPatientsList();
  },
  setPtFilter(s) {
    State.ptFilter = s || '';
    this.renderPatientsList();
  },
  renderPatientsList() {
    let q = (State.ptFilter || '').toLowerCase();
    if (q === 'all') q = ''; // 'all' is a category sentinel, not a search query
    let list = DB.patients;
    if (q) {
      list = list.filter(p =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.phone || '').includes(q) ||
        (p.id || '').toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const el = document.getElementById('patients-list');
    document.getElementById('pt-count').textContent = fmtNumber(list.length);
    if (list.length === 0) {
      // Diagnostic: read straight from localStorage to tell save-vs-load issues apart
      let stored = 0, storeErr = '';
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) { const d = JSON.parse(raw); stored = ((d && d.patients) || []).length; }
      } catch (e) { storeErr = e.message; }
      const diag = !q
        ? `<div class="text-center muted" style="font-size:11.5px;margin-top:8px">
             ${State.lang === 'en' ? 'Stored in this browser' : 'المخزَّن في هذا المتصفح'}: <b>${stored}</b>
             ${storeErr ? '— ⚠️ ' + esc(storeErr) : ''}
           </div>
           ${stored > 0 ? `<div class="text-center mt-2"><button class="btn btn-sm btn-primary" onclick="App.reloadFromStorage()">🔄 ${State.lang === 'en' ? 'Reload data' : 'إعادة تحميل البيانات'}</button></div>` : ''}`
        : '';
      el.innerHTML = `<div class="empty-state">${T('noPatientsFound')}</div>` + diag;
      return;
    }
    el.innerHTML = list.map(p => {
      const lastSession = this._lastSessionDate(p.id);
      const debt = this.patientDebt(p.id);
      return `
        <div class="patient-card">
          <div class="pt-avatar" onclick="App.openProfile('${p.id}')">${esc(initials(p.name))}</div>
          <div class="pt-info" onclick="App.openProfile('${p.id}')">
            <div class="pt-name">${esc(p.name)}</div>
            <div class="pt-meta">
              ${p.phone ? '📞 ' + esc(p.phone) : ''}
              ${p.age ? ' • ' + p.age + ' ' + T('years') : ''}
            </div>
            <div class="pt-meta pt-sub">
              ${p.address ? '📍 ' + esc(p.address) : ''}
              ${lastSession ? (p.address ? ' • ' : '') + '🦷 ' + (State.lang === 'en' ? 'Last session' : 'آخر جلسة') + ': ' + esc(fmtDateShort(lastSession)) : ''}
            </div>
          </div>
          <div class="pt-card-actions">
            ${debt > 0 ? `<span class="badge badge-warn">${fmtMoney(debt)}</span>` : ''}
            ${p.phone ? `<button class="pt-wa-btn" onclick="App.openWaTemplates('${p.id}', event)" title="${State.lang === 'en' ? 'WhatsApp follow-up' : 'متابعة واتساب'}">📱</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  },

  // Most recent completed treatment session date (fallback: last completed appointment)
  _lastSessionDate(ptId) {
    let latest = '';
    DB.plans.filter(p => p.ptId === ptId).forEach(p => {
      (p.sessions || []).forEach(s => {
        if (s.done || s.completed) {
          const d = s.date || (s.completedAt ? fmtDateShort(s.completedAt) : '');
          if (d && d > latest) latest = d;
        }
      });
    });
    if (!latest) {
      const a = DB.appointments
        .filter(x => x.ptId === ptId && x.status === 'completed')
        .sort((x, y) => (y.date || '').localeCompare(x.date || ''))[0];
      if (a) latest = a.date;
    }
    return latest;
  },

  loadDemoData() {
    if (typeof seedDemoData === 'function') {
      seedDemoData();
      dbSave();
      Toast.show(State.lang === 'en' ? 'Sample data loaded' : 'تم تحميل البيانات التجريبية', 'success');
      this.renderCurrent();
    }
  },

  // Re-read everything from localStorage (recover if the in-memory list went stale)
  reloadFromStorage() {
    try { dbLoad(); } catch (e) {}
    State.ptFilter = '';
    const s = document.getElementById('pt-search');
    if (s) s.value = '';
    this.renderCurrent();
    Toast.show(State.lang === 'en' ? 'Reloaded from storage' : 'تمت إعادة التحميل من التخزين', 'success');
  },

  // ── WhatsApp follow-up / reminder templates ──
  _waPhone(phone) {
    let d = (phone || '').replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    else if (d.startsWith('0')) d = '964' + d.slice(1);
    else if (!d.startsWith('964')) d = '964' + d;
    return d;
  },

  _waTemplates(pt) {
    const clinic = (DB.meta && DB.meta.clinicName) || 'العيادة';
    const next = DB.appointments
      .filter(a => a.ptId === pt.id && a.status !== 'cancelled' && a.status !== 'completed' && (a.date || '') >= todayStr())
      .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))[0];
    const nextStr = next ? `${fmtDateShort(next.date)} - ${next.time || ''}` : '';
    return [
      {
        icon: '🦷',
        title: State.lang === 'en' ? 'Post-visit follow-up' : 'متابعة بعد الجلسة',
        text: `مرحباً ${pt.name}، نتمنى أن تكون بخير بعد جلستك في ${clinic}. إذا واجهت أي ألم أو استفسار لا تتردد بالتواصل معنا. 🦷`
      },
      {
        icon: '📅',
        title: State.lang === 'en' ? 'Appointment reminder' : 'تذكير بموعد',
        text: next
          ? `مرحباً ${pt.name}، نذكّرك بموعدك القادم في ${clinic} يوم ${nextStr}. نرجو الحضور في الوقت المحدد. 📅`
          : `مرحباً ${pt.name}، نود تحديد موعدك القادم في ${clinic}. متى يناسبك الحضور؟ 📅`
      },
      {
        icon: '💙',
        title: State.lang === 'en' ? 'Continue treatment' : 'تذكير بإكمال العلاج',
        text: `مرحباً ${pt.name}، نذكّرك بأهمية إكمال خطة علاجك في ${clinic} للحصول على أفضل نتيجة. يسعدنا حجز موعدك القادم في أقرب وقت. 💙`
      }
    ];
  },

  openWaTemplates(ptId, ev) {
    if (ev) ev.stopPropagation();
    const pt = DB.patients.find(p => p.id === ptId);
    if (!pt) return;
    if (!pt.phone) { Toast.show(State.lang === 'en' ? 'No phone number' : 'لا يوجد رقم هاتف', 'warn'); return; }
    const tpls = this._waTemplates(pt);
    let ov = document.getElementById('wa-tpl-modal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'wa-tpl-modal';
      ov.className = 'overlay';
      ov.addEventListener('click', e => { if (e.target === ov) App.closeWaTemplates(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="modal modal-sm">
        <div class="modal-head">
          <h3>📱 ${State.lang === 'en' ? 'WhatsApp' : 'واتساب'} — ${esc(pt.name)}</h3>
          <button class="icon-btn" onclick="App.closeWaTemplates()">×</button>
        </div>
        <div class="modal-body">
          <div class="muted mb-2" style="font-size:12px">${State.lang === 'en' ? 'Pick a ready template to send:' : 'اختر قالباً جاهزاً للإرسال:'} 📞 ${esc(pt.phone)}</div>
          ${tpls.map((t, i) => `
            <button class="wa-tpl-btn" onclick="App.sendWa('${ptId}', ${i})">
              <div class="wa-tpl-title">${t.icon} ${esc(t.title)}</div>
              <div class="wa-tpl-preview">${esc(t.text)}</div>
            </button>
          `).join('')}
        </div>
      </div>`;
    ov.classList.add('open');
  },

  closeWaTemplates() {
    const ov = document.getElementById('wa-tpl-modal');
    if (ov) ov.classList.remove('open');
  },

  sendWa(ptId, i) {
    const pt = DB.patients.find(p => p.id === ptId);
    if (!pt) return;
    const t = this._waTemplates(pt)[i];
    if (!t) return;
    const url = `https://wa.me/${this._waPhone(pt.phone)}?text=${encodeURIComponent(t.text)}`;
    window.open(url, '_blank');
    this.closeWaTemplates();
    Toast.show(State.lang === 'en' ? 'Opening WhatsApp…' : 'يتم فتح واتساب…', 'success');
  },

  _renderDashAds() {
    const el = document.getElementById('dash-ads');
    if (!el) return;
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const icons = { office: '🦷', lab: '🔬', xray: '🩻' };
    const titles = { office: L('مكتب أسنان', 'Dental Office'), lab: L('مختبر أسنان', 'Dental Lab'), xray: L('أشعة أسنان', 'Dental X-ray') };
    const ads = ((DB.meta && DB.meta.ads) || []).filter(a => a.enabled && (a.name || a.phone));
    if (!ads.length) { el.innerHTML = ''; return; }
    el.innerHTML = `
      <div class="ad-banner">
        ${ads.map(a => {
          const waPhone = a.phone ? this._waPhone(a.phone) : '';
          return `
          <div class="ad-card ${a.type}">
            <div class="ad-card-ico">${icons[a.type] || '🪧'}</div>
            <div class="ad-card-body">
              <div class="ad-card-type">${titles[a.type] || ''}</div>
              <div class="ad-card-name">${esc(a.name || titles[a.type])}</div>
              ${a.address ? `<div class="ad-card-meta">📍 ${esc(a.address)}</div>` : ''}
              ${a.note ? `<div class="ad-card-meta">${esc(a.note)}</div>` : ''}
            </div>
            ${a.phone ? `<div class="ad-card-actions">
              <a class="ad-card-call" href="tel:${esc(a.phone)}" title="${L('اتصال', 'Call')}">📞</a>
              <a class="ad-card-wa" href="https://wa.me/${waPhone}" target="_blank" title="WhatsApp">💬</a>
            </div>` : ''}
          </div>`;
        }).join('')}
      </div>`;
  },

  patientDebt(ptId) {
    const planTotal = DB.plans
      .filter(p => p.ptId === ptId && p.status !== 'cancelled')
      .reduce((s, p) => s + (+p.totalCost || 0), 0);
    const paid = DB.payments
      .filter(p => p.ptId === ptId)
      .reduce((s, p) => s + (+p.amount || 0), 0);
    return Math.max(0, planTotal - paid);
  },

  openProfile(ptId) {
    State.currentPtId = ptId;
    State.profTab = 'info';
    this.go('profile');
  },

  // ─── PROFILE ──────────────────────────────────────────────
  render_profile() {
    const pt = DB.patients.find(p => p.id === State.currentPtId);
    if (!pt) { Toast.show(T('patientNotFound'), 'error'); this.go('patients'); return; }

    document.getElementById('prof-name').textContent = pt.name;
    document.getElementById('prof-sub').textContent =
      [pt.phone, pt.age ? pt.age + ' ' + T('years') : '', pt.gender ? T(pt.gender) : '']
        .filter(Boolean).join(' • ');

    // Tabs
    document.querySelectorAll('#pg-profile .tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === State.profTab);
    });

    const body = document.getElementById('prof-tab-body');
    if (State.profTab === 'info') body.innerHTML = this.profInfoHtml(pt);
    else if (State.profTab === 'plans') body.innerHTML = this.profPlansHtml(pt);
    else if (State.profTab === 'appts') body.innerHTML = this.profApptsHtml(pt);
    else if (State.profTab === 'rx') body.innerHTML = this.profRxHtml(pt);
    else if (State.profTab === 'pays') body.innerHTML = this.profPaysHtml(pt);
    else if (State.profTab === 'chart') body.innerHTML = this.profChartHtml(pt);
    else if (State.profTab === 'portal') this.profPortalRender(pt);
    else if (State.profTab === 'audit') body.innerHTML = this.profAuditHtml(pt);
  },

  // ─── PATIENT PORTAL (dentist side) ───────────────────────
  async profPortalRender(pt) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const body = document.getElementById('prof-tab-body');
    if (!Cloud.configured() || !Cloud.loggedIn()) {
      body.innerHTML = `<div class="empty-state">${L('فعّل المزامنة السحابية وسجّل الدخول لاستخدام بوابة المريض (الإعدادات ← المزامنة السحابية).', 'Enable Cloud Sync & sign in to use the patient portal (Settings → Cloud Sync).')}</div>`;
      return;
    }
    body.innerHTML = `<div class="ai-loading"><div class="ai-spinner"></div></div>`;
    let portal, data;
    try {
      portal = await PortalMgr.ensure(pt.id, pt.name);
      data = await PortalMgr.listUpdates(pt.id);
    } catch (e) { body.innerHTML = `<div class="empty-state">${L('تعذّر تحميل البوابة','Could not load portal')}: ${esc((e&&e.error&&e.error.message)||e.message||'')}</div>`; return; }

    const base = (DB.meta.portal && DB.meta.portal.patientUrl) || (location.origin + location.pathname.replace(/[^/]+$/, '') + 'patient-portal.html');
    const link = base + '#' + portal.accessCode;
    const qr = (window.QRMini && QRMini.svg) ? QRMini.svg(link, { size: 180, margin: 2 }) : '';
    const waMsg = L(
      `مرحباً ${pt.name}، يمكنك متابعة تطوّر علاجك ونصائح العناية عبر بوابتك الخاصة: ${link}`,
      `Hello ${pt.name}, follow your treatment progress and care tips on your private portal: ${link}`);

    const updates = data.updates || [];
    const row = (u) => `
      <div class="recall-row">
        <div class="recall-main">
          <b>${esc(u.title)}</b>
          <div class="recall-sub">${u.publishedAt ? '🟢 ' + L('منشور','Published') : '🟡 ' + L('مسودة','Draft')}${u.progressPct != null ? ' • ' + u.progressPct + '%' : ''}</div>
        </div>
        <div class="task-actions">
          <button class="icon-btn" title="${u.publishedAt ? L('إخفاء','Unpublish') : L('نشر','Publish')}" onclick="App.portalTogglePublish('${u.id}', ${u.publishedAt ? 'false' : 'true'}, '${esc(pt.id)}')">${u.publishedAt ? '🙈' : '📢'}</button>
          <button class="icon-btn" title="${L('حذف','Delete')}" onclick="App.portalDeleteUpdate('${u.id}','${esc(pt.id)}')">🗑️</button>
        </div>
      </div>`;

    body.innerHTML = `
      <div class="card" style="margin-bottom:14px">
        <div class="card-head"><h3>🔗 ${L('رابط بوابة المريض','Patient portal link')}</h3></div>
        <div style="text-align:center;padding:8px">
          <div style="display:inline-block;background:#fff;padding:10px;border-radius:12px;border:1px solid #e3e9f0">${qr}</div>
          <div class="muted" style="font-size:12px;margin-top:8px;word-break:break-all">${L('رمز الدخول','Access code')}: <b>${esc(portal.accessCode)}</b></div>
          <div class="row gap" style="justify-content:center;flex-wrap:wrap;margin-top:10px">
            <a class="btn btn-sm btn-success" target="_blank" href="https://wa.me/${this._waPhone(pt.phone)}?text=${encodeURIComponent(waMsg)}">💬 ${L('إرسال للمريض','Send to patient')}</a>
            <button class="btn btn-sm btn-ghost" onclick="navigator.clipboard.writeText('${link}');Toast.show('${L('تم نسخ الرابط','Link copied')}','success')">📋 ${L('نسخ الرابط','Copy link')}</button>
          </div>
        </div>
      </div>
      <div class="card" style="margin-bottom:14px">
        <div class="card-head"><h3>➕ ${L('إضافة تحديث للمريض','Add patient update')}</h3></div>
        <div style="padding:4px 2px">
          <div class="field"><label>${L('العنوان','Title')}</label><input type="text" id="pu-title" placeholder="${L('مثال: تطوّر تقويم الأسنان','e.g. Orthodontic progress')}"></div>
          <div class="field"><label>${L('نسبة تقدّم العلاج (اختياري)','Progress % (optional)')}</label><input type="number" id="pu-pct" min="0" max="100" placeholder="0-100"></div>
          <div class="field"><label>${L('صورة الأسنان (اختياري)','Tooth photo (optional)')}</label><input type="file" id="pu-photo" accept="image/*"></div>
          <div class="field"><label>${L('شرح للمريض','Explanation for patient')}</label>
            <textarea id="pu-text" rows="5" placeholder="${L('اكتب الشرح، أو ولّد مسودة بالذكاء ثم راجعها','Write the text, or generate an AI draft and review it')}"></textarea></div>
          <div class="muted" style="font-size:11px;margin-bottom:8px">⚠️ ${L('شرح الذكاء الاصطناعي مسودة — راجعه وعدّله قبل النشر. أنت المسؤول عن المحتوى المنشور.','AI text is a draft — review & edit before publishing. You are responsible for published content.')}</div>
          <div class="row gap" style="flex-wrap:wrap">
            <button class="btn btn-sm btn-ghost" onclick="App.portalDraftAI('${esc(pt.id)}')">🤖 ${L('توليد مسودة بالذكاء','AI draft')}</button>
            <button class="btn btn-sm btn-ghost" onclick="App.portalSaveUpdate('${esc(pt.id)}', false)">💾 ${L('حفظ كمسودة','Save draft')}</button>
            <button class="btn btn-sm btn-primary" onclick="App.portalSaveUpdate('${esc(pt.id)}', true)">📢 ${L('نشر للمريض','Publish')}</button>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h3>📋 ${L('التحديثات','Updates')} <span class="recall-count">${updates.length}</span></h3></div>
        ${updates.length ? updates.map(row).join('') : `<div class="empty-state" style="padding:14px">${L('لا تحديثات بعد','No updates yet')}</div>`}
      </div>`;
    this._portalPhotoData = null;
    const fileEl = document.getElementById('pu-photo');
    if (fileEl) fileEl.addEventListener('change', (e) => this._portalReadPhoto(e));
  },
  _portalReadPhoto(e) {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { this._portalPhotoData = rd.result; };
    rd.readAsDataURL(f);
  },
  async portalDraftAI(ptId) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const cfg = (DB.meta && DB.meta.ai) || {};
    if (!cfg.enabled) { Toast.show(L('فعّل الذكاء الاصطناعي من الإعدادات أولاً','Enable AI in Settings first'), 'error'); return; }
    if (!this._portalPhotoData) { Toast.show(L('أرفق صورة الأسنان أولاً','Attach a tooth photo first'), 'error'); return; }
    const ta = document.getElementById('pu-text');
    const pt = DB.patients.find(p => p.id === ptId);
    ta.value = L('… جارٍ توليد المسودة','… generating draft');
    try {
      const txt = await PortalMgr.draftExplanation(this._portalPhotoData, pt ? pt.notes : '');
      ta.value = txt;
      Toast.show(L('راجع النص وعدّله قبل النشر','Review & edit before publishing'), 'success');
    } catch (e) { ta.value = ''; Toast.show((e && e.message) || 'Error', 'error'); }
  },
  async portalSaveUpdate(ptId, publish) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const title = document.getElementById('pu-title').value.trim();
    const text = document.getElementById('pu-text').value.trim();
    const pct = parseInt(document.getElementById('pu-pct').value);
    if (!title) { Toast.show(L('اكتب عنواناً','Enter a title'), 'error'); return; }
    if (!text) { Toast.show(L('اكتب الشرح','Enter the explanation'), 'error'); return; }
    try {
      await PortalMgr.addUpdate(ptId, {
        kind: this._portalPhotoData ? 'photo' : 'note',
        title, approvedText: text,
        photoUrl: this._portalPhotoData || null,
        progressPct: Number.isInteger(pct) ? pct : null,
        publish: !!publish,
      });
      Toast.show(publish ? L('✓ نُشر للمريض','✓ Published') : L('✓ حُفظت المسودة','✓ Draft saved'), 'success');
      this.profPortalRender(DB.patients.find(p => p.id === ptId));
    } catch (e) { Toast.show((e && e.error && e.error.message) || e.message || 'Error', 'error'); }
  },
  async portalTogglePublish(id, publish, ptId) {
    try { await PortalMgr.setPublish(id, publish === true || publish === 'true'); this.profPortalRender(DB.patients.find(p => p.id === ptId)); }
    catch (e) { Toast.show('Error', 'error'); }
  },
  portalDeleteUpdate(id, ptId) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    this.confirm(L('حذف هذا التحديث؟','Delete this update?'), async () => {
      try { await PortalMgr.remove(id); this.profPortalRender(DB.patients.find(p => p.id === ptId)); } catch (e) { Toast.show('Error', 'error'); }
    });
  },

  profAuditHtml(pt) {
    const entries = Audit.forPatient(pt.id).slice(0, 100);
    if (!entries.length) {
      return `<div class="empty-state">${State.lang === 'en' ? 'No audit history yet' : 'لا يوجد سجل تدقيق بعد'}</div>`;
    }
    const labelFor = (a) => {
      const labels = {
        'quickflow-save':  { ar: '⚡ حفظ سريع', en: '⚡ Quick save' },
        'finish-session':  { ar: '✓ إنهاء جلسة', en: '✓ Finish session' },
        'park-session':    { ar: '⏸ إيقاف مؤقت', en: '⏸ Parked' },
        'create':          { ar: '+ إنشاء', en: '+ Create' },
        'update':          { ar: '✏️ تعديل', en: '✏️ Update' },
        'delete':          { ar: '🗑 حذف', en: '🗑 Delete' },
        'print':           { ar: '🖨 طباعة', en: '🖨 Print' },
        'wa-send':         { ar: '📱 إرسال واتساب', en: '📱 WA sent' },
        'wa-schedule':     { ar: '📱 جدولة واتساب', en: '📱 WA scheduled' },
        'staff-reminder':  { ar: '👨‍⚕️ تذكير كادر', en: '👨‍⚕️ Staff reminder' },
        'add-note':        { ar: '📝 ملاحظة', en: '📝 Note' }
      };
      return labels[a.action] || { ar: a.action, en: a.action };
    };
    return `
      <div class="audit-list">
        ${entries.map(a => {
          const lbl = labelFor(a);
          return `
            <div class="audit-item">
              <div class="audit-time">${esc(new Date(a.at).toLocaleString(State.lang === 'en' ? 'en' : 'ar-IQ'))}</div>
              <div class="audit-action"><b>${State.lang === 'en' ? lbl.en : lbl.ar}</b> <span class="audit-entity">${esc(a.entity || '')}</span></div>
              <div class="audit-who">${esc(a.who || '—')}</div>
              ${a.note ? `<div class="audit-note">${esc(a.note)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  profTab(t) { State.profTab = t; this.render_profile(); },

  // newest flagship case photo for this patient (else empty)
  _patientPhotoUrl(pt) {
    const cases = (DB.cases || []).filter(c => c.ptId === pt.id);
    for (let i = cases.length - 1; i >= 0; i--) {
      const c = cases[i];
      const fa = (c.photosAfter || []).find(p => p.isFlagship) || (c.photosAfter || [])[0];
      const fb = (c.photosBefore || []).find(p => p.isFlagship) || (c.photosBefore || [])[0];
      if (fa) return fa.dataUrl;
      if (fb) return fb.dataUrl;
    }
    return '';
  },
  _patientHeroHtml(pt) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const photo = this._patientPhotoUrl(pt);
    const initials = ((pt.name || '?').trim().charAt(0)) || '?';
    const sub = [pt.gender ? T(pt.gender) : '', pt.age ? pt.age + ' ' + T('years') : ''].filter(Boolean).join(' • ');
    let qrSvg = '';
    try {
      if (window.QRMini) {
        const origin = (location.origin && location.origin !== 'null') ? location.origin : 'https://raspy-wind-5869.ahmedthyab2017.workers.dev';
        qrSvg = QRMini.svg(origin + '/portal.html?pt=' + encodeURIComponent(pt.id), { quiet: 2, fg: '#06303d' });
      }
    } catch (e) { qrSvg = ''; }
    return `
      <div class="profile-hero">
        <div class="profile-photo${photo ? '' : ' empty'}"${photo ? ` style="background-image:url('${photo}')"` : ''}>${photo ? '' : esc(initials)}</div>
        <div class="profile-hero-id">
          <div class="ph-name">${esc(pt.name)}</div>
          ${sub ? `<div class="ph-sub">${esc(sub)}</div>` : ''}
          ${pt.phone ? `<div class="ph-phone">📞 ${esc(pt.phone)}</div>` : ''}
        </div>
        ${qrSvg ? `<div class="profile-qr" title="${L('امسح لفتح بوابة المريض', 'Scan to open patient portal')}">${qrSvg}<span>${L('بطاقة المريض', 'Patient card')}</span></div>` : ''}
      </div>`;
  },
  profInfoHtml(pt) {
    const debt = this.patientDebt(pt.id);
    const apptCount = DB.appointments.filter(a => a.ptId === pt.id).length;
    const planCount = DB.plans.filter(p => p.ptId === pt.id).length;
    return `
      ${this._patientHeroHtml(pt)}
      <div class="info-grid">
        <div class="info-row"><span>${T('fullName')}</span><b>${esc(pt.name)}</b></div>
        <div class="info-row"><span>${T('phone')}</span><b>${esc(pt.phone || '—')}</b></div>
        <div class="info-row"><span>${T('age')}</span><b>${pt.age || '—'}</b></div>
        <div class="info-row"><span>${T('gender')}</span><b>${pt.gender ? T(pt.gender) : '—'}</b></div>
        <div class="info-row"><span>${T('address')}</span><b>${esc(pt.address || '—')}</b></div>
        <div class="info-row"><span>${T('allergies')}</span><b>${esc(pt.allergies || '—')}</b></div>
        <div class="info-row"><span>${T('medicalHistory')}</span><b>${esc(pt.medical || '—')}</b></div>
        <div class="info-row"><span>${T('notes')}</span><b>${esc(pt.notes || '—')}</b></div>
      </div>
      <div class="info-stats">
        <div class="mini-stat"><span>${T('totalAppts')}</span><b>${fmtNumber(apptCount)}</b></div>
        <div class="mini-stat"><span>${T('totalPlans')}</span><b>${fmtNumber(planCount)}</b></div>
        <div class="mini-stat warn"><span>${T('balance')}</span><b>${fmtMoney(debt)}</b></div>
      </div>

      ${this._examSummaryHtml(pt)}

      <div class="row gap mt-3" style="flex-wrap:wrap">
        <button class="btn btn-primary btn-bilingual" onclick="App.openExam('${pt.id}')">
          <span class="btn-ar">🔍 فحص عام</span><span class="btn-en">🔍 General Exam</span>
        </button>
        <button class="btn btn-bilingual" onclick="App.openReferral('${pt.id}')">
          <span class="btn-ar">📄 إحالة طبية</span><span class="btn-en">📄 Referral</span>
        </button>
        <button class="btn btn-bilingual" onclick="App.openConsent('${pt.id}')">
          <span class="btn-ar">✍️ تعهّد</span><span class="btn-en">✍️ Consent</span>
        </button>
        <button class="btn btn-bilingual" onclick="App.openEditPatient('${pt.id}')">
          <span class="btn-ar">تعديل</span><span class="btn-en">Edit</span>
        </button>
        <button class="btn btn-danger btn-bilingual" onclick="App.deletePatient('${pt.id}')">
          <span class="btn-ar">حذف المريض</span><span class="btn-en">Delete Patient</span>
        </button>
      </div>
    `;
  },

  // ── Medical referral forms (printable) ──
  _referralSpecialties() {
    return [
      { k: 'cardio', ar: 'قلبية', en: 'Cardiology' },
      { k: 'gyn', ar: 'نسائية وتوليد', en: 'Gynecology & Obstetrics' },
      { k: 'internal', ar: 'باطنية', en: 'Internal Medicine' },
      { k: 'gp', ar: 'ممارس عام', en: 'General Practitioner' },
      { k: 'ent', ar: 'أنف وأذن وحنجرة', en: 'ENT' },
      { k: 'derm', ar: 'جلدية', en: 'Dermatology' },
      { k: 'oral_surgery', ar: 'جراحة فم ووجه وفكين', en: 'Oral & Maxillofacial Surgery' },
      { k: 'ortho', ar: 'تقويم أسنان', en: 'Orthodontics' },
      { k: 'perio', ar: 'أمراض لثة', en: 'Periodontics' },
      { k: 'endo', ar: 'علاج جذور', en: 'Endodontics' },
      { k: 'other', ar: 'أخرى', en: 'Other' },
    ];
  },
  openReferral(ptId) {
    const pt = DB.patients.find(p => p.id === ptId);
    if (!pt) return;
    this._refDraft = { ptId, specialty: 'cardio', toDoctor: '', reason: '', findings: (pt.medical || ''), urgency: 'routine' };
    this._renderReferralModal();
  },
  _renderReferralModal() {
    const d = this._refDraft; if (!d) return;
    const pt = DB.patients.find(p => p.id === d.ptId);
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    let ov = document.getElementById('ref-modal');
    if (!ov) { ov = document.createElement('div'); ov.id = 'ref-modal'; ov.className = 'overlay'; ov.addEventListener('click', e => { if (e.target === ov) App.closeReferral(); }); document.body.appendChild(ov); }
    const specs = this._referralSpecialties();
    ov.innerHTML = `
      <div class="modal modal-md">
        <div class="modal-head"><h3>📄 ${L('إحالة طبية', 'Medical Referral')} — ${esc(pt ? pt.name : '')}</h3>
          <button class="icon-btn" onclick="App.closeReferral()">×</button></div>
        <div class="modal-body">
          <div class="form-grid">
            <div class="field"><label>${L('التخصص المُحال إليه', 'Refer to specialty')}</label>
              <select onchange="App._refDraft.specialty=this.value">
                ${specs.map(s => `<option value="${s.k}" ${d.specialty === s.k ? 'selected' : ''}>${L(s.ar, s.en)}</option>`).join('')}
              </select></div>
            <div class="field"><label>${L('اسم الطبيب (اختياري)', 'Doctor name (optional)')}</label>
              <input type="text" value="${esc(d.toDoctor)}" oninput="App._refDraft.toDoctor=this.value"></div>
            <div class="field span-2"><label>${L('سبب الإحالة', 'Reason for referral')}</label>
              <textarea rows="2" oninput="App._refDraft.reason=this.value" placeholder="${L('مثال: تقييم القلب قبل الزراعة / تخدير', 'e.g. cardiac clearance before implant/anesthesia')}">${esc(d.reason)}</textarea></div>
            <div class="field span-2"><label>${L('الملاحظات السريرية / التاريخ المرضي', 'Clinical findings / history')}</label>
              <textarea rows="2" oninput="App._refDraft.findings=this.value">${esc(d.findings)}</textarea></div>
            <div class="field"><label>${L('الأولوية', 'Urgency')}</label>
              <select onchange="App._refDraft.urgency=this.value">
                <option value="routine" ${d.urgency === 'routine' ? 'selected' : ''}>${L('روتيني', 'Routine')}</option>
                <option value="soon" ${d.urgency === 'soon' ? 'selected' : ''}>${L('قريب', 'Soon')}</option>
                <option value="urgent" ${d.urgency === 'urgent' ? 'selected' : ''}>${L('عاجل', 'Urgent')}</option>
              </select></div>
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost btn-bilingual" onclick="App.closeReferral()"><span class="btn-ar">إلغاء</span><span class="btn-en">Cancel</span></button>
          <button class="btn btn-primary btn-bilingual" onclick="App.printReferral()"><span class="btn-ar">🖨 طباعة الإحالة</span><span class="btn-en">🖨 Print Referral</span></button>
        </div>
      </div>`;
    ov.classList.add('open');
  },
  closeReferral() { const ov = document.getElementById('ref-modal'); if (ov) ov.classList.remove('open'); this._refDraft = null; },
  printReferral() {
    const d = this._refDraft; if (!d) return;
    const pt = DB.patients.find(p => p.id === d.ptId); if (!pt) return;
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const m = DB.meta || {};
    const spec = this._referralSpecialties().find(s => s.k === d.specialty) || { ar: '', en: '' };
    const urg = { routine: L('روتيني', 'Routine'), soon: L('قريب', 'Soon'), urgent: L('عاجل ⚠️', 'Urgent ⚠️') }[d.urgency] || '';
    // Record for history
    DB.referrals = DB.referrals || [];
    DB.referrals.push({ id: uid('ref_'), ptId: pt.id, specialty: d.specialty, toDoctor: d.toDoctor, reason: d.reason, urgency: d.urgency, at: Date.now() });
    try { Audit.log('referral', 'patient', pt.id, pt.id, null, { specialty: d.specialty }, d.reason); } catch (e) {}
    dbSave();
    const area = document.getElementById('print-area');
    area.innerHTML = `
      <div class="doc-print">
        <div class="doc-print-head">
          <div><h1>${esc(m.clinicName || 'Mukhtasar Dental')}</h1>
            <div>${esc(m.doctorName || '')}</div>
            <div class="muted">${esc(m.clinicAddress || '')} • ${esc(m.clinicPhone || '')}</div></div>
          <div class="doc-print-badge">📄 ${L('إحالة طبية', 'Medical Referral')}</div>
        </div><hr>
        <div class="doc-print-row"><b>${L('التاريخ', 'Date')}:</b> ${esc(fmtDate(todayStr()))} &nbsp;&nbsp; <b>${L('الأولوية', 'Urgency')}:</b> ${urg}</div>
        <div class="doc-print-to">${L('إلى السيد الطبيب الاختصاصي في', 'To the specialist in')}: <b>${L(spec.ar, spec.en)}</b>${d.toDoctor ? ' — ' + esc(d.toDoctor) : ''}</div>
        <div class="doc-print-section">
          <b>${L('بيانات المريض', 'Patient')}:</b>
          <div>${L('الاسم', 'Name')}: ${esc(pt.name)} — ${L('العمر', 'Age')}: ${pt.age || '—'} — ${L('الجنس', 'Gender')}: ${pt.gender ? T(pt.gender) : '—'}</div>
          ${pt.allergies ? `<div>${L('الحساسية', 'Allergies')}: ${esc(pt.allergies)}</div>` : ''}
        </div>
        <div class="doc-print-section"><b>${L('سبب الإحالة', 'Reason for referral')}:</b><div>${esc(d.reason || '—')}</div></div>
        ${d.findings ? `<div class="doc-print-section"><b>${L('ملاحظات سريرية / تاريخ مرضي', 'Clinical findings / history')}:</b><div>${esc(d.findings)}</div></div>` : ''}
        <div class="doc-print-section">${L('نشكر تعاونكم، ونرجو تزويدنا بالخطة العلاجية والملاحظات.', 'Thank you for your cooperation; kindly share the treatment plan and notes.')}</div>
        <div class="doc-print-sign">
          <div>${L('الطبيب المُحيل', 'Referring dentist')}: ${esc(m.doctorName || '')}</div>
          <div>${L('التوقيع', 'Signature')}: ____________________</div>
        </div>
      </div>`;
    this.closeReferral();
    document.body.classList.add('printing');
    setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('printing'), 500); }, 120);
  },

  // ── Informed consent forms (read → agree → date → signature) ──
  _consentTemplates() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    return {
      ortho: { title: L('تعهّد علاج التقويم', 'Orthodontic Consent'), text: L(
        'أقرّ أنا الموقّع أدناه بأنني فهمت طبيعة علاج تقويم الأسنان ومدّته المتوقّعة، وأن النتيجة تعتمد على التزامي بالمواعيد والتعليمات والعناية بنظافة الفم. وقد أُحطت علماً بالمضاعفات المحتملة مثل تنخّر المينا، وارتشاف جذور الأسنان، واحتمال انتكاس وضع الأسنان بعد انتهاء العلاج وحاجتي لمثبّت. وأوافق بكامل إرادتي على البدء بالعلاج.',
        'I confirm I understand the nature and expected duration of orthodontic treatment, and that results depend on my compliance with appointments, instructions and oral hygiene. I am aware of possible risks (enamel decalcification, root resorption, relapse and the need for retainers). I voluntarily consent to start treatment.') },
      implant: { title: L('تعهّد زراعة الأسنان', 'Dental Implant Consent'), text: L(
        'أقرّ بأنني فهمت إجراء زراعة الأسنان ومراحله ومدّته الزمنية، والبدائل العلاجية المتاحة، والمضاعفات المحتملة مثل فشل اندماج الزرعة، الالتهاب، أو تأثّر العصب أو الجيب الفكي. وقد قدّمت معلومات صحيحة عن حالتي الصحية وأدويتي. وأوافق بكامل إرادتي على إجراء الزراعة.',
        'I confirm I understand the dental implant procedure, its stages and timeline, the available alternatives, and possible complications (failure of osseointegration, infection, nerve or sinus involvement). I have provided accurate medical information and voluntarily consent to the implant procedure.') },
      extraction: { title: L('تعهّد قلع الأسنان', 'Extraction Consent'), text: L(
        'أوافق على إجراء قلع السن/الأسنان بعد أن شُرحت لي البدائل والمضاعفات المحتملة مثل النزف، الألم، الالتهاب، أو احتمال تأثّر الأعصاب المجاورة.',
        'I consent to extraction after being informed of alternatives and possible complications (bleeding, pain, infection, possible nerve involvement).') },
      anesthesia: { title: L('تعهّد التخدير الموضعي', 'Local Anesthesia Consent'), text: L(
        'أوافق على استخدام التخدير الموضعي، وقد أبلغت الطبيب بحالتي الصحية وأدويتي وأي حساسية لديّ.',
        'I consent to local anesthesia and have informed the dentist of my medical status, medications and any allergies.') },
      general: { title: L('تعهّد علاجي عام', 'General Treatment Consent'), text: L(
        'أوافق على تلقّي العلاج السنّي الموصوف بعد أن شُرحت لي طبيعته وبدائله ومضاعفاته المحتملة، وأتحمّل مسؤولية تزويد الطبيب بمعلومات صحية صحيحة.',
        'I consent to the prescribed dental treatment after being informed of its nature, alternatives and possible complications, and I take responsibility for providing accurate medical information.') },
    };
  },
  openConsent(ptId) {
    const pt = DB.patients.find(p => p.id === ptId);
    if (!pt) return;
    this._consentDraft = { ptId, type: 'ortho', agreed: false, sigData: '' };
    this._renderConsentModal();
  },
  _renderConsentModal() {
    const d = this._consentDraft; if (!d) return;
    const pt = DB.patients.find(p => p.id === d.ptId);
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const tpls = this._consentTemplates();
    const t = tpls[d.type];
    let ov = document.getElementById('consent-modal');
    if (!ov) { ov = document.createElement('div'); ov.id = 'consent-modal'; ov.className = 'overlay'; ov.addEventListener('click', e => { if (e.target === ov) App.closeConsent(); }); document.body.appendChild(ov); }
    ov.innerHTML = `
      <div class="modal modal-md">
        <div class="modal-head"><h3>✍️ ${L('تعهّد وموافقة', 'Informed Consent')} — ${esc(pt ? pt.name : '')}</h3>
          <button class="icon-btn" onclick="App.closeConsent()">×</button></div>
        <div class="modal-body">
          <div class="field"><label>${L('نوع التعهّد', 'Consent type')}</label>
            <select onchange="App._consentDraft.type=this.value; App._consentDraft.agreed=false; App._renderConsentModal()">
              ${Object.keys(tpls).map(k => `<option value="${k}" ${d.type === k ? 'selected' : ''}>${esc(tpls[k].title)}</option>`).join('')}
            </select></div>
          <div class="consent-text">${esc(t.text)}</div>
          <label class="consent-agree">
            <input type="checkbox" ${d.agreed ? 'checked' : ''} onchange="App._consentDraft.agreed=this.checked; App._consentSyncBtn()">
            <span>${L('قرأتُ وفهمتُ المحتوى أعلاه وأوافق عليه', 'I have read, understood and agree to the above')}</span>
          </label>
          <div class="consent-sig-label">${L('التوقيع (اختياري — وقّع بإصبعك أو الماوس)', 'Signature (optional — sign with finger or mouse)')}</div>
          <div class="consent-sig-wrap">
            <canvas id="consent-sig" width="520" height="150"></canvas>
            <button class="btn btn-ghost btn-sm consent-sig-clear" onclick="App._clearSignature()">${L('مسح', 'Clear')}</button>
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost btn-bilingual" onclick="App.closeConsent()"><span class="btn-ar">إلغاء</span><span class="btn-en">Cancel</span></button>
          <button class="btn btn-primary btn-bilingual" id="consent-save-btn" ${d.agreed ? '' : 'disabled'} onclick="App.saveConsent()">
            <span class="btn-ar">✅ تثبيت الموافقة</span><span class="btn-en">✅ Confirm Consent</span></button>
        </div>
      </div>`;
    ov.classList.add('open');
    setTimeout(() => this._bindSignature(), 60);
  },
  _consentSyncBtn() {
    const b = document.getElementById('consent-save-btn');
    if (b) b.disabled = !(this._consentDraft && this._consentDraft.agreed);
  },
  _bindSignature() {
    const cv = document.getElementById('consent-sig');
    if (!cv || cv._bound) return;
    cv._bound = true;
    const ctx = cv.getContext('2d');
    ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.strokeStyle = '#0d3b4f';
    let drawing = false;
    const pos = (e) => {
      const r = cv.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      return { x: (p.clientX - r.left) * (cv.width / r.width), y: (p.clientY - r.top) * (cv.height / r.height) };
    };
    const down = (e) => { e.preventDefault(); drawing = true; const o = pos(e); ctx.beginPath(); ctx.moveTo(o.x, o.y); };
    const move = (e) => { if (!drawing) return; e.preventDefault(); const o = pos(e); ctx.lineTo(o.x, o.y); ctx.stroke(); this._consentDraft.sigData = cv.toDataURL('image/png'); };
    const up = () => { drawing = false; };
    cv.addEventListener('mousedown', down); cv.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
    cv.addEventListener('touchstart', down, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', up);
  },
  _clearSignature() {
    const cv = document.getElementById('consent-sig');
    if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    if (this._consentDraft) this._consentDraft.sigData = '';
  },
  saveConsent() {
    const d = this._consentDraft; if (!d || !d.agreed) return;
    const pt = DB.patients.find(p => p.id === d.ptId); if (!pt) return;
    const tpls = this._consentTemplates();
    const rec = { id: uid('cons_'), type: d.type, title: tpls[d.type].title, text: tpls[d.type].text, agreedAt: Date.now(), signature: d.sigData || '' };
    pt.consents = pt.consents || [];
    pt.consents.push(rec);
    try { Audit.log('consent', 'patient', pt.id, pt.id, null, { type: d.type }, ''); } catch (e) {}
    dbSave();
    this._lastConsent = { pt, rec };
    this.closeConsent();
    Toast.show(State.lang === 'en' ? '✅ Consent recorded' : '✅ تم تثبيت الموافقة بالتاريخ', 'success');
    this.printConsent(rec, pt);
  },
  printConsent(rec, pt) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const m = DB.meta || {};
    const area = document.getElementById('print-area');
    area.innerHTML = `
      <div class="doc-print">
        <div class="doc-print-head">
          <div><h1>${esc(m.clinicName || 'Mukhtasar Dental')}</h1>
            <div>${esc(m.doctorName || '')}</div>
            <div class="muted">${esc(m.clinicAddress || '')} • ${esc(m.clinicPhone || '')}</div></div>
          <div class="doc-print-badge">✍️ ${esc(rec.title)}</div>
        </div><hr>
        <div class="doc-print-row"><b>${L('المريض', 'Patient')}:</b> ${esc(pt.name)} &nbsp;&nbsp; <b>${L('التاريخ', 'Date')}:</b> ${esc(fmtDate(new Date(rec.agreedAt)))}</div>
        <div class="doc-print-section consent-print-text">${esc(rec.text)}</div>
        <div class="doc-print-row" style="margin-top:14px"><b>✅ ${L('وافق المريض إلكترونياً بتاريخ', 'Patient agreed electronically on')}:</b> ${esc(fmtDate(new Date(rec.agreedAt)))}</div>
        <div class="doc-print-sign">
          <div>${L('توقيع المريض', 'Patient signature')}:<br>${rec.signature ? `<img src="${rec.signature}" style="height:70px;margin-top:4px">` : '____________________'}</div>
          <div>${L('الطبيب', 'Dentist')}: ${esc(m.doctorName || '')}<br>${L('التوقيع', 'Signature')}: ____________________</div>
        </div>
      </div>`;
    document.body.classList.add('printing');
    setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('printing'), 500); }, 150);
  },
  closeConsent() { const ov = document.getElementById('consent-modal'); if (ov) ov.classList.remove('open'); this._consentDraft = null; },

  // Summary card of the latest general exam (shown in the patient profile)
  _examSummaryHtml(pt) {
    const e = pt.exam;
    if (!e) return '';
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const gingMap = { none: L('سليمة', 'Healthy'), mild: L('خفيف', 'Mild'), moderate: L('متوسط', 'Moderate'), severe: L('شديد', 'Severe') };
    const counts = [];
    if (e.decayed) counts.push(`🦷 ${L('متسوّسة', 'Decayed')}: <b>${e.decayed}</b>`);
    if (e.missing) counts.push(`⭕ ${L('مفقودة', 'Missing')}: <b>${e.missing}</b>`);
    if (e.impacted) counts.push(`⬇️ ${L('مطمورة', 'Impacted')}: <b>${e.impacted}</b>`);
    if (e.gingivitis && e.gingivitis !== 'none') counts.push(`🩸 ${L('التهاب لثة', 'Gingivitis')}: <b>${gingMap[e.gingivitis]}</b>`);
    if (e.calculus) counts.push(`🪥 ${L('تكلّسات', 'Calculus')}`);
    const tags = this._deriveExamTags(e);
    const tagLabels = { ortho: L('🔧 مرشّح تقويم', '🔧 Ortho'), implant: L('🦴 مرشّح زراعة', '🦴 Implant'), smile: L('✨ ابتسامة', '✨ Smile'), prosthetics: L('👑 تركيبات', '👑 Prosthetics'), perio: L('🩺 لثة', '🩺 Perio'), caries: L('🦷 تسوّس', '🦷 Caries') };
    return `
      <div class="exam-summary">
        <div class="exam-summary-head">
          <b>🔍 ${L('الفحص العام', 'General Exam')}</b>
          <span class="muted" style="font-size:11px">${e.updatedAt ? fmtDateShort(e.updatedAt) : ''}</span>
        </div>
        ${counts.length ? `<div class="exam-summary-counts">${counts.join('<span class="dot"> · </span>')}</div>` : `<div class="muted" style="font-size:12px">${L('لا توجد مشاكل مسجّلة', 'No issues recorded')}</div>`}
        ${tags.length ? `<div class="exam-tags">${tags.map(t => `<span class="exam-tag t-${t}">${tagLabels[t] || t}</span>`).join('')}</div>` : ''}
        ${e.notes ? `<div class="muted" style="font-size:12px;margin-top:6px">📝 ${esc(e.notes)}</div>` : ''}
      </div>
    `;
  },

  _deriveExamTags(e) {
    const tags = [];
    if (e.needsOrtho) tags.push('ortho');
    if (e.needsImplant || e.missing > 0) tags.push('implant');
    if (e.wantsSmile) tags.push('smile');
    if (e.wantsProsthetics) tags.push('prosthetics');
    if (e.calculus || (e.gingivitis && e.gingivitis !== 'none')) tags.push('perio');
    if (e.decayed > 0) tags.push('caries');
    return tags.filter((t, i) => tags.indexOf(t) === i);
  },

  // ── General Exam (tap-only) — feeds patient tags for in-app marketing ──
  openExam(ptId) {
    const pt = DB.patients.find(p => p.id === ptId);
    if (!pt) return;
    const e = pt.exam || {};
    this._examDraft = {
      ptId,
      decayed: +e.decayed || 0, missing: +e.missing || 0, impacted: +e.impacted || 0,
      gingivitis: e.gingivitis || 'none', calculus: !!e.calculus,
      needsOrtho: !!e.needsOrtho, needsImplant: !!e.needsImplant,
      wantsSmile: !!e.wantsSmile, wantsProsthetics: !!e.wantsProsthetics,
      notes: e.notes || ''
    };
    this._renderExamModal();
  },

  _renderExamModal() {
    const d = this._examDraft;
    if (!d) return;
    const pt = DB.patients.find(p => p.id === d.ptId);
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    let ov = document.getElementById('exam-modal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'exam-modal'; ov.className = 'overlay';
      ov.addEventListener('click', ev => { if (ev.target === ov) App.closeExam(); });
      document.body.appendChild(ov);
    }
    const counter = (field, ar, en, icon) => `
      <div class="exam-counter">
        <div class="exam-counter-label">${icon} ${L(ar, en)}</div>
        <div class="exam-counter-ctrl">
          <button onclick="App.examInc('${field}',-1)">−</button>
          <span class="exam-counter-val">${d[field]}</span>
          <button onclick="App.examInc('${field}',1)">+</button>
        </div>
      </div>`;
    const toggle = (field, ar, en, icon) => `
      <button class="exam-toggle ${d[field] ? 'on' : ''}" onclick="App.examSet('${field}', ${!d[field]})">
        <span>${icon} ${L(ar, en)}</span> ${d[field] ? '<b>✓</b>' : ''}
      </button>`;
    const ging = (val, ar, en) => `<button class="exam-ging ${d.gingivitis === val ? 'on' : ''}" onclick="App.examSet('gingivitis','${val}')">${L(ar, en)}</button>`;
    ov.innerHTML = `
      <div class="modal modal-md">
        <div class="modal-head">
          <h3>🔍 ${L('فحص عام', 'General Exam')} — ${esc(pt ? pt.name : '')}</h3>
          <button class="icon-btn" onclick="App.closeExam()">×</button>
        </div>
        <div class="modal-body">
          <div class="muted mb-2" style="font-size:12px">${L('بالنقر فقط — يُحفظ ويمكن تعديله لاحقاً، ويفلتر المريض تلقائياً للحملات', 'Tap only — saved, editable anytime, and auto-tags the patient for campaigns')}</div>
          <div class="exam-grid">
            ${counter('decayed', 'أسنان متسوّسة', 'Decayed', '🦷')}
            ${counter('missing', 'أسنان مفقودة', 'Missing', '⭕')}
            ${counter('impacted', 'أسنان مطمورة', 'Impacted', '⬇️')}
          </div>
          <div class="exam-section-label">🩸 ${L('التهاب اللثة', 'Gingivitis')}</div>
          <div class="exam-ging-row">
            ${ging('none', 'سليمة', 'Healthy')}${ging('mild', 'خفيف', 'Mild')}${ging('moderate', 'متوسط', 'Moderate')}${ging('severe', 'شديد', 'Severe')}
          </div>
          <div class="exam-section-label">${L('حالات ورغبات', 'Findings & wishes')}</div>
          <div class="exam-toggles">
            ${toggle('calculus', 'تكلّسات/جير', 'Calculus', '🪥')}
            ${toggle('needsOrtho', 'يحتاج تقويم', 'Needs ortho', '🔧')}
            ${toggle('needsImplant', 'يحتاج زراعة', 'Needs implant', '🦴')}
            ${toggle('wantsSmile', 'يرغب بابتسامة', 'Wants smile', '✨')}
            ${toggle('wantsProsthetics', 'يرغب بتركيبات', 'Wants prosthetics', '👑')}
          </div>
          <div class="field mt-3">
            <label>${L('ملاحظات', 'Notes')}</label>
            <textarea rows="2" oninput="App._examDraft.notes=this.value">${esc(d.notes)}</textarea>
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost btn-bilingual" onclick="App.closeExam()"><span class="btn-ar">إلغاء</span><span class="btn-en">Cancel</span></button>
          <button class="btn btn-primary btn-bilingual" onclick="App.saveExam()"><span class="btn-ar">حفظ الفحص</span><span class="btn-en">Save Exam</span></button>
        </div>
      </div>`;
    ov.classList.add('open');
  },

  examInc(field, delta) {
    if (!this._examDraft) return;
    this._examDraft[field] = Math.max(0, (+this._examDraft[field] || 0) + delta);
    this._renderExamModal();
  },
  examSet(field, value) {
    if (!this._examDraft) return;
    this._examDraft[field] = value;
    this._renderExamModal();
  },
  saveExam() {
    const d = this._examDraft;
    if (!d) return;
    const pt = DB.patients.find(p => p.id === d.ptId);
    if (!pt) return;
    pt.exam = {
      decayed: +d.decayed || 0, missing: +d.missing || 0, impacted: +d.impacted || 0,
      gingivitis: d.gingivitis || 'none', calculus: !!d.calculus,
      needsOrtho: !!d.needsOrtho, needsImplant: !!d.needsImplant,
      wantsSmile: !!d.wantsSmile, wantsProsthetics: !!d.wantsProsthetics,
      notes: (d.notes || '').trim(), updatedAt: Date.now()
    };
    pt.tags = this._deriveExamTags(pt.exam);
    dbSave();
    this.closeExam();
    Toast.show(State.lang === 'en' ? '✓ Exam saved' : '✓ تم حفظ الفحص', 'success');
    if (State.currentPage === 'profile') this.render_profile();
  },
  closeExam() {
    const ov = document.getElementById('exam-modal');
    if (ov) ov.classList.remove('open');
    this._examDraft = null;
  },

  // ── AI X-ray analysis (clinic-funded via its own key) ──
  analyzePhoto(caseId, kind, photoId, ev) {
    if (ev) ev.stopPropagation();
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const cfg = (DB.meta && DB.meta.ai) || {};
    if (!cfg.enabled || !cfg.apiKey) {
      this._aiResultModal('🤖 ' + L('الذكاء غير مُفعّل', 'AI not enabled'),
        L('فعّل تحليل الأشعة وأدخل مفتاح حساب العيادة من: الإعدادات ← 🤖 الذكاء الاصطناعي. تتحمّل العيادة تكلفة الاستخدام عبر مفتاحها الخاص.',
          'Enable AI and enter the clinic API key in Settings → 🤖 AI. The clinic pays usage via its own key.'), false);
      return;
    }
    const c = DB.cases.find(x => x.id === caseId);
    if (!c) return;
    const arr = kind === 'before' ? c.photosBefore : c.photosAfter;
    const photo = (arr || []).find(p => p.id === photoId);
    if (!photo) return;
    const note = [c.treatmentType, c.notes].filter(Boolean).join(' — ');
    this._aiResultModal('🤖 ' + L('جارٍ التحليل…', 'Analyzing…'), L('يتم إرسال الصورة لمزوّد الذكاء بمفتاح العيادة…', 'Sending image to the AI provider using the clinic key…'), true);
    AIVision.analyzeDataUrl(photo.dataUrl, note)
      .then(text => this._aiResultModal('🤖 ' + L('تحليل أوّلي بالذكاء', 'Preliminary AI analysis'), text, false, true))
      .catch(err => this._aiResultModal('⚠️ ' + L('فشل التحليل', 'Analysis failed'), (err && err.message) || String(err), false));
  },
  _aiResultModal(title, bodyText, loading, isResult) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    let ov = document.getElementById('ai-modal');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'ai-modal'; ov.className = 'overlay';
      ov.addEventListener('click', e => { if (e.target === ov) ov.classList.remove('open'); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="modal modal-md">
        <div class="modal-head"><h3>${esc(title)}</h3>
          <button class="icon-btn" onclick="document.getElementById('ai-modal').classList.remove('open')">×</button></div>
        <div class="modal-body">
          ${loading
            ? `<div class="ai-loading"><div class="ai-spinner"></div><div class="muted">${esc(bodyText)}</div></div>`
            : `<div class="ai-result">${esc(bodyText).replace(/\n/g, '<br>')}</div>`}
          ${isResult ? `<div class="ai-disclaimer">⚠️ ${L('مساعدة أولية تعليمية فقط — ليست تشخيصاً طبياً. القرار النهائي والمسؤولية على الطبيب المعالج.', 'Preliminary educational assist only — not a medical diagnosis. Final decision and responsibility rest with the treating dentist.')}</div>` : ''}
        </div>
      </div>`;
    ov.classList.add('open');
  },

  profPlansHtml(pt) {
    const plans = DB.plans.filter(p => p.ptId === pt.id)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (plans.length === 0) {
      return `<div class="empty-state">${T('noPlans')}</div>
        <div class="text-center mt-3">
          <button class="btn btn-primary btn-bilingual" onclick="App.openNewPlan('${pt.id}')">
            <span class="btn-ar">خطة جديدة</span><span class="btn-en">New Plan</span>
          </button>
        </div>`;
    }
    return `
      <div class="text-end mb-3">
        <button class="btn btn-primary btn-bilingual" onclick="App.openNewPlan('${pt.id}')">
          <span class="btn-ar">خطة جديدة</span><span class="btn-en">New Plan</span>
        </button>
      </div>
      ${plans.map(p => {
        const tt = TREATMENT_TYPES.find(t => (t.id || t.key) === p.type);
        const typeName = tt ? tt[State.lang] : p.type;
        const completedSessions = (p.sessions || []).filter(s => s.done || s.completed).length;
        const totalSessions = (p.sessions || []).length || tt?.sessions || 1;
        const statusClass = p.status === 'completed' ? 'badge-success' :
                            p.status === 'cancelled' ? 'badge-error' : 'badge-info';
        return `
          <div class="plan-card">
            <div class="plan-head">
              <div>
                <div class="plan-title">${esc(typeName)}</div>
                <div class="plan-sub">${T('tooth')}: ${esc(p.tooth || (Array.isArray(p.teeth) ? p.teeth.join(', ') : '') || '—')} • ${T('cost')}: ${fmtMoney(p.totalCost)}</div>
              </div>
              <span class="badge ${statusClass}">${T('plan_' + (p.status || 'active'))}</span>
            </div>
            <div class="plan-progress">
              <div class="progress-bar"><div class="progress-fill" style="width:${(completedSessions/totalSessions*100).toFixed(0)}%"></div></div>
              <div class="progress-text">${completedSessions} / ${totalSessions} ${T('sessions')}</div>
            </div>
            ${p.notes ? `<div class="plan-notes">${esc(p.notes)}</div>` : ''}
            ${this._planHistoryHtml(p)}
            <div class="plan-actions">
              ${p.status !== 'completed' ? `
              <button class="btn btn-sm btn-primary btn-bilingual" onclick="App.openSession('${p.id}')">
                <span class="btn-ar">▶ بدء جلسة جديدة</span><span class="btn-en">▶ Start New Session</span>
              </button>` : `
              <button class="btn btn-sm btn-bilingual" onclick="App.openSession('${p.id}')">
                <span class="btn-ar">جلسة</span><span class="btn-en">Session</span>
              </button>`}
              <button class="btn btn-sm btn-bilingual" onclick="App.editPlan('${p.id}')">
                <span class="btn-ar">تعديل</span><span class="btn-en">Edit</span>
              </button>
              ${p.status !== 'completed' ? `
              <button class="btn btn-sm btn-success btn-bilingual" onclick="App.completePlan('${p.id}')">
                <span class="btn-ar">إكمال</span><span class="btn-en">Complete</span>
              </button>` : ''}
              <button class="btn btn-sm btn-danger btn-bilingual" onclick="App.deletePlan('${p.id}')">
                <span class="btn-ar">حذف</span><span class="btn-en">Delete</span>
              </button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  },

  // Completed-sessions history (dates + notes + photos) for a plan
  _planHistoryHtml(p) {
    const done = (p.sessions || [])
      .filter(s => s.done || s.completed)
      .sort((a, b) => (a.idx || 0) - (b.idx || 0));
    if (!done.length) return '';
    return `
      <div class="plan-history">
        <div class="plan-history-title">
          <span class="lang-ar">📋 الأعمال المنجزة سابقاً</span>
          <span class="lang-en">📋 Completed work history</span>
        </div>
        ${done.map((s, i) => `
          <div class="plan-history-item">
            <span class="ph-idx">${State.lang === 'en' ? 'Session' : 'جلسة'} ${(s.idx != null ? s.idx : i) + 1}</span>
            <span class="ph-date">📅 ${esc(fmtDateShort(s.date || s.completedAt))}</span>
            ${(s.note || s.notes) ? `<span class="ph-note">${esc(s.note || s.notes)}</span>` : ''}
            ${(s.photos && s.photos.length) ? `<span class="ph-photos">${s.photos.map(ph =>
              `<img src="${ph.dataUrl}" class="ph-thumb" title="${ph.kind === 'xray' ? (State.lang === 'en' ? 'X-ray' : 'أشعة') : (State.lang === 'en' ? 'Photo' : 'صورة')}" onclick="App.viewImage('${ph.dataUrl}')">`
            ).join('')}</span>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  },

  // Completed-sessions history with dates, notes, and photos/X-rays
  _planHistoryHtml(p) {
    const done = (p.sessions || []).filter(s => s.done || s.completed);
    if (!done.length) return '';
    return `
      <div class="plan-history">
        <div class="plan-history-title">
          <span class="lang-ar">📋 الأعمال المنجزة سابقاً</span>
          <span class="lang-en">📋 Completed work history</span>
        </div>
        ${done.map((s, i) => {
          const when = s.date || (s.completedAt ? fmtDateShort(s.completedAt) : '');
          const photos = (s.photos || []);
          return `
            <div class="plan-history-item">
              <div class="ph-row">
                <span class="ph-idx">${State.lang === 'en' ? 'Session' : 'جلسة'} ${(s.idx != null ? s.idx : i) + 1}</span>
                <span class="ph-date">📅 ${when ? esc(fmtDateShort(when)) : '—'}</span>
              </div>
              ${s.note ? `<div class="ph-note">${esc(s.note)}</div>` : ''}
              ${photos.length ? `<div class="ph-photos">${photos.map(ph =>
                `<img class="ph-thumb" src="${ph.dataUrl}" title="${ph.kind === 'xray' ? (State.lang === 'en' ? 'X-ray' : 'أشعة') : (State.lang === 'en' ? 'Photo' : 'صورة')}" onclick="App.viewImage('${ph.dataUrl}')">`
              ).join('')}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  profApptsHtml(pt) {
    const list = DB.appointments.filter(a => a.ptId === pt.id)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return `
      <div class="text-end mb-3">
        <button class="btn btn-primary btn-bilingual" onclick="App.openAddApptForPatient('${pt.id}')">
          <span class="btn-ar">موعد جديد</span><span class="btn-en">New Appointment</span>
        </button>
      </div>
      ${list.length === 0 ? `<div class="empty-state">${T('noAppts')}</div>` :
      list.map(a => `
        <div class="appt-card">
          <div class="appt-time">${esc(fmtDateShort(a.date))}<br><small>${esc(a.time || '')}</small></div>
          <div class="appt-info">
            <div class="appt-pt">${esc(a.purpose || a.note || T('visit'))}</div>
            <div class="appt-note">${esc(a.note || '')}</div>
          </div>
          <span class="badge ${App.apptStatusClass(a.status)}">${T('st_' + (a.status || 'scheduled'))}</span>
          <button class="icon-btn" onclick="App.openEditAppt('${a.id}')">✎</button>
        </div>
      `).join('')}
    `;
  },

  profRxHtml(pt) {
    const list = DB.prescriptions.filter(r => r.ptId === pt.id)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return `
      <div class="text-end mb-3">
        <button class="btn btn-primary btn-bilingual" onclick="App.openNewRx('${pt.id}')">
          <span class="btn-ar">وصفة جديدة</span><span class="btn-en">New Rx</span>
        </button>
      </div>
      ${list.length === 0 ? `<div class="empty-state">${T('noRx')}</div>` :
      list.map(r => `
        <div class="rx-card">
          <div class="rx-head">
            <b>${esc(fmtDate(r.date))}</b>
            <button class="btn btn-sm btn-bilingual" onclick="App.printRx('${r.id}')">
              <span class="btn-ar">طباعة</span><span class="btn-en">Print</span>
            </button>
          </div>
          <div class="rx-meds">
            ${(r.meds || []).map(m => `<div class="rx-med">• ${esc(m.name)} — ${esc(m.dose || '')} ${esc(m.duration || '')}</div>`).join('')}
          </div>
          ${r.notes ? `<div class="rx-notes">${esc(r.notes)}</div>` : ''}
          <div class="text-end">
            <button class="btn btn-sm btn-danger btn-bilingual" onclick="App.deleteRx('${r.id}')">
              <span class="btn-ar">حذف</span><span class="btn-en">Delete</span>
            </button>
          </div>
        </div>
      `).join('')}
    `;
  },

  profPaysHtml(pt) {
    const list = DB.payments.filter(p => p.ptId === pt.id)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const total = list.reduce((s, p) => s + (+p.amount || 0), 0);
    const debt = this.patientDebt(pt.id);
    return `
      <div class="mini-stats-row">
        <div class="mini-stat success"><span>${T('totalPaid')}</span><b>${fmtMoney(total)}</b></div>
        <div class="mini-stat warn"><span>${T('balance')}</span><b>${fmtMoney(debt)}</b></div>
      </div>
      <div class="text-end mb-3 mt-3">
        <button class="btn btn-primary btn-bilingual" onclick="App.openAddPayment('${pt.id}')">
          <span class="btn-ar">دفعة جديدة</span><span class="btn-en">New Payment</span>
        </button>
      </div>
      ${list.length === 0 ? `<div class="empty-state">${T('noPayments')}</div>` : `
      <table class="data-table">
        <thead><tr><th>${T('date')}</th><th>${T('amount')}</th><th>${T('method')}</th><th>${T('notes')}</th><th></th></tr></thead>
        <tbody>
          ${list.map(p => `
            <tr>
              <td>${esc(fmtDateShort(p.date))}</td>
              <td><b>${fmtMoney(p.amount)}</b></td>
              <td>${esc(T('pm_' + (p.method || 'cash')))}</td>
              <td>${esc(p.notes || p.note || '')}</td>
              <td><button class="icon-btn danger" onclick="App.deletePayment('${p.id}')">×</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>`}
    `;
  },

  // ─── Tooth chart (anatomical SVG odontogram) ──────────────
  _toothStates() { return ['healthy', 'decay', 'filling', 'rct', 'crown', 'missing']; },
  _toothStateLabel(s) {
    return T({ healthy: 't_healthy', decay: 't_decay', filling: 't_filling', rct: 't_rct', crown: 't_crown', missing: 't_missing' }[s] || 't_healthy');
  },
  // Anatomical SVG for one tooth — molars get two roots, anteriors one.
  toothSVG(num) {
    const d = num % 10;                         // 1..8 within quadrant
    const isMolar = d >= 6;
    if (isMolar) {
      return `<svg class="tooth-svg" viewBox="0 0 44 60" aria-hidden="true">
        <path class="root" d="M12 35 C10 46 12 56 15 57 C18 56 18 46 18 36 Z"/>
        <path class="root" d="M26 36 C26 46 26 56 29 57 C32 56 34 46 32 35 Z"/>
        <path class="crown" d="M6 7 C6 2 12 2 22 2 C32 2 38 2 38 7 L38 27 C38 34 32 37 22 37 C12 37 6 34 6 27 Z"/>
        <line class="groove" x1="22" y1="6" x2="22" y2="33"/>
        <path class="caries" d="M16 14 a4 4 0 1 0 .1 0 Z"/>
        <path class="xmark" d="M10 8 L34 32 M34 8 L10 32"/>
      </svg>`;
    }
    const narrow = (d <= 2);                      // incisors narrower
    const x = narrow ? 8 : 5;
    return `<svg class="tooth-svg" viewBox="0 0 36 60" aria-hidden="true">
      <path class="root" d="M12 37 C11 48 14 57 18 58 C22 57 25 48 24 37 Z"/>
      <path class="crown" d="M${x} 7 C${x} 2 12 2 18 2 C24 2 ${36 - x} 2 ${36 - x} 7 L31 30 C31 36 26 38 18 38 C10 38 5 36 5 30 Z"/>
      <path class="caries" d="M14 16 a3.5 3.5 0 1 0 .1 0 Z"/>
      <path class="xmark" d="M8 8 L28 32 M28 8 L8 32"/>
    </svg>`;
  },
  profChartHtml(pt) {
    // FDI permanent teeth
    const upperR = [18, 17, 16, 15, 14, 13, 12, 11];
    const upperL = [21, 22, 23, 24, 25, 26, 27, 28];
    const lowerR = [48, 47, 46, 45, 44, 43, 42, 41];
    const lowerL = [31, 32, 33, 34, 35, 36, 37, 38];
    const chart = pt.chart || {};
    const renderTooth = (n) => {
      const state = chart[n] || 'healthy';
      const sel = (State.selectedTooth === n) ? ' selected' : '';
      return `<div class="tooth-cell t-${state}${sel}" role="button" tabindex="0"
        aria-label="${T('tooth')} ${n} — ${this._toothStateLabel(state)}"
        onclick="App.openToothCard('${pt.id}', ${n}, event)"
        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();App.openToothCard('${pt.id}', ${n}, event);}"
        title="${n} · ${this._toothStateLabel(state)}">
        ${this.toothSVG(n)}<span class="tooth-num">${n}</span>
      </div>`;
    };
    const legend = this._toothStates().map(s =>
      `<span class="legend-item t-${s}"><i></i> ${this._toothStateLabel(s)}</span>`).join('');
    return `
      <div class="dental-chart">
        <div class="chart-arch upper">
          <div class="chart-row">${upperR.map(renderTooth).join('')}<span class="arch-mid"></span>${upperL.map(renderTooth).join('')}</div>
        </div>
        <div class="chart-arch lower">
          <div class="chart-row">${lowerR.map(renderTooth).join('')}<span class="arch-mid"></span>${lowerL.map(renderTooth).join('')}</div>
        </div>
      </div>
      <div class="chart-legend">${legend}</div>
      <div class="text-center mt-3 muted">${T('chartHint')}</div>
    `;
  },

  // Treatment-detail popover when a tooth is tapped (inspired by easy.clinic cards)
  openToothCard(ptId, num, ev) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    if (ev) ev.stopPropagation();
    const pt = DB.patients.find(p => p.id === ptId);
    if (!pt) return;
    State.selectedTooth = num;
    this.closeToothCard();
    const state = (pt.chart || {})[num] || 'healthy';
    const note = (pt.chartNotes || {})[num] || '';
    const card = document.createElement('div');
    card.className = 'tooth-pop';
    card.id = 'tooth-pop';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', L('السن', 'Tooth') + ' ' + num);
    card.onclick = (e) => e.stopPropagation();
    card.innerHTML = `
      <div class="tooth-pop-head">
        <span>${L('السن', 'Tooth')} <b>${num}</b></span>
        <button class="tooth-pop-x" onclick="App.closeToothCard()">×</button>
      </div>
      <div class="tooth-pop-states">
        ${this._toothStates().map(s => `
          <button class="tp-state t-${s}${s === state ? ' on' : ''}" onclick="App.setToothState('${ptId}', ${num}, '${s}')">
            <i></i><span>${this._toothStateLabel(s)}</span>
          </button>`).join('')}
      </div>
      <label class="tooth-pop-label">${L('ملاحظة العلاج', 'Treatment note')}</label>
      <textarea class="tooth-pop-note form-control" rows="2"
        onchange="App.setToothNote('${ptId}', ${num}, this.value)"
        placeholder="${L('مثال: حشوة كومبوزيت سطح O', 'e.g. Composite filling, occlusal')}">${esc(note)}</textarea>
    `;
    document.body.appendChild(card);
    // position near the tapped tooth, kept inside the viewport
    const cell = ev && ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : null;
    const cw = 260, ch = card.offsetHeight || 230;
    let left = cell ? cell.left + cell.width / 2 - cw / 2 : (window.innerWidth - cw) / 2;
    let top = cell ? cell.bottom + 8 : 120;
    left = Math.max(10, Math.min(left, window.innerWidth - cw - 10));
    if (top + ch > window.innerHeight - 10 && cell) top = cell.top - ch - 8;
    card.style.left = left + 'px';
    card.style.top = Math.max(10, top) + 'px';
    const firstBtn = card.querySelector('.tp-state.on') || card.querySelector('.tp-state');
    if (firstBtn) firstBtn.focus();
    this._toothCardOutside = () => this.closeToothCard();
    this._toothCardEsc = (e) => { if (e.key === 'Escape') this.closeToothCard(); };
    document.addEventListener('keydown', this._toothCardEsc);
    setTimeout(() => { if (this._toothCardOutside) document.addEventListener('click', this._toothCardOutside, { once: true }); }, 0);
  },
  closeToothCard() {
    const c = document.getElementById('tooth-pop');
    if (c) c.remove();
    if (this._toothCardEsc) { document.removeEventListener('keydown', this._toothCardEsc); this._toothCardEsc = null; }
    if (this._toothCardOutside) { document.removeEventListener('click', this._toothCardOutside); this._toothCardOutside = null; }
  },
  setToothState(ptId, num, state) {
    const pt = DB.patients.find(p => p.id === ptId);
    if (!pt) return;
    pt.chart = pt.chart || {};
    if (state === 'healthy') delete pt.chart[num]; else pt.chart[num] = state;
    dbSave();
    State.selectedTooth = num;
    this.render_profile();
    this.closeToothCard();
  },
  setToothNote(ptId, num, val) {
    const pt = DB.patients.find(p => p.id === ptId);
    if (!pt) return;
    pt.chartNotes = pt.chartNotes || {};
    const v = (val || '').trim();
    if (v) pt.chartNotes[num] = v; else delete pt.chartNotes[num];
    dbSave();
  },

  toggleTooth(ptId, num) {
    const pt = DB.patients.find(p => p.id === ptId);
    if (!pt) return;
    pt.chart = pt.chart || {};
    const states = ['healthy', 'decay', 'filling', 'rct', 'crown', 'missing'];
    const cur = pt.chart[num] || 'healthy';
    const idx = states.indexOf(cur);
    pt.chart[num] = states[(idx + 1) % states.length];
    dbSave();
    this.render_profile();
  },

  // ─── APPOINTMENTS ─────────────────────────────────────────
  render_appointments() {
    document.getElementById('appt-date').value = State.apptDate || todayStr();
    this.renderApptsList();
  },
  setApptDate(v) { State.apptDate = v; State.apptUpcoming = false; this._syncUpcomingBtn(); this.renderApptsList(); },
  setApptStatus(s) {
    State.apptStatusFilter = s;
    document.querySelectorAll('#pg-appointments .chip').forEach(c => {
      c.classList.toggle('active', c.dataset.status === s);
    });
    this.renderApptsList();
  },
  toggleUpcoming() {
    State.apptUpcoming = !State.apptUpcoming;
    this._syncUpcomingBtn();
    this.renderApptsList();
  },
  _syncUpcomingBtn() {
    const b = document.getElementById('appt-upcoming-btn');
    if (b) b.classList.toggle('active', !!State.apptUpcoming);
  },
  renderApptsList() {
    const date = State.apptDate || todayStr();
    const status = State.apptStatusFilter || 'all';
    const upcoming = !!State.apptUpcoming;
    const today = todayStr();
    let list;
    if (upcoming) {
      // All future (today onward) appointments, soonest first
      list = DB.appointments.filter(a => (a.date || '') >= today);
      if (status !== 'all') list = list.filter(a => a.status === status);
      list.sort((a, b) => (a.date + ' ' + (a.time || '')).localeCompare(b.date + ' ' + (b.time || '')));
    } else {
      list = DB.appointments.filter(a => a.date === date);
      if (status !== 'all') list = list.filter(a => a.status === status);
      list.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    }
    const el = document.getElementById('appts-list');
    if (list.length === 0) {
      el.innerHTML = `<div class="empty-state">${upcoming ? (State.lang === 'en' ? 'No upcoming appointments' : 'لا مواعيد قادمة') : T('noApptsThisDay')}</div>`;
      return;
    }
    el.innerHTML = list.map(a => {
      const pt = DB.patients.find(p => p.id === a.ptId);
      return `
        <div class="appt-card">
          <div class="appt-time">${upcoming ? esc(fmtDateShort(a.date)) + '<br>' : ''}<small>${esc(a.time || '--:--')}</small></div>
          <div class="appt-info" onclick="App.openProfile('${a.ptId}')">
            <div class="appt-pt">${esc(pt ? pt.name : T('unknownPatient'))}</div>
            <div class="appt-note">${esc(a.purpose || a.note || '')}</div>
          </div>
          <span class="badge ${App.apptStatusClass(a.status)}">${T('st_' + (a.status || 'scheduled'))}</span>
          <div class="appt-actions">
            <button class="icon-btn" onclick="App.markAppt('${a.id}','completed')" title="${T('markCompleted')}">✓</button>
            <button class="icon-btn" onclick="App.markAppt('${a.id}','cancelled')" title="${T('cancel')}">×</button>
            <button class="icon-btn" onclick="App.openEditAppt('${a.id}')">✎</button>
          </div>
        </div>
      `;
    }).join('');
  },

  markAppt(id, status) {
    const a = DB.appointments.find(x => x.id === id);
    if (!a) return;
    snapshotForUndo(State.lang === 'en' ? 'Status change' : 'تغيير الحالة');
    a.status = status;
    a.updatedAt = Date.now();
    dbSave();
    Toast.show(T('updated'), 'success');
    this.renderApptsList();
  },

  // ─── FINISH APPT FLOW (with reason + financial decision) ──
  openFinishAppt(apptId) {
    const a = DB.appointments.find(x => x.id === apptId);
    if (!a) return;
    const pt = DB.patients.find(p => p.id === a.ptId);
    State.finishApptId = apptId;
    State.finishReason = 'completed';
    State.finishDebtDecision = 'keep';
    State.finishAmountPaid = 0;
    this._renderFinishApptModal(a, pt);
    this.openModal('mo-finish-appt');
  },

  _renderFinishApptModal(a, pt) {
    const body = document.getElementById('finish-appt-body');
    if (!body) return;
    // Find related active plans for this patient
    const activePlans = DB.plans.filter(p => p.ptId === a.ptId && p.status === 'active');
    let totalDebt = 0;
    activePlans.forEach(p => {
      const total = +p.totalCost || 0;
      const paid = DB.payments.filter(pay => pay.planId === p.id).reduce((s, x) => s + (+x.amount || 0), 0);
      totalDebt += Math.max(0, total - paid);
    });

    const reasonChips = [
      { id: 'completed', ar: '✅ اكتملت', en: '✅ Completed' },
      { id: 'partial',   ar: '⏸ مكتملة جزئياً', en: '⏸ Partial' },
      { id: 'left',      ar: '🚪 المريض غادر', en: '🚪 Patient left' },
      { id: 'medical',   ar: '⚠️ مشكلة طبية', en: '⚠️ Medical issue' },
      { id: 'noshow',    ar: '👻 لم يحضر', en: '👻 No-show' },
      { id: 'other',     ar: '📝 أخرى', en: '📝 Other' },
    ];

    body.innerHTML = `
      <div class="qf-pt-pill">
        <div class="qf-pt-avatar">${esc(initials(pt ? pt.name : '?'))}</div>
        <div><b>${esc(pt ? pt.name : T('unknownPatient'))}</b>
          <div class="muted" style="font-size:11.5px">${esc(a.time || '')} · ${esc(a.note || a.purpose || '')}</div>
        </div>
      </div>

      <div class="qf-section-title">
        <span class="lang-ar">سبب الإنهاء</span><span class="lang-en">Finish Reason</span>
      </div>
      <div class="finish-reason-grid">
        ${reasonChips.map(r => `
          <button class="finish-reason-chip ${State.finishReason === r.id ? 'active' : ''}"
                  onclick="App.setFinishReason('${r.id}')">
            <span class="lang-ar">${r.ar}</span><span class="lang-en">${r.en}</span>
          </button>
        `).join('')}
      </div>

      ${totalDebt > 0 ? `
        <div class="qf-section-title">
          <span class="lang-ar">💰 المبلغ المتبقي (${fmtMoney(totalDebt)})</span>
          <span class="lang-en">💰 Outstanding (${fmtMoney(totalDebt)})</span>
        </div>
        <div class="finish-debt-row">
          <button class="finish-debt-chip ${State.finishDebtDecision === 'keep' ? 'active' : ''}"
                  onclick="App.setFinishDebt('keep')">
            <span class="lang-ar">📌 يبقى ديناً</span><span class="lang-en">📌 Keep as debt</span>
          </button>
          <button class="finish-debt-chip ${State.finishDebtDecision === 'paynow' ? 'active' : ''}"
                  onclick="App.setFinishDebt('paynow')">
            <span class="lang-ar">💵 سيُدفع الآن</span><span class="lang-en">💵 Pay now</span>
          </button>
          <button class="finish-debt-chip ${State.finishDebtDecision === 'waive' ? 'active' : ''}"
                  onclick="App.setFinishDebt('waive')">
            <span class="lang-ar">🎁 تنازل/خصم</span><span class="lang-en">🎁 Waive/discount</span>
          </button>
          <button class="finish-debt-chip ${State.finishDebtDecision === 'later' ? 'active' : ''}"
                  onclick="App.setFinishDebt('later')">
            <span class="lang-ar">⏰ يُسدد لاحقاً</span><span class="lang-en">⏰ Pay later</span>
          </button>
        </div>
        ${State.finishDebtDecision === 'paynow' ? `
          <div class="qf-amt-display">${fmtMoney(State.finishAmountPaid || 0)}</div>
          <div class="qf-amt-chips">
            ${[5000, 10000, 25000, 50000, 100000, 250000, 500000, totalDebt].map(amt => `
              <button class="qf-amt-chip plus" onclick="App.adjustFinishAmount(${amt})">${amt === totalDebt ? (State.lang === 'en' ? 'Full' : 'الكامل') : '+' + (amt/1000) + 'k'}</button>
            `).join('')}
          </div>
          <button class="qf-amt-chip clear" onclick="App.adjustFinishAmount('CLEAR')" style="width:100%;margin-top:4px">↺</button>
        ` : ''}
      ` : `
        <div class="qf-empty">
          <span class="lang-ar">✓ لا يوجد دين متبقٍ</span>
          <span class="lang-en">✓ No outstanding debt</span>
        </div>
      `}

      <div class="qf-section-title">
        <span class="lang-ar">📝 ملاحظة (اختياري)</span><span class="lang-en">📝 Note (optional)</span>
      </div>
      <textarea class="qf-note-input" rows="2" id="finish-note"
                placeholder="${State.lang === 'en' ? 'Any note about this finish…' : 'أي ملاحظة عن الإنهاء…'}"></textarea>
    `;
  },

  setFinishReason(id) {
    State.finishReason = id;
    const a = DB.appointments.find(x => x.id === State.finishApptId);
    const pt = a ? DB.patients.find(p => p.id === a.ptId) : null;
    this._renderFinishApptModal(a, pt);
  },

  setFinishDebt(decision) {
    State.finishDebtDecision = decision;
    if (decision !== 'paynow') State.finishAmountPaid = 0;
    const a = DB.appointments.find(x => x.id === State.finishApptId);
    const pt = a ? DB.patients.find(p => p.id === a.ptId) : null;
    this._renderFinishApptModal(a, pt);
  },

  adjustFinishAmount(amt) {
    if (amt === 'CLEAR') State.finishAmountPaid = 0;
    else State.finishAmountPaid = Math.max(0, (+State.finishAmountPaid || 0) + (+amt || 0));
    const a = DB.appointments.find(x => x.id === State.finishApptId);
    const pt = a ? DB.patients.find(p => p.id === a.ptId) : null;
    this._renderFinishApptModal(a, pt);
  },

  confirmFinishAppt() {
    const a = DB.appointments.find(x => x.id === State.finishApptId);
    if (!a) return;
    snapshotForUndo(State.lang === 'en' ? 'Finish session' : 'إنهاء جلسة');
    const reason = State.finishReason || 'completed';
    const noteEl = document.getElementById('finish-note');
    const note = noteEl ? noteEl.value.trim() : '';

    // Mark appointment
    a.status = (reason === 'completed') ? 'completed'
              : (reason === 'noshow') ? 'cancelled'
              : 'completed'; // partial/left/medical/other → still mark completed but with reason
    a.finishReason = reason;
    a.finishNote = note;
    a.completedAt = Date.now();
    a.updatedAt = Date.now();

    // Handle financial decision
    const debtDecision = State.finishDebtDecision || 'keep';
    if (debtDecision === 'paynow' && State.finishAmountPaid > 0) {
      // Add a payment record (not tied to specific plan; let allocation be implicit)
      const activePlans = DB.plans.filter(p => p.ptId === a.ptId && p.status === 'active');
      // Allocate to oldest active plan first
      const targetPlan = activePlans.sort((x, y) => (x.createdAt || 0) - (y.createdAt || 0))[0];
      DB.payments.push({
        id: uid('pay_'),
        ptId: a.ptId, amount: State.finishAmountPaid, date: todayStr(),
        method: 'cash', notes: note || (State.lang === 'en' ? 'Finish payment' : 'دفعة الإنهاء'),
        planId: targetPlan ? targetPlan.id : null, createdAt: Date.now()
      });
    } else if (debtDecision === 'waive') {
      // Add a discount entry on each active plan to zero out debt
      const activePlans = DB.plans.filter(p => p.ptId === a.ptId && p.status === 'active');
      activePlans.forEach(p => {
        const total = +p.totalCost || 0;
        const paid = DB.payments.filter(pay => pay.planId === p.id).reduce((s, x) => s + (+x.amount || 0), 0);
        const debt = total - paid;
        if (debt > 0) {
          // Lower total cost to match paid (effectively waiving)
          p.totalCost = paid;
          p.discounts = (p.discounts || []);
          p.discounts.push({
            amount: debt, reason: 'waive at finish', at: Date.now()
          });
          // Mark plan completed
          p.status = 'completed';
          p.completedAt = Date.now();
        }
      });
    }
    // 'keep' and 'later' decisions: don't modify financials

    dbSave();
    this.closeModal('mo-finish-appt');
    Toast.show(State.lang === 'en' ? '✓ Session finished' : '✓ تم إنهاء الجلسة', 'success');
    this.renderCurrent();
  },

  revertAppt(apptId) {
    const a = DB.appointments.find(x => x.id === apptId);
    if (!a) return;
    if (!confirm(State.lang === 'en'
      ? 'Revert this appointment to scheduled? Note: payments and plan changes are NOT auto-reverted.'
      : 'إعادة الموعد إلى مجدول؟ ملاحظة: الدفعات وتغييرات الخطة لا تُلغى تلقائياً.')) return;
    snapshotForUndo(State.lang === 'en' ? 'Revert appointment' : 'تراجع موعد');
    a.status = 'scheduled';
    delete a.finishReason;
    delete a.finishNote;
    delete a.completedAt;
    a.updatedAt = Date.now();
    dbSave();
    Toast.show(State.lang === 'en' ? '↶ Reverted to scheduled' : '↶ تم الإرجاع إلى مجدول', 'success');
    this.renderCurrent();
  },

  // Universal undo
  doUndo() {
    if (window.UndoStack) UndoStack.undo();
  },

  // ─── Active Sessions Bar ──────────────────────────────────
  renderActiveSessionsBar() {
    let bar = document.getElementById('active-sessions-bar');
    const sessions = ActiveSessions.activeOnly().filter(s => s.status === 'parked');
    if (!sessions.length) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'active-sessions-bar';
      bar.className = 'active-sessions-bar';
      // Insert at top of .content
      const content = document.querySelector('.content');
      if (content) content.insertBefore(bar, content.firstChild);
    }
    bar.innerHTML = `
      <div class="asb-label">
        <span class="lang-ar">⏸ جلسات متوقفة</span>
        <span class="lang-en">⏸ Parked sessions</span>
        <span class="asb-count">${sessions.length}</span>
      </div>
      <div class="asb-list">
        ${sessions.map(s => {
          const elapsed = Math.round((Date.now() - (s.parkedAt || s.startedAt)) / 60000);
          return `
            <button class="asb-pill" onclick="QF.resumeSession('${s.id}')">
              <div class="asb-avatar">${esc(initials(s.ptName))}</div>
              <div class="asb-info">
                <b>${esc(s.ptName)}</b>
                <div class="asb-elapsed">${elapsed} ${State.lang === 'en' ? 'min ago' : 'دقيقة'}</div>
              </div>
              <span class="asb-resume">▶</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  },

  // ─── STAFF ────────────────────────────────────────────────
  render_staff() {
    const el = document.getElementById('staff-list');
    if (DB.staff.length === 0) {
      el.innerHTML = `<div class="empty-state">${T('noStaff')}</div>`;
      return;
    }
    el.innerHTML = `
      <table class="data-table">
        <thead><tr>
          <th>${T('name')}</th><th>${T('role')}</th><th>${T('phone')}</th><th>${T('commissionPct')}</th><th></th>
        </tr></thead>
        <tbody>
          ${DB.staff.map(s => `
            <tr>
              <td><b>${esc(s.name)}</b></td>
              <td><span class="badge badge-info">${T('role_' + s.role)}</span></td>
              <td>${esc(s.phone || '—')}</td>
              <td>${s.commissionPct ? s.commissionPct + '%' : '—'}</td>
              <td>
                <button class="icon-btn" onclick="App.openEditStaff('${s.id}')">✎</button>
                ${s.role !== 'owner' ? `<button class="icon-btn danger" onclick="App.deleteStaff('${s.id}')">×</button>` : ''}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  },

  // ─── FINANCE ──────────────────────────────────────────────
  render_finance() {
    if (State.user.role !== 'owner') {
      document.getElementById('fin-body').innerHTML =
        `<div class="empty-state">${T('ownerOnly')}</div>`;
      return;
    }
    document.querySelectorAll('#pg-finance .tab-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.tab === State.finTab));
    const tab = State.finTab || 'payments';
    if (tab === 'payments') this.renderFinPayments();
    else if (tab === 'expenses') this.renderFinExpenses();
    else if (tab === 'debtors') this.renderFinDebtors();
    else if (tab === 'commissions') this.renderFinCommissions();
    else if (tab === 'settlement') this.renderFinSettlement();
  },
  finTab(t) { State.finTab = t; this.render_finance(); },

  // ─── STAFF SETTLEMENT (manager-run accounts) ──────────────
  // Gross revenue collected for a doctor's plans since their last settlement.
  // Timestamp for a payment: prefer createdAt, fall back to its date (older records)
  _paymentTs(p) {
    if (p && p.createdAt) return p.createdAt;
    if (p && p.date) { const t = Date.parse(p.date); if (!isNaN(t)) return t; }
    return 0;
  },
  doctorGrossSince(doctorId, sinceTs) {
    const planIds = new Set(DB.plans.filter(p => p.doctorId === doctorId).map(p => p.id));
    return DB.payments
      .filter(p => planIds.has(p.planId) && this._paymentTs(p) > (sinceTs || 0))
      .reduce((s, p) => s + (+p.amount || 0), 0);
  },
  doctorLastSettledAt(doctorId) {
    const base = (DB.meta && DB.meta.accountsBaselineAt) || 0;
    const list = (DB.settlements || []).filter(s => s.doctorId === doctorId);
    const mx = list.length ? Math.max(...list.map(s => s.at || 0)) : 0;
    return Math.max(base, mx);
  },
  renderFinSettlement() {
    const doctors = DB.staff.filter(s => s.role === 'doctor');
    const rows = doctors.map(d => {
      const since = this.doctorLastSettledAt(d.id);
      const gross = this.doctorGrossSince(d.id, since);
      const pct = +d.commissionPct || 0;
      const doctorShare = Math.round(gross * pct / 100);
      const clinicShare = gross - doctorShare;
      return { d, since, gross, pct, doctorShare, clinicShare };
    });
    const history = [...(DB.settlements || [])].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 30);
    const archives = [...(DB.archives || [])].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 20);
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    document.getElementById('fin-body').innerHTML = `
      <div class="settle-toolbar">
        <div class="settle-intro muted">${L(
          'يعرض واردات كل طبيب منذ آخر تصفية. عند التصفية: تأخذ العيادة نسبتها (أو يُعطى الطبيب حقّه)، ويُصفَّر الحساب ويُسجَّل في سجل التدقيق.',
          'Shows each doctor\'s collected revenue since last settlement. On settle, shares are split, the account is zeroed, and logged to the audit trail.'
        )}</div>
        <button class="btn btn-sm btn-danger" onclick="App.archiveAndZeroAccounts()">
          📦 ${L('أرشفة وتصفير الحسابات', 'Archive & Zero accounts')}
        </button>
      </div>
      <table class="data-table settle-table">
        <thead><tr>
          <th>${L('الطبيب', 'Doctor')}</th>
          <th>${L('النسبة', 'Rate')}</th>
          <th>${L('الواردات منذ آخر تصفية', 'Revenue since last')}</th>
          <th>${L('حصة الطبيب', 'Doctor share')}</th>
          <th>${L('حصة العيادة', 'Clinic share')}</th>
          <th></th>
        </tr></thead>
        <tbody>
          ${rows.map(r => `
            <tr>
              <td><b>${esc(r.d.name)}</b><div class="muted" style="font-size:10.5px">${r.since ? L('آخر تصفية: ', 'Last: ') + fmtDateShort(r.since) : L('لم تُصفَّ بعد', 'Never settled')}</div></td>
              <td>${r.pct}%</td>
              <td><b>${fmtMoney(r.gross)}</b></td>
              <td class="text-success">${fmtMoney(r.doctorShare)}</td>
              <td class="text-brass">${fmtMoney(r.clinicShare)}</td>
              <td>
                <button class="btn btn-sm btn-primary" ${r.gross <= 0 ? 'disabled' : ''} onclick="App.openSettleDoctor('${r.d.id}')">
                  ${L('تصفية', 'Settle')}
                </button>
              </td>
            </tr>
          `).join('')}
          ${rows.length === 0 ? `<tr><td colspan="6" class="muted text-center">${L('لا يوجد أطباء', 'No doctors')}</td></tr>` : ''}
        </tbody>
      </table>

      <div class="settings-title mt-4">${L('سجل التصفيات', 'Settlement history')}</div>
      ${history.length === 0 ? `<div class="empty-state">${L('لا توجد تصفيات بعد', 'No settlements yet')}</div>` : `
      <table class="data-table">
        <thead><tr>
          <th>${L('التاريخ', 'Date')}</th><th>${L('الطبيب', 'Doctor')}</th>
          <th>${L('الواردات', 'Gross')}</th><th>${L('للطبيب', 'Doctor')}</th><th>${L('للعيادة', 'Clinic')}</th>
          <th>${L('الوضع', 'Mode')}</th><th></th>
        </tr></thead>
        <tbody>
          ${history.map(s => `
            <tr ${s.corrected ? 'class="settle-corrected"' : ''}>
              <td>${fmtDateShort(s.at)}</td>
              <td>${esc(s.doctorName)}</td>
              <td>${fmtMoney(s.gross)}</td>
              <td class="text-success">${fmtMoney(s.doctorShare)}</td>
              <td class="text-brass">${fmtMoney(s.clinicShare)}</td>
              <td>${s.mode === 'doctor_holds' ? L('المال لدى الطبيب', 'Doctor holds') : L('المال لدى العيادة', 'Clinic holds')}</td>
              <td><button class="icon-btn" title="${L('تعديل بسبب', 'Correct with reason')}" onclick="App.correctSettlement('${s.id}')">✎</button></td>
            </tr>
            ${s.note ? `<tr><td colspan="7" class="muted" style="font-size:11px">📝 ${esc(s.note)}</td></tr>` : ''}
          `).join('')}
        </tbody>
      </table>`}

      <div class="settings-title mt-4">📦 ${L('الأرشيف', 'Archives')}</div>
      ${archives.length === 0 ? `<div class="empty-state">${L('لا يوجد أرشيف', 'No archives')}</div>` : `
      <table class="data-table">
        <thead><tr>
          <th>${L('التاريخ', 'Date')}</th><th>${L('بواسطة', 'By')}</th>
          <th>${L('إجمالي مُصفّى', 'Settled')}</th><th>${L('متبقٍّ وقت الأرشفة', 'Outstanding')}</th>
          <th>${L('السبب', 'Reason')}</th>
        </tr></thead>
        <tbody>
          ${archives.map(a => `<tr>
            <td>${fmtDateShort(a.at)}</td>
            <td>${esc(a.by || '—')}</td>
            <td>${fmtMoney((a.totals && a.totals.settledGross) || 0)}</td>
            <td>${fmtMoney((a.totals && a.totals.outstandingGross) || 0)}</td>
            <td class="muted" style="font-size:11.5px">${esc(a.reason || '')}</td>
          </tr>`).join('')}
        </tbody>
      </table>`}
    `;
  },

  archiveAndZeroAccounts() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const warn = L(
      '⚠️ تحذير: سيتم أرشفة كل الحسابات الحالية (التصفيات والأرصدة المتبقية) ثم تصفير أرصدة جميع الأطباء ليبدأوا من الصفر. تُحفظ نسخة في الأرشيف ولا تُحذف. هل تريد المتابعة؟',
      '⚠️ Warning: this archives all current accounts (settlements + outstanding balances) then zeros every doctor\'s balance. A copy is kept in Archives. Continue?'
    );
    if (!window.confirm(warn)) return;
    const reason = window.prompt(L('سبب الأرشفة والتصفير (إلزامي — يُسجَّل في سجل التدقيق)', 'Reason for archive & zero (required — logged to audit)'), '');
    if (!reason || !reason.trim()) { Toast.show(L('السبب إلزامي', 'Reason is required'), 'warn'); return; }
    snapshotForUndo(L('أرشفة وتصفير الحسابات', 'Archive & zero accounts'));

    const doctors = DB.staff.filter(s => s.role === 'doctor');
    const outstanding = doctors.map(d => {
      const since = this.doctorLastSettledAt(d.id);
      const gross = this.doctorGrossSince(d.id, since);
      const pct = +d.commissionPct || 0;
      const doctorShare = Math.round(gross * pct / 100);
      return { doctorId: d.id, name: d.name, gross, pct, doctorShare, clinicShare: gross - doctorShare };
    });
    const archive = {
      id: uid('arch_'),
      at: Date.now(),
      by: (State.user && State.user.name) || '—',
      reason: reason.trim(),
      settlements: JSON.parse(JSON.stringify(DB.settlements || [])),
      outstanding,
      totals: {
        settledGross: (DB.settlements || []).reduce((s, x) => s + (+x.gross || 0), 0),
        outstandingGross: outstanding.reduce((s, x) => s + x.gross, 0),
      }
    };
    DB.archives = DB.archives || [];
    DB.archives.push(archive);

    // Zero everything: move settlements into the archive and set a new baseline
    DB.settlements = [];
    DB.meta = DB.meta || {};
    DB.meta.accountsBaselineAt = Date.now();

    Audit.log('archive-zero', 'accounts', archive.id, null, null, archive.totals, reason.trim());
    dbSave();
    Toast.show(L('✓ تمت الأرشفة وتصفير جميع الحسابات', '✓ Archived & all accounts zeroed'), 'success');
    this.renderFinSettlement();
  },

  openSettleDoctor(doctorId) {
    const d = DB.staff.find(s => s.id === doctorId);
    if (!d) return;
    const since = this.doctorLastSettledAt(doctorId);
    const gross = this.doctorGrossSince(doctorId, since);
    if (gross <= 0) { Toast.show(State.lang === 'en' ? 'Nothing to settle' : 'لا يوجد رصيد للتصفية', 'warn'); return; }
    const pct = +d.commissionPct || 0;
    const doctorShare = Math.round(gross * pct / 100);
    const clinicShare = gross - doctorShare;
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const msg = `${L('تصفية حساب', 'Settle')} ${d.name}\n` +
      `${L('الواردات', 'Revenue')}: ${fmtMoney(gross)}\n` +
      `${L('حصة الطبيب', 'Doctor')} (${pct}%): ${fmtMoney(doctorShare)}\n` +
      `${L('حصة العيادة', 'Clinic')}: ${fmtMoney(clinicShare)}\n\n` +
      `${L('هل المال حالياً لدى الطبيب؟ (موافق = نعم، يدفع للعيادة حصتها) — (إلغاء = المال لدى العيادة وتدفع للطبيب حصته)',
           'Is the money currently with the doctor? (OK = yes → pays clinic) — (Cancel = clinic holds → pays doctor)')}`;
    const doctorHolds = window.confirm(msg);
    this.commitSettlement(doctorId, gross, doctorShare, clinicShare, pct, doctorHolds ? 'doctor_holds' : 'clinic_holds');
  },
  commitSettlement(doctorId, gross, doctorShare, clinicShare, pct, mode) {
    const d = DB.staff.find(s => s.id === doctorId);
    if (!d) return;
    snapshotForUndo(State.lang === 'en' ? 'Settle staff' : 'تصفية كادر');
    const rec = {
      id: uid('stl_'),
      doctorId, doctorName: d.name,
      at: Date.now(),
      by: (State.user && State.user.name) || '—',
      sinceAt: this.doctorLastSettledAt(doctorId),
      gross, doctorShare, clinicShare,
      commissionPct: pct, mode, note: ''
    };
    DB.settlements = DB.settlements || [];
    DB.settlements.push(rec);
    Audit.log('settle', 'staff', doctorId, null, null,
      { gross, doctorShare, clinicShare, mode }, '');
    dbSave();
    Toast.show(State.lang === 'en' ? '✓ Account settled & zeroed' : '✓ تمت التصفية وتصفير الحساب', 'success');
    this.renderFinSettlement();
  },
  correctSettlement(id) {
    const s = (DB.settlements || []).find(x => x.id === id);
    if (!s) return;
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const newDoc = window.prompt(L('حصة الطبيب الصحيحة', 'Correct doctor share'), s.doctorShare);
    if (newDoc === null) return;
    const reason = window.prompt(L('سبب التعديل (إلزامي — يُسجَّل في التدقيق)', 'Reason for correction (required — logged)'), '');
    if (!reason || !reason.trim()) { Toast.show(L('السبب إلزامي', 'Reason required'), 'warn'); return; }
    snapshotForUndo('correct settlement');
    const before = { doctorShare: s.doctorShare, clinicShare: s.clinicShare };
    const nd = Math.max(0, Math.round(+newDoc || 0));
    s.doctorShare = nd;
    s.clinicShare = Math.max(0, s.gross - nd);
    s.corrected = true;
    s.note = (s.note ? s.note + ' | ' : '') + L('تصحيح: ', 'Correction: ') + reason.trim();
    Audit.log('correct', 'settlement', id, null, before,
      { doctorShare: s.doctorShare, clinicShare: s.clinicShare }, reason.trim());
    dbSave();
    Toast.show(L('تم التعديل وتسجيله في التدقيق', 'Corrected & logged'), 'success');
    this.renderFinSettlement();
  },

  _payMethodLabel(m) {
    const map = {
      cash:     { ar: 'نقد', en: 'Cash', icon: '💵' },
      card:     { ar: 'بطاقة', en: 'Card', icon: '💳' },
      transfer: { ar: 'تحويل', en: 'Transfer', icon: '🏦' },
      zaincash: { ar: 'زين كاش', en: 'ZainCash', icon: '📱' },
    };
    const x = map[m] || { ar: m || '—', en: m || '—', icon: '•' };
    return { label: State.lang === 'en' ? x.en : x.ar, icon: x.icon, key: m || 'cash' };
  },

  renderFinPayments() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const list = [...DB.payments].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const total = list.reduce((s, p) => s + (+p.amount || 0), 0);
    const avg = list.length ? Math.round(total / list.length) : 0;
    const today = todayStr();
    const todayTotal = list.filter(p => (p.date || '') === today).reduce((s, p) => s + (+p.amount || 0), 0);

    document.getElementById('fin-body').innerHTML = `
      <div class="fin-head">
        <div class="fin-stats">
          <div class="fin-stat revenue">
            <div class="fin-stat-ico">💰</div>
            <div class="fin-stat-body">
              <div class="fin-stat-label">${L('إجمالي الواردات', 'Total Revenue')}</div>
              <div class="fin-stat-value">${fmtMoney(total)}</div>
            </div>
          </div>
          <div class="fin-stat">
            <div class="fin-stat-ico">📅</div>
            <div class="fin-stat-body">
              <div class="fin-stat-label">${L('واردات اليوم', 'Today')}</div>
              <div class="fin-stat-value">${fmtMoney(todayTotal)}</div>
            </div>
          </div>
          <div class="fin-stat">
            <div class="fin-stat-ico">🧾</div>
            <div class="fin-stat-body">
              <div class="fin-stat-label">${L('عدد الدفعات', 'Transactions')}</div>
              <div class="fin-stat-value">${fmtNumber(list.length)}</div>
            </div>
          </div>
          <div class="fin-stat">
            <div class="fin-stat-ico">📊</div>
            <div class="fin-stat-body">
              <div class="fin-stat-label">${L('متوسط الدفعة', 'Average')}</div>
              <div class="fin-stat-value">${fmtMoney(avg)}</div>
            </div>
          </div>
        </div>
        <button class="btn btn-primary fin-add-btn" onclick="App.openAddPayment(null)">
          <span>＋ ${L('دفعة جديدة', 'New Payment')}</span>
        </button>
      </div>

      ${list.length === 0 ? `<div class="empty-state">${L('لا توجد دفعات بعد', 'No payments yet')}</div>` : `
      <div class="fin-list">
        ${list.slice(0, 150).map(p => {
          const pt = DB.patients.find(x => x.id === p.ptId);
          const pm = this._payMethodLabel(p.method);
          return `
            <div class="fin-row">
              <div class="fin-row-ava">${esc(initials(pt ? pt.name : '—'))}</div>
              <div class="fin-row-main">
                <div class="fin-row-name">${esc(pt ? pt.name : L('غير معروف', 'Unknown'))}</div>
                <div class="fin-row-sub">
                  <span class="fin-method m-${pm.key}">${pm.icon} ${esc(pm.label)}</span>
                  <span class="fin-row-date">${esc(fmtDateShort(p.date))}</span>
                  ${p.notes ? `<span class="fin-row-note">${esc(p.notes)}</span>` : ''}
                </div>
              </div>
              <div class="fin-row-amt">${fmtMoney(p.amount)}</div>
              <button class="fin-row-del" title="${L('حذف', 'Delete')}" onclick="App.deletePayment('${p.id}')">✕</button>
            </div>`;
        }).join('')}
      </div>`}
    `;
  },

  renderFinExpenses() {
    const list = [...DB.expenses].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const total = list.reduce((s, e) => s + (+e.amount || 0), 0);
    document.getElementById('fin-body').innerHTML = `
      <div class="mini-stats-row">
        <div class="mini-stat warn"><span>${T('totalExpenses')}</span><b>${fmtMoney(total)}</b></div>
        <div class="mini-stat"><span>${T('numTransactions')}</span><b>${fmtNumber(list.length)}</b></div>
      </div>
      <div class="text-end mt-3 mb-3">
        <button class="btn btn-primary btn-bilingual" onclick="App.openAddExpense()">
          <span class="btn-ar">مصروف جديد</span><span class="btn-en">New Expense</span>
        </button>
      </div>
      ${list.length === 0 ? `<div class="empty-state">${T('noExpenses')}</div>` : `
      <table class="data-table">
        <thead><tr><th>${T('date')}</th><th>${T('category')}</th><th>${T('amount')}</th><th>${T('notes')}</th><th></th></tr></thead>
        <tbody>
          ${list.slice(0, 100).map(e => `<tr>
            <td>${esc(fmtDateShort(e.date))}</td>
            <td>${esc(e.category || '—')}</td>
            <td><b>${fmtMoney(e.amount)}</b></td>
            <td>${esc(e.notes || '')}</td>
            <td><button class="icon-btn danger" onclick="App.deleteExpense('${e.id}')">×</button></td>
          </tr>`).join('')}
        </tbody>
      </table>`}
    `;
  },

  renderFinDebtors() {
    const debtors = DB.patients
      .map(p => ({ pt: p, debt: this.patientDebt(p.id) }))
      .filter(d => d.debt > 0)
      .sort((a, b) => b.debt - a.debt);
    const total = debtors.reduce((s, d) => s + d.debt, 0);
    document.getElementById('fin-body').innerHTML = `
      <div class="mini-stats-row">
        <div class="mini-stat warn"><span>${T('totalDebt')}</span><b>${fmtMoney(total)}</b></div>
        <div class="mini-stat"><span>${T('numDebtors')}</span><b>${fmtNumber(debtors.length)}</b></div>
      </div>
      ${debtors.length === 0 ? `<div class="empty-state mt-3">${T('noDebtors')}</div>` : `
      <table class="data-table mt-3">
        <thead><tr><th>${T('patient')}</th><th>${T('phone')}</th><th>${T('balance')}</th><th></th></tr></thead>
        <tbody>
          ${debtors.map(d => `<tr>
            <td><b>${esc(d.pt.name)}</b></td>
            <td>${esc(d.pt.phone || '—')}</td>
            <td><b class="text-warn">${fmtMoney(d.debt)}</b></td>
            <td>
              <button class="btn btn-sm" onclick="App.openProfile('${d.pt.id}')">${T('open')}</button>
              ${d.pt.phone ? `<a class="btn btn-sm btn-success" href="https://wa.me/${d.pt.phone.replace(/^0/, '964')}" target="_blank">WA</a>` : ''}
            </td>
          </tr>`).join('')}
        </tbody>
      </table>`}
    `;
  },

  renderFinCommissions() {
    const byDoctor = {};
    DB.staff.filter(s => s.role === 'doctor').forEach(s => {
      byDoctor[s.id] = { staff: s, total: 0, plans: [] };
    });
    DB.plans.filter(p => p.status === 'completed').forEach(p => {
      const d = byDoctor[p.doctorId];
      if (d) {
        const pct = d.staff.commissionPct || 0;
        const commission = (+p.totalCost || 0) * (pct / 100);
        d.total += commission;
        d.plans.push({ plan: p, commission });
      }
    });
    const arr = Object.values(byDoctor).filter(d => d.total > 0);
    document.getElementById('fin-body').innerHTML = arr.length === 0
      ? `<div class="empty-state">${T('noCommissions')}</div>`
      : `
      <table class="data-table">
        <thead><tr><th>${T('doctor')}</th><th>${T('rate')}</th><th>${T('plansCount')}</th><th>${T('commission')}</th></tr></thead>
        <tbody>
          ${arr.map(d => `<tr>
            <td><b>${esc(d.staff.name)}</b></td>
            <td>${d.staff.commissionPct}%</td>
            <td>${fmtNumber(d.plans.length)}</td>
            <td><b>${fmtMoney(d.total)}</b></td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  },

  // ─── REPORTS ──────────────────────────────────────────────
  // ─── INSIGHTS (KPI dashboard) ─────────────────────────────
  render_insights() {
    if (State.user.role !== 'owner') return;
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const fmt = (n) => (Math.round(n) || 0).toLocaleString('en-US');
    const today = new Date();
    const ymd = (d) => d.toISOString().slice(0, 10);
    const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
    const thisMonth = ymd(today).slice(0, 7);
    const lastMonthD = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastMonth = ymd(lastMonthD).slice(0, 7);

    const pays = DB.payments || [];
    const revThisMonth = pays.filter(p => (p.date || '').startsWith(thisMonth)).reduce((s, p) => s + (+p.amount || 0), 0);
    const revLastMonth = pays.filter(p => (p.date || '').startsWith(lastMonth)).reduce((s, p) => s + (+p.amount || 0), 0);
    const revDelta = revLastMonth > 0 ? Math.round((revThisMonth - revLastMonth) / revLastMonth * 100) : null;

    // New patients this month (by createdAt)
    const newPts = (DB.patients || []).filter(p => p.createdAt && ymd(new Date(p.createdAt)).startsWith(thisMonth)).length;

    // Appointments: completed vs no-show (cancelled/past-confirmed not completed)
    const appts = DB.appointments || [];
    const past = appts.filter(a => a.date && a.date < ymd(today));
    const completed = past.filter(a => a.status === 'completed').length;
    const noShow = past.filter(a => a.status === 'cancelled' || (a.status === 'confirmed')).length;
    const attendanceRate = (completed + noShow) > 0 ? Math.round(completed / (completed + noShow) * 100) : 100;

    // Treatment acceptance: active+completed plans vs total
    const plans = DB.plans || [];
    const acceptedPlans = plans.filter(p => p.status === 'active' || p.status === 'completed').length;
    const acceptRate = plans.length > 0 ? Math.round(acceptedPlans / plans.length * 100) : 0;

    // Outstanding balance (plans cost - payments)
    const totalBilled = plans.reduce((s, p) => s + (+p.totalCost || 0), 0);
    const totalPaid = pays.reduce((s, p) => s + (+p.amount || 0), 0);
    const outstanding = Math.max(0, totalBilled - totalPaid);

    // Avg revenue per patient
    const activePts = (DB.patients || []).length || 1;
    const avgPerPt = Math.round(totalPaid / activePts);

    const kpi = (icon, label, value, sub, color) => `
      <div class="kpi-card">
        <div class="kpi-icon" style="background:${color}1a;color:${color}">${icon}</div>
        <div class="kpi-val">${value}</div>
        <div class="kpi-label">${label}</div>
        ${sub ? `<div class="kpi-sub">${sub}</div>` : ''}
      </div>`;

    const deltaStr = revDelta === null ? '' :
      `<span style="color:${revDelta >= 0 ? '#1E8E5A' : '#C0392B'}">${revDelta >= 0 ? '▲' : '▼'} ${Math.abs(revDelta)}% ${L('عن الشهر السابق', 'vs last month')}</span>`;

    // Last 6 months revenue trend
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = ymd(d).slice(0, 7);
      const rev = pays.filter(p => (p.date || '').startsWith(key)).reduce((s, p) => s + (+p.amount || 0), 0);
      months.push({ key, label: d.toLocaleDateString(State.lang === 'en' ? 'en' : 'ar', { month: 'short' }), rev });
    }
    const maxRev = Math.max(1, ...months.map(m => m.rev));
    const bars = months.map(m => `
      <div class="ins-bar-col">
        <div class="ins-bar" style="height:${Math.max(4, m.rev / maxRev * 120)}px" title="${fmt(m.rev)}"></div>
        <div class="ins-bar-lbl">${esc(m.label)}</div>
      </div>`).join('');

    document.getElementById('insights-body').innerHTML = `
      <div class="kpi-grid">
        ${kpi('💰', L('إيراد هذا الشهر', 'Revenue this month'), fmt(revThisMonth), deltaStr, '#2E75B6')}
        ${kpi('🧍', L('مرضى جدد هذا الشهر', 'New patients this month'), fmt(newPts), '', '#1E8E5A')}
        ${kpi('✅', L('نسبة الحضور', 'Attendance rate'), attendanceRate + '%', L(noShow + ' تخلّف عن الموعد', noShow + ' missed'), '#8E5AC0')}
        ${kpi('📋', L('قبول خطط العلاج', 'Treatment acceptance'), acceptRate + '%', '', '#C07A1E')}
        ${kpi('💳', L('مبالغ غير محصّلة', 'Outstanding balance'), fmt(outstanding), '', '#C0392B')}
        ${kpi('📊', L('متوسط الإيراد لكل مريض', 'Avg revenue / patient'), fmt(avgPerPt), '', '#0E7C86')}
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-head"><h3><span class="lang-ar">الإيراد خلال 6 أشهر</span><span class="lang-en">Revenue — last 6 months</span></h3></div>
        <div class="ins-bars">${bars}</div>
      </div>
      <div class="muted" style="font-size:12px;margin-top:10px;text-align:center">${L('تُحسب المؤشرات تلقائياً من بياناتك. الأرقام بالدينار العراقي.', 'KPIs are computed automatically from your data. Amounts in IQD.')}</div>`;
  },

  // ─── RECALL & REMINDERS ───────────────────────────────────
  render_recall() {
    if (State.user.role !== 'owner') return;
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const today = new Date();
    const ymd = (d) => d.toISOString().slice(0, 10);
    const todayStr = ymd(today);

    // 1) Tomorrow's appointment reminders
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = ymd(tomorrow);
    const upcoming = (DB.appointments || [])
      .filter(a => a.date === tomorrowStr && a.status === 'confirmed')
      .map(a => ({ a, pt: (DB.patients || []).find(p => p.id === a.ptId) }))
      .filter(x => x.pt && x.pt.phone);

    // 2) Recall: patients with no visit in 6+ months (based on last completed appt or payment)
    const sixMonthsAgo = new Date(today); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const sixStr = ymd(sixMonthsAgo);
    const lastVisitOf = (ptId) => {
      const dates = [];
      (DB.appointments || []).forEach(a => { if (a.ptId === ptId && a.status === 'completed' && a.date) dates.push(a.date); });
      (DB.payments || []).forEach(p => { if (p.ptId === ptId && p.date) dates.push(p.date); });
      return dates.sort().pop() || null;
    };
    const recallList = (DB.patients || [])
      .filter(p => p.phone)
      .map(p => ({ p, last: lastVisitOf(p.id) }))
      .filter(x => x.last && x.last < sixStr)
      .sort((a, b) => (a.last || '').localeCompare(b.last || ''));

    // 3) Patients with outstanding balance
    const balanceOf = (ptId) => {
      const billed = (DB.plans || []).filter(pl => pl.ptId === ptId).reduce((s, pl) => s + (+pl.totalCost || 0), 0);
      const paid = (DB.payments || []).filter(py => py.ptId === ptId).reduce((s, py) => s + (+py.amount || 0), 0);
      return billed - paid;
    };
    const debtors = (DB.patients || [])
      .filter(p => p.phone)
      .map(p => ({ p, bal: balanceOf(p.id) }))
      .filter(x => x.bal > 0)
      .sort((a, b) => b.bal - a.bal);

    const clinic = (DB.meta && DB.meta.clinicName) || L('عيادتنا', 'our clinic');
    const waBtn = (phone, text) => `<a class="btn btn-sm btn-success" target="_blank" href="https://wa.me/${this._waPhone(phone)}?text=${encodeURIComponent(text)}">💬 ${L('واتساب', 'WhatsApp')}</a>`;

    const remRow = (x) => {
      const msg = L(
        `مرحباً ${x.pt.name}، نذكّركم بموعدكم غداً الساعة ${x.a.time} في ${clinic}. لتأكيد أو تعديل الموعد يرجى الرد على هذه الرسالة. شكراً لكم.`,
        `Hello ${x.pt.name}, a reminder of your appointment tomorrow at ${x.a.time} at ${clinic}. Reply to confirm or reschedule. Thank you.`);
      return `<div class="recall-row"><div class="recall-main"><b>${esc(x.pt.name)}</b><div class="recall-sub">⏰ ${esc(x.a.time)} • ${esc(x.a.purpose || '')}</div></div>${waBtn(x.pt.phone, msg)}</div>`;
    };
    const recallRow = (x) => {
      const msg = L(
        `مرحباً ${x.p.name}، مرّت فترة على آخر زيارة لكم. ننصح بفحص دوري للأسنان للحفاظ على صحتكم. يسعدنا حجز موعد لكم في ${clinic}. للحجز ردّوا على هذه الرسالة.`,
        `Hello ${x.p.name}, it has been a while since your last visit. A routine dental check-up is recommended. We would be glad to book you at ${clinic}. Reply to schedule.`);
      return `<div class="recall-row"><div class="recall-main"><b>${esc(x.p.name)}</b><div class="recall-sub">📅 ${L('آخر زيارة', 'Last visit')}: ${esc(x.last)}</div></div>${waBtn(x.p.phone, msg)}</div>`;
    };
    const debtRow = (x) => {
      const msg = L(
        `مرحباً ${x.p.name}، نودّ تذكيركم بوجود مبلغ مستحق قدره ${x.bal.toLocaleString('en-US')} دينار على حسابكم في ${clinic}. يمكنكم السداد في زيارتكم القادمة أو التواصل معنا. شكراً لتعاونكم.`,
        `Hello ${x.p.name}, a friendly reminder of an outstanding balance of ${x.bal.toLocaleString('en-US')} IQD at ${clinic}. You may settle it on your next visit or contact us. Thank you.`);
      return `<div class="recall-row"><div class="recall-main"><b>${esc(x.p.name)}</b><div class="recall-sub">💳 ${x.bal.toLocaleString('en-US')} ${L('دينار', 'IQD')}</div></div>${waBtn(x.p.phone, msg)}</div>`;
    };

    const section = (title, count, rows, empty) => `
      <div class="card" style="margin-bottom:14px">
        <div class="card-head"><h3>${title} <span class="recall-count">${count}</span></h3></div>
        ${count ? rows : `<div class="empty-state" style="padding:14px">${empty}</div>`}
      </div>`;

    document.getElementById('recall-body').innerHTML =
      `<div class="muted" style="font-size:12.5px;margin-bottom:12px">${L('اضغط زر واتساب بجانب كل مريض لإرسال رسالة جاهزة. الرسائل تُفتح في واتساب لمراجعتها قبل الإرسال.', 'Tap WhatsApp next to each patient to send a ready message. Messages open in WhatsApp for you to review before sending.')}</div>` +
      section('⏰ ' + L('تذكير مواعيد الغد', 'Tomorrow\'s reminders'), upcoming.length, upcoming.map(remRow).join(''), L('لا مواعيد مؤكّدة غداً', 'No confirmed appointments tomorrow')) +
      section('🔔 ' + L('متابعة (لم يزوروا منذ 6 أشهر)', 'Recall (no visit in 6+ months)'), recallList.length, recallList.slice(0, 50).map(recallRow).join(''), L('لا أحد بحاجة متابعة الآن', 'No one needs recall now')) +
      section('💳 ' + L('تذكير مبالغ مستحقة', 'Balance reminders'), debtors.length, debtors.slice(0, 50).map(debtRow).join(''), L('لا مبالغ مستحقة', 'No outstanding balances'));
  },

  render_reports() {
    if (State.user.role !== 'owner') return;
    document.querySelectorAll('#pg-reports .chip[data-period]').forEach(c =>
      c.classList.toggle('active', c.dataset.period === State.reportPeriod));

    const range = this.reportRange();
    const payments = DB.payments.filter(p => p.date >= range.start && p.date <= range.end);
    const expenses = DB.expenses.filter(e => e.date >= range.start && e.date <= range.end);
    const revenue = payments.reduce((s, p) => s + (+p.amount || 0), 0);
    const expTotal = expenses.reduce((s, e) => s + (+e.amount || 0), 0);

    document.getElementById('rep-stats').innerHTML = `
      <div class="stat-card green">
        <div class="stat-label">${T('revenue')}</div>
        <div class="stat-value">${fmtMoney(revenue)}</div>
      </div>
      <div class="stat-card rose">
        <div class="stat-label">${T('expenses')}</div>
        <div class="stat-value">${fmtMoney(expTotal)}</div>
      </div>
      <div class="stat-card brass">
        <div class="stat-label">${T('netProfit')}</div>
        <div class="stat-value">${fmtMoney(revenue - expTotal)}</div>
      </div>
      <div class="stat-card violet">
        <div class="stat-label">${T('numTransactions')}</div>
        <div class="stat-value">${fmtNumber(payments.length)}</div>
      </div>
    `;

    // Top patients
    const ptTotals = {};
    payments.forEach(p => { ptTotals[p.ptId] = (ptTotals[p.ptId] || 0) + (+p.amount || 0); });
    const top = Object.entries(ptTotals)
      .map(([id, total]) => ({ pt: DB.patients.find(p => p.id === id), total }))
      .filter(x => x.pt)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
    document.getElementById('rep-top-pts').innerHTML = top.length === 0
      ? `<div class="empty-state">${T('noData')}</div>`
      : `<table class="data-table">
        <thead><tr><th>#</th><th>${T('patient')}</th><th>${T('total')}</th></tr></thead>
        <tbody>${top.map((x, i) => `<tr>
          <td>${i + 1}</td>
          <td><b>${esc(x.pt.name)}</b></td>
          <td>${fmtMoney(x.total)}</td>
        </tr>`).join('')}</tbody></table>`;

    this._renderGrowth();
    this.drawReportCharts(payments, expenses);
  },

  // Clinic growth & trend over the last 6 months
  _renderGrowth() {
    const el = document.getElementById('rep-growth');
    if (!el) return;
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      const label = (State.lang === 'en'
        ? ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]
        : ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][d.getMonth()]);
      months.push({ key, label });
    }
    const revByMonth = months.map(m => DB.payments.filter(p => (p.date || '').startsWith(m.key)).reduce((s, p) => s + (+p.amount || 0), 0));
    const newPtsByMonth = months.map(m => DB.patients.filter(p => {
      const d = p.createdAt ? new Date(p.createdAt) : null;
      if (!d) return false;
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      return k === m.key;
    }).length);

    const cur = revByMonth[5], prev = revByMonth[4];
    const growth = prev > 0 ? Math.round(((cur - prev) / prev) * 100) : (cur > 0 ? 100 : 0);
    // Linear trend direction over 6 months (simple slope sign)
    const n = revByMonth.length;
    const avgX = (n - 1) / 2;
    const avgY = revByMonth.reduce((a, b) => a + b, 0) / n;
    let num = 0, den = 0;
    revByMonth.forEach((y, x) => { num += (x - avgX) * (y - avgY); den += (x - avgX) * (x - avgX); });
    const slope = den ? num / den : 0;
    const dir = slope > avgY * 0.02 ? { icon: '📈', txt: L('اتجاه صاعد', 'Upward'), cls: 'up' }
              : slope < -avgY * 0.02 ? { icon: '📉', txt: L('اتجاه هابط', 'Downward'), cls: 'down' }
              : { icon: '➡️', txt: L('مستقر', 'Stable'), cls: 'flat' };
    const maxRev = Math.max(1, ...revByMonth);

    el.innerHTML = `
      <div class="card growth-card">
        <div class="card-head"><h3><span class="lang-ar">📊 نمو العيادة (آخر 6 أشهر)</span><span class="lang-en">📊 Clinic Growth (last 6 months)</span></h3></div>
        <div class="growth-kpis">
          <div class="growth-kpi ${growth >= 0 ? 'up' : 'down'}">
            <div class="growth-kpi-label">${L('نمو الإيرادات (شهري)', 'Revenue growth (MoM)')}</div>
            <div class="growth-kpi-val">${growth >= 0 ? '▲' : '▼'} ${Math.abs(growth)}%</div>
          </div>
          <div class="growth-kpi ${dir.cls}">
            <div class="growth-kpi-label">${L('الاتجاه العام', 'Overall direction')}</div>
            <div class="growth-kpi-val">${dir.icon} ${dir.txt}</div>
          </div>
          <div class="growth-kpi">
            <div class="growth-kpi-label">${L('مرضى جدد هذا الشهر', 'New patients this month')}</div>
            <div class="growth-kpi-val">+${newPtsByMonth[5]}</div>
          </div>
        </div>
        <div class="growth-bars">
          ${months.map((m, i) => {
            const h = Math.round((revByMonth[i] / maxRev) * 100);
            return `<div class="growth-bar-col">
              <div class="growth-bar-wrap"><div class="growth-bar" style="height:${Math.max(3, h)}%" title="${fmtMoney(revByMonth[i])}"></div></div>
              <div class="growth-bar-val">${revByMonth[i] >= 1000 ? Math.round(revByMonth[i] / 1000) + 'k' : revByMonth[i]}</div>
              <div class="growth-bar-label">${m.label}</div>
              <div class="growth-bar-pts">+${newPtsByMonth[i]} 👤</div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  },

  setReportPeriod(p) { State.reportPeriod = p; this.render_reports(); },

  reportRange() {
    const today = new Date();
    const ds = (d) => d.toISOString().slice(0, 10);
    const end = ds(today);
    let start;
    if (State.reportPeriod === 'today') start = end;
    else if (State.reportPeriod === 'week') {
      const d = new Date(); d.setDate(d.getDate() - 7); start = ds(d);
    } else if (State.reportPeriod === 'year') {
      start = today.getFullYear() + '-01-01';
    } else {
      start = end.slice(0, 7) + '-01';
    }
    return { start, end };
  },

  drawReportCharts(payments, expenses) {
    // Bar chart by day
    const canvas = document.getElementById('rep-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.offsetWidth;
    const H = canvas.height = 220;
    ctx.clearRect(0, 0, W, H);

    const byDay = {};
    payments.forEach(p => { byDay[p.date] = byDay[p.date] || { r: 0, e: 0 }; byDay[p.date].r += +p.amount || 0; });
    expenses.forEach(e => { byDay[e.date] = byDay[e.date] || { r: 0, e: 0 }; byDay[e.date].e += +e.amount || 0; });
    const days = Object.keys(byDay).sort().slice(-14);
    if (days.length === 0) {
      ctx.fillStyle = '#7d91a0'; ctx.font = '14px Tajawal'; ctx.textAlign = 'center';
      ctx.fillText(T('noData'), W / 2, H / 2);
      return;
    }
    const max = Math.max(1, ...days.map(d => Math.max(byDay[d].r, byDay[d].e)));
    const pad = 30, gw = (W - pad * 2) / days.length;

    days.forEach((d, i) => {
      const x = pad + i * gw;
      const rh = (byDay[d].r / max) * (H - pad * 2);
      const eh = (byDay[d].e / max) * (H - pad * 2);
      ctx.fillStyle = '#0891b2';
      ctx.fillRect(x + gw * 0.1, H - pad - rh, gw * 0.35, rh);
      ctx.fillStyle = '#d4536b';
      ctx.fillRect(x + gw * 0.55, H - pad - eh, gw * 0.35, eh);
      ctx.fillStyle = '#7d91a0';
      ctx.font = '10px Tajawal';
      ctx.textAlign = 'center';
      const dt = d.slice(5);
      ctx.fillText(dt, x + gw / 2, H - 10);
    });

    // Legend
    ctx.fillStyle = '#0891b2'; ctx.fillRect(pad, 8, 12, 12);
    ctx.fillStyle = '#2a3d4d'; ctx.font = '12px Tajawal'; ctx.textAlign = 'start';
    ctx.fillText(T('revenue'), pad + 18, 19);
    ctx.fillStyle = '#d4536b'; ctx.fillRect(pad + 100, 8, 12, 12);
    ctx.fillStyle = '#2a3d4d';
    ctx.fillText(T('expenses'), pad + 118, 19);
  },

  // ─── PRESCRIPTIONS ────────────────────────────────────────
  render_prescriptions() {
    const list = [...DB.prescriptions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const el = document.getElementById('rx-list');
    if (list.length === 0) { el.innerHTML = `<div class="empty-state">${T('noRx')}</div>`; return; }
    el.innerHTML = list.slice(0, 50).map(r => {
      const pt = DB.patients.find(p => p.id === r.ptId);
      return `
        <div class="rx-card">
          <div class="rx-head">
            <div>
              <b>${esc(pt ? pt.name : '—')}</b>
              <span class="muted"> • ${esc(fmtDate(r.date))}</span>
            </div>
            <div>
              <button class="btn btn-sm btn-bilingual" onclick="App.printRx('${r.id}')">
                <span class="btn-ar">طباعة</span><span class="btn-en">Print</span>
              </button>
              <button class="icon-btn danger" onclick="App.deleteRx('${r.id}')">×</button>
            </div>
          </div>
          <div class="rx-meds">
            ${(r.meds || []).map(m => `<div class="rx-med">• ${esc(m.name)} — ${esc(m.dose || '')} ${esc(m.duration || '')}</div>`).join('')}
          </div>
        </div>
      `;
    }).join('');
  },

  // ─── PLANS PAGE ───────────────────────────────────────────
  render_plans() {
    const f = State.planFilter || 'all';
    document.querySelectorAll('#pg-plans .chip').forEach(c => c.classList.toggle('active', c.dataset.filter === f));
    let list = [...DB.plans];
    if (f !== 'all') list = list.filter(p => p.status === f);
    list = list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const el = document.getElementById('plans-list');
    if (list.length === 0) { el.innerHTML = `<div class="empty-state">${T('noPlans')}</div>`; return; }
    el.innerHTML = list.slice(0, 100).map(p => {
      const pt = DB.patients.find(x => x.id === p.ptId);
      const tt = TREATMENT_TYPES.find(t => (t.id || t.key) === p.type);
      const completed = (p.sessions || []).filter(s => s.done || s.completed).length;
      const total = (p.sessions || []).length || tt?.sessions || 1;
      return `
        <div class="plan-card" onclick="App.openProfile('${p.ptId}')">
          <div class="plan-head">
            <div>
              <div class="plan-title">${esc(tt ? tt[State.lang] : p.type)}</div>
              <div class="plan-sub">${esc(pt ? pt.name : '—')} • ${T('tooth')}: ${esc(p.tooth || (Array.isArray(p.teeth) ? p.teeth.join(', ') : '') || '—')}</div>
            </div>
            <span class="badge ${p.status === 'completed' ? 'badge-success' : p.status === 'cancelled' ? 'badge-error' : 'badge-info'}">${T('plan_' + (p.status || 'active'))}</span>
          </div>
          <div class="plan-progress">
            <div class="progress-bar"><div class="progress-fill" style="width:${(completed/total*100).toFixed(0)}%"></div></div>
            <div class="progress-text">${completed} / ${total} • ${fmtMoney(p.totalCost)}</div>
          </div>
        </div>
      `;
    }).join('');
  },
  setPlanFilter(f) { State.planFilter = f; this.render_plans(); },

  // ─── INVENTORY ────────────────────────────────────────────
  render_inventory() {
    const el = document.getElementById('inv-list');
    if (DB.inventory.length === 0) { el.innerHTML = `<div class="empty-state">${T('noItems')}</div>`; return; }
    el.innerHTML = `
      <table class="data-table">
        <thead><tr><th>${T('item')}</th><th>${T('qty')}</th><th>${T('unit')}</th><th>${T('minQty')}</th><th>${T('cost')}</th><th></th></tr></thead>
        <tbody>
          ${DB.inventory.map(i => `
            <tr class="${(i.qty || 0) <= (i.minQty || 0) ? 'row-warn' : ''}">
              <td><b>${esc(i.name)}</b></td>
              <td>${fmtNumber(i.qty || 0)}</td>
              <td>${esc(i.unit || '—')}</td>
              <td>${fmtNumber(i.minQty || 0)}</td>
              <td>${fmtMoney(i.cost)}</td>
              <td>
                <button class="icon-btn" onclick="App.openEditItem('${i.id}')">✎</button>
                <button class="icon-btn danger" onclick="App.deleteItem('${i.id}')">×</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  },

  // ─── VENDORS ──────────────────────────────────────────────
  _vendorCatMeta() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    return {
      lab:      { icon: '🔬', label: L('مختبرات', 'Labs'), cls: 'lab' },
      office:   { icon: '🏢', label: L('مكاتب', 'Offices'), cls: 'office' },
      supplies: { icon: '📦', label: L('مستلزمات', 'Supplies'), cls: 'supplies' },
      xray:     { icon: '🩻', label: L('أشعة', 'X-ray'), cls: 'xray' },
      other:    { icon: '🔗', label: L('أخرى', 'Other'), cls: 'other' },
    };
  },
  setVendorFilter(c) { State.vendorFilter = c; this.render_vendors(); },
  render_vendors() {
    const el = document.getElementById('vendors-list');
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const meta = this._vendorCatMeta();
    const filter = State.vendorFilter || 'all';
    // Normalize any legacy free-text categories to 'other'
    const list = DB.vendors.map(v => ({ ...v, _cat: meta[v.category] ? v.category : 'other' }));
    const counts = { all: list.length };
    Object.keys(meta).forEach(k => counts[k] = list.filter(v => v._cat === k).length);
    const shown = filter === 'all' ? list : list.filter(v => v._cat === filter);

    const chip = (key, label) => `<button class="chip ${filter === key ? 'active' : ''}" onclick="App.setVendorFilter('${key}')">${label} <b>${counts[key] || 0}</b></button>`;
    const chips = `<div class="chips vendor-chips">
      ${chip('all', L('الكل', 'All'))}
      ${Object.keys(meta).map(k => chip(k, meta[k].icon + ' ' + meta[k].label)).join('')}
    </div>`;

    if (list.length === 0) {
      el.innerHTML = `<div class="empty-state">${L('لا توجد جهات بعد — أضف مختبرات، مكاتب، موردي مستلزمات...', 'No contacts yet — add labs, offices, supplies vendors...')}</div>`;
      return;
    }
    el.innerHTML = chips + `
      <div class="vendor-grid">
        ${shown.map(v => {
          const m = meta[v._cat];
          const wa = v.phone ? this._waPhone(v.phone) : '';
          return `
          <div class="vendor-card cat-${m.cls}">
            <div class="vendor-card-top">
              <div class="vendor-ico">${m.icon}</div>
              <div class="vendor-main">
                <div class="vendor-name">${esc(v.name)}</div>
                <div class="vendor-cat">${m.label}</div>
              </div>
              <div class="vendor-actions">
                <button class="icon-btn" onclick="App.openEditVendor('${v.id}')" title="${L('تعديل', 'Edit')}">✎</button>
                <button class="icon-btn danger" onclick="App.deleteVendor('${v.id}')" title="${L('حذف', 'Delete')}">×</button>
              </div>
            </div>
            ${v.address ? `<div class="vendor-meta">📍 ${esc(v.address)}</div>` : ''}
            ${v.notes ? `<div class="vendor-meta">📝 ${esc(v.notes)}</div>` : ''}
            ${v.phone ? `<div class="vendor-contact">
              <a class="vendor-call" href="tel:${esc(v.phone)}">📞 ${esc(v.phone)}</a>
              <a class="vendor-wa" href="https://wa.me/${wa}" target="_blank" title="WhatsApp">💬</a>
            </div>` : ''}
          </div>`;
        }).join('')}
        ${shown.length === 0 ? `<div class="empty-state">${L('لا جهات في هذا التصنيف', 'No contacts in this category')}</div>` : ''}
      </div>
    `;
  },

  // ─── SERVICES ─────────────────────────────────────────────
  render_services() {
    const el = document.getElementById('services-list');
    if (DB.services.length === 0) {
      // Seed defaults from TREATMENT_TYPES on first view
      DB.services = TREATMENT_TYPES.map(t => ({
        id: uid('s_'), name: t.ar, nameEn: t.en, defaultCost: t.defaultCost, sessions: t.sessions
      }));
      dbSave();
    }
    el.innerHTML = `
      <table class="data-table">
        <thead><tr><th>${T('name')} (AR)</th><th>${T('name')} (EN)</th><th>${T('cost')}</th><th>${T('sessions')}</th><th></th></tr></thead>
        <tbody>
          ${DB.services.map(s => `<tr>
            <td><b>${esc(s.name)}</b></td>
            <td>${esc(s.nameEn || '')}</td>
            <td>${fmtMoney(s.defaultCost)}</td>
            <td>${fmtNumber(s.sessions || 1)}</td>
            <td>
              <button class="icon-btn" onclick="App.openEditService('${s.id}')">✎</button>
              <button class="icon-btn danger" onclick="App.deleteService('${s.id}')">×</button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    `;
  },

  // ─── BACKUP ───────────────────────────────────────────────
  render_backup() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    document.getElementById('bk-stats').innerHTML = `
      <div class="mini-stat"><span>${T('patients')}</span><b>${fmtNumber(DB.patients.length)}</b></div>
      <div class="mini-stat"><span>${T('appointments')}</span><b>${fmtNumber(DB.appointments.length)}</b></div>
      <div class="mini-stat"><span>${T('plans')}</span><b>${fmtNumber(DB.plans.length)}</b></div>
      <div class="mini-stat"><span>${T('payments')}</span><b>${fmtNumber(DB.payments.length)}</b></div>
      <div class="mini-stat"><span>${T('expenses')}</span><b>${fmtNumber(DB.expenses.length)}</b></div>
      <div class="mini-stat"><span>${T('prescriptions')}</span><b>${fmtNumber(DB.prescriptions.length)}</b></div>
    `;
    // Data-health: storage usage + last backup (reliability against loss)
    const host = document.getElementById('bk-stats');
    if (host && !document.getElementById('bk-health')) {
      const div = document.createElement('div');
      div.id = 'bk-health';
      host.parentNode.insertBefore(div, host.nextSibling);
    }
    const health = document.getElementById('bk-health');
    if (health) {
      let bytes = 0;
      try { bytes = new Blob([localStorage.getItem(STORAGE_KEY) || '']).size; } catch (e) {}
      const QUOTA = 5 * 1024 * 1024; // ~5MB localStorage budget
      const pct = Math.min(100, Math.round((bytes / QUOTA) * 100));
      const mb = (bytes / (1024 * 1024)).toFixed(2);
      const lb = DB.meta && DB.meta.lastBackup;
      const days = lb ? Math.floor((Date.now() - lb) / 86400000) : null;
      const overdue = !lb || days > 7;
      const barCls = pct > 85 ? 'danger' : pct > 65 ? 'warn' : 'ok';
      health.innerHTML = `
        <div class="bk-health-card">
          <div class="bk-health-row">
            <span>${L('استهلاك التخزين', 'Storage used')}: <b>${mb} MB</b> (${pct}%)</span>
            <span class="${overdue ? 'text-danger' : 'muted'}">${L('آخر نسخة احتياطية', 'Last backup')}: ${lb ? (days === 0 ? L('اليوم', 'today') : days + L(' يوم', 'd ago')) : L('لم تُؤخذ بعد ⚠️', 'never ⚠️')}</span>
          </div>
          <div class="bk-bar"><div class="bk-bar-fill ${barCls}" style="width:${pct}%"></div></div>
          ${pct > 85 ? `<div class="text-danger" style="font-size:12px;margin-top:6px">⚠️ ${L('التخزين شبه ممتلئ — خذ نسخة احتياطية واحذف صوراً/أشعة كبيرة.', 'Storage nearly full — back up and remove large photos/X-rays.')}</div>` : ''}
          ${overdue ? `<div class="text-danger" style="font-size:12px;margin-top:6px">🔔 ${L('يُنصح بأخذ نسخة احتياطية مشفّرة الآن لحماية بياناتك.', 'Take an encrypted backup now to protect your data.')}</div>` : ''}
        </div>`;
    }
  },

  // ── Encryption helpers (Web Crypto: PBKDF2 + AES-GCM) ──
  _b64(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))); },
  _unb64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); },
  async _deriveKey(password, salt) {
    const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' },
      baseKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  },
  _validBackup(d) {
    if (!d || typeof d !== 'object') return false;
    return ['patients', 'appointments', 'plans', 'payments'].every(k => Array.isArray(d[k]));
  },

  async downloadBackup() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const pw = window.prompt(L('كلمة مرور لتشفير النسخة الاحتياطية (اتركها فارغة لنسخة غير مشفّرة):', 'Password to encrypt the backup (leave empty for an unencrypted file):'), '');
    if (pw === null) return; // cancelled
    const json = JSON.stringify(DB);
    let blob, enc = false;
    try {
      if (pw && pw.trim()) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await this._deriveKey(pw, salt);
        const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(json));
        const wrapper = { app: 'mukhtasar', enc: true, v: 1, salt: this._b64(salt), iv: this._b64(iv), data: this._b64(ct) };
        blob = new Blob([JSON.stringify(wrapper)], { type: 'application/json' });
        enc = true;
      } else {
        blob = new Blob([json], { type: 'application/json' });
      }
    } catch (e) {
      Toast.show(L('فشل التشفير', 'Encryption failed') + ': ' + e.message, 'error');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mukhtasar-backup-${todayStr()}${enc ? '-enc' : ''}.json`;
    a.click();
    URL.revokeObjectURL(url);
    DB.meta = DB.meta || {};
    DB.meta.lastBackup = Date.now();
    dbSave();
    Toast.show(T('backupDownloaded') + (enc ? ' 🔒' : ''), 'success');
  },

  restoreBackup(file) {
    if (!file) return;
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const r = new FileReader();
    r.onload = async (e) => {
      try {
        let parsed = JSON.parse(e.target.result);
        // Encrypted wrapper → ask for the password and decrypt
        if (parsed && parsed.enc && parsed.data) {
          const pw = window.prompt(L('كلمة مرور النسخة المشفّرة:', 'Backup password:'), '');
          if (pw === null) return;
          try {
            const key = await this._deriveKey(pw, this._unb64(parsed.salt));
            const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: this._unb64(parsed.iv) }, key, this._unb64(parsed.data));
            parsed = JSON.parse(new TextDecoder().decode(pt));
          } catch (err) {
            Toast.show(L('كلمة مرور خاطئة أو ملف تالف', 'Wrong password or corrupt file'), 'error');
            return;
          }
        }
        if (!this._validBackup(parsed)) { Toast.show(T('invalidBackup'), 'error'); return; }
        this.confirm(T('confirmRestore'), () => {
          // Safety copy of the current data BEFORE overwriting (one-level recovery)
          try { localStorage.setItem(STORAGE_KEY + '_prev', JSON.stringify(DB)); } catch (e2) {}
          Object.keys(DB).forEach(k => { if (parsed[k] !== undefined) DB[k] = parsed[k]; });
          dbSave();
          Toast.show(T('restored'), 'success');
          this.render_backup();
        });
      } catch (err) {
        Toast.show(T('invalidBackup'), 'error');
      }
    };
    r.readAsText(file);
  },

  confirmReset() {
    this.confirm(T('confirmReset'), () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      // Also clear lightweight prefs that mirror state
      try { localStorage.removeItem('mkh_lang'); localStorage.removeItem('mkh_theme'); } catch (e) {}
      location.reload();
    });
  },

  // ─── SETTINGS ─────────────────────────────────────────────
  render_settings() {
    const m = DB.meta || {};
    const el = document.getElementById('settings-body');
    el.innerHTML = `
      <div class="settings-section">
        <div class="settings-title">${T('clinicInfo')}</div>
        <div class="form-grid">
          <div class="field"><label>${T('clinicName')}</label><input id="st-clinic-name" value="${esc(m.clinicName || 'Mukhtasar Dental')}"></div>
          <div class="field"><label>${T('clinicNameEn')}</label><input id="st-clinic-name-en" value="${esc(m.clinicNameEn || 'Mukhtasar Dental')}"></div>
          <div class="field"><label>${T('doctorName')}</label><input id="st-doctor-name" value="${esc(m.doctorName || 'د. أحمد عبيد المحمدي')}"></div>
          <div class="field"><label>${T('clinicPhone')}</label><input id="st-clinic-phone" value="${esc(m.clinicPhone || '009647810151042')}"></div>
          <div class="field"><label>${T('clinicAddress')}</label><input id="st-clinic-address" value="${esc(m.clinicAddress || 'الفلوجة - العراق')}"></div>
        </div>
        <button class="btn btn-primary btn-bilingual mt-3" onclick="App.saveClinicInfo()">
          <span class="btn-ar">حفظ</span><span class="btn-en">Save</span>
        </button>
      </div>

      <div class="settings-section">
        <div class="settings-title">${T('appearance')}</div>
        <div class="row gap">
          <button class="btn btn-bilingual" onclick="App.toggleLang()">
            <span class="btn-ar">تبديل اللغة (الحالية: ${State.lang === 'ar' ? 'عربي' : 'English'})</span>
            <span class="btn-en">Toggle Language (current: ${State.lang === 'ar' ? 'Arabic' : 'English'})</span>
          </button>
          <button class="btn btn-bilingual" onclick="App.toggleTheme()">
            <span class="btn-ar">المظهر: ${State.theme === 'dark' ? 'داكن' : 'فاتح'}</span>
            <span class="btn-en">Theme: ${State.theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>
        </div>
      </div>

      ${State.user.role === 'owner' ? `
      <div class="settings-section">
        <div class="settings-title">${T('security')}</div>
        <div class="form-grid">
          <div class="field"><label>${T('ownerPin')}</label><input type="password" id="st-pin-owner" value="${esc(m.pins?.owner || '1234')}"></div>
          <div class="field"><label>${T('receptionPin')}</label><input type="password" id="st-pin-reception" value="${esc(m.pins?.reception || '0000')}"></div>
          <div class="field"><label>${State.lang === 'en' ? 'Secretary PIN' : 'رمز السكرتير'}</label><input type="password" id="st-pin-secretary" value="${esc(m.pins?.secretary || m.secretaryPin || '4321')}"></div>
        </div>
        <button class="btn btn-primary btn-bilingual mt-3" onclick="App.savePins()">
          <span class="btn-ar">حفظ الرموز</span><span class="btn-en">Save PINs</span>
        </button>
      </div>` : ''}

      ${State.user.role === 'owner' ? this._adsSettingsHtml() : ''}

      ${State.user.role === 'owner' ? this._aiSettingsHtml() : ''}

      ${State.user.role === 'owner' ? this._portalSettingsHtml() : ''}

      ${State.user.role === 'owner' ? this._licenseSettingsHtml() : ''}

      ${State.user.role === 'owner' ? this._cloudSettingsHtml() : ''}

      <div class="settings-section">
        <div class="settings-title">${State.lang === 'en' ? 'Privacy & Security' : 'الخصوصية والأمان'}</div>
        <div class="info-row">
          <span>${State.lang === 'en' ? 'Auto-lock after inactivity (minutes, 0 = off)' : 'القفل التلقائي عند الخمول (دقائق، 0 = إيقاف)'}</span>
          <input type="number" min="0" max="120" style="width:80px" value="${(DB.meta && DB.meta.idleLockMin != null) ? DB.meta.idleLockMin : 5}"
                 onchange="DB.meta.idleLockMin = Math.max(0, +this.value||0); dbSave(); IdleLock.reset(); Toast.show(T('saved'),'success');">
        </div>
        <div class="info-row">
          <span>${State.lang === 'en' ? 'Privacy policy' : 'سياسة الخصوصية'}</span>
          <a class="btn btn-sm btn-ghost" href="privacy.html" target="_blank">${State.lang === 'en' ? 'Open' : 'فتح'}</a>
        </div>
      </div>

      <div class="settings-section danger-zone">
        <div class="settings-title text-danger">${T('logout')}</div>
        <button class="btn btn-danger btn-bilingual" onclick="App.logout()">
          <span class="btn-ar">تسجيل الخروج</span><span class="btn-en">Logout</span>
        </button>
      </div>
    `;
  },

  _adsSettingsHtml() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const ads = (DB.meta && DB.meta.ads) || [];
    const meta = { office: L('🦷 مكتب أسنان', '🦷 Dental Office'), lab: L('🔬 مختبر أسنان', '🔬 Dental Lab'), xray: L('🩻 أشعة أسنان', '🩻 Dental X-ray') };
    return `
      <div class="settings-section">
        <div class="settings-title">${L('🪧 البطاقات الإعلانية (حسب المنطقة)', '🪧 Advertising Cards (by region)')}</div>
        <div class="muted mb-2" style="font-size:12px">${L('تظهر في لوحة التحكم. يمكن تعديلها قبل بيع البرنامج ولاحقاً.', 'Shown on the dashboard. Editable before sale and later.')}</div>
        ${['office', 'lab', 'xray'].map((type, i) => {
          const a = ads.find(x => x.type === type) || { type, enabled: false, name: '', phone: '', address: '', note: '' };
          return `
          <div class="ad-edit-card" data-ad-type="${type}">
            <div class="ad-edit-head">
              <b>${meta[type]}</b>
              <label class="ad-toggle"><input type="checkbox" class="ad-en" ${a.enabled ? 'checked' : ''}> ${L('مُفعّل', 'Enabled')}</label>
            </div>
            <div class="form-grid">
              <div class="field"><label>${L('الاسم', 'Name')}</label><input class="ad-name" value="${esc(a.name || '')}" placeholder="${meta[type]}"></div>
              <div class="field"><label>${L('الهاتف', 'Phone')}</label><input class="ad-phone" value="${esc(a.phone || '')}"></div>
              <div class="field"><label>${L('العنوان/المنطقة', 'Address/Region')}</label><input class="ad-address" value="${esc(a.address || '')}"></div>
              <div class="field"><label>${L('وصف قصير', 'Short note')}</label><input class="ad-note" value="${esc(a.note || '')}"></div>
            </div>
          </div>`;
        }).join('')}
        <button class="btn btn-primary btn-bilingual mt-3" onclick="App.saveAds()">
          <span class="btn-ar">حفظ البطاقات</span><span class="btn-en">Save Cards</span>
        </button>
      </div>`;
  },

  saveAds() {
    DB.meta = DB.meta || {};
    const ads = [];
    document.querySelectorAll('.ad-edit-card').forEach(card => {
      ads.push({
        type: card.dataset.adType,
        enabled: card.querySelector('.ad-en').checked,
        name: card.querySelector('.ad-name').value.trim(),
        phone: card.querySelector('.ad-phone').value.trim(),
        address: card.querySelector('.ad-address').value.trim(),
        note: card.querySelector('.ad-note').value.trim(),
      });
    });
    DB.meta.ads = ads;
    dbSave();
    Toast.show(T('saved'), 'success');
  },

  _aiSettingsHtml() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const a = (DB.meta && DB.meta.ai) || {};
    return `
      <div class="settings-section">
        <div class="settings-title">🤖 ${L('الذكاء الاصطناعي — تحليل الأشعة', 'AI — X-ray Assist')}</div>
        <div class="muted mb-2" style="font-size:12px;line-height:1.7">
          ${L('ميزة اختيارية: تستخدم العيادة <b>مفتاح حسابها الخاص</b> لدى مزوّد الذكاء، فتتحمّل العيادة تكلفة الاستخدام (وليس مزوّد البرنامج). النتيجة <b>مساعدة أولية تعليمية فقط وليست تشخيصاً</b> — القرار النهائي للطبيب.',
              'Optional: the clinic uses its <b>own provider API key</b>, so usage cost is borne by the clinic (not the app vendor). Output is a <b>preliminary educational assist, not a diagnosis</b> — the final decision is the dentist\'s.')}
        </div>
        <label class="ad-toggle" style="margin-bottom:10px"><input type="checkbox" id="ai-enabled" ${a.enabled ? 'checked' : ''}> ${L('تفعيل تحليل الأشعة بالذكاء', 'Enable AI X-ray analysis')}</label>
        <div class="form-grid">
          <div class="field"><label>${L('المزوّد', 'Provider')}</label>
            <select id="ai-provider" onchange="App._aiProviderHint(this.value)">
              <option value="gemini" ${(a.provider || 'gemini') === 'gemini' ? 'selected' : ''}>Google Gemini</option>
              <option value="openai" ${a.provider === 'openai' ? 'selected' : ''}>OpenAI-compatible</option>
            </select>
          </div>
          <div class="field"><label>${L('النموذج', 'Model')}</label><input type="text" id="ai-model" value="${esc(a.model || 'gemini-2.0-flash')}"></div>
          <div class="field span-2"><label>${L('مفتاح الـ API (خاص بالعيادة)', 'API Key (clinic-owned)')}</label><input type="password" id="ai-key" value="${esc(a.apiKey || '')}" placeholder="AIza... / sk-..."></div>
          <div class="field span-2"><label>${L('رابط Worker (اختياري — يُبقي المفتاح آمناً)', 'Worker proxy URL (optional — keeps key safe)')}</label><input type="text" id="ai-endpoint" value="${esc(a.endpoint || '')}" placeholder="https://mukhtasar-ai.xxx.workers.dev"></div>
        </div>
        <div class="muted" id="ai-provider-hint" style="font-size:11px;margin-top:6px">${L('Gemini: اترك رابط Worker فارغاً لاستخدام مفتاح العيادة مباشرة، أو ضع رابط الـ Worker لإخفاء المفتاح.', 'Gemini: leave Worker URL empty to use the clinic key directly, or set the Worker URL to hide the key.')}</div>
        <button class="btn btn-primary btn-bilingual mt-3" onclick="App.saveAiSettings()">
          <span class="btn-ar">حفظ إعدادات الذكاء</span><span class="btn-en">Save AI Settings</span>
        </button>
      </div>`;
  },

  _portalSettingsHtml() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const p = (DB.meta && DB.meta.portal) || {};
    return `
      <div class="settings-section">
        <div class="settings-title">🌐 ${L('بوابة المريض (الرابط المنفصل)', 'Patient Portal (separate link)')}</div>
        <div class="muted mb-2" style="font-size:12px">${L('صفحة عامة للمرضى فيها الخدمات والمقالات وطلب الحجز/الاستشارة. الرابط: <b>portal.html</b>. كل عيادة تضبط أرقامها هنا.', 'A public patient page with services, articles & booking/inquiry. Link: <b>portal.html</b>. Each clinic sets its own numbers here.')}</div>
        <div class="form-grid">
          <div class="field"><label>${L('واتساب الطبيب', 'Doctor WhatsApp')}</label><input type="tel" id="pt-doctor-wa" value="${esc(p.doctorWa || '')}" placeholder="07506306003"></div>
          <div class="field"><label>${L('واتساب العيادة', 'Clinic WhatsApp')}</label><input type="tel" id="pt-clinic-wa" value="${esc(p.clinicWa || '')}" placeholder="07810151042"></div>
          <div class="field"><label>${L('ساعات العمل', 'Working hours')}</label><input type="text" id="pt-hours" value="${esc(p.hours || '')}"></div>
          <div class="field"><label>${L('رابط الموقع (خرائط)', 'Maps URL')}</label><input type="text" id="pt-maps" value="${esc(p.mapsUrl || '')}" placeholder="https://maps.google.com/..."></div>
          <div class="field"><label>${L('استقبال الحجوزات على', 'Bookings go to')}</label>
            <select id="pt-booking-to">
              <option value="clinic" ${(p.bookingTo || 'clinic') === 'clinic' ? 'selected' : ''}>${L('واتساب العيادة', 'Clinic WhatsApp')}</option>
              <option value="doctor" ${p.bookingTo === 'doctor' ? 'selected' : ''}>${L('واتساب الطبيب', 'Doctor WhatsApp')}</option>
            </select>
          </div>
        </div>
        <div class="row gap mt-3" style="flex-wrap:wrap">
          <button class="btn btn-primary btn-bilingual" onclick="App.savePortalSettings()">
            <span class="btn-ar">حفظ</span><span class="btn-en">Save</span>
          </button>
          <a class="btn btn-ghost btn-bilingual" href="portal.html" target="_blank">
            <span class="btn-ar">🌐 فتح بوابة المريض</span><span class="btn-en">🌐 Open Portal</span>
          </a>
        </div>
      </div>`;
  },
  _licenseSettingsHtml() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const lic = (DB.meta && DB.meta.license) || { tier: 'clinic' };
    const tier = this.tier();
    const tl = TIER_LABELS[tier] || TIER_LABELS.clinic;
    const roles = (TIER_ROLES[tier] || []).map(r => T('role_' + r)).join('، ');
    const showImpl = !!this._implUnlocked;
    return `
      <div class="settings-section">
        <div class="settings-title">🔑 ${L('الترخيص والباقة', 'License & Plan')}</div>
        <div class="lic-current">
          <div><span class="muted">${L('باقتك الحالية', 'Current plan')}:</span> <b>${L(tl.ar, tl.en)}</b></div>
          <div class="muted" style="font-size:12px">${L('الأدوار المتاحة', 'Available roles')}: ${esc(roles)}</div>
          ${lic.key ? `<div class="muted" style="font-size:11px;margin-top:4px">${L('المفتاح', 'Key')}: ${esc(lic.key)}</div>` : ''}
        </div>
        <div class="form-grid mt-3">
          <div class="field span-2"><label>${L('تفعيل بمفتاح ترخيص', 'Activate with a license key')}</label>
            <input type="text" id="lic-key" placeholder="MX-CLINIC-XXXX-XXXX"></div>
        </div>
        <div class="row gap mt-2" style="flex-wrap:wrap">
          <button class="btn btn-primary btn-bilingual" onclick="App.activateLicense()"><span class="btn-ar">تفعيل</span><span class="btn-en">Activate</span></button>
          <button class="btn btn-ghost btn-sm" onclick="App._unlockImplementer()">🔧 ${L('وضع المنفّذ', 'Implementer mode')}</button>
        </div>
        ${showImpl ? `
        <div class="impl-panel">
          <div class="settings-title" style="font-size:13px">🔧 ${L('مولّد المفاتيح (للمنفّذ)', 'Key generator (implementer)')}</div>
          <div class="muted mb-2" style="font-size:12px">${L('أنشئ مفتاحاً للعميل حسب الباقة المدفوعة، وسلّمه له لتفعيله.', 'Generate a key per the paid plan and hand it to the client to activate.')}</div>
          <div class="row gap" style="flex-wrap:wrap">
            ${Object.keys(TIER_LABELS).map(t => `<button class="btn btn-sm btn-bilingual" onclick="App._genKey('${t}')">${L(TIER_LABELS[t].ar, TIER_LABELS[t].en)}</button>`).join('')}
          </div>
          <div id="impl-key-out" class="impl-key-out"></div>
        </div>` : ''}
      </div>`;
  },
  activateLicense() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const key = (document.getElementById('lic-key').value || '').trim();
    const res = LIC.parse(key);
    if (!res.valid) { Toast.show(L('مفتاح غير صالح', 'Invalid key'), 'error'); return; }
    DB.meta.license = { tier: res.tier, key: key.toUpperCase(), activatedAt: Date.now() };
    dbSave();
    Toast.show(L('✓ تم التفعيل: ' + L(TIER_LABELS[res.tier].ar, TIER_LABELS[res.tier].en), '✓ Activated: ' + TIER_LABELS[res.tier].en), 'success');
    this.render_settings();
  },
  _unlockImplementer() {
    const code = window.prompt(State.lang === 'en' ? 'Implementer code:' : 'رمز المنفّذ:', '');
    if (code === null) return;
    if (code.trim() === IMPLEMENTER_CODE) { this._implUnlocked = true; this.render_settings(); }
    else Toast.show(State.lang === 'en' ? 'Wrong code' : 'رمز خاطئ', 'error');
  },
  _genKey(tier) {
    const key = LIC.generate(tier);
    const out = document.getElementById('impl-key-out');
    if (out) out.innerHTML = `<div class="impl-key">${esc(key)}</div><button class="btn btn-sm btn-ghost" onclick="navigator.clipboard&&navigator.clipboard.writeText('${key}');Toast.show('${State.lang === 'en' ? 'Copied' : 'تم النسخ'}','success')">📋 ${State.lang === 'en' ? 'Copy' : 'نسخ'}</button>`;
  },

  _cloudSettingsHtml() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const c = (DB.meta && DB.meta.cloud) || {};
    const online = Cloud.configured();
    const authed = Cloud.loggedIn();
    return `
      <div class="settings-section">
        <div class="settings-title">☁️ ${L('المزامنة السحابية', 'Cloud Sync')}</div>
        <div class="muted mb-2" style="font-size:12px;line-height:1.7">
          ${L('اربط التطبيق بخادمك (بعد نشره) لمزامنة آمنة بين الأجهزة ونسخ احتياطي سحابي. <b>التشفير على جهازك</b> — الخادم لا يرى بيانات المرضى.', 'Connect to your deployed server for secure multi-device sync and cloud backup. <b>Encrypted on your device</b> — the server never sees patient data.')}
        </div>
        <div class="form-grid">
          <div class="field span-2"><label>${L('رابط الـ API', 'API URL')}</label><input type="text" id="cl-url" value="${esc(c.apiUrl || '')}" placeholder="https://xxx.replit.dev"></div>
          <div class="field"><label>${L('البريد', 'Email')}</label><input type="email" id="cl-email" value="${esc(c.email || '')}" placeholder="clinic@example.com"></div>
          <div class="field"><label>${L('كلمة مرور الحساب', 'Account password')}</label><input type="password" id="cl-pass" placeholder="••••••"></div>
          <div class="field span-2"><label>${L('عبارة تشفير البيانات (سرّية — تبقى على جهازك)', 'Data passphrase (secret — stays on your device)')}</label><input type="password" id="cl-phrase" value="${esc(c.passphrase || '')}" placeholder="${L('عبارة قوية تذكرها', 'a strong phrase you remember')}"></div>
        </div>
        <div class="row gap mt-2" style="flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" onclick="App.cloudSaveConfig()">💾 ${L('حفظ الإعدادات', 'Save config')}</button>
          <button class="btn btn-ghost btn-sm" onclick="App.cloudRegister()">🆕 ${L('إنشاء حساب', 'Register')}</button>
          <button class="btn btn-primary btn-sm" onclick="App.cloudLogin()">🔓 ${L('تسجيل الدخول', 'Login')}</button>
          ${authed ? `<button class="btn btn-ghost btn-sm" onclick="App.cloudLogout()">🚪 ${L('خروج', 'Logout')}</button>` : ''}
        </div>
        <div class="lic-current mt-3">
          <div><span class="muted">${L('الحالة', 'Status')}:</span> <b>${online ? (authed ? '🟢 ' + L('متصل ومسجّل', 'Connected & signed in') : '🟡 ' + L('مهيّأ — غير مسجّل', 'Configured — not signed in')) : '⚪ ' + L('غير مفعّل (أوفلاين)', 'Off (offline-only)')}</b></div>
        </div>
        ${authed ? `
        <div class="form-grid mt-3">
          <div class="field span-2"><label>${L('تفعيل ترخيص من الخادم', 'Activate license (server)')}</label><input type="text" id="cl-lickey" placeholder="MX-CLINIC-XXXX-XXXX"></div>
        </div>
        <div class="row gap mt-2" style="flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" onclick="App.cloudActivate()">🔑 ${L('تفعيل', 'Activate')}</button>
          <button class="btn btn-primary btn-sm" onclick="App.cloudSyncNow()">🔄 ${L('مزامنة الآن', 'Sync now')}</button>
          <button class="btn btn-ghost btn-sm" onclick="App.cloudBackupNow()">⬆️ ${L('نسخة سحابية', 'Cloud backup')}</button>
          <label class="ad-toggle"><input type="checkbox" id="cl-auto" ${c.autoSync ? 'checked' : ''} onchange="App.cloudToggleAuto(this.checked)"> ${L('مزامنة تلقائية', 'Auto-sync')}</label>
        </div>` : ''}
      </div>`;
  },
  cloudSaveConfig() {
    DB.meta = DB.meta || {};
    const cur = DB.meta.cloud || {};
    DB.meta.cloud = {
      apiUrl: document.getElementById('cl-url').value.trim(),
      email: document.getElementById('cl-email').value.trim(),
      passphrase: document.getElementById('cl-phrase').value,
      autoSync: !!cur.autoSync,
    };
    dbSave();
    Toast.show(T('saved'), 'success');
    this.render_settings();
  },
  async cloudRegister() {
    this.cloudSaveConfig();
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const email = (DB.meta.cloud.email || '').trim();
    const pass = document.getElementById('cl-pass').value;
    if (!Cloud.configured() || !email || !pass) { Toast.show(L('أدخل الرابط والبريد وكلمة المرور', 'Enter URL, email & password'), 'warn'); return; }
    try { await Cloud.register((DB.meta.clinicName || 'Clinic'), email, pass); Toast.show(L('✓ تم إنشاء الحساب وتسجيل الدخول', '✓ Registered & signed in'), 'success'); this.render_settings(); }
    catch (e) { Toast.show('⛔ ' + ((e.error && e.error.message) || e.message || L('فشل', 'Failed')), 'error'); }
  },
  async cloudLogin() {
    this.cloudSaveConfig();
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const email = (DB.meta.cloud.email || '').trim();
    const pass = document.getElementById('cl-pass').value;
    if (!Cloud.configured() || !email || !pass) { Toast.show(L('أدخل الرابط والبريد وكلمة المرور', 'Enter URL, email & password'), 'warn'); return; }
    try { await Cloud.login(email, pass); Toast.show(L('✓ تم تسجيل الدخول', '✓ Signed in'), 'success'); this.render_settings(); }
    catch (e) { Toast.show('⛔ ' + ((e.error && e.error.message) || e.message || L('فشل الدخول', 'Login failed')), 'error'); }
  },
  cloudLogout() { Cloud.logout(); Toast.show(State.lang === 'en' ? 'Signed out' : 'تم الخروج', 'success'); this.render_settings(); },
  async cloudActivate() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const key = (document.getElementById('cl-lickey').value || '').trim();
    if (!key) return;
    try {
      const res = await Cloud.activateLicense(key);
      DB.meta.license = { tier: res.tier, key: key.toUpperCase(), activatedAt: Date.now(), serverValidated: true };
      dbSave();
      Toast.show(L('✓ تم التفعيل من الخادم: ', '✓ Activated (server): ') + res.tier, 'success');
      this.render_settings();
    } catch (e) { Toast.show('⛔ ' + ((e.error && e.error.message) || e.message || L('فشل التفعيل', 'Activation failed')), 'error'); }
  },
  _cloudPass() {
    const p = (DB.meta.cloud && DB.meta.cloud.passphrase) || '';
    if (p) return p;
    return window.prompt(State.lang === 'en' ? 'Data passphrase:' : 'عبارة تشفير البيانات:', '') || '';
  },
  async cloudSyncNow() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    if (!Cloud.loggedIn()) { Toast.show(L('سجّل الدخول أولاً', 'Sign in first'), 'warn'); return; }
    const pass = this._cloudPass(); if (!pass) return;
    Toast.show(L('🔄 جارٍ المزامنة…', '🔄 Syncing…'), 'info');
    try {
      const pulled = await Cloud.pull(pass);
      if (!pulled.upToDate) { try { dbLoad(); } catch (e) {} }
      const pushed = await Cloud.push(pass);
      if (pushed.conflict) {
        await Cloud.pull(pass); try { dbLoad(); } catch (e) {}
        await Cloud.push(pass);
      }
      DB.meta.cloud = DB.meta.cloud || {}; DB.meta.cloud.lastSync = Date.now(); dbSave();
      Toast.show(L('✓ تمت المزامنة', '✓ Synced'), 'success');
      this.renderCurrent();
    } catch (e) {
      const code = e && e.error && e.error.code;
      const msg = code === 'LICENSE_REQUIRED' || code === 'NO_LICENSE' ? L('يلزم تفعيل ترخيص للمزامنة', 'A license is required for sync')
        : (e.error && e.error.message) || e.message || L('فشل المزامنة', 'Sync failed');
      Toast.show('⛔ ' + msg, 'error');
    }
  },
  async cloudBackupNow() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    if (!Cloud.loggedIn()) { Toast.show(L('سجّل الدخول أولاً', 'Sign in first'), 'warn'); return; }
    const pass = this._cloudPass(); if (!pass) return;
    try {
      const env = await Cloud._encrypt(pass);
      const r = await Cloud.apiFetch(Cloud.v1() + '/backups', { method: 'POST', headers: Cloud.headers(true), body: JSON.stringify({ ...env, label: 'manual', clientUpdatedAt: new Date().toISOString() }) });
      if (!r.ok) throw await r.json();
      Toast.show(L('✓ تم رفع نسخة سحابية مشفّرة', '✓ Encrypted cloud backup uploaded'), 'success');
    } catch (e) { Toast.show('⛔ ' + ((e.error && e.error.message) || e.message || L('فشل', 'Failed')), 'error'); }
  },
  cloudToggleAuto(on) {
    DB.meta.cloud = DB.meta.cloud || {}; DB.meta.cloud.autoSync = !!on; dbSave();
    if (on && Cloud.loggedIn()) this._startAutoSync();
  },
  _startAutoSync() {
    if (this._autoSyncTimer) return;
    this._autoSyncTimer = setInterval(() => {
      if (DB.meta.cloud && DB.meta.cloud.autoSync && Cloud.loggedIn()) this.cloudSyncNow();
    }, 5 * 60 * 1000); // every 5 minutes
  },

  savePortalSettings() {
    DB.meta = DB.meta || {};
    DB.meta.portal = {
      doctorWa: document.getElementById('pt-doctor-wa').value.trim(),
      clinicWa: document.getElementById('pt-clinic-wa').value.trim(),
      hours: document.getElementById('pt-hours').value.trim(),
      mapsUrl: document.getElementById('pt-maps').value.trim(),
      bookingTo: document.getElementById('pt-booking-to').value || 'clinic',
    };
    dbSave();
    Toast.show(T('saved'), 'success');
  },

  saveAiSettings() {
    DB.meta = DB.meta || {};
    const provider = (document.getElementById('ai-provider') || {}).value || 'gemini';
    const defModel = provider === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini';
    DB.meta.ai = {
      enabled: document.getElementById('ai-enabled').checked,
      provider,
      apiKey: document.getElementById('ai-key').value.trim(),
      model: document.getElementById('ai-model').value.trim() || defModel,
      endpoint: document.getElementById('ai-endpoint').value.trim(),
    };
    dbSave();
    Toast.show(T('saved'), 'success');
  },

  // ─── TASKS (staff assignment + push) ──────────────────────
  async render_tasks() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const body = document.getElementById('tasks-body');
    if (!Cloud.configured() || !Cloud.loggedIn()) {
      body.innerHTML = `<div class="empty-state">${L('فعّل المزامنة السحابية وسجّل الدخول أولاً (الإعدادات ← المزامنة السحابية) لاستخدام المهام والإشعارات.', 'Enable Cloud Sync and sign in first (Settings → Cloud Sync) to use Tasks & notifications.')}</div>`;
      return;
    }
    body.innerHTML = `<div class="ai-loading"><div class="ai-spinner"></div></div>`;
    let tasks = [];
    try { tasks = await Tasks.list(); }
    catch (e) { body.innerHTML = `<div class="empty-state">${L('تعذّر تحميل المهام', 'Could not load tasks')}: ${esc((e && e.error && e.error.message) || e.message || '')}</div>`; return; }

    const pushOn = localStorage.getItem('mx_push_enabled') === '1';
    const pushBtn = `<button class="btn btn-ghost btn-block" onclick="App.enableTaskPush()" style="margin-bottom:12px">
      ${pushOn ? '🔔 ' + L('الإشعارات مفعّلة — إعادة المزامنة', 'Notifications on — re-sync') : '🔔 ' + L('تفعيل إشعارات المهام على هذا الجهاز', 'Enable task notifications on this device')}</button>`;

    const open = tasks.filter(t => t.status === 'open');
    const done = tasks.filter(t => t.status === 'done');
    const row = (t) => `
      <div class="task-row ${t.status === 'done' ? 'task-done' : ''}">
        <div class="task-main">
          <div class="task-title">${esc(t.title)}</div>
          ${t.note ? `<div class="task-note">${esc(t.note)}</div>` : ''}
          <div class="task-meta">👤 ${esc(t.assigneeName)} • ${esc(t.assignerName)}${t.dueAt ? ' • ⏰ ' + new Date(t.dueAt).toLocaleDateString() : ''}</div>
        </div>
        <div class="task-actions">
          ${t.status === 'open'
            ? `<button class="icon-btn" title="${L('إنهاء','Done')}" onclick="App.taskDone('${t.id}')">✓</button>`
            : `<button class="icon-btn" title="${L('إعادة فتح','Reopen')}" onclick="App.taskReopen('${t.id}')">↺</button>`}
          <button class="icon-btn" title="${L('حذف','Delete')}" onclick="App.taskDelete('${t.id}')">🗑️</button>
        </div>
      </div>`;

    body.innerHTML = pushBtn +
      `<div class="task-section-label">${L('مفتوحة', 'Open')} (${open.length})</div>` +
      (open.length ? open.map(row).join('') : `<div class="empty-state">${L('لا مهام مفتوحة', 'No open tasks')}</div>`) +
      (done.length ? `<div class="task-section-label" style="margin-top:16px">${L('منجزة', 'Done')} (${done.length})</div>` + done.map(row).join('') : '');
  },

  openNewTask() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const staff = (DB.staff || []).filter(s => !s.isOwner || true); // include all staff
    let ov = document.getElementById('task-modal');
    if (!ov) { ov = document.createElement('div'); ov.id = 'task-modal'; ov.className = 'overlay';
      ov.addEventListener('click', e => { if (e.target === ov) ov.classList.remove('open'); }); document.body.appendChild(ov); }
    const chips = staff.map(s => `<button type="button" class="chip" data-staff="${esc(s.id)}" data-name="${esc(s.name)}" onclick="App._pickTaskStaff(this)">${esc(s.name)}</button>`).join('');
    ov.innerHTML = `
      <div class="modal modal-md">
        <div class="modal-head"><h3>📋 ${L('مهمة جديدة', 'New Task')}</h3>
          <button class="icon-btn" onclick="document.getElementById('task-modal').classList.remove('open')">×</button></div>
        <div class="modal-body">
          <div class="muted" style="font-size:11.5px;margin-bottom:8px">⚠️ ${L('لا تكتب معلومات مريض حساسة هنا — تمرّ عبر الخادم.', 'Do not put sensitive patient info here — it passes through the server.')}</div>
          <div class="field"><label>${L('عنوان المهمة', 'Task title')}</label><input type="text" id="task-title" placeholder="${L('مثال: تجهيز غرفة العمليات', 'e.g. Prepare operatory room')}"></div>
          <div class="field"><label>${L('تفاصيل (اختياري)', 'Note (optional)')}</label><input type="text" id="task-note"></div>
          <div class="field"><label>${L('تكليف إلى', 'Assign to')}</label>
            <div class="chip-row" id="task-staff-chips">${chips}</div></div>
          <div class="field"><label>${L('تاريخ الاستحقاق (اختياري)', 'Due date (optional)')}</label><input type="date" id="task-due"></div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-primary btn-block" onclick="App.saveNewTask()">${L('إرسال المهمة', 'Send Task')}</button>
        </div>
      </div>`;
    this._taskAssignee = null;
    ov.classList.add('open');
  },
  _pickTaskStaff(btn) {
    this._taskAssignee = { id: btn.dataset.staff, name: btn.dataset.name };
    document.querySelectorAll('#task-staff-chips .chip').forEach(c => c.classList.remove('on'));
    btn.classList.add('on');
  },
  async saveNewTask() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const title = document.getElementById('task-title').value.trim();
    if (!title) { Toast.show(L('اكتب عنوان المهمة', 'Enter a task title'), 'error'); return; }
    if (!this._taskAssignee) { Toast.show(L('اختر الموظف المكلّف', 'Pick an assignee'), 'error'); return; }
    const me = (State.user && State.user.name) || (DB.staff.find(s => s.isOwner) || {}).name || 'Owner';
    const due = document.getElementById('task-due').value;
    try {
      await Tasks.create({
        title, note: document.getElementById('task-note').value.trim(),
        assignerName: me, assigneeStaffId: this._taskAssignee.id, assigneeName: this._taskAssignee.name,
        dueAt: due ? new Date(due).toISOString() : null,
      });
      document.getElementById('task-modal').classList.remove('open');
      Toast.show(L('✓ أُرسلت المهمة', '✓ Task sent'), 'success');
      this.render_tasks();
    } catch (e) { Toast.show((e && e.error && e.error.message) || e.message || 'Error', 'error'); }
  },
  async taskDone(id) { try { await Tasks.setStatus(id, 'done'); this.render_tasks(); } catch (e) { Toast.show('Error', 'error'); } },
  async taskReopen(id) { try { await Tasks.setStatus(id, 'open'); this.render_tasks(); } catch (e) { Toast.show('Error', 'error'); } },
  taskDelete(id) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    this.confirm(L('حذف هذه المهمة؟', 'Delete this task?'), async () => {
      try { await Tasks.remove(id); this.render_tasks(); } catch (e) { Toast.show('Error', 'error'); }
    });
  },
  async enableTaskPush() {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const me = State.user || {};
    const staffId = me.id || (DB.staff.find(s => s.isOwner) || {}).id || 'owner';
    try { await Tasks.enablePush(staffId); Toast.show(L('✓ تم تفعيل الإشعارات', '✓ Notifications enabled'), 'success'); this.render_tasks(); }
    catch (e) { Toast.show((e && e.message) || 'Error', 'error'); }
  },

  _aiProviderHint(v) {
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const hint = document.getElementById('ai-provider-hint');
    const model = document.getElementById('ai-model');
    if (v === 'gemini') {
      if (model && (!model.value || model.value.startsWith('gpt'))) model.value = 'gemini-2.0-flash';
      if (hint) hint.textContent = L('Gemini: اترك رابط Worker فارغاً لاستخدام مفتاح العيادة مباشرة، أو ضع رابط الـ Worker لإخفاء المفتاح.', 'Gemini: leave Worker URL empty to use the clinic key directly, or set the Worker URL to hide the key.');
    } else {
      if (model && (!model.value || model.value.startsWith('gemini'))) model.value = 'gpt-4o-mini';
      if (hint) hint.textContent = L('OpenAI-compatible: ضع Endpoint كامل في حقل Worker، والمفتاح في حقل المفتاح.', 'OpenAI-compatible: put the full endpoint in the Worker field and the key in the key field.');
    }
  },

  saveClinicInfo() {
    DB.meta = DB.meta || {};
    DB.meta.clinicName = document.getElementById('st-clinic-name').value.trim();
    DB.meta.clinicNameEn = document.getElementById('st-clinic-name-en').value.trim();
    DB.meta.doctorName = document.getElementById('st-doctor-name').value.trim();
    DB.meta.clinicPhone = document.getElementById('st-clinic-phone').value.trim();
    DB.meta.clinicAddress = document.getElementById('st-clinic-address').value.trim();
    dbSave();
    Toast.show(T('saved'), 'success');
    document.getElementById('clinic-name-display').textContent = DB.meta.clinicName;
  },

  savePins() {
    DB.meta = DB.meta || {};
    DB.meta.pins = DB.meta.pins || {};
    DB.meta.pins.owner = document.getElementById('st-pin-owner').value || '1234';
    DB.meta.pins.reception = document.getElementById('st-pin-reception').value || '0000';
    const secEl = document.getElementById('st-pin-secretary');
    if (secEl) DB.meta.pins.secretary = secEl.value || '4321';
    dbSave();
    Toast.show(T('pinsSaved'), 'success');
  },

  // ─── PATIENT-FACING PAGES ─────────────────────────────────
  render_myfile() {
    const pt = DB.patients.find(p => p.id === State.user.ptId);
    if (!pt) { document.getElementById('myfile-body').innerHTML = `<div class="empty-state">${T('noFile')}</div>`; return; }
    document.getElementById('myfile-body').innerHTML = this.profInfoHtml(pt);
  },
  render_myappts() {
    const pt = DB.patients.find(p => p.id === State.user.ptId);
    if (!pt) return;
    document.getElementById('myappts-body').innerHTML = this.profApptsHtml(pt);
  },
  render_myrx() {
    const pt = DB.patients.find(p => p.id === State.user.ptId);
    if (!pt) return;
    document.getElementById('myrx-body').innerHTML = this.profRxHtml(pt);
  },

  // ─── ABOUT ────────────────────────────────────────────────
  render_about() {
    document.getElementById('about-body').innerHTML = `
      <div class="about-card">
        <div class="about-logo">M</div>
        <h2>المختصر دنتال — Mukhtasar Dental</h2>
        <p class="muted">${T('version')}: 2.10.0 • 2026-06-16</p>
        <p>${T('aboutText')}</p>
        <div class="about-credit">
          <b>${T('developer')}:</b><br>
          مؤسسة الإبداع الرقمي للحلول البرمجية<br>
          Digital Innovation Foundation for Software Solutions<br>
          <span class="muted">د. أحمد عبيد المحمدي — Fallujah, Iraq</span>
        </div>
        <div class="about-contact">
          <a href="https://wa.me/9647810151042" target="_blank" class="btn btn-success btn-bilingual">
            <span class="btn-ar">واتساب</span><span class="btn-en">WhatsApp</span>
          </a>
        </div>
      </div>
    `;
  },

  // ════════════════════════════════════════════════════════════
  // ─── MODAL HANDLERS ──────────────────────────────────────────
  // ════════════════════════════════════════════════════════════

  // PATIENT
  openAddPatient() {
    document.getElementById('mo-patient-title').textContent = T('newPatient');
    document.getElementById('mp-id').value = '';
    document.getElementById('mp-name').value = '';
    document.getElementById('mp-phone').value = '';
    document.getElementById('mp-age').value = '';
    document.getElementById('mp-gender').value = 'male';
    document.getElementById('mp-address').value = '';
    document.getElementById('mp-allergies').value = '';
    document.getElementById('mp-medical').value = '';
    document.getElementById('mp-notes').value = '';
    this.openModal('mo-patient');
  },
  openEditPatient(id) {
    const p = DB.patients.find(x => x.id === id);
    if (!p) return;
    document.getElementById('mo-patient-title').textContent = T('editPatient');
    document.getElementById('mp-id').value = p.id;
    document.getElementById('mp-name').value = p.name || '';
    document.getElementById('mp-phone').value = p.phone || '';
    document.getElementById('mp-age').value = p.age || '';
    document.getElementById('mp-gender').value = p.gender || 'male';
    document.getElementById('mp-address').value = p.address || '';
    document.getElementById('mp-allergies').value = p.allergies || '';
    document.getElementById('mp-medical').value = p.medical || '';
    document.getElementById('mp-notes').value = p.notes || '';
    this.openModal('mo-patient');
  },
  savePatient() {
    // Defensive field reads (never throw if an input is missing)
    const g = (elId) => { const el = document.getElementById(elId); return el ? el.value : ''; };
    const id = g('mp-id');
    const name = (g('mp-name') || '').trim();
    if (!name) { Toast.show(T('nameRequired'), 'warn'); return; }
    snapshotForUndo(State.lang === 'en' ? 'savePatient' : 'savePatient');
    const data = {
      name,
      phone: g('mp-phone').trim(),
      age: +g('mp-age') || null,
      gender: g('mp-gender') || 'male',
      address: g('mp-address').trim(),
      allergies: g('mp-allergies').trim(),
      medical: g('mp-medical').trim(),
      notes: g('mp-notes').trim(),
      updatedAt: Date.now(),
    };
    if (id) {
      const p = DB.patients.find(x => x.id === id);
      if (p) Object.assign(p, data);
    } else {
      data.id = uid('pt_');
      data.createdAt = Date.now();
      data.chart = {};
      DB.patients.push(data);
    }
    dbSave();
    this.closeModal('mo-patient');
    Toast.show(T('saved'), 'success');
    // Clear any stale search filter so the new patient is always visible, then refresh the list
    State.ptFilter = '';
    const searchEl = document.getElementById('pt-search');
    if (searchEl) searchEl.value = '';
    State.currentPage = 'patients';
    this.go('patients');
  },
  deletePatient(id) {
    this.confirm(T('confirmDeletePatient'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.patients = DB.patients.filter(p => p.id !== id);
      DB.appointments = DB.appointments.filter(a => a.ptId !== id);
      DB.plans = DB.plans.filter(p => p.ptId !== id);
      DB.payments = DB.payments.filter(p => p.ptId !== id);
      DB.prescriptions = DB.prescriptions.filter(r => r.ptId !== id);
      // cascade the rest so no orphaned records remain
      if (DB.cases)      DB.cases      = DB.cases.filter(c => c.ptId !== id);
      if (DB.reminders)  DB.reminders  = DB.reminders.filter(r => r.ptId !== id);
      if (DB.voiceNotes) DB.voiceNotes = DB.voiceNotes.filter(v => v.ptId !== id);
      if (DB.referrals)  DB.referrals  = DB.referrals.filter(r => r.ptId !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.go('patients');
    });
  },

  // APPOINTMENT
  openAddAppt() {
    this._openApptModal(null, null);
  },
  openAddApptForPatient(ptId) {
    this._openApptModal(null, ptId);
  },
  openEditAppt(id) {
    this._openApptModal(id, null);
  },
  _openApptModal(id, ptIdFixed) {
    const a = id ? DB.appointments.find(x => x.id === id) : null;
    document.getElementById('mo-appt-title').textContent = a ? T('editAppt') : T('newAppt');
    document.getElementById('ma-id').value = a?.id || '';
    // Patient selector
    const sel = document.getElementById('ma-pt');
    sel.innerHTML = '<option value="">' + T('selectPatient') + '</option>' +
      DB.patients.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    sel.value = a?.ptId || ptIdFixed || '';
    document.getElementById('ma-date').value = a?.date || todayStr();
    document.getElementById('ma-time').value = a?.time || '10:00';
    document.getElementById('ma-purpose').value = a?.purpose || '';
    document.getElementById('ma-status').value = a?.status || 'scheduled';
    document.getElementById('ma-note').value = a?.note || '';
    this.openModal('mo-appt');
  },
  saveAppt() {
    snapshotForUndo(State.lang === 'en' ? 'saveAppt' : 'saveAppt');
    const id = document.getElementById('ma-id').value;
    const ptId = document.getElementById('ma-pt').value;
    if (!ptId) { Toast.show(T('selectPatient'), 'warn'); return; }
    const data = {
      ptId,
      date: document.getElementById('ma-date').value || todayStr(),
      time: document.getElementById('ma-time').value || '10:00',
      purpose: document.getElementById('ma-purpose').value.trim(),
      status: document.getElementById('ma-status').value,
      note: document.getElementById('ma-note').value.trim(),
      updatedAt: Date.now(),
    };
    if (id) {
      const a = DB.appointments.find(x => x.id === id);
      if (a) Object.assign(a, data);
    } else {
      data.id = uid('a_');
      data.createdAt = Date.now();
      DB.appointments.push(data);
    }
    dbSave();
    this.closeModal('mo-appt');
    Toast.show(T('saved'), 'success');
    this.renderCurrent();
  },
  deleteAppt(id) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.appointments = DB.appointments.filter(a => a.id !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.renderCurrent();
    });
  },

  // PLAN
  openNewPlan(ptId) {
    document.getElementById('mn-id').value = '';
    document.getElementById('mn-pt').value = ptId;
    document.getElementById('mn-pt-name').textContent =
      DB.patients.find(p => p.id === ptId)?.name || '';
    // type selector
    const sel = document.getElementById('mn-type');
    sel.innerHTML = TREATMENT_TYPES.map(t => `<option value="${t.id || t.key}">${t.ar} — ${t.en}</option>`).join('');
    // doctor selector
    const docSel = document.getElementById('mn-doctor');
    docSel.innerHTML = DB.staff.filter(s => s.role === 'doctor' || s.role === 'owner')
      .map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
    document.getElementById('mn-tooth').value = '';
    document.getElementById('mn-cost').value = TREATMENT_TYPES[0].defaultCost;
    document.getElementById('mn-sessions').value = TREATMENT_TYPES[0].sessions;
    document.getElementById('mn-notes').value = '';
    this.openModal('mo-plan');
  },
  planTypeChange() {
    const key = document.getElementById('mn-type').value;
    const t = TREATMENT_TYPES.find(x => (x.id || x.key) === key);
    if (t) {
      document.getElementById('mn-cost').value = t.defaultCost;
      document.getElementById('mn-sessions').value = t.sessions;
    }
  },
  editPlan(id) {
    const p = DB.plans.find(x => x.id === id);
    if (!p) return;
    document.getElementById('mn-id').value = p.id;
    document.getElementById('mn-pt').value = p.ptId;
    document.getElementById('mn-pt-name').textContent =
      DB.patients.find(x => x.id === p.ptId)?.name || '';
    const sel = document.getElementById('mn-type');
    sel.innerHTML = TREATMENT_TYPES.map(t => `<option value="${t.id || t.key}">${t.ar} — ${t.en}</option>`).join('');
    sel.value = p.type;
    const docSel = document.getElementById('mn-doctor');
    docSel.innerHTML = DB.staff.filter(s => s.role === 'doctor' || s.role === 'owner')
      .map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
    docSel.value = p.doctorId || '';
    document.getElementById('mn-tooth').value = p.tooth || (Array.isArray(p.teeth) ? p.teeth.join(', ') : '') || '';
    document.getElementById('mn-cost').value = p.totalCost || 0;
    document.getElementById('mn-sessions').value = (p.sessions || []).length || 1;
    document.getElementById('mn-notes').value = p.notes || '';
    this.openModal('mo-plan');
  },
  savePlan() {
    snapshotForUndo(State.lang === 'en' ? 'savePlan' : 'savePlan');
    const id = document.getElementById('mn-id').value;
    const ptId = document.getElementById('mn-pt').value;
    const type = document.getElementById('mn-type').value;
    const doctorId = document.getElementById('mn-doctor').value;
    const tooth = document.getElementById('mn-tooth').value.trim();
    const cost = +document.getElementById('mn-cost').value || 0;
    const numSessions = Math.max(1, +document.getElementById('mn-sessions').value || 1);
    const notes = document.getElementById('mn-notes').value.trim();

    if (id) {
      const p = DB.plans.find(x => x.id === id);
      if (p) {
        p.type = type; p.doctorId = doctorId; p.tooth = tooth;
        p.totalCost = cost; p.notes = notes; p.updatedAt = Date.now();
        // Adjust sessions array length
        p.sessions = p.sessions || [];
        while (p.sessions.length < numSessions) {
          p.sessions.push({ id: uid('s_'), idx: p.sessions.length, completed: false, done: false, date: '', paid: 0, notes: '' });
        }
        while (p.sessions.length > numSessions) p.sessions.pop();
        // Sync teeth (array) from tooth (string) for QF compat
        if (tooth) p.teeth = tooth.split(/[,،\s]+/).filter(Boolean);
      }
    } else {
      const sessions = [];
      for (let i = 0; i < numSessions; i++) {
        sessions.push({ id: uid('s_'), idx: i, completed: false, done: false, date: '', paid: 0, notes: '' });
      }
      DB.plans.push({
        id: uid('pl_'),
        ptId, type, doctorId,
        tooth, teeth: tooth ? tooth.split(/[,،\s]+/).filter(Boolean) : [],
        totalCost: cost, notes,
        sessions, status: 'active',
        createdAt: Date.now(),
      });
    }
    dbSave();
    this.closeModal('mo-plan');
    Toast.show(T('saved'), 'success');
    this.renderCurrent();
  },
  deletePlan(id) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.plans = DB.plans.filter(p => p.id !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.renderCurrent();
    });
  },
  completePlan(id) {
    const p = DB.plans.find(x => x.id === id);
    if (!p) return;
    p.status = 'completed';
    p.completedAt = Date.now();
    (p.sessions || []).forEach(s => { s.done = true; s.completed = true; });
    dbSave();
    Toast.show(T('completed'), 'success');
    this.renderCurrent();
  },

  // SESSION
  openSession(planId) {
    const p = DB.plans.find(x => x.id === planId);
    if (!p) return;
    document.getElementById('ms-plan-id').value = planId;
    const nextIdx = (p.sessions || []).findIndex(s => !(s.done || s.completed));
    document.getElementById('ms-info').innerHTML = `
      <div class="muted">${T('plan')}: ${esc((TREATMENT_TYPES.find(t => (t.id || t.key) === p.type) || {})[State.lang] || p.type)}</div>
      <div class="muted">${T('session')}: ${nextIdx + 1} / ${(p.sessions || []).length}</div>
    `;
    document.getElementById('ms-note').value = '';
    document.getElementById('ms-cost').value = '';
    this._sessionPhotos = [];
    const ph = document.getElementById('ms-photos');
    if (ph) ph.innerHTML = '';
    this.openModal('mo-session');
  },

  // Compress an image file → JPEG dataUrl (Promise). Shared by session photos.
  _compressImageFile(file, maxDim = 1600, quality = 0.85) {
    return new Promise((resolve) => {
      if (!file || !file.type || !file.type.startsWith('image/')) { resolve(null); return; }
      const img = new Image();
      const reader = new FileReader();
      reader.onload = (e) => {
        img.onload = () => {
          let w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            const r = Math.min(maxDim / w, maxDim / h);
            w = Math.round(w * r); h = Math.round(h * r);
          }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve(null);
        img.src = e.target.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  },

  async addSessionPhoto(kind, files) {
    this._sessionPhotos = this._sessionPhotos || [];
    const list = Array.from(files || []);
    if (!list.length) return;
    Toast.show(State.lang === 'en' ? 'Processing image…' : 'جارٍ معالجة الصورة…', 'info');
    for (const f of list) {
      const dataUrl = await this._compressImageFile(f);
      if (dataUrl) this._sessionPhotos.push({ id: uid('ph_'), dataUrl, kind: kind || 'photo', addedAt: Date.now() });
    }
    this._renderSessionPhotos();
  },

  removeSessionPhoto(i) {
    if (!this._sessionPhotos) return;
    this._sessionPhotos.splice(i, 1);
    this._renderSessionPhotos();
  },

  _renderSessionPhotos() {
    const el = document.getElementById('ms-photos');
    if (!el) return;
    const arr = this._sessionPhotos || [];
    el.innerHTML = arr.map((ph, i) => `
      <div class="ms-photo-thumb">
        <img src="${ph.dataUrl}" alt="" onclick="App.viewImage('${ph.dataUrl}')">
        <span class="ms-photo-tag">${ph.kind === 'xray' ? '🩻' : '📷'}</span>
        <button class="ms-photo-del" onclick="App.removeSessionPhoto(${i})" title="${State.lang === 'en' ? 'Remove' : 'حذف'}">✕</button>
      </div>
    `).join('');
  },

  // Lightweight fullscreen image viewer
  viewImage(src) {
    let ov = document.getElementById('img-viewer');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'img-viewer';
      ov.className = 'img-viewer';
      ov.onclick = () => ov.classList.remove('on');
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<img src="${src}" alt=""><button class="img-viewer-close">✕</button>`;
    ov.classList.add('on');
  },

  completeSession() {
    snapshotForUndo(State.lang === 'en' ? 'completeSession' : 'completeSession');
    const planId = document.getElementById('ms-plan-id').value;
    const p = DB.plans.find(x => x.id === planId);
    if (!p) return;
    const idx = (p.sessions || []).findIndex(s => !(s.done || s.completed));
    if (idx === -1) { Toast.show(T('allSessionsDone'), 'warn'); return; }
    p.sessions[idx].done = true;
    p.sessions[idx].completed = true;
    p.sessions[idx].completedAt = Date.now();
    p.sessions[idx].date = p.sessions[idx].date || todayStr();
    p.sessions[idx].note = document.getElementById('ms-note').value.trim();
    // Attach session photos / X-rays (if any were added)
    if (this._sessionPhotos && this._sessionPhotos.length) {
      p.sessions[idx].photos = this._sessionPhotos.slice();
    }
    // Optional partial payment
    const cost = +document.getElementById('ms-cost').value || 0;
    if (cost > 0) {
      DB.payments.push({
        id: uid('py_'),
        ptId: p.ptId,
        planId: p.id,
        amount: cost,
        method: 'cash',
        date: todayStr(),
        notes: T('sessionPayment'),
        createdAt: Date.now(),
      });
    }
    // Auto-complete plan if all done
    if (p.sessions.every(s => s.done || s.completed)) {
      p.status = 'completed';
      p.completedAt = Date.now();
    }
    // Only clear photos & close the modal AFTER a confirmed save — never lose data on a full disk
    const ok = dbSave();
    if (!ok) {
      Toast.show(State.lang === 'en'
        ? '⛔ Storage full — session NOT saved. Free space (delete large photos/X-rays) then retry.'
        : '⛔ التخزين ممتلئ — لم تُحفَظ الجلسة. فرّغ مساحة (احذف صوراً/أشعة كبيرة) ثم أعد المحاولة.', 'error');
      return;
    }
    this._sessionPhotos = [];
    this.closeModal('mo-session');
    Toast.show(T('sessionRecorded'), 'success');
    this.renderCurrent();
  },

  // PAYMENT
  openAddPayment(ptId) {
    document.getElementById('mpy-id').value = '';
    const sel = document.getElementById('mpy-pt');
    sel.innerHTML = '<option value="">' + T('selectPatient') + '</option>' +
      DB.patients.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    sel.value = ptId || '';
    document.getElementById('mpy-amount').value = '';
    document.getElementById('mpy-method').value = 'cash';
    document.getElementById('mpy-date').value = todayStr();
    document.getElementById('mpy-notes').value = '';
    this.openModal('mo-payment');
  },
  savePayment() {
    snapshotForUndo(State.lang === 'en' ? 'savePayment' : 'savePayment');
    const ptId = document.getElementById('mpy-pt').value;
    const amount = +document.getElementById('mpy-amount').value || 0;
    if (!ptId) { Toast.show(T('selectPatient'), 'warn'); return; }
    if (amount <= 0) { Toast.show(T('amountRequired'), 'warn'); return; }
    DB.payments.push({
      id: uid('py_'),
      ptId, amount,
      method: document.getElementById('mpy-method').value,
      date: document.getElementById('mpy-date').value || todayStr(),
      notes: document.getElementById('mpy-notes').value.trim(),
      createdAt: Date.now(),
    });
    dbSave();
    this.closeModal('mo-payment');
    Toast.show(T('paymentRecorded'), 'success');
    this.renderCurrent();
  },
  deletePayment(id) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.payments = DB.payments.filter(p => p.id !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.renderCurrent();
    });
  },

  // EXPENSE
  openAddExpense() {
    document.getElementById('me-id').value = '';
    document.getElementById('me-category').value = '';
    document.getElementById('me-amount').value = '';
    document.getElementById('me-date').value = todayStr();
    document.getElementById('me-notes').value = '';
    this.openModal('mo-expense');
  },
  saveExpense() {
    snapshotForUndo(State.lang === 'en' ? 'saveExpense' : 'saveExpense');
    const amount = +document.getElementById('me-amount').value || 0;
    if (amount <= 0) { Toast.show(T('amountRequired'), 'warn'); return; }
    DB.expenses.push({
      id: uid('e_'),
      category: document.getElementById('me-category').value.trim() || T('general'),
      amount,
      date: document.getElementById('me-date').value || todayStr(),
      notes: document.getElementById('me-notes').value.trim(),
      createdAt: Date.now(),
    });
    dbSave();
    this.closeModal('mo-expense');
    Toast.show(T('saved'), 'success');
    this.renderCurrent();
  },
  deleteExpense(id) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.expenses = DB.expenses.filter(e => e.id !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.renderCurrent();
    });
  },

  // STAFF
  openAddStaff() {
    document.getElementById('mstf-id').value = '';
    document.getElementById('mstf-name').value = '';
    document.getElementById('mstf-role').value = 'doctor';
    document.getElementById('mstf-phone').value = '';
    document.getElementById('mstf-pin').value = '';
    document.getElementById('mstf-commission').value = '';
    this.openModal('mo-staff');
  },
  openEditStaff(id) {
    const s = DB.staff.find(x => x.id === id);
    if (!s) return;
    document.getElementById('mstf-id').value = s.id;
    document.getElementById('mstf-name').value = s.name;
    document.getElementById('mstf-role').value = s.role;
    document.getElementById('mstf-phone').value = s.phone || '';
    document.getElementById('mstf-pin').value = s.pin || '';
    document.getElementById('mstf-commission').value = s.commissionPct || '';
    this.openModal('mo-staff');
  },
  saveStaff() {
    snapshotForUndo(State.lang === 'en' ? 'saveStaff' : 'saveStaff');
    const id = document.getElementById('mstf-id').value;
    const name = document.getElementById('mstf-name').value.trim();
    if (!name) { Toast.show(T('nameRequired'), 'warn'); return; }
    const data = {
      name,
      role: document.getElementById('mstf-role').value,
      phone: document.getElementById('mstf-phone').value.trim(),
      pin: document.getElementById('mstf-pin').value.trim(),
      commissionPct: +document.getElementById('mstf-commission').value || 0,
      updatedAt: Date.now(),
    };
    if (id) {
      const s = DB.staff.find(x => x.id === id);
      if (s) Object.assign(s, data);
    } else {
      data.id = uid('st_');
      data.createdAt = Date.now();
      DB.staff.push(data);
    }
    dbSave();
    this.closeModal('mo-staff');
    Toast.show(T('saved'), 'success');
    this.renderCurrent();
  },
  deleteStaff(id) {
    const s = DB.staff.find(x => x.id === id);
    if (!s || s.role === 'owner') { Toast.show(T('cannotDeleteOwner'), 'warn'); return; }
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.staff = DB.staff.filter(x => x.id !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.renderCurrent();
    });
  },

  // RX
  openNewRx(ptId) {
    document.getElementById('mrx-id').value = '';
    const sel = document.getElementById('mrx-pt');
    sel.innerHTML = '<option value="">' + T('selectPatient') + '</option>' +
      DB.patients.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    sel.value = ptId || '';
    document.getElementById('mrx-date').value = todayStr();
    document.getElementById('mrx-notes').value = '';
    document.getElementById('mrx-meds').innerHTML = '';
    SEED_MEDS.slice(0, 1).forEach(() => this.addRxMed());
    // Suggest from seeds
    const suggBox = document.getElementById('mrx-suggest');
    if (suggBox) {
      suggBox.innerHTML = SEED_MEDS.map((m, i) =>
        `<button type="button" class="chip" onclick="App.addRxMedFromSeed(${i})">+ ${esc(m[State.lang === 'ar' ? 'name' : 'nameEn'])}</button>`
      ).join('');
    }
    this.openModal('mo-rx');
  },
  addRxMed() {
    const box = document.getElementById('mrx-meds');
    const idx = box.children.length;
    const row = document.createElement('div');
    row.className = 'rx-med-row';
    row.innerHTML = `
      <input class="rx-name" placeholder="${T('medicineName')}">
      <input class="rx-dose" placeholder="${T('dose')}">
      <input class="rx-duration" placeholder="${T('duration')}">
      <button type="button" class="icon-btn danger" onclick="this.parentElement.remove()">×</button>
    `;
    box.appendChild(row);
  },
  addRxMedFromSeed(i) {
    const seed = SEED_MEDS[i];
    if (!seed) return;
    const box = document.getElementById('mrx-meds');
    const row = document.createElement('div');
    row.className = 'rx-med-row';
    const name = State.lang === 'ar' ? seed.name : seed.nameEn;
    row.innerHTML = `
      <input class="rx-name" value="${esc(name)}">
      <input class="rx-dose" value="${esc(seed.dose)}">
      <input class="rx-duration" value="${esc(seed.duration)}">
      <button type="button" class="icon-btn danger" onclick="this.parentElement.remove()">×</button>
    `;
    box.appendChild(row);
  },
  saveRx() {
    snapshotForUndo(State.lang === 'en' ? 'saveRx' : 'saveRx');
    const ptId = document.getElementById('mrx-pt').value;
    if (!ptId) { Toast.show(T('selectPatient'), 'warn'); return; }
    const meds = [];
    document.querySelectorAll('#mrx-meds .rx-med-row').forEach(r => {
      const name = r.querySelector('.rx-name').value.trim();
      if (!name) return;
      meds.push({
        name,
        dose: r.querySelector('.rx-dose').value.trim(),
        duration: r.querySelector('.rx-duration').value.trim(),
      });
    });
    if (meds.length === 0) { Toast.show(T('addMed'), 'warn'); return; }
    DB.prescriptions.push({
      id: uid('rx_'),
      ptId,
      date: document.getElementById('mrx-date').value || todayStr(),
      meds,
      notes: document.getElementById('mrx-notes').value.trim(),
      createdAt: Date.now(),
    });
    dbSave();
    this.closeModal('mo-rx');
    Toast.show(T('saved'), 'success');
    this.renderCurrent();
  },
  deleteRx(id) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.prescriptions = DB.prescriptions.filter(r => r.id !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.renderCurrent();
    });
  },
  printRx(id) {
    const r = DB.prescriptions.find(x => x.id === id);
    const pt = r && DB.patients.find(p => p.id === r.ptId);
    if (!r || !pt) return;
    const m = DB.meta || {};
    const area = document.getElementById('print-area');
    area.innerHTML = `
      <div class="rx-print">
        <div class="rx-print-head">
          <div class="rx-print-clinic">
            <h1>${esc(m.clinicName || 'Mukhtasar Dental')}</h1>
            <div>${esc(m.doctorName || '')}</div>
            <div class="muted">${esc(m.clinicAddress || '')} • ${esc(m.clinicPhone || '')}</div>
          </div>
          <div class="rx-print-logo">℞</div>
        </div>
        <hr>
        <div class="rx-print-pt">
          <div><b>${T('patient')}:</b> ${esc(pt.name)}</div>
          <div><b>${T('age')}:</b> ${pt.age || '—'} &nbsp; <b>${T('date')}:</b> ${esc(fmtDate(r.date))}</div>
        </div>
        <div class="rx-print-meds">
          ${r.meds.map((med, i) => `
            <div class="rx-print-med">
              <b>${i + 1}.</b> ${esc(med.name)}
              <div class="muted">${esc(med.dose || '')} — ${esc(med.duration || '')}</div>
            </div>
          `).join('')}
        </div>
        ${r.notes ? `<div class="rx-print-notes"><b>${T('notes')}:</b> ${esc(r.notes)}</div>` : ''}
        <div class="rx-print-sign">
          <div>${T('signature')}: ____________________</div>
          <div>${esc(m.doctorName || '')}</div>
        </div>
      </div>
    `;
    document.body.classList.add('printing');
    setTimeout(() => {
      window.print();
      setTimeout(() => document.body.classList.remove('printing'), 500);
    }, 100);
  },

  // VENDOR
  openAddVendor() {
    document.getElementById('mv-id').value = '';
    document.getElementById('mv-name').value = '';
    document.getElementById('mv-category').value = 'lab';
    document.getElementById('mv-phone').value = '';
    const addr = document.getElementById('mv-address'); if (addr) addr.value = '';
    document.getElementById('mv-notes').value = '';
    this.openModal('mo-vendor');
  },
  openEditVendor(id) {
    const v = DB.vendors.find(x => x.id === id);
    if (!v) return;
    document.getElementById('mv-id').value = v.id;
    document.getElementById('mv-name').value = v.name;
    document.getElementById('mv-category').value = v.category || 'other';
    document.getElementById('mv-phone').value = v.phone || '';
    const addr = document.getElementById('mv-address'); if (addr) addr.value = v.address || '';
    document.getElementById('mv-notes').value = v.notes || '';
    this.openModal('mo-vendor');
  },
  saveVendor() {
    snapshotForUndo(State.lang === 'en' ? 'saveVendor' : 'saveVendor');
    const id = document.getElementById('mv-id').value;
    const name = document.getElementById('mv-name').value.trim();
    if (!name) { Toast.show(T('nameRequired'), 'warn'); return; }
    const addrEl = document.getElementById('mv-address');
    const data = {
      name,
      category: document.getElementById('mv-category').value || 'other',
      phone: document.getElementById('mv-phone').value.trim(),
      address: addrEl ? addrEl.value.trim() : '',
      notes: document.getElementById('mv-notes').value.trim(),
      updatedAt: Date.now(),
    };
    if (id) {
      const v = DB.vendors.find(x => x.id === id);
      if (v) Object.assign(v, data);
    } else {
      data.id = uid('v_');
      data.createdAt = Date.now();
      DB.vendors.push(data);
    }
    dbSave();
    this.closeModal('mo-vendor');
    Toast.show(T('saved'), 'success');
    this.renderCurrent();
  },
  deleteVendor(id) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.vendors = DB.vendors.filter(v => v.id !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.renderCurrent();
    });
  },

  // INVENTORY ITEM
  openAddItem() {
    document.getElementById('mi-id').value = '';
    document.getElementById('mi-name').value = '';
    document.getElementById('mi-qty').value = '';
    document.getElementById('mi-unit').value = '';
    document.getElementById('mi-min').value = '';
    document.getElementById('mi-cost').value = '';
    this.openModal('mo-item');
  },
  openEditItem(id) {
    const i = DB.inventory.find(x => x.id === id);
    if (!i) return;
    document.getElementById('mi-id').value = i.id;
    document.getElementById('mi-name').value = i.name;
    document.getElementById('mi-qty').value = i.qty || 0;
    document.getElementById('mi-unit').value = i.unit || '';
    document.getElementById('mi-min').value = i.minQty || 0;
    document.getElementById('mi-cost').value = i.cost || 0;
    this.openModal('mo-item');
  },
  saveItem() {
    snapshotForUndo(State.lang === 'en' ? 'saveItem' : 'saveItem');
    const id = document.getElementById('mi-id').value;
    const name = document.getElementById('mi-name').value.trim();
    if (!name) { Toast.show(T('nameRequired'), 'warn'); return; }
    const data = {
      name,
      qty: +document.getElementById('mi-qty').value || 0,
      unit: document.getElementById('mi-unit').value.trim(),
      minQty: +document.getElementById('mi-min').value || 0,
      cost: +document.getElementById('mi-cost').value || 0,
      updatedAt: Date.now(),
    };
    if (id) {
      const i = DB.inventory.find(x => x.id === id);
      if (i) Object.assign(i, data);
    } else {
      data.id = uid('it_');
      data.createdAt = Date.now();
      DB.inventory.push(data);
    }
    dbSave();
    this.closeModal('mo-item');
    Toast.show(T('saved'), 'success');
    this.renderCurrent();
  },
  deleteItem(id) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.inventory = DB.inventory.filter(i => i.id !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.renderCurrent();
    });
  },

  // SERVICE
  openAddService() {
    document.getElementById('msv-id').value = '';
    document.getElementById('msv-name').value = '';
    document.getElementById('msv-name-en').value = '';
    document.getElementById('msv-cost').value = '';
    document.getElementById('msv-sessions').value = '1';
    this.openModal('mo-service');
  },
  openEditService(id) {
    const s = DB.services.find(x => x.id === id);
    if (!s) return;
    document.getElementById('msv-id').value = s.id;
    document.getElementById('msv-name').value = s.name;
    document.getElementById('msv-name-en').value = s.nameEn || '';
    document.getElementById('msv-cost').value = s.defaultCost || 0;
    document.getElementById('msv-sessions').value = s.sessions || 1;
    this.openModal('mo-service');
  },
  saveService() {
    snapshotForUndo(State.lang === 'en' ? 'saveService' : 'saveService');
    const id = document.getElementById('msv-id').value;
    const name = document.getElementById('msv-name').value.trim();
    if (!name) { Toast.show(T('nameRequired'), 'warn'); return; }
    const data = {
      name,
      nameEn: document.getElementById('msv-name-en').value.trim(),
      defaultCost: +document.getElementById('msv-cost').value || 0,
      sessions: +document.getElementById('msv-sessions').value || 1,
      updatedAt: Date.now(),
    };
    if (id) {
      const s = DB.services.find(x => x.id === id);
      if (s) Object.assign(s, data);
    } else {
      data.id = uid('sv_');
      data.createdAt = Date.now();
      DB.services.push(data);
    }
    dbSave();
    this.closeModal('mo-service');
    Toast.show(T('saved'), 'success');
    this.renderCurrent();
  },
  deleteService(id) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.services = DB.services.filter(s => s.id !== id);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.renderCurrent();
    });
  },

  // ═══════════════════════════════════════════════════
  //   CASES — توثيق الحالات
  // ═══════════════════════════════════════════════════
  setCaseFilter(cat) {
    State.caseFilter = cat;
    document.querySelectorAll('#pg-cases .chip').forEach(c => {
      c.classList.toggle('active', c.dataset.cat === cat);
    });
    this.render_cases();
  },

  render_cases() {
    const cat = State.caseFilter || 'all';
    const list = (DB.cases || []).filter(c => cat === 'all' || c.category === cat);
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const el = document.getElementById('cases-list');
    if (!el) return;
    if (!list.length) {
      el.innerHTML = `<div class="empty-state">${T('caseEmpty')}</div>`;
      return;
    }
    el.innerHTML = list.map(c => {
      const flagBef = (c.photosBefore || []).find(p => p.isFlagship) || (c.photosBefore || [])[0];
      const flagAft = (c.photosAfter  || []).find(p => p.isFlagship) || (c.photosAfter  || [])[0];
      const befStyle = flagBef ? `background-image:url('${flagBef.dataUrl}')` : '';
      const aftStyle = flagAft ? `background-image:url('${flagAft.dataUrl}')` : '';
      const catLabel = { implant: T('catImplant'), ortho: T('catOrtho'), smile: T('catSmile'), general: T('catGeneral') }[c.category] || c.category;
      const catClass = c.category || 'general';
      return `
        <div class="case-card" onclick="App.openCaseEditor('${c.id}')">
          <div class="case-thumb-row">
            <div class="case-thumb before ${flagBef ? '' : 'empty'}" data-label="BEFORE" style="${befStyle}">${flagBef ? '' : '📷'}</div>
            <div class="case-thumb after ${flagAft ? '' : 'empty'}" data-label="AFTER" style="${aftStyle}">${flagAft ? '' : '📷'}</div>
          </div>
          <div class="case-body">
            <div class="case-pt">${esc(c.ptName || T('unknownPatient'))}</div>
            <div class="case-type">${esc(c.treatmentType || '—')}</div>
            <div class="case-meta">
              <span class="case-cat-badge ${catClass}">${esc(catLabel)}</span>
              <span class="case-date">${esc(c.date || fmtDateShort(c.createdAt))}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  openAddCase() {
    State.editingCaseId = null;
    this.go('case-editor');
  },

  openCaseEditor(caseId) {
    State.editingCaseId = caseId;
    this.go('case-editor');
  },

  render_case_editor() {
    const id = State.editingCaseId;
    let c;
    if (id) {
      c = DB.cases.find(x => x.id === id);
    }
    if (!c) {
      c = {
        id: uid('case_'),
        ptId: '', ptName: '', category: 'general',
        treatmentType: '', date: todayStr(), notes: '',
        photosBefore: [], photosAfter: [], createdAt: Date.now()
      };
      DB.cases.push(c);
      State.editingCaseId = c.id;
      dbSave();
    }
    // Title
    const titleEl = document.getElementById('case-editor-title');
    if (titleEl) {
      titleEl.innerHTML = id ?
        `<span class="lang-ar">تعديل الحالة</span><span class="lang-en">Edit Case</span>` :
        `<span class="lang-ar">حالة جديدة</span><span class="lang-en">New Case</span>`;
    }

    const ptOptions = DB.patients.map(p =>
      `<option value="${esc(p.id)}" ${p.id === c.ptId ? 'selected' : ''}>${esc(p.name)}</option>`
    ).join('');

    const body = document.getElementById('case-editor-body');
    body.innerHTML = `
      <div class="case-editor-section">
        <h3><span class="lang-ar">معلومات الحالة</span><span class="lang-en">Case Info</span></h3>
        <div class="form-grid">
          <div class="field">
            <label><span class="lang-ar">المريض</span><span class="lang-en">Patient</span></label>
            <select id="case-pt" onchange="App.caseUpdate('ptId', this.value); App.caseUpdate('ptName', this.options[this.selectedIndex].text)">
              <option value="">—</option>
              ${ptOptions}
            </select>
          </div>
          <div class="field">
            <label><span class="lang-ar">التصنيف</span><span class="lang-en">Category</span></label>
            <select id="case-cat" onchange="App.caseUpdate('category', this.value)">
              <option value="implant" ${c.category==='implant'?'selected':''}>🦷 ${T('catImplant')}</option>
              <option value="ortho" ${c.category==='ortho'?'selected':''}>🪥 ${T('catOrtho')}</option>
              <option value="smile" ${c.category==='smile'?'selected':''}>😁 ${T('catSmile')}</option>
              <option value="general" ${c.category==='general'?'selected':''}>📋 ${T('catGeneral')}</option>
            </select>
          </div>
          <div class="field">
            <label><span class="lang-ar">نوع العلاج</span><span class="lang-en">Treatment Type</span></label>
            <input type="text" id="case-type" value="${esc(c.treatmentType || '')}" oninput="App.caseUpdate('treatmentType', this.value)">
          </div>
          <div class="field">
            <label><span class="lang-ar">التاريخ</span><span class="lang-en">Date</span></label>
            <input type="date" id="case-date" value="${esc(c.date || todayStr())}" onchange="App.caseUpdate('date', this.value)">
          </div>
          <div class="field span-2">
            <label><span class="lang-ar">ملاحظات</span><span class="lang-en">Notes</span></label>
            <textarea id="case-notes" rows="2" oninput="App.caseUpdate('notes', this.value)">${esc(c.notes || '')}</textarea>
          </div>
        </div>
      </div>

      <div class="case-editor-section">
        <h3>📷 <span class="lang-ar">صور قبل العلاج</span><span class="lang-en">Before Photos</span></h3>
        <div class="photo-bay" id="photos-before">${this._renderPhotoBay(c.id, 'before')}</div>
      </div>

      <div class="case-editor-section">
        <h3>✨ <span class="lang-ar">صور بعد العلاج</span><span class="lang-en">After Photos</span></h3>
        <div class="photo-bay" id="photos-after">${this._renderPhotoBay(c.id, 'after')}</div>
      </div>

      <div class="row gap mt-3" style="flex-wrap:wrap">
        <button class="btn btn-primary btn-bilingual" onclick="App.openDesignGen('${c.id}')">
          <span class="btn-ar">✨ توليد تصميم للنشر</span>
          <span class="btn-en">✨ Generate Design</span>
        </button>
        <button class="btn btn-danger btn-bilingual" onclick="App.deleteCase('${c.id}')">
          <span class="btn-ar">🗑️ حذف الحالة</span>
          <span class="btn-en">🗑️ Delete Case</span>
        </button>
      </div>
    `;
  },

  _renderPhotoBay(caseId, kind) {
    const c = DB.cases.find(x => x.id === caseId);
    if (!c) return '';
    const MAX = 6; // structured 6 before / 6 after
    const arr = kind === 'before' ? (c.photosBefore || []) : (c.photosAfter || []);
    let html = '';
    for (let i = 0; i < MAX; i++) {
      const p = arr[i];
      if (p) {
        html += `
        <div class="photo-slot filled ${p.isFlagship ? 'flagship' : ''}" style="background-image:url('${p.dataUrl}')">
          ${p.isFlagship ? '<div class="photo-flagship-star">⭐</div>' : ''}
          <div class="photo-slot-overlay">
            <div class="photo-slot-actions">
              <button class="flagship-btn" onclick="event.stopPropagation();App.markFlagship('${caseId}','${kind}','${p.id}')" title="${State.lang === 'en' ? 'Best' : 'الأفضل'}">⭐</button>
              <button onclick="event.stopPropagation();PhotoEditor.open('${caseId}','${kind}','${p.id}')" title="${State.lang === 'en' ? 'Edit' : 'تعديل'}">✏️</button>
              <button onclick="event.stopPropagation();App.analyzePhoto('${caseId}','${kind}','${p.id}', event)" title="AI X-ray">🤖</button>
              <button class="delete-btn" onclick="event.stopPropagation();App.deletePhoto('${caseId}','${kind}','${p.id}')" title="${State.lang === 'en' ? 'Delete' : 'حذف'}">🗑️</button>
            </div>
          </div>
        </div>`;
      } else if (i === arr.length) {
        html += `
        <label class="photo-slot photo-slot-add" title="${State.lang === 'en' ? 'Add photo' : 'إضافة صورة'}">
          <span class="photo-slot-plus">＋</span>
          <span class="photo-slot-num">${i + 1}/${MAX}</span>
          <input type="file" accept="image/*" multiple style="display:none"
                 onchange="App.addPhoto('${caseId}','${kind}', this.files)">
        </label>`;
      } else {
        html += `<div class="photo-slot photo-slot-empty"><span class="photo-slot-num">${i + 1}</span></div>`;
      }
    }
    return html;
  },

  caseUpdate(field, value) {
    const c = DB.cases.find(x => x.id === State.editingCaseId);
    if (!c) return;
    c[field] = value;
    dbSave();
  },

  addPhoto(caseId, kind, files) {
    const c = DB.cases.find(x => x.id === caseId);
    if (!c) return;
    if (!c.photosBefore) c.photosBefore = [];
    if (!c.photosAfter) c.photosAfter = [];
    const arr = kind === 'before' ? c.photosBefore : c.photosAfter;
    const MAX = 6;
    let list = Array.from(files || []);
    if (!list.length) return;
    const freeSlots = Math.max(0, MAX - arr.length);
    if (freeSlots <= 0) { Toast.show(State.lang === 'en' ? 'Max 6 photos reached' : 'الحد الأقصى 6 صور', 'warn'); return; }
    if (list.length > freeSlots) {
      Toast.show(State.lang === 'en' ? `Only ${freeSlots} slot(s) left` : `المتبقّي ${freeSlots} خانة فقط`, 'warn');
      list = list.slice(0, freeSlots);
    }
    let done = 0;
    list.forEach(file => {
      if (!file.type.startsWith('image/')) { done++; return; }
      // Compress with canvas: max 1600px
      const img = new Image();
      const reader = new FileReader();
      reader.onload = (e) => {
        img.onload = () => {
          const maxDim = 1600;
          let w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h);
            w = Math.round(w * ratio); h = Math.round(h * ratio);
          }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          const dataUrl = cv.toDataURL('image/jpeg', 0.85);
          arr.push({ id: uid('ph_'), dataUrl, isFlagship: false, addedAt: Date.now() });
          done++;
          if (done === list.length) {
            dbSave();
            Toast.show(T('saved'), 'success');
            this.render_case_editor();
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  },

  markFlagship(caseId, kind, photoId) {
    const c = DB.cases.find(x => x.id === caseId);
    if (!c) return;
    const arr = kind === 'before' ? c.photosBefore : c.photosAfter;
    arr.forEach(p => p.isFlagship = (p.id === photoId));
    dbSave();
    Toast.show('⭐', 'success');
    this.render_case_editor();
  },

  deletePhoto(caseId, kind, photoId) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      const c = DB.cases.find(x => x.id === caseId);
      if (!c) return;
      if (kind === 'before') c.photosBefore = (c.photosBefore || []).filter(p => p.id !== photoId);
      else c.photosAfter = (c.photosAfter || []).filter(p => p.id !== photoId);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.render_case_editor();
    });
  },

  deleteCase(caseId) {
    this.confirm(T('confirmDelete'), () => {
      snapshotForUndo(State.lang === 'en' ? 'Delete' : 'حذف');
      DB.cases = DB.cases.filter(c => c.id !== caseId);
      dbSave();
      Toast.show(T('deleted'), 'success');
      this.go('cases');
    });
  },

  openDesignGen(caseId) {
    const c = DB.cases.find(x => x.id === caseId);
    if (!c) return;
    const flagBef = (c.photosBefore || []).find(p => p.isFlagship) || (c.photosBefore || [])[0];
    const flagAft = (c.photosAfter  || []).find(p => p.isFlagship) || (c.photosAfter  || [])[0];
    if (!flagBef || !flagAft) {
      Toast.show(T('caseNoFlagship'), 'warn');
      return;
    }
    DesignGen.start(c, flagBef.dataUrl, flagAft.dataUrl);
  },

  // Patient self-booking (limited)
  openPatientBookAppt() {
    if (State.user.role !== 'patient') return;
    this._openApptModal(null, State.user.ptId);
  },

}; // end App

// ═══════════════════════════════════════════════════════════════
//   AIVision — تحليل الأشعة (مفتاح العيادة الخاص، تنسيق OpenAI-compatible)
// ═══════════════════════════════════════════════════════════════
const AIVision = {
  // System + user prompts shared across providers — strictly preliminary / non-diagnostic.
  _sys() {
    return 'You are a careful dental-radiograph assistant for a licensed dentist. Give a structured, cautious, PRELIMINARY and NON-DIAGNOSTIC analysis. Never state certainty. Always note that final diagnosis is the dentist\'s responsibility.';
  },
  _userText(contextNote) {
    return 'حلّل صورة الأشعة السنية. اعرض بإيجاز ومنظّم: (1) النتائج الظاهرة المحتملة (تسوّس، آفات ذروية، مستوى العظم/اللثة، انطمار، حشوات/تركيبات/قنوات)، (2) المناطق التي تحتاج انتباه، (3) خطوات مقترحة للطبيب. استخدم لغة احتمالية حذرة، وأضف تنبيهاً أن هذا مساعدة أولية وليس تشخيصاً.' +
      (contextNote ? ('\n\nسياق الحالة: ' + contextNote) : '');
  },
  // Split a data: URL into {mime, b64}
  _parseDataUrl(dataUrl) {
    const m = /^data:([^;]+);base64,(.*)$/.exec(dataUrl || '');
    if (!m) throw new Error(State.lang === 'en' ? 'Unsupported image format' : 'صيغة صورة غير مدعومة');
    return { mime: m[1], b64: m[2] };
  },

  async analyzeDataUrl(dataUrl, contextNote) {
    const cfg = (DB.meta && DB.meta.ai) || {};
    const provider = cfg.provider || 'gemini';
    if (provider === 'gemini') return this._gemini(dataUrl, contextNote, cfg);
    return this._openaiCompatible(dataUrl, contextNote, cfg);
  },

  // ── Google Gemini (matches MediNutri setup) ──
  // If cfg.endpoint is set → treated as a Cloudflare Worker proxy (key stays server-side).
  // Otherwise calls Gemini directly with the clinic's own apiKey.
  async _gemini(dataUrl, contextNote, cfg) {
    const model = cfg.model || 'gemini-2.0-flash';
    const { mime, b64 } = this._parseDataUrl(dataUrl);
    const reqBody = {
      systemInstruction: { parts: [{ text: this._sys() }] },
      contents: [{
        role: 'user',
        parts: [
          { text: this._userText(contextNote) },
          { inline_data: { mime_type: mime, data: b64 } }
        ]
      }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 800 }
    };
    let url, headers = { 'Content-Type': 'application/json' };
    if (cfg.endpoint && /^https?:\/\//.test(cfg.endpoint)) {
      // Worker proxy: it injects the key server-side. We just send model + body.
      url = cfg.endpoint.replace(/\/+$/, '');
      reqBody.model = model;
    } else {
      if (!cfg.apiKey) throw new Error(State.lang === 'en' ? 'No API key configured' : 'لا يوجد مفتاح مُهيّأ');
      url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(cfg.apiKey);
    }
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(reqBody) });
    if (!res.ok) {
      let detail = '';
      try { detail = (await res.text()).slice(0, 240); } catch (e) {}
      throw new Error('HTTP ' + res.status + (detail ? ' — ' + detail : ''));
    }
    const json = await res.json();
    const txt = json && json.candidates && json.candidates[0] &&
      json.candidates[0].content && json.candidates[0].content.parts &&
      json.candidates[0].content.parts.map(p => p.text || '').join('').trim();
    return txt || (State.lang === 'en' ? 'No content returned.' : 'لم يُرجع المزوّد محتوى.');
  },

  // ── OpenAI-compatible fallback (kept for flexibility) ──
  async _openaiCompatible(dataUrl, contextNote, cfg) {
    if (!cfg.apiKey) throw new Error(State.lang === 'en' ? 'No API key configured' : 'لا يوجد مفتاح مُهيّأ');
    const endpoint = cfg.endpoint || 'https://api.openai.com/v1/chat/completions';
    const model = cfg.model || 'gpt-4o-mini';
    const body = {
      model,
      messages: [
        { role: 'system', content: this._sys() },
        { role: 'user', content: [
          { type: 'text', text: this._userText(contextNote) },
          { type: 'image_url', image_url: { url: dataUrl } }
        ] }
      ],
      max_tokens: 800,
      temperature: 0.2
    };
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.apiKey },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      let detail = '';
      try { detail = (await res.text()).slice(0, 240); } catch (e) {}
      throw new Error('HTTP ' + res.status + (detail ? ' — ' + detail : ''));
    }
    const json = await res.json();
    const txt = json && json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
    return txt || (State.lang === 'en' ? 'No content returned.' : 'لم يُرجع المزوّد محتوى.');
  }
};
window.AIVision = AIVision;

// ═══════════════════════════════════════════════════════════════
//   Tasks — staff task assignment + Web Push (Phase 2)
//   Server-readable (NOT zero-knowledge). No patient PII in tasks.
// ═══════════════════════════════════════════════════════════════
const Tasks = {
  cache: [],
  async list(params = {}) {
    if (!Cloud.configured() || !Cloud.loggedIn()) return [];
    const qs = new URLSearchParams(params).toString();
    const r = await Cloud.apiFetch(Cloud.v1() + '/tasks' + (qs ? '?' + qs : ''), { headers: Cloud.headers(true) });
    const d = await r.json(); if (!r.ok) throw d;
    this.cache = d.tasks || []; return this.cache;
  },
  async create(task) {
    const r = await Cloud.apiFetch(Cloud.v1() + '/tasks', { method: 'POST', headers: Cloud.headers(true), body: JSON.stringify(task) });
    const d = await r.json(); if (!r.ok) throw d; return d.task;
  },
  async setStatus(id, status) {
    const r = await Cloud.apiFetch(Cloud.v1() + '/tasks/' + id, { method: 'PATCH', headers: Cloud.headers(true), body: JSON.stringify({ status }) });
    const d = await r.json(); if (!r.ok) throw d; return d.task;
  },
  async remove(id) {
    const r = await Cloud.apiFetch(Cloud.v1() + '/tasks/' + id, { method: 'DELETE', headers: Cloud.headers(true) });
    if (!r.ok) throw await r.json(); return true;
  },
  // ── Web Push subscription ──
  _urlB64ToUint8(base64) {
    const pad = '='.repeat((4 - base64.length % 4) % 4);
    const b64 = (base64 + pad).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(b64); const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  },
  async enablePush(staffId) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('Push not supported on this device');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('Notification permission denied');
    const r = await Cloud.apiFetch(Cloud.v1() + '/tasks/vapid-public-key', { headers: Cloud.headers(true) });
    const { key } = await r.json();
    if (!key) throw new Error('Server has no VAPID key configured');
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: this._urlB64ToUint8(key) });
    }
    const sr = await Cloud.apiFetch(Cloud.v1() + '/tasks/subscribe', { method: 'POST', headers: Cloud.headers(true),
      body: JSON.stringify({ staffId, subscription: sub.toJSON() }) });
    if (!sr.ok) throw await sr.json();
    localStorage.setItem('mx_push_enabled', '1');
    return true;
  },
};
window.Tasks = Tasks;

// ═══════════════════════════════════════════════════════════════
//   Portal — patient-facing portal management (dentist side)
//   AI explanations are DRAFTED for the dentist; only approved text is published.
// ═══════════════════════════════════════════════════════════════
const PortalMgr = {
  async ensure(patientRef, name) {
    const r = await Cloud.apiFetch(Cloud.v1() + '/portal/patients', { method: 'POST', headers: Cloud.headers(true), body: JSON.stringify({ patientRef, name }) });
    const d = await r.json(); if (!r.ok) throw d; return d.portal;
  },
  async listUpdates(patientRef) {
    const r = await Cloud.apiFetch(Cloud.v1() + '/portal/patients/' + encodeURIComponent(patientRef) + '/updates', { headers: Cloud.headers(true) });
    const d = await r.json(); if (!r.ok) throw d; return d;
  },
  async addUpdate(patientRef, payload) {
    const r = await Cloud.apiFetch(Cloud.v1() + '/portal/patients/' + encodeURIComponent(patientRef) + '/updates', { method: 'POST', headers: Cloud.headers(true), body: JSON.stringify(payload) });
    const d = await r.json(); if (!r.ok) throw d; return d.update;
  },
  async setPublish(id, publish) {
    const r = await Cloud.apiFetch(Cloud.v1() + '/portal/updates/' + id, { method: 'PATCH', headers: Cloud.headers(true), body: JSON.stringify({ publish }) });
    const d = await r.json(); if (!r.ok) throw d; return d.update;
  },
  async remove(id) {
    const r = await Cloud.apiFetch(Cloud.v1() + '/portal/updates/' + id, { method: 'DELETE', headers: Cloud.headers(true) });
    if (!r.ok) throw await r.json(); return true;
  },
  // Patient-friendly AI explanation (DRAFT — dentist must review).
  async draftExplanation(dataUrl, contextNote) {
    const cfg = (DB.meta && DB.meta.ai) || {};
    const prov = cfg.provider || 'gemini';
    const prompt = 'اكتب شرحاً مبسّطاً وودوداً موجّهاً للمريض (وليس للطبيب) عن صورة أسنانه، بلغة سهلة وبدون مصطلحات معقدة. اذكر بإيجاز: ما يبدو طبيعياً، وما قد يحتاج انتباه (مثل تسوّس محتمل أو التهاب لثة) بصيغة احتمالية لطيفة، ثم 3 نصائح عملية للعناية. لا تعطِ تشخيصاً قطعياً ولا خطة علاج — اذكر أن الطبيب سيحدد التفاصيل. اجعل النبرة مطمئنة ومحترمة.';
    // Reuse AIVision plumbing but with the patient-friendly prompt.
    const orig = AIVision._userText;
    AIVision._userText = () => prompt + (contextNote ? ('\n\nملاحظة الطبيب: ' + contextNote) : '');
    try { return await AIVision.analyzeDataUrl(dataUrl, contextNote); }
    finally { AIVision._userText = orig; }
  },
};
window.PortalMgr = PortalMgr;

// ═══════════════════════════════════════════════════════════════
//   Cloud — مزامنة سحابية zero-knowledge + تفعيل ترخيص (يطابق CLIENT_INTEGRATION.md)
// ═══════════════════════════════════════════════════════════════
const Cloud = {
  cfg() { return (DB.meta && DB.meta.cloud) || {}; },
  base() { return ((this.cfg().apiUrl || '').trim()).replace(/\/+$/, ''); },
  v1() { return this.base() + '/v1'; },
  configured() { return !!this.base(); },
  loggedIn() { return !!localStorage.getItem('mx_access'); },
  deviceId() {
    let id = localStorage.getItem('mx_device_id');
    if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : 'd' + Date.now() + Math.random().toString(36).slice(2)); localStorage.setItem('mx_device_id', id); }
    return id;
  },
  headers(auth = true, extra = {}) {
    const h = { 'Content-Type': 'application/json', 'X-Device-Id': this.deviceId(), 'X-App-Version': '2.0.0', ...extra };
    if (auth) { const t = localStorage.getItem('mx_access'); if (t) h.Authorization = 'Bearer ' + t; }
    return h;
  },
  saveTokens(t) { if (t && t.access) localStorage.setItem('mx_access', t.access); if (t && t.refresh) localStorage.setItem('mx_refresh', t.refresh); },
  async register(clinicName, email, password) {
    const r = await fetch(this.v1() + '/auth/register', { method: 'POST', headers: this.headers(false), body: JSON.stringify({ clinicName, email, password, deviceName: navigator.userAgent }) });
    const d = await r.json(); if (!r.ok) throw d; this.saveTokens(d.tokens); return d;
  },
  async login(email, password) {
    const r = await fetch(this.v1() + '/auth/login', { method: 'POST', headers: this.headers(false), body: JSON.stringify({ email, password, deviceName: navigator.userAgent }) });
    const d = await r.json(); if (!r.ok) throw d; this.saveTokens(d.tokens); return d;
  },
  async refresh() {
    const r = await fetch(this.v1() + '/auth/refresh', { method: 'POST', headers: this.headers(false), body: JSON.stringify({ refreshToken: localStorage.getItem('mx_refresh') }) });
    if (!r.ok) { this.logout(); throw await r.json(); }
    const { tokens } = await r.json(); this.saveTokens(tokens); return tokens;
  },
  async apiFetch(url, options = {}, retry = true) {
    const res = await fetch(url, options);
    if (res.status === 401 && retry) {
      try { await this.refresh(); } catch { return res; }
      return this.apiFetch(url, { ...options, headers: { ...options.headers, Authorization: 'Bearer ' + localStorage.getItem('mx_access') } }, false);
    }
    return res;
  },
  logout() {
    try { fetch(this.v1() + '/auth/logout', { method: 'POST', headers: this.headers(true), body: JSON.stringify({ refreshToken: localStorage.getItem('mx_refresh') }) }).catch(() => {}); } catch (e) {}
    localStorage.removeItem('mx_access'); localStorage.removeItem('mx_refresh');
  },
  // ── crypto (AES-256-GCM + PBKDF2 210k) — must match the server envelope ──
  _b64(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))); },
  _unb64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); },
  async _key(pass, salt) {
    const bk = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 210000, hash: 'SHA-256' }, bk, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  },
  async _encrypt(pass) {
    const pt = localStorage.getItem('mukhtasar_v1') || '{}';
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await this._key(pass, salt);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(pt));
    return { ciphertext: this._b64(ct), iv: this._b64(iv), salt: this._b64(salt), alg: 'AES-256-GCM', kdf: { name: 'PBKDF2', iterations: 210000, hash: 'SHA-256' } };
  },
  async _decrypt(env, pass) {
    const key = await this._key(pass, this._unb64(env.salt));
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: this._unb64(env.iv) }, key, this._unb64(env.ciphertext));
    return new TextDecoder().decode(pt);
  },
  async activateLicense(key) {
    const r = await this.apiFetch(this.v1() + '/license/activate', { method: 'POST', headers: this.headers(true), body: JSON.stringify({ key }) });
    const d = await r.json(); if (!r.ok) throw d; return d;
  },
  async fetchLicense() {
    const r = await this.apiFetch(this.v1() + '/license/me', { headers: this.headers(true) });
    if (r.status === 402) return null; return r.json();
  },
  async push(pass, { force = false } = {}) {
    const env = await this._encrypt(pass);
    const baseVersion = Number(localStorage.getItem('mx_sync_version') || 0);
    const r = await this.apiFetch(this.v1() + '/sync/push' + (force ? '?force=true' : ''), { method: 'POST', headers: this.headers(true), body: JSON.stringify({ ...env, baseVersion, clientUpdatedAt: new Date().toISOString() }) });
    if (r.status === 409) { const b = await r.json(); return { conflict: true, serverVersion: b.error && b.error.serverVersion }; }
    const d = await r.json(); if (!r.ok) throw d;
    localStorage.setItem('mx_sync_version', String(d.version)); return { conflict: false, version: d.version };
  },
  async pull(pass) {
    const since = localStorage.getItem('mx_sync_version') || 0;
    const r = await this.apiFetch(this.v1() + '/sync/pull?sinceVersion=' + since, { headers: this.headers(true) });
    if (r.status === 204) return { upToDate: true };
    const env = await r.json(); if (!r.ok) throw env;
    const json = await this._decrypt(env, pass);
    localStorage.setItem('mukhtasar_v1', json); localStorage.setItem('mx_sync_version', String(env.version));
    return { upToDate: false, version: env.version };
  }
};
window.Cloud = Cloud;

// ═══════════════════════════════════════════════════════════════
//   PhotoEditor — تحرير الصور (canvas-based)
// ═══════════════════════════════════════════════════════════════
const PhotoEditor = {
  state: null, // { caseId, kind, photoId, img, rotation, filters, text, textColor, textSize, watermark, preset }

  open(caseId, kind, photoId) {
    const c = DB.cases.find(x => x.id === caseId);
    if (!c) return;
    const arr = kind === 'before' ? c.photosBefore : c.photosAfter;
    const photo = arr.find(p => p.id === photoId);
    if (!photo) return;
    const img = new Image();
    img.onload = () => {
      this.state = {
        caseId, kind, photoId,
        img,
        rotation: 0,
        filters: { brightness: 100, contrast: 100, saturate: 100 },
        preset: 'none',
        text: '', textColor: '#ffffff', textSize: 32,
        watermark: false
      };
      // Reset UI
      document.getElementById('pe-brightness').value = 100;
      document.getElementById('pe-contrast').value = 100;
      document.getElementById('pe-saturate').value = 100;
      document.getElementById('pe-text').value = '';
      document.getElementById('pe-text-color').value = '#ffffff';
      document.getElementById('pe-text-size').value = 32;
      document.getElementById('pe-watermark').checked = false;
      document.querySelectorAll('.pe-filter').forEach(b => b.classList.toggle('active', b.dataset.filter === 'none'));
      this.cancelCrop(); // ensure crop mode is off for a fresh photo
      App.openModal('mo-photo-editor');
      // Render after modal animation
      setTimeout(() => this.render(), 80);
    };
    img.src = photo.dataUrl;
  },

  rotate(deg) {
    if (!this.state) return;
    this.state.rotation = (this.state.rotation + deg + 360) % 360;
    this.render();
  },

  // ── Interactive crop (drag/resize box + ratio presets) ──
  cropMode: false,
  cropBox: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, // fractions of the canvas
  cropRatio: null,   // box width/height ratio in canvas-pixel space (null = free)
  _cropBound: false,

  toggleCrop() { this.startCrop(); }, // backward-compat alias

  startCrop() {
    if (!this.state) return;
    this.cropMode = true;
    this.cropRatio = null;
    this.cropBox = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 };
    const bar = document.getElementById('pe-crop-bar');
    const box = document.getElementById('pe-crop-box');
    if (bar) bar.classList.remove('hidden');
    if (box) box.classList.remove('hidden');
    this._highlightRatio('free');
    this._bindCrop();
    this._layoutCrop();
  },

  setCropRatio(key) {
    if (!this.cropMode) this.startCrop();
    const cv = document.getElementById('pe-canvas');
    if (!cv) return;
    const canvasRatio = cv.width / cv.height;
    let r = null;
    if (key === '1:1') r = 1;
    else if (key === 'h') r = 4 / 3;     // horizontal (landscape)
    else if (key === 'v') r = 3 / 4;     // vertical (portrait)
    this.cropRatio = r;
    if (r) {
      const fr = r / canvasRatio; // desired (w_frac / h_frac)
      let wf = 0.88, hf = wf / fr;
      if (hf > 0.88) { hf = 0.88; wf = hf * fr; }
      this.cropBox = { x: (1 - wf) / 2, y: (1 - hf) / 2, w: wf, h: hf };
    }
    this._highlightRatio(key);
    this._layoutCrop();
  },

  _highlightRatio(key) {
    document.querySelectorAll('#pe-crop-bar .pe-ratio').forEach(b =>
      b.classList.toggle('active', b.dataset.ratio === key));
  },

  _layoutCrop() {
    const cv = document.getElementById('pe-canvas');
    const wrap = document.getElementById('pe-canvas-wrap');
    const box = document.getElementById('pe-crop-box');
    if (!cv || !wrap || !box) return;
    const cr = cv.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    const offX = cr.left - wr.left, offY = cr.top - wr.top;
    const b = this.cropBox;
    box.style.left = (offX + b.x * cr.width) + 'px';
    box.style.top = (offY + b.y * cr.height) + 'px';
    box.style.width = (b.w * cr.width) + 'px';
    box.style.height = (b.h * cr.height) + 'px';
  },

  _bindCrop() {
    if (this._cropBound) return;
    this._cropBound = true;
    const box = document.getElementById('pe-crop-box');
    if (!box) return;
    const self = this;
    const pt = (e) => e.touches ? e.touches[0] : e;
    const onDown = (e, corner) => {
      if (!self.cropMode) return;
      e.preventDefault(); e.stopPropagation();
      const cv = document.getElementById('pe-canvas');
      const cr = cv.getBoundingClientRect();
      const sX = pt(e).clientX, sY = pt(e).clientY;
      const start = Object.assign({}, self.cropBox);
      const move = (ev) => {
        const dx = (pt(ev).clientX - sX) / cr.width;
        const dy = (pt(ev).clientY - sY) / cr.height;
        let nx = start.x, ny = start.y, nw = start.w, nh = start.h;
        if (!corner) {
          nx = Math.min(Math.max(0, start.x + dx), 1 - start.w);
          ny = Math.min(Math.max(0, start.y + dy), 1 - start.h);
        } else {
          if (corner === 'br') { nw = start.w + dx; nh = start.h + dy; }
          else if (corner === 'tr') { nw = start.w + dx; nh = start.h - dy; ny = start.y + dy; }
          else if (corner === 'bl') { nw = start.w - dx; nx = start.x + dx; nh = start.h + dy; }
          else if (corner === 'tl') { nw = start.w - dx; nx = start.x + dx; nh = start.h - dy; ny = start.y + dy; }
          nw = Math.max(0.06, nw); nh = Math.max(0.06, nh);
          if (self.cropRatio) {
            const fr = self.cropRatio / (cv.width / cv.height);
            nh = nw / fr;
            if (corner === 'tl' || corner === 'tr') ny = (start.y + start.h) - nh;
            if (corner === 'tl' || corner === 'bl') nx = (start.x + start.w) - nw;
          }
          nx = Math.max(0, nx); ny = Math.max(0, ny);
          if (nx + nw > 1) nw = 1 - nx;
          if (ny + nh > 1) nh = 1 - ny;
        }
        self.cropBox = { x: nx, y: ny, w: nw, h: nh };
        self._layoutCrop();
      };
      const up = () => {
        document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
        document.removeEventListener('touchmove', move); document.removeEventListener('touchend', up);
      };
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
      document.addEventListener('touchmove', move, { passive: false }); document.addEventListener('touchend', up);
    };
    box.addEventListener('mousedown', e => { if (e.target === box) onDown(e, null); });
    box.addEventListener('touchstart', e => { if (e.target === box) onDown(e, null); }, { passive: false });
    box.querySelectorAll('.pe-crop-h').forEach(h => {
      const corner = h.classList.contains('tl') ? 'tl' : h.classList.contains('tr') ? 'tr' : h.classList.contains('bl') ? 'bl' : 'br';
      h.addEventListener('mousedown', e => onDown(e, corner));
      h.addEventListener('touchstart', e => onDown(e, corner), { passive: false });
    });
  },

  applyCrop() {
    if (!this.state) return;
    const cv = document.getElementById('pe-canvas');
    const b = this.cropBox;
    const sx = Math.round(b.x * cv.width), sy = Math.round(b.y * cv.height);
    const sw = Math.round(b.w * cv.width), sh = Math.round(b.h * cv.height);
    if (sw < 8 || sh < 8) { this.cancelCrop(); return; }
    const off = document.createElement('canvas');
    off.width = sw; off.height = sh;
    off.getContext('2d').drawImage(cv, sx, sy, sw, sh, 0, 0, sw, sh);
    const newImg = new Image();
    newImg.onload = () => {
      // The crop is WYSIWYG (filters/rotation/text already baked into the canvas),
      // so reset transient edits — they're now part of the cropped pixels.
      this.state.img = newImg;
      this.state.rotation = 0;
      this.state.filters = { brightness: 100, contrast: 100, saturate: 100 };
      this.state.preset = 'none'; this.state.text = ''; this.state.watermark = false;
      ['pe-brightness', 'pe-contrast', 'pe-saturate'].forEach(id => { const el = document.getElementById(id); if (el) el.value = 100; });
      const tx = document.getElementById('pe-text'); if (tx) tx.value = '';
      const wm = document.getElementById('pe-watermark'); if (wm) wm.checked = false;
      document.querySelectorAll('.pe-filter').forEach(f => f.classList.toggle('active', f.dataset.filter === 'none'));
      this.cancelCrop();
      this.render();
      Toast.show(State.lang === 'en' ? '✂️ Cropped' : '✂️ تم القص', 'success');
    };
    newImg.src = off.toDataURL('image/jpeg', 0.92);
  },

  cancelCrop() {
    this.cropMode = false;
    const bar = document.getElementById('pe-crop-bar'); if (bar) bar.classList.add('hidden');
    const box = document.getElementById('pe-crop-box'); if (box) box.classList.add('hidden');
  },

  reset() {
    if (!this.state) return;
    this.state.rotation = 0;
    this.state.filters = { brightness: 100, contrast: 100, saturate: 100 };
    this.state.preset = 'none';
    this.state.text = ''; this.state.watermark = false;
    document.getElementById('pe-brightness').value = 100;
    document.getElementById('pe-contrast').value = 100;
    document.getElementById('pe-saturate').value = 100;
    document.getElementById('pe-text').value = '';
    document.getElementById('pe-watermark').checked = false;
    document.querySelectorAll('.pe-filter').forEach(b => b.classList.toggle('active', b.dataset.filter === 'none'));
    this.render();
  },

  applyFilters() {
    if (!this.state) return;
    this.state.filters = {
      brightness: +document.getElementById('pe-brightness').value || 100,
      contrast:   +document.getElementById('pe-contrast').value   || 100,
      saturate:   +document.getElementById('pe-saturate').value   || 100,
    };
    this.render();
  },

  setPreset(p) {
    if (!this.state) return;
    this.state.preset = p;
    document.querySelectorAll('.pe-filter').forEach(b => b.classList.toggle('active', b.dataset.filter === p));
    this.render();
  },

  setText(v)      { if (this.state) { this.state.text = v; this.render(); } },
  setTextColor(v) { if (this.state) { this.state.textColor = v; this.render(); } },
  setTextSize(v)  { if (this.state) { this.state.textSize = +v || 32; this.render(); } },
  toggleWatermark(on) { if (this.state) { this.state.watermark = !!on; this.render(); } },

  // Build the CSS filter string
  _buildFilter() {
    const s = this.state;
    const presets = {
      none:    '',
      bw:      ' grayscale(100%)',
      warm:    ' sepia(0.3) hue-rotate(-15deg)',
      cool:    ' hue-rotate(20deg) saturate(1.1)',
      vintage: ' sepia(0.5) contrast(0.95) brightness(0.95)',
      sharp:   ' contrast(1.2) saturate(1.2)',
    };
    return `brightness(${s.filters.brightness}%) contrast(${s.filters.contrast}%) saturate(${s.filters.saturate}%)${presets[s.preset] || ''}`;
  },

  render() {
    const s = this.state;
    if (!s) return;
    const cv = document.getElementById('pe-canvas');
    const ctx = cv.getContext('2d');
    const img = s.img;
    // Compute dimensions after rotation
    let w = img.width, h = img.height;
    if (s.rotation === 90 || s.rotation === 270) { w = img.height; h = img.width; }
    // Limit canvas display size
    const maxDim = 900;
    let scale = 1;
    if (w > maxDim || h > maxDim) scale = Math.min(maxDim / w, maxDim / h);
    cv.width = Math.round(w * scale);
    cv.height = Math.round(h * scale);
    // Apply CSS filters via ctx.filter
    ctx.filter = this._buildFilter();
    ctx.save();
    ctx.translate(cv.width / 2, cv.height / 2);
    ctx.rotate(s.rotation * Math.PI / 180);
    const dw = (s.rotation === 90 || s.rotation === 270 ? cv.height : cv.width);
    const dh = (s.rotation === 90 || s.rotation === 270 ? cv.width  : cv.height);
    ctx.drawImage(img, -dw/2, -dh/2, dw, dh);
    ctx.restore();
    ctx.filter = 'none';
    // Text overlay
    if (s.text) {
      ctx.font = `700 ${s.textSize}px Tajawal, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = s.textColor;
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.lineWidth = Math.max(2, s.textSize / 16);
      ctx.strokeText(s.text, cv.width / 2, cv.height - 20);
      ctx.fillText(s.text, cv.width / 2, cv.height - 20);
    }
    // Watermark
    if (s.watermark) {
      const wmText = (DB.meta.clinicName || 'العيادة');
      ctx.font = '600 14px Tajawal, sans-serif';
      ctx.textAlign = 'end';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 2;
      const x = cv.width - 12, y = cv.height - (s.text ? s.textSize + 36 : 12);
      ctx.strokeText(wmText, x, y);
      ctx.fillText(wmText, x, y);
    }
    // Keep the crop overlay aligned with the (re-sized) canvas
    if (this.cropMode) this._layoutCrop();
  },

  save() {
    if (!this.state) return;
    const cv = document.getElementById('pe-canvas');
    const dataUrl = cv.toDataURL('image/jpeg', 0.88);
    const c = DB.cases.find(x => x.id === this.state.caseId);
    if (!c) return;
    const arr = this.state.kind === 'before' ? c.photosBefore : c.photosAfter;
    const photo = arr.find(p => p.id === this.state.photoId);
    if (photo) {
      photo.dataUrl = dataUrl;
      dbSave();
      Toast.show(T('saved'), 'success');
    }
    App.closeModal('mo-photo-editor');
    App.render_case_editor();
  }
};

// ═══════════════════════════════════════════════════════════════
//   DesignGen — توليد تصاميم قابلة للنشر
// ═══════════════════════════════════════════════════════════════
const DesignGen = {
  state: null, // { caseObj, beforeUrl, afterUrl, template, imgBefore, imgAfter }

  start(caseObj, beforeUrl, afterUrl) {
    this.state = {
      caseObj, beforeUrl, afterUrl,
      template: 'classic',
      imgBefore: null, imgAfter: null
    };
    // Preload images
    let loaded = 0;
    const onAll = () => { if (++loaded === 2) { App.openModal('mo-design'); setTimeout(() => this.render(), 80); } };
    const ib = new Image(); ib.onload = onAll; ib.onerror = onAll; ib.src = beforeUrl;
    const ia = new Image(); ia.onload = onAll; ia.onerror = onAll; ia.src = afterUrl;
    this.state.imgBefore = ib;
    this.state.imgAfter  = ia;
    // Reset UI
    document.querySelectorAll('.design-tpl').forEach(b => b.classList.toggle('active', b.dataset.tpl === 'classic'));
  },

  setTemplate(tpl) {
    if (!this.state) return;
    this.state.template = tpl;
    document.querySelectorAll('.design-tpl').forEach(b => b.classList.toggle('active', b.dataset.tpl === tpl));
    this.render();
  },

  // Helper: cover-fit image into rect
  _drawCover(ctx, img, x, y, w, h) {
    if (!img || !img.complete || !img.naturalWidth) {
      ctx.fillStyle = '#0d5c7a';
      ctx.fillRect(x, y, w, h);
      return;
    }
    const ir = img.naturalWidth / img.naturalHeight;
    const tr = w / h;
    let sw, sh, sx, sy;
    if (ir > tr) {
      sh = img.naturalHeight; sw = sh * tr;
      sx = (img.naturalWidth - sw) / 2; sy = 0;
    } else {
      sw = img.naturalWidth; sh = sw / tr;
      sx = 0; sy = (img.naturalHeight - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  },

  render() {
    const s = this.state;
    if (!s) return;
    const W = 1080, H = 1080;
    const cv = document.getElementById('design-canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const clinic = DB.meta.clinicName || 'العيادة';
    const clinicEn = DB.meta.clinicNameEn || '';
    const ptName = s.caseObj.ptName || '';
    const treatment = s.caseObj.treatmentType || '';
    const catLabel = { implant: 'زراعة', ortho: 'تقويم', smile: 'تصميم ابتسامة', general: 'حالة' }[s.caseObj.category] || '';

    if (s.template === 'classic') this._renderClassic(ctx, W, H, s, clinic, clinicEn, ptName, treatment, catLabel);
    else if (s.template === 'split') this._renderSplit(ctx, W, H, s, clinic, clinicEn, ptName, treatment, catLabel);
    else if (s.template === 'polaroid') this._renderPolaroid(ctx, W, H, s, clinic, clinicEn, ptName, treatment, catLabel);
    else if (s.template === 'luxury') this._renderLuxury(ctx, W, H, s, clinic, clinicEn, ptName, treatment, catLabel);
  },

  // Classic: Before | After side by side, header + footer
  _renderClassic(ctx, W, H, s, clinic, clinicEn, ptName, treatment, catLabel) {
    // Background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#06303d');
    bg.addColorStop(1, '#0d5c7a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Header band
    ctx.fillStyle = '#0a2530';
    ctx.fillRect(0, 0, W, 140);
    // Header text
    ctx.fillStyle = '#d4a847';
    ctx.font = '700 56px Tajawal, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(clinic, W/2, 70);
    if (clinicEn) {
      ctx.fillStyle = 'rgba(207,250,254,.7)';
      ctx.font = '500 22px Manrope, sans-serif';
      ctx.fillText(clinicEn.toUpperCase(), W/2, 115);
    }

    // Image area
    const padX = 40, top = 170, bot = 200;
    const imgH = H - top - bot;
    const imgW = (W - padX * 3) / 2;
    const imgY = top;
    // Before
    ctx.save();
    this._roundRect(ctx, padX, imgY, imgW, imgH, 18);
    ctx.clip();
    this._drawCover(ctx, s.imgBefore, padX, imgY, imgW, imgH);
    ctx.restore();
    // After
    const ax = padX + imgW + padX;
    ctx.save();
    this._roundRect(ctx, ax, imgY, imgW, imgH, 18);
    ctx.clip();
    this._drawCover(ctx, s.imgAfter, ax, imgY, imgW, imgH);
    ctx.restore();
    // Labels
    this._drawLabel(ctx, 'قبل', 'BEFORE', padX + 20, imgY + 24, '#06303d');
    this._drawLabel(ctx, 'بعد', 'AFTER', ax + 20, imgY + 24, '#b08438');

    // Footer
    const fy = H - bot + 30;
    ctx.fillStyle = '#d4a847';
    ctx.font = '700 36px Tajawal, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(catLabel, W/2, fy);
    ctx.fillStyle = '#fff';
    ctx.font = '500 28px Tajawal, sans-serif';
    if (treatment) ctx.fillText(treatment, W/2, fy + 50);
    ctx.fillStyle = 'rgba(207,250,254,.6)';
    ctx.font = '400 20px Tajawal, sans-serif';
    if (DB.meta.clinicPhone) ctx.fillText('📞 ' + DB.meta.clinicPhone, W/2, fy + 100);
  },

  // Split: Diagonal split between before/after
  _renderSplit(ctx, W, H, s, clinic, clinicEn, ptName, treatment, catLabel) {
    // Before fills left, After right, with diagonal mask
    this._drawCover(ctx, s.imgBefore, 0, 0, W, H);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W * 0.3, 0);
    ctx.lineTo(W * 0.7, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.clip();
    this._drawCover(ctx, s.imgAfter, 0, 0, W, H);
    ctx.restore();

    // Diagonal line
    ctx.strokeStyle = '#d4a847';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(W * 0.3, 0);
    ctx.lineTo(W * 0.7, H);
    ctx.stroke();

    // Top dark gradient for clinic name
    const tg = ctx.createLinearGradient(0, 0, 0, 220);
    tg.addColorStop(0, 'rgba(6,48,61,.85)');
    tg.addColorStop(1, 'rgba(6,48,61,0)');
    ctx.fillStyle = tg;
    ctx.fillRect(0, 0, W, 220);
    ctx.fillStyle = '#d4a847';
    ctx.font = '700 50px Tajawal, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(clinic, W/2, 40);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.font = '500 24px Tajawal, sans-serif';
    ctx.fillText(catLabel + (treatment ? ' · ' + treatment : ''), W/2, 110);

    // Before/After labels at bottom
    this._drawLabel(ctx, 'قبل', 'BEFORE', 60, H - 100, '#06303d');
    this._drawLabel(ctx, 'بعد', 'AFTER',  W - 220, H - 100, '#b08438');

    // Bottom gradient for phone
    const bg = ctx.createLinearGradient(0, H - 100, 0, H);
    bg.addColorStop(0, 'rgba(6,48,61,0)');
    bg.addColorStop(1, 'rgba(6,48,61,.9)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, H - 100, W, 100);
    ctx.fillStyle = '#fff';
    ctx.font = '500 22px Tajawal, sans-serif';
    ctx.textBaseline = 'bottom';
    if (DB.meta.clinicPhone) ctx.fillText('📞 ' + DB.meta.clinicPhone, W/2, H - 25);
  },

  // Polaroid: White card with two stacked photos
  _renderPolaroid(ctx, W, H, s, clinic, clinicEn, ptName, treatment, catLabel) {
    // Cream background
    ctx.fillStyle = '#f4ede0';
    ctx.fillRect(0, 0, W, H);
    // Noise
    ctx.fillStyle = 'rgba(212,168,71,.04)';
    for (let i = 0; i < 800; i++) {
      ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }
    // White card
    const cardX = 60, cardY = 90, cardW = W - 120, cardH = H - 220;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.25)';
    ctx.shadowBlur = 25;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#fff';
    this._roundRect(ctx, cardX, cardY, cardW, cardH, 6);
    ctx.fill();
    ctx.restore();
    // Two side-by-side photos
    const ph = cardH - 200;
    const pw = (cardW - 90) / 2;
    const px = cardX + 30, py = cardY + 30;
    ctx.save();
    this._roundRect(ctx, px, py, pw, ph, 4);
    ctx.clip();
    this._drawCover(ctx, s.imgBefore, px, py, pw, ph);
    ctx.restore();
    ctx.save();
    this._roundRect(ctx, px + pw + 30, py, pw, ph, 4);
    ctx.clip();
    this._drawCover(ctx, s.imgAfter, px + pw + 30, py, pw, ph);
    ctx.restore();
    // Captions
    ctx.fillStyle = '#06303d';
    ctx.font = '700 32px Tajawal, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('قبل', px + pw / 2, py + ph + 30);
    ctx.fillText('بعد', px + pw + 30 + pw / 2, py + ph + 30);
    // Card footer
    ctx.fillStyle = '#b08438';
    ctx.font = '700 26px Tajawal, sans-serif';
    ctx.fillText(catLabel + (treatment ? ' · ' + treatment : ''), cardX + cardW / 2, py + ph + 90);
    // Brand below card
    ctx.fillStyle = '#06303d';
    ctx.font = '700 46px Tajawal, sans-serif';
    ctx.fillText(clinic, W / 2, cardY + cardH + 30);
    ctx.fillStyle = 'rgba(6,48,61,.55)';
    ctx.font = '500 22px Tajawal, sans-serif';
    if (DB.meta.clinicPhone) ctx.fillText('📞 ' + DB.meta.clinicPhone, W / 2, cardY + cardH + 85);
  },

  // Luxury: Dark with brass accents
  _renderLuxury(ctx, W, H, s, clinic, clinicEn, ptName, treatment, catLabel) {
    // Deep background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#1a1a2e');
    bg.addColorStop(1, '#16213e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // Gold border
    ctx.strokeStyle = '#d4a847';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.strokeStyle = 'rgba(212,168,71,.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(55, 55, W - 110, H - 110);
    // Top brand
    ctx.fillStyle = '#d4a847';
    ctx.font = '700 56px Marcellus, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(clinic, W / 2, 105);
    // divider
    ctx.strokeStyle = '#d4a847';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 60, 195);
    ctx.lineTo(W / 2 + 60, 195);
    ctx.stroke();
    // Photos
    const imgTop = 240, imgPad = 100;
    const imgH = 540;
    const imgW = (W - imgPad * 3) / 2;
    ctx.save();
    this._roundRect(ctx, imgPad, imgTop, imgW, imgH, 12);
    ctx.clip();
    this._drawCover(ctx, s.imgBefore, imgPad, imgTop, imgW, imgH);
    ctx.restore();
    ctx.save();
    this._roundRect(ctx, imgPad * 2 + imgW, imgTop, imgW, imgH, 12);
    ctx.clip();
    this._drawCover(ctx, s.imgAfter, imgPad * 2 + imgW, imgTop, imgW, imgH);
    ctx.restore();
    // Frame photos with gold
    ctx.strokeStyle = '#d4a847';
    ctx.lineWidth = 2;
    this._roundRect(ctx, imgPad, imgTop, imgW, imgH, 12); ctx.stroke();
    this._roundRect(ctx, imgPad * 2 + imgW, imgTop, imgW, imgH, 12); ctx.stroke();
    // Labels (centered above)
    ctx.fillStyle = '#d4a847';
    ctx.font = '500 22px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('· BEFORE ·', imgPad + imgW / 2, imgTop - 14);
    ctx.fillText('· AFTER ·', imgPad * 2 + imgW + imgW / 2, imgTop - 14);
    // Treatment label
    ctx.fillStyle = '#fff';
    ctx.font = '700 42px Marcellus, serif';
    ctx.textBaseline = 'top';
    ctx.fillText(catLabel, W / 2, imgTop + imgH + 35);
    if (treatment) {
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.font = '400 26px Tajawal, sans-serif';
      ctx.fillText(treatment, W / 2, imgTop + imgH + 95);
    }
    // Phone
    ctx.fillStyle = '#d4a847';
    ctx.font = '500 22px Manrope, sans-serif';
    if (DB.meta.clinicPhone) ctx.fillText('📞 ' + DB.meta.clinicPhone, W / 2, H - 110);
  },

  _drawLabel(ctx, ar, en, x, y, color) {
    ctx.save();
    ctx.fillStyle = color;
    this._roundRect(ctx, x, y, 160, 60, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 24px Tajawal, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ar, x + 80, y + 22);
    ctx.font = '500 12px Manrope, sans-serif';
    ctx.fillText(en, x + 80, y + 45);
    ctx.restore();
  },

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  },

  download() {
    const cv = document.getElementById('design-canvas');
    const link = document.createElement('a');
    link.download = `case-${this.state.caseObj.id}-${this.state.template}-${Date.now()}.jpg`;
    link.href = cv.toDataURL('image/jpeg', 0.92);
    link.click();
    Toast.show(State.lang === 'en' ? 'Downloaded' : 'تم التنزيل', 'success');
  },

  shareWa() {
    // We can't attach image directly via wa.me link; we download then open with caption
    this.download();
    const text = encodeURIComponent(
      `${DB.meta.clinicName || ''}\n${this.state.caseObj.treatmentType || ''}\n📞 ${DB.meta.clinicPhone || ''}`
    );
    setTimeout(() => {
      window.open(`https://wa.me/?text=${text}`, '_blank');
    }, 400);
    Toast.show(State.lang === 'en' ? 'Image downloaded — attach in WhatsApp' : 'تم تنزيل الصورة — أرفقها في واتساب', 'success');
  }
};

// ═══════════════════════════════════════════════════════════════
//   Voice — تسجيل وتحويل ملاحظات صوتية
// ═══════════════════════════════════════════════════════════════
const Voice = {
  recording: false,
  mediaRecorder: null,
  chunks: [],
  recognition: null,
  transcript: '',
  startTime: 0,
  onComplete: null, // callback({dataUrl, transcript, duration})

  async start(onComplete) {
    if (this.recording) return;
    this.onComplete = onComplete;
    this.transcript = '';
    this.chunks = [];
    this.startTime = Date.now();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      Toast.show(T('qfVoiceNotSupported'), 'error');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size) this.chunks.push(e.data);
      };
      this.mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(this.chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = (e) => {
          const duration = Math.round((Date.now() - this.startTime) / 1000);
          if (typeof this.onComplete === 'function') {
            this.onComplete({
              dataUrl: e.target.result,
              transcript: this.transcript,
              duration
            });
          }
        };
        reader.readAsDataURL(blob);
      };
      this.mediaRecorder.start();
      this.recording = true;

      // Speech recognition for Arabic
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        try {
          this.recognition = new SR();
          this.recognition.lang = 'ar-SA';
          this.recognition.continuous = true;
          this.recognition.interimResults = true;
          this.recognition.onresult = (e) => {
            let s = '';
            for (let i = 0; i < e.results.length; i++) {
              s += e.results[i][0].transcript + ' ';
            }
            this.transcript = s.trim();
            const liveEl = document.getElementById('qf-voice-live');
            if (liveEl) liveEl.textContent = this.transcript;
          };
          this.recognition.onerror = (e) => console.warn('SR error:', e.error);
          this.recognition.start();
        } catch (e) {
          console.warn('SpeechRecognition failed:', e);
        }
      }
    } catch (e) {
      console.error('getUserMedia failed:', e);
      Toast.show(T('qfVoiceNotSupported'), 'error');
    }
  },

  stop() {
    if (!this.recording) return;
    this.recording = false;
    if (this.recognition) {
      try { this.recognition.stop(); } catch (e) {}
      this.recognition = null;
    }
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }
  }
};

// ═══════════════════════════════════════════════════════════════
//   Dictation — إملاء صوتي: تحويل كلام الطبيب إلى نص بدقة عالية
//   Pure speech-to-text (no audio file). Commits only FINAL results
//   and auto-restarts on silence so the mic stays open continuously.
// ═══════════════════════════════════════════════════════════════
const Dictation = {
  active: false,
  recognition: null,
  baseText: '',        // note text that existed before this session
  finalText: '',       // finalized speech accumulated this session
  onUpdate: null,      // (committedText, interimText) => void
  onEndCb: null,       // (committedText) => void
  lang: 'ar-SA',       // Arabic (MSA) — most widely supported in Chrome
  _manualStop: false,

  supported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  },

  _committed() {
    if (this.baseText && this.finalText) return (this.baseText + ' ' + this.finalText).trim();
    return (this.baseText || this.finalText || '').trim();
  },

  start(baseText, onUpdate, onEnd) {
    if (this.active) return false;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      Toast.show(State.lang === 'en'
        ? 'Speech recognition is not supported in this browser. Use Google Chrome.'
        : 'التعرّف على الكلام غير مدعوم في هذا المتصفح. استخدم متصفح Chrome.', 'error');
      return false;
    }
    this.baseText = (baseText || '').trim();
    this.finalText = '';
    this.onUpdate = onUpdate;
    this.onEndCb = onEnd;
    this._manualStop = false;

    const rec = new SR();
    rec.lang = this.lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const txt = res[0].transcript;
        if (res.isFinal) {
          this.finalText = (this.finalText + ' ' + txt).trim();
        } else {
          interim += txt;
        }
      }
      if (typeof this.onUpdate === 'function') this.onUpdate(this._committed(), interim.trim());
    };

    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        this._manualStop = true;
        Toast.show(State.lang === 'en'
          ? 'Microphone permission denied. Allow mic access and retry.'
          : 'تم رفض إذن المايكروفون. اسمح بالوصول للمايك ثم أعد المحاولة.', 'error');
      } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
        console.warn('Dictation error:', e.error);
      }
    };

    rec.onend = () => {
      // Chrome auto-stops after a pause; restart unless the user stopped it
      if (this.active && !this._manualStop) {
        try { rec.start(); return; } catch (err) { /* fall through */ }
      }
      this.active = false;
      if (typeof this.onEndCb === 'function') this.onEndCb(this._committed());
    };

    this.recognition = rec;
    try {
      rec.start();
      this.active = true;
      return true;
    } catch (e) {
      console.warn('Dictation start failed:', e);
      this.active = false;
      return false;
    }
  },

  setLang(l) { this.lang = l; },

  stop() {
    this._manualStop = true;
    this.active = false;
    if (this.recognition) { try { this.recognition.stop(); } catch (e) {} }
  }
};

// ═══════════════════════════════════════════════════════════════
//   Reminders — التذكيرات
// ═══════════════════════════════════════════════════════════════
const Reminders = {
  add(ptId, ptName, content, dueAt, recipients) {
    DB.reminders = DB.reminders || [];
    const rem = {
      id: uid('rem_'),
      ptId, ptName: ptName || '',
      content: content || '',
      dueAt: +dueAt || Date.now(),
      recipients: recipients || ['inApp'],
      done: false,
      createdAt: Date.now()
    };
    DB.reminders.push(rem);
    dbSave();
    // Browser notification scheduling (best-effort)
    if (recipients && recipients.includes('notif')) {
      this.scheduleBrowserNotif(rem);
    }
    // WhatsApp link for staff (open immediately for now — owner can copy)
    if (recipients && recipients.includes('wa')) {
      this.openWhatsAppForStaff(rem);
    }
    return rem;
  },

  scheduleBrowserNotif(rem) {
    if (!('Notification' in window)) return;
    const ask = () => {
      const delay = rem.dueAt - Date.now();
      if (delay <= 0) return this.fireNotif(rem);
      setTimeout(() => this.fireNotif(rem), Math.min(delay, 2147483000));
    };
    if (Notification.permission === 'granted') ask();
    else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(p => { if (p === 'granted') ask(); });
    }
  },

  fireNotif(rem) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      new Notification('🔔 ' + (rem.ptName || 'تذكير'), {
        body: rem.content,
        icon: 'icon.svg',
        tag: rem.id
      });
    } catch (e) {}
  },

  openWhatsAppForStaff(rem) {
    const phone = (DB.meta.clinicPhone || '').replace(/[^0-9]/g, '');
    const dueDate = new Date(rem.dueAt).toLocaleString('ar-IQ');
    const text = encodeURIComponent(
      `🔔 تذكير: ${rem.ptName}\n${rem.content}\n📅 ${dueDate}`
    );
    if (phone) window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
    else window.open(`https://wa.me/?text=${text}`, '_blank');
  },

  checkDue() {
    if (!DB.reminders || !DB.reminders.length) return;
    const now = Date.now();
    const due = DB.reminders.filter(r => !r.done && r.dueAt <= now && !r._notified);
    if (!due.length) return;
    due.forEach(r => { r._notified = true; });
    Toast.show(`🔔 ${due.length} تذكير(ات) مستحقة`, 'warn');
    // Show a sticky banner
    this.showDueBanner(due);
  },

  showDueBanner(due) {
    let bn = document.getElementById('rem-banner');
    if (!bn) {
      bn = document.createElement('div');
      bn.id = 'rem-banner';
      bn.className = 'rem-banner';
      document.body.appendChild(bn);
    }
    bn.innerHTML = `
      <div class="rem-banner-head">
        <span>🔔 ${due.length} ${State.lang === 'en' ? 'reminders due' : 'تذكير(ات) مستحقة'}</span>
        <button onclick="document.getElementById('rem-banner').remove()">✕</button>
      </div>
      <div class="rem-banner-list">
        ${due.slice(0, 3).map(r => `
          <div class="rem-banner-item">
            <div>
              <b>${esc(r.ptName || '—')}</b>
              <div>${esc(r.content)}</div>
            </div>
            <button onclick="Reminders.markDone('${r.id}'); document.getElementById('rem-banner').remove();">✓</button>
          </div>
        `).join('')}
      </div>
    `;
  },

  markDone(id) {
    const r = (DB.reminders || []).find(x => x.id === id);
    if (!r) return;
    r.done = true;
    r.doneAt = Date.now();
    dbSave();
    Toast.show('✓', 'success');
  },

  delete(id) {
    DB.reminders = (DB.reminders || []).filter(r => r.id !== id);
    dbSave();
  },

  pendingFor(ptId) {
    return (DB.reminders || []).filter(r => !r.done && (!ptId || r.ptId === ptId));
  }
};

// ═══════════════════════════════════════════════════════════════
//   QF — Quick Flow (تدفق الإنجاز السريع)
// ═══════════════════════════════════════════════════════════════
const QF = {
  state: null,

  reset() {
    this.state = {
      step: 1,
      ptId: null, ptName: '',
      action: null,         // 'continue' | 'new' | 'complex' | 'rxOnly' | 'apptOnly'
      // For continue:
      planId: null, sessionIdx: null,
      sessionDone: false,
      sessionExtraAmount: 0,
      // For new:
      selectedTeeth: [],    // [{tooth:'21', treatmentId:'filling', cost:25000, sessions:1}]
      activeTooth: null,
      // Common:
      amountPaid: 0,
      totalCost: 0,
      sessionsExpected: 1,
      noteText: '',
      voiceNote: null,      // {dataUrl, transcript, duration}
      reminder: null,       // {dueAt, content, recipients}
      // Complex case:
      complexCategory: 'implant', // implant/ortho/smile
      complexClass: '',     // Angle II, Kennedy III, etc.
      installments: 0,
      followupFees: 0,
      paidPrev: 0,
      firstSessionDone: true,  // default: assume executed today
      // ── Ortho-specific (used only when complexCategory === 'ortho') ──
      orthoProblems: '',         // وصف مشاكل الحالة (تشخيص)
      orthoTreatmentType: '',    // نوع التقويم بالتفصيل (معدني/شفاف/داخلي/متحرك...)
      orthoWireType: '',         // نوع السلك المستخدم في الجلسة الأولى
      orthoExtraFees: [],        // [{label, amount}] أجور إضافية (إعادة لصم بريكت، فقدان جزء...)
      orthoHygieneRating: 0,     // 0-5 نظافة الأسنان
      orthoComplianceRating: 0,  // 0-5 التزام المريض
      orthoParentTasks: [],      // [{task, dueAt}] مهمات للأهل
      // ── Ortho tooth status map (NOT treatments) ──
      // { '11': 'rotated', '13': 'extracted', '23': 'missing', '36': 'implant', ... }
      orthoToothStatus: {},
      // ── Concurrent treatments (separate from ortho, with own fees) ──
      concurrentEnabled: false,
      concurrentTeeth: [],       // [{tooth, treatmentId, cost, completed}]
      concurrentActiveTooth: null
    };
  },

  open() {
    this.reset();
    App.openModal('mo-quickflow');
    setTimeout(() => this.render(), 50);
  },

  close() {
    App.closeModal('mo-quickflow');
  },

  render() {
    const body = document.getElementById('qf-body');
    const foot = document.getElementById('qf-foot');
    const stepEl = document.getElementById('qf-step-num');
    if (stepEl) {
      // 3 user-facing steps (pick patient → action → treatment).
      // step 4 is the post-save tray, not a numbered step, so clamp to 3.
      const total = 3;
      const stepNum = Math.min(this.state.step, total);
      stepEl.textContent = `${stepNum} / ${total}`;
    }
    // Draft panels override step
    if (this.state.newPtDraft) return this._renderNewPtPanel();
    if (this.state.rxDraft) return this._renderRxDraftPanel();
    if (this.state.apptDraft) return this._renderApptDraftPanel();
    if (this.state.waDraft) return this._renderWADraftPanel();
    if (this.state.staffRemDraft) return this._renderStaffRemPanel();
    if (this.state.step === 1) this.renderStep1(body, foot);
    else if (this.state.step === 2) this.renderStep2(body, foot);
    else if (this.state.step === 3) this.renderStep3(body, foot);
    else if (this.state.step === 4) this.renderStep4(body, foot);
  },

  // ───────── STEP 1: Pick Patient
  renderStep1(body, foot) {
    const today = todayStr();
    const todayAppts = DB.appointments
      .filter(a => a.date === today && a.status !== 'cancelled' && a.status !== 'completed')
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const recent = [...DB.patients].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 6);
    const q = this.state.searchQ || '';
    let suggestions = recent;
    if (q.trim()) {
      const lq = q.toLowerCase();
      suggestions = DB.patients.filter(p =>
        (p.name && p.name.toLowerCase().includes(lq)) ||
        (p.phone && p.phone.includes(q))
      ).slice(0, 10);
    }

    body.innerHTML = `
      <div class="qf-step-title">
        <span class="lang-ar">الخطوة 1: اختر المريض</span>
        <span class="lang-en">Step 1: Pick Patient</span>
      </div>

      <input type="text" id="qf-search" class="qf-search-input" placeholder="🔍 ${T('qfSearch')}"
             value="${esc(q)}" oninput="QF.searchUpdate(this.value)" autocomplete="off">

      <button class="btn btn-primary btn-block btn-bilingual mt-2" onclick="QF.openNewPt()">
        <span class="btn-ar">+ مريض جديد</span><span class="btn-en">+ New Patient</span>
      </button>

      ${todayAppts.length ? `
      <div class="qf-section-title">
        <span class="lang-ar">📅 مواعيد اليوم</span><span class="lang-en">📅 Today</span>
      </div>
      <div class="qf-pt-list">
        ${todayAppts.map(a => {
          const pt = DB.patients.find(p => p.id === a.ptId);
          if (!pt) return '';
          return `
            <button class="qf-pt-card today" onclick="QF.pickPt('${esc(pt.id)}', '${esc(pt.name).replace(/'/g,"\\'")}')">
              <div class="qf-pt-avatar today">${esc(initials(pt.name))}</div>
              <div class="qf-pt-info">
                <div class="qf-pt-name">${esc(pt.name)}</div>
                <div class="qf-pt-meta">${esc(a.time || '')} · ${esc(a.note || a.purpose || '')}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>` : ''}

      <div class="qf-section-title">
        <span class="lang-ar">${q ? '🔍 نتائج البحث' : '🕐 مرضى مقترحون'}</span>
        <span class="lang-en">${q ? '🔍 Results' : '🕐 Suggested'}</span>
      </div>
      <div class="qf-pt-list">
        ${suggestions.length ? suggestions.map(p => `
          <button class="qf-pt-card" onclick="QF.pickPt('${esc(p.id)}', '${esc(p.name).replace(/'/g,"\\'")}')">
            <div class="qf-pt-avatar">${esc(initials(p.name))}</div>
            <div class="qf-pt-info">
              <div class="qf-pt-name">${esc(p.name)}</div>
              <div class="qf-pt-meta">${esc(p.phone || '')}</div>
            </div>
          </button>
        `).join('') : `<div class="empty-state">${T('noPatientsFound')}</div>`}
      </div>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.close()">
        <span class="btn-ar">إلغاء</span><span class="btn-en">Cancel</span>
      </button>
    `;
    setTimeout(() => {
      const s = document.getElementById('qf-search');
      s && s.focus();
    }, 80);
  },

  searchUpdate(v) {
    this.state.searchQ = v;
    // Re-render step 1 partially: just patient lists
    this.render();
  },

  openNewPt() {
    this.state.newPtDraft = { name: '', phone: '', age: '', gender: 'male', allergies: '', medical: '' };
    this._renderNewPtPanel();
  },

  _renderNewPtPanel() {
    const d = this.state.newPtDraft || {};
    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const body = document.getElementById('qf-body');
    const foot = document.getElementById('qf-foot');
    body.innerHTML = `
      <div class="qf-step-title">
        <span class="lang-ar">➕ مريض جديد</span><span class="lang-en">New patient</span>
      </div>
      <div class="form-grid">
        <div class="field span-2"><label>${L('الاسم الكامل *', 'Full name *')}</label>
          <input value="${esc(d.name)}" oninput="QF.state.newPtDraft.name=this.value"></div>
        <div class="field"><label>${L('رقم الهاتف *', 'Phone *')}</label>
          <input inputmode="numeric" value="${esc(d.phone)}" oninput="QF.state.newPtDraft.phone=this.value"></div>
        <div class="field"><label>${L('العمر', 'Age')}</label>
          <input type="number" inputmode="numeric" value="${esc(d.age)}" oninput="QF.state.newPtDraft.age=this.value"></div>
        <div class="field"><label>${L('الجنس', 'Gender')}</label>
          <select onchange="QF.state.newPtDraft.gender=this.value">
            <option value="male" ${d.gender === 'male' ? 'selected' : ''}>${L('ذكر', 'Male')}</option>
            <option value="female" ${d.gender === 'female' ? 'selected' : ''}>${L('أنثى', 'Female')}</option>
          </select></div>
        <div class="field span-2"><label>${L('الحساسية الدوائية', 'Drug allergies')}</label>
          <input value="${esc(d.allergies)}" oninput="QF.state.newPtDraft.allergies=this.value" placeholder="${L('مثال: بنسلين، لاتكس', 'e.g. Penicillin, Latex')}"></div>
        <div class="field span-2"><label>${L('أمراض / حالات طبية', 'Medical conditions')}</label>
          <input value="${esc(d.medical)}" oninput="QF.state.newPtDraft.medical=this.value" placeholder="${L('مثال: سكري، ضغط، قلب', 'e.g. Diabetes, HTN, Cardiac')}"></div>
      </div>
      <div class="qf-pending-note">${L('الاسم والهاتف إلزاميان. تظهر بقية الحقول في ملف المريض.', 'Name & phone are required. The rest appears in the patient file.')}</div>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.cancelNewPt()">
        <span class="btn-ar">← رجوع</span><span class="btn-en">← Back</span>
      </button>
      <button class="btn btn-primary btn-bilingual" onclick="QF.saveNewPt()">
        <span class="btn-ar">حفظ ومتابعة</span><span class="btn-en">Save & continue</span>
      </button>
    `;
  },

  saveNewPt() {
    const d = this.state.newPtDraft || {};
    const name = (d.name || '').trim();
    const phone = (d.phone || '').trim();
    if (!name) { Toast.show(State.lang === 'en' ? 'Name is required' : 'الاسم مطلوب', 'warn'); return; }
    if (!phone) { Toast.show(State.lang === 'en' ? 'Phone is required' : 'رقم الهاتف مطلوب', 'warn'); return; }
    const pt = {
      id: uid('pt_'), name, phone,
      age: +d.age || null, gender: d.gender || 'male',
      allergies: (d.allergies || '').trim(), medical: (d.medical || '').trim(),
      createdAt: Date.now(), chart: {}
    };
    DB.patients.push(pt);
    dbSave();
    this.state.newPtDraft = null;
    Toast.show(State.lang === 'en' ? '✓ Patient added' : '✓ تمت إضافة المريض', 'success');
    this.pickPt(pt.id, pt.name);
  },

  cancelNewPt() {
    this.state.newPtDraft = null;
    this.state.step = 1;
    this.render();
  },

  pickPt(ptId, ptName) {
    this.state.ptId = ptId;
    this.state.ptName = ptName;
    this.state.step = 2;
    this.render();
  },

  // ───────── STEP 2: Pick Action
  renderStep2(body, foot) {
    const pendingPlans = DB.plans.filter(p =>
      p.ptId === this.state.ptId && p.status === 'active'
    );
    body.innerHTML = `
      <div class="qf-step-title">
        <span class="lang-ar">الخطوة 2: ماذا تريد أن تفعل؟</span>
        <span class="lang-en">Step 2: What to do?</span>
      </div>
      <div class="qf-pt-pill">
        <div class="qf-pt-avatar">${esc(initials(this.state.ptName))}</div>
        <div><b>${esc(this.state.ptName)}</b></div>
        <button class="link-btn" onclick="QF.state.step=1; QF.render()" style="margin-inline-start:auto">
          <span class="lang-ar">تغيير</span><span class="lang-en">Change</span>
        </button>
      </div>

      ${pendingPlans.length ? `
        <div class="qf-section-title">
          <span class="lang-ar">🔄 علاجات غير مكتملة</span>
          <span class="lang-en">🔄 Incomplete treatments</span>
        </div>
        <div class="qf-pending-list">
          ${pendingPlans.map(p => {
            const svc = DB.services.find(s => s.id === p.type);
            const typeName = (svc ? (State.lang === 'en' ? svc.nameEn : svc.nameAr) : p.type);
            const total = +p.totalCost || 0;
            const paid = DB.payments.filter(pay => pay.planId === p.id).reduce((s, x) => s + (+x.amount || 0), 0);
            const debt = total - paid;
            const totalSess = (p.sessions || []).length;
            const doneSess = (p.sessions || []).filter(s => s.done || s.completed).length;
            const teeth = (p.teeth || []).join(', ');
            return `
              <button class="qf-pending-card" onclick="QF.continuePlan('${p.id}')">
                <div class="qf-pending-top">
                  <span class="qf-pending-type">${esc(typeName)}</span>
                  ${teeth ? `<span class="qf-pending-teeth">🦷 ${esc(teeth)}</span>` : ''}
                </div>
                <div class="qf-pending-mid">
                  <span>${doneSess}/${totalSess} ${State.lang === 'en' ? 'sessions' : 'جلسة'}</span>
                  <span class="${debt > 0 ? 'debt' : 'paid'}">
                    ${debt > 0 ?
                      `${State.lang === 'en' ? 'Debt' : 'متبقي'}: ${fmtMoney(debt)}` :
                      (State.lang === 'en' ? '✓ Paid' : '✓ مسدد')}
                  </span>
                </div>
                ${p.notes ? `<div class="qf-pending-note">${esc(p.notes)}</div>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="qf-empty">
          <span class="lang-ar">لا توجد علاجات جارية</span>
          <span class="lang-en">No ongoing treatments</span>
        </div>
      `}

      <div class="qf-section-title">
        <span class="lang-ar">⚡ ابدأ جديداً</span>
        <span class="lang-en">⚡ Start New</span>
      </div>
      <div class="qf-action-grid">
        <button class="qf-action-card" onclick="QF.pickAction('new')">
          <div class="qf-action-icon">✨</div>
          <div class="qf-action-title"><span class="lang-ar">علاج جديد</span><span class="lang-en">New Treatment</span></div>
          <div class="qf-action-sub"><span class="lang-ar">سريع — 10 ثوانٍ</span><span class="lang-en">Quick — 10s</span></div>
        </button>
        <button class="qf-action-card complex" onclick="QF.pickAction('complex')">
          <div class="qf-action-icon">🦷</div>
          <div class="qf-action-title"><span class="lang-ar">حالة معقدة</span><span class="lang-en">Complex Case</span></div>
          <div class="qf-action-sub"><span class="lang-ar">زراعة · تقويم · ابتسامة</span><span class="lang-en">Implant · Ortho · Smile</span></div>
        </button>
        <button class="qf-action-card mini" onclick="QF.pickAction('rxOnly')">
          <div class="qf-action-icon">💊</div>
          <div class="qf-action-title"><span class="lang-ar">وصفة فقط</span><span class="lang-en">Rx Only</span></div>
        </button>
        <button class="qf-action-card mini" onclick="QF.pickAction('apptOnly')">
          <div class="qf-action-icon">📅</div>
          <div class="qf-action-title"><span class="lang-ar">موعد فقط</span><span class="lang-en">Appt Only</span></div>
        </button>
      </div>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.state.step=1; QF.render()">
        <span class="btn-ar">→ رجوع</span><span class="btn-en">← Back</span>
      </button>
    `;
  },

  continuePlan(planId) {
    this.state.action = 'continue';
    this.state.planId = planId;
    const plan = DB.plans.find(p => p.id === planId);
    if (plan) {
      const sessions = plan.sessions || [];
      let nextIdx = sessions.findIndex(s => !(s.done || s.completed));
      if (nextIdx === -1) {
        // All sessions done. Check if there's debt → if yes, allow extra payment
        // Otherwise, suggest marking plan completed.
        const total = +plan.totalCost || 0;
        const paid = DB.payments.filter(pay => pay.planId === plan.id).reduce((a, b) => a + (+b.amount || 0), 0);
        const debt = total - paid;
        if (debt > 0) {
          // Show payment-only mode (no new session, target the last session)
          this.state.sessionIdx = sessions.length - 1;
          this.state.paymentOnlyMode = true;
        } else {
          // No debt + all done → close plan automatically and notify
          plan.status = 'completed';
          dbSave();
          Toast.show(State.lang === 'en'
            ? 'All sessions done & paid — plan marked completed'
            : 'كل الجلسات منجزة ومدفوعة — الخطة مكتملة', 'success');
          this.close();
          return;
        }
      } else {
        this.state.sessionIdx = nextIdx;
        this.state.paymentOnlyMode = false;
      }
    }
    this.state.step = 3;
    this.render();
  },

  pickAction(action) {
    this.state.action = action;
    this.state.step = 3;
    this.render();
  },

  // ───────── STEP 3: Details (varies by action)
  renderStep3(body, foot) {
    if (this.state.action === 'continue') return this.renderContinue(body, foot);
    if (this.state.action === 'new') return this.renderNew(body, foot);
    if (this.state.action === 'complex') return this.renderComplex(body, foot);
    if (this.state.action === 'rxOnly') return this.renderRxOnly(body, foot);
    if (this.state.action === 'apptOnly') return this.renderApptOnly(body, foot);
  },

  renderContinue(body, foot) {
    const plan = DB.plans.find(p => p.id === this.state.planId);
    if (!plan) { body.innerHTML = '<div class="empty-state">—</div>'; return; }
    const session = (plan.sessions || [])[this.state.sessionIdx];
    const svc = DB.services.find(s => s.id === plan.type);
    const typeName = (svc ? (State.lang === 'en' ? svc.nameEn : svc.nameAr) : plan.type);
    const total = +plan.totalCost || 0;
    const paid = DB.payments.filter(pay => pay.planId === plan.id).reduce((s, x) => s + (+x.amount || 0), 0);
    const debt = total - paid;
    const paymentOnly = !!this.state.paymentOnlyMode;

    body.innerHTML = `
      <div class="qf-step-title">
        ${paymentOnly ? `
          <span class="lang-ar">💰 تسديد دين فقط · ${esc(this.state.ptName)}</span>
          <span class="lang-en">💰 Pay Debt Only · ${esc(this.state.ptName)}</span>
        ` : `
          <span class="lang-ar">إكمال علاج · جلسة ${(this.state.sessionIdx || 0) + 1}</span>
          <span class="lang-en">Continue · Session ${(this.state.sessionIdx || 0) + 1}</span>
        `}
      </div>

      ${paymentOnly ? `
        <div class="qf-notice">
          <span class="lang-ar">⚠️ كل الجلسات منجزة، لكن متبقي دين ${fmtMoney(debt)}. هذه دفعة فقط — لن تُضاف جلسة جديدة.</span>
          <span class="lang-en">⚠️ All sessions are done, but ${fmtMoney(debt)} debt remains. This is payment-only — no new session.</span>
        </div>
      ` : ''}

      <div class="qf-plan-summary">
        <div><b>${esc(this.state.ptName)}</b> · ${esc(typeName)}</div>
        <div class="muted">
          ${(plan.teeth || []).map(t => `🦷 ${t}`).join(' ')}
        </div>
        <div class="qf-plan-financials">
          <span>الكلي: <b>${fmtMoney(total)}</b></span>
          <span>المسدد: <b>${fmtMoney(paid)}</b></span>
          <span class="${debt > 0 ? 'debt' : 'paid'}">المتبقي: <b>${fmtMoney(debt)}</b></span>
        </div>
      </div>

      ${this._sectionAmountStepper('المبلغ المسدد الآن', 'Paid Now')}

      ${!paymentOnly ? `
        <div class="qf-section-title">
          <span class="lang-ar">➕ مبلغ إضافي على الكلفة الكلية (اختياري)</span>
          <span class="lang-en">➕ Add to Total Cost (optional)</span>
        </div>
        ${this._amtChips('sessionExtraAmount', this.state.sessionExtraAmount)}
      ` : ''}

      ${this._sectionVoiceNote()}
      ${this._sectionNote()}
      ${this._sectionReminder()}

      ${!paymentOnly ? `
        <label class="qf-checkbox-row">
          <input type="checkbox" id="qf-mark-done" ${this.state.sessionDone ? 'checked' : ''}
                 onchange="QF.state.sessionDone = this.checked">
          <span>
            <span class="lang-ar"><b>✓ تم إنجاز هذه الجلسة</b> (يمكن التراجع لاحقاً)</span>
            <span class="lang-en"><b>✓ Mark this session done</b> (can be undone later)</span>
          </span>
        </label>
      ` : ''}
    `;
    foot.innerHTML = this._footerSave();
  },

  renderNew(body, foot) {
    if (typeof this.state.firstSessionDone === 'undefined') this.state.firstSessionDone = true;
    body.innerHTML = `
      <div class="qf-step-title">
        <span class="lang-ar">علاج جديد لـ ${esc(this.state.ptName)}</span>
        <span class="lang-en">New treatment for ${esc(this.state.ptName)}</span>
      </div>

      <div class="qf-section-title">
        <span class="lang-ar">🦷 انقر على الأسنان</span>
        <span class="lang-en">🦷 Tap the teeth</span>
      </div>
      ${this._renderToothChart()}

      <div id="qf-selected-teeth-area">${this._renderSelectedTeeth()}</div>

      <div class="qf-section-title">
        <span class="lang-ar">حالة العمل اليوم</span>
        <span class="lang-en">Today's Status</span>
      </div>
      <div class="qf-status-row">
        <button class="qf-status-btn ${this.state.firstSessionDone ? 'active done' : ''}"
                onclick="QF.state.firstSessionDone = true; QF.render()">
          ✅ <span class="lang-ar">نفّذت الجلسة اليوم</span>
          <span class="lang-en">Executed today</span>
        </button>
        <button class="qf-status-btn ${!this.state.firstSessionDone ? 'active planned' : ''}"
                onclick="QF.state.firstSessionDone = false; QF.render()">
          📋 <span class="lang-ar">تخطيط فقط (لم أبدأ)</span>
          <span class="lang-en">Plan only (not started)</span>
        </button>
      </div>

      ${this._sectionVoiceNote()}
      ${this._sectionNote()}
      ${this._sectionReminder()}
    `;
    foot.innerHTML = this._footerSave();
  },

  renderComplex(body, foot) {
    body.innerHTML = `
      <div class="qf-step-title">
        <span class="lang-ar">🦷 حالة معقدة — ${esc(this.state.ptName)}</span>
        <span class="lang-en">🦷 Complex case — ${esc(this.state.ptName)}</span>
      </div>

      <div class="qf-section-title">
        <span class="lang-ar">التصنيف</span><span class="lang-en">Category</span>
      </div>
      <div class="qf-cat-row">
        <button class="qf-cat-btn ${this.state.complexCategory === 'implant' ? 'active' : ''}" onclick="QF.setComplexCat('implant')">
          🦷 <span class="lang-ar">زراعة</span><span class="lang-en">Implant</span>
        </button>
        <button class="qf-cat-btn ${this.state.complexCategory === 'ortho' ? 'active' : ''}" onclick="QF.setComplexCat('ortho')">
          🪥 <span class="lang-ar">تقويم</span><span class="lang-en">Ortho</span>
        </button>
        <button class="qf-cat-btn ${this.state.complexCategory === 'smile' ? 'active' : ''}" onclick="QF.setComplexCat('smile')">
          😁 <span class="lang-ar">ابتسامة</span><span class="lang-en">Smile</span>
        </button>
      </div>

      <div class="field">
        <label>
          <span class="lang-ar">تصنيف الحالة (Angle / Kennedy / إلخ)</span>
          <span class="lang-en">Case Classification (Angle / Kennedy / etc)</span>
        </label>
        <input type="text" value="${esc(this.state.complexClass || '')}"
               oninput="QF.state.complexClass = this.value"
               placeholder="${this.state.complexCategory === 'ortho' ? 'Class II Div 1' : (this.state.complexCategory === 'smile' ? 'Veneers 11-22' : 'Bone level type IV')}">
      </div>

      <div class="qf-section-title">
        <span class="lang-ar">🦷 الأسنان المتعلقة</span>
        <span class="lang-en">🦷 Involved Teeth</span>
      </div>
      ${this._renderToothChart(true)}
      <div id="qf-selected-teeth-area">${this._renderSelectedTeeth(true)}</div>

      <div class="qf-section-title">
        <span class="lang-ar">💰 الكلفة والأقساط</span>
        <span class="lang-en">💰 Cost & Installments</span>
      </div>
      <div class="qf-financials-grid">
        <div class="field">
          <label><span class="lang-ar">الكلفة الإجمالية</span><span class="lang-en">Total Cost</span></label>
          ${this._amtChips('totalCost', this.state.totalCost, true)}
        </div>
        <div class="field">
          <label><span class="lang-ar">قسط اليوم</span><span class="lang-en">Today's Payment</span></label>
          ${this._amtChips('amountPaid', this.state.amountPaid, true)}
        </div>
        <div class="field">
          <label>
            <span class="lang-ar">عدد الجلسات المتوقعة 🪥</span>
            <span class="lang-en">Expected sessions 🪥</span>
          </label>
          <div class="qf-num-step">
            <button onclick="QF.adjustComplexSessions(-1)">−</button>
            <span><b id="qf-cx-sess">${this._defaultComplexSessions()}</b></span>
            <button onclick="QF.adjustComplexSessions(1)">+</button>
          </div>
          <div class="muted" style="font-size:10.5px;margin-top:3px">
            <span class="lang-ar">قابل للتعديل لاحقاً من ملف المريض</span>
            <span class="lang-en">Editable later from patient file</span>
          </div>
        </div>
        <div class="field">
          <label>
            <span class="lang-ar">عدد الأقساط 💵</span>
            <span class="lang-en">Installments 💵</span>
          </label>
          <input type="number" min="0" value="${this.state.installments}"
                 oninput="QF.state.installments = +this.value || 0">
          <div class="muted" style="font-size:10.5px;margin-top:3px">
            <span class="lang-ar">منفصلة عن الجلسات</span>
            <span class="lang-en">Separate from sessions</span>
          </div>
        </div>
        <div class="field span-2">
          <label><span class="lang-ar">أجور المراجعات (بعد التسديد الكلي)</span><span class="lang-en">Follow-up Fees (after total paid)</span></label>
          ${this._amtChips('followupFees', this.state.followupFees, true)}
        </div>
        <div class="field span-2">
          <label>
            <span class="lang-ar">مسدد سابقاً (للتوثيق فقط — لا يدخل الواردات)</span>
            <span class="lang-en">Previously paid (documentation only)</span>
          </label>
          ${this._amtChips('paidPrev', this.state.paidPrev, true)}
        </div>
      </div>

      ${this.state.complexCategory === 'ortho' ? this._renderOrthoExtensions() : ''}

      ${this.state.complexCategory === 'ortho' ? this._renderConcurrentSection() : ''}

      ${this._sectionVoiceNote('🎤 خطة العلاج بصمة صوتية')}
      ${this._sectionNote()}

      ${this.state.complexCategory !== 'ortho' ? `
      <div class="qf-section-title">
        <span class="lang-ar">حالة الجلسة الأولى اليوم</span>
        <span class="lang-en">First Session Status Today</span>
      </div>
      <div class="qf-status-row">
        <button class="qf-status-btn ${this.state.firstSessionDone ? 'active done' : ''}"
                onclick="QF.state.firstSessionDone = true; QF.render()">
          ✅ <span class="lang-ar">بدأت اليوم</span>
          <span class="lang-en">Started today</span>
        </button>
        <button class="qf-status-btn ${!this.state.firstSessionDone ? 'active planned' : ''}"
                onclick="QF.state.firstSessionDone = false; QF.render()">
          📋 <span class="lang-ar">تخطيط فقط</span>
          <span class="lang-en">Plan only</span>
        </button>
      </div>
      ` : ''}

      ${this._sectionReminder()}
    `;
    foot.innerHTML = this._footerSave();
  },

  // ─── ORTHO EXTENSIONS (renders only when complexCategory === 'ortho') ───
  // Persist user-entered ortho wire sizes / treatment types so they are
  // suggested as chips next time (no need to retype).
  rememberOrthoCustom() {
    DB.meta = DB.meta || {};
    DB.meta.customWires = DB.meta.customWires || [];
    DB.meta.customOrthoTypes = DB.meta.customOrthoTypes || [];
    const predefWires = ['NiTi 0.014', 'NiTi 0.016', 'NiTi 0.018', 'NiTi 0.016x0.022', 'SS 0.016', 'SS 0.018', 'SS 0.019x0.025', 'TMA 0.017x0.025', 'Coaxial', 'Australian'];
    const predefTypes = ['تقويم معدني', 'تقويم شفاف (Aligners)', 'تقويم داخلي (Lingual)', 'تقويم متحرك', 'Damon Self-Ligating', 'تقويم وقائي'];
    const wire = (this.state.orthoWireType || '').trim();
    const ttype = (this.state.orthoTreatmentType || '').trim();
    let changed = false;
    if (wire && !predefWires.includes(wire) && !DB.meta.customWires.includes(wire)) { DB.meta.customWires.push(wire); changed = true; }
    if (ttype && !predefTypes.includes(ttype) && !DB.meta.customOrthoTypes.includes(ttype)) { DB.meta.customOrthoTypes.push(ttype); changed = true; }
    if (changed) { dbSave(); this.render(); }
  },

  _renderOrthoExtensions() {
    const s = this.state;
    const uniq = (arr) => arr.filter((v, i) => v && arr.indexOf(v) === i);
    const wireTypes = uniq([
      'NiTi 0.014', 'NiTi 0.016', 'NiTi 0.018', 'NiTi 0.016x0.022',
      'SS 0.016', 'SS 0.018', 'SS 0.019x0.025', 'TMA 0.017x0.025',
      'Coaxial', 'Australian',
      ...((DB.meta && DB.meta.customWires) || [])
    ]);
    const orthoTypes = uniq([
      'تقويم معدني', 'تقويم شفاف (Aligners)', 'تقويم داخلي (Lingual)', 'تقويم متحرك', 'Damon Self-Ligating', 'تقويم وقائي',
      ...((DB.meta && DB.meta.customOrthoTypes) || [])
    ]);
    return `
      <div class="qf-section-title">
        <span class="lang-ar">🔍 وصف مشاكل الحالة (التشخيص)</span>
        <span class="lang-en">🔍 Problem Description (Diagnosis)</span>
      </div>
      <div class="field">
        <textarea rows="2"
                  placeholder="مثال: ازدحام شديد بالفك العلوي، Class II، فقدان 14، انحراف الخط المتوسط..."
                  oninput="QF.state.orthoProblems = this.value">${esc(s.orthoProblems || '')}</textarea>
      </div>

      <div class="qf-section-title">
        <span class="lang-ar">🦷 نوع العلاج بالتفصيل</span>
        <span class="lang-en">🦷 Treatment Type Details</span>
      </div>
      <div class="qf-cat-row" style="flex-wrap:wrap">
        ${orthoTypes
          .map(t => `<button class="qf-cat-btn ${s.orthoTreatmentType === t ? 'active' : ''}"
                             onclick="QF.state.orthoTreatmentType = '${esc(t)}'; QF.render()"
                             style="font-size:11.5px;padding:8px 10px">${esc(t)}</button>`).join('')}
      </div>
      <div class="field" style="margin-top:6px">
        <input type="text" placeholder="أو اكتب نوعاً جديداً (يُحفظ للمرة القادمة)..." value="${esc(s.orthoTreatmentType || '')}"
               oninput="QF.state.orthoTreatmentType = this.value" onblur="QF.rememberOrthoCustom()">
      </div>

      <div class="qf-section-title">
        <span class="lang-ar">⚙️ نوع السلك (Wire) المستخدم اليوم</span>
        <span class="lang-en">⚙️ Wire Type Used Today</span>
      </div>
      <div class="qf-cat-row" style="flex-wrap:wrap">
        ${wireTypes.map(w => `
          <button class="qf-cat-btn ${s.orthoWireType === w ? 'active' : ''}"
                  onclick="QF.state.orthoWireType = '${esc(w)}'; QF.render()"
                  style="font-size:11px;padding:7px 10px">${esc(w)}</button>`).join('')}
      </div>
      <div class="field" style="margin-top:6px">
        <input type="text" placeholder="أو اكتب مقاس سلك جديد (يُحفظ للمرة القادمة)..." value="${esc(s.orthoWireType || '')}"
               oninput="QF.state.orthoWireType = this.value" onblur="QF.rememberOrthoCustom()">
      </div>

      <div class="qf-section-title">
        <span class="lang-ar">➕ أجور إضافية (إعادة لصم بريكت، فقدان جزء...)</span>
        <span class="lang-en">➕ Extra Fees</span>
      </div>
      <div id="qf-ortho-fees">${this._renderOrthoFees()}</div>
      <button class="btn btn-ghost btn-block" onclick="QF.addOrthoFee()" style="margin-top:6px">
        <span class="lang-ar">+ إضافة أجر</span><span class="lang-en">+ Add fee</span>
      </button>

      <div class="qf-section-title">
        <span class="lang-ar">📊 تقييم الجلسة</span>
        <span class="lang-en">📊 Session Rating</span>
      </div>
      <div class="qf-financials-grid">
        <div class="field">
          <label><span class="lang-ar">🪥 نظافة الأسنان</span><span class="lang-en">🪥 Oral Hygiene</span></label>
          <div class="qf-rating-row">
            ${[1,2,3,4,5].map(n => `
              <button class="qf-rating-star ${s.orthoHygieneRating >= n ? 'active' : ''}"
                      onclick="QF.state.orthoHygieneRating = ${n}; QF.render()">★</button>`).join('')}
          </div>
        </div>
        <div class="field">
          <label><span class="lang-ar">✅ التزام المريض</span><span class="lang-en">✅ Compliance</span></label>
          <div class="qf-rating-row">
            ${[1,2,3,4,5].map(n => `
              <button class="qf-rating-star ${s.orthoComplianceRating >= n ? 'active' : ''}"
                      onclick="QF.state.orthoComplianceRating = ${n}; QF.render()">★</button>`).join('')}
          </div>
        </div>
      </div>

      <div class="qf-section-title">
        <span class="lang-ar">👨‍👩‍👧 مهمات للأهل</span>
        <span class="lang-en">👨‍👩‍👧 Tasks for Parents</span>
      </div>
      <div id="qf-ortho-tasks">${this._renderOrthoParentTasks()}</div>
      <button class="btn btn-ghost btn-block" onclick="QF.addOrthoParentTask()" style="margin-top:6px">
        <span class="lang-ar">+ إضافة مهمة</span><span class="lang-en">+ Add task</span>
      </button>
    `;
  },

  _renderOrthoFees() {
    const fees = this.state.orthoExtraFees || [];
    if (!fees.length) return `<div class="muted" style="font-size:11.5px;padding:8px 0">
      <span class="lang-ar">لا توجد أجور إضافية</span><span class="lang-en">No extra fees</span></div>`;
    return fees.map((f, i) => `
      <div class="qf-ortho-fee-row">
        <input type="text" placeholder="السبب (مثال: إعادة لصم بريكت 23)" value="${esc(f.label || '')}"
               oninput="QF.updateOrthoFee(${i}, 'label', this.value)" style="flex:1">
        <input type="number" placeholder="المبلغ" value="${f.amount || ''}"
               oninput="QF.updateOrthoFee(${i}, 'amount', +this.value || 0)" style="width:110px">
        <button class="qf-icon-btn-danger" onclick="QF.removeOrthoFee(${i})" title="حذف">✕</button>
      </div>
    `).join('');
  },

  _renderOrthoParentTasks() {
    const tasks = this.state.orthoParentTasks || [];
    if (!tasks.length) return `<div class="muted" style="font-size:11.5px;padding:8px 0">
      <span class="lang-ar">لا توجد مهمات</span><span class="lang-en">No tasks</span></div>`;
    return tasks.map((t, i) => `
      <div class="qf-ortho-task-row">
        <input type="text" placeholder="المهمة (مثال: إحضار صورة بانوراما)" value="${esc(t.task || '')}"
               oninput="QF.updateOrthoTask(${i}, 'task', this.value)" style="flex:1">
        <input type="date" value="${t.dueAt || ''}"
               onchange="QF.updateOrthoTask(${i}, 'dueAt', this.value)" style="width:140px">
        <button class="qf-icon-btn-danger" onclick="QF.removeOrthoParentTask(${i})" title="حذف">✕</button>
      </div>
    `).join('');
  },

  addOrthoFee() {
    this.state.orthoExtraFees = this.state.orthoExtraFees || [];
    this.state.orthoExtraFees.push({ label: '', amount: 0 });
    this.render();
  },
  updateOrthoFee(idx, key, val) {
    if (!this.state.orthoExtraFees || !this.state.orthoExtraFees[idx]) return;
    this.state.orthoExtraFees[idx][key] = val;
  },
  removeOrthoFee(idx) {
    if (!this.state.orthoExtraFees) return;
    this.state.orthoExtraFees.splice(idx, 1);
    this.render();
  },

  addOrthoParentTask() {
    this.state.orthoParentTasks = this.state.orthoParentTasks || [];
    this.state.orthoParentTasks.push({ task: '', dueAt: '' });
    this.render();
  },
  updateOrthoTask(idx, key, val) {
    if (!this.state.orthoParentTasks || !this.state.orthoParentTasks[idx]) return;
    this.state.orthoParentTasks[idx][key] = val;
  },
  removeOrthoParentTask(idx) {
    if (!this.state.orthoParentTasks) return;
    this.state.orthoParentTasks.splice(idx, 1);
    this.render();
  },

  // ─── End Ortho Extensions ───

  renderRxOnly(body, foot) {
    body.innerHTML = `
      <div class="qf-step-title">
        <span class="lang-ar">💊 وصفة لـ ${esc(this.state.ptName)}</span>
        <span class="lang-en">💊 Rx for ${esc(this.state.ptName)}</span>
      </div>
      <p class="muted">
        <span class="lang-ar">سيتم فتح محرر الوصفة الكامل لإضافة الأدوية والنصائح.</span>
        <span class="lang-en">Full Rx editor will open for medications and tips.</span>
      </p>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.state.step=2; QF.render()">
        <span class="btn-ar">→ رجوع</span><span class="btn-en">← Back</span>
      </button>
      <button class="btn btn-primary btn-bilingual" onclick="QF.openRxModalAndClose()">
        <span class="btn-ar">فتح محرر الوصفة</span><span class="btn-en">Open Rx Editor</span>
      </button>
    `;
  },

  renderApptOnly(body, foot) {
    body.innerHTML = `
      <div class="qf-step-title">
        <span class="lang-ar">📅 موعد لـ ${esc(this.state.ptName)}</span>
        <span class="lang-en">📅 Appt for ${esc(this.state.ptName)}</span>
      </div>
      <p class="muted">
        <span class="lang-ar">سيتم فتح محرر المواعيد لتثبيت الموعد.</span>
        <span class="lang-en">Appointment editor will open.</span>
      </p>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.state.step=2; QF.render()">
        <span class="btn-ar">→ رجوع</span><span class="btn-en">← Back</span>
      </button>
      <button class="btn btn-primary btn-bilingual" onclick="QF.openApptModalAndClose()">
        <span class="btn-ar">فتح محرر الموعد</span><span class="btn-en">Open Appt Editor</span>
      </button>
    `;
  },

  // ───────── Sub-renders
  _renderToothChart(noTreatment) {
    // For ortho complex case: render anatomical chart with tooth STATUS (not treatments)
    if (noTreatment && this.state.complexCategory === 'ortho') {
      return this._renderOrthoToothChart();
    }
    // FDI numbering, clinician-facing view (chart's left = patient's right).
    // Anatomical tooth shapes (crown + roots) arranged as upper/lower arches.
    //   Upper:  18-17-16-15-14-13-12-11 | 21-22-23-24-25-26-27-28
    //   Lower:  48-47-46-45-44-43-42-41 | 31-32-33-34-35-36-37-38
    const upR = [18,17,16,15,14,13,12,11];
    const upL = [21,22,23,24,25,26,27,28];
    const loR = [48,47,46,45,44,43,42,41];
    const loL = [31,32,33,34,35,36,37,38];

    const L = (ar, en) => State.lang === 'en' ? en : ar;
    const upper = [...upR, ...upL];
    const lower = [...loR, ...loL];
    const status = this.state.toothStatus || {};
    const selSet = new Set((this.state.selectedTeeth || []).map(t => t.tooth));
    const STC = { planned: '#eab308', 'in-treatment': '#2f86d6', problem: '#dc2626' };

    const W = 840, H = 470;
    const x0 = 52, x1 = W - 52, step = (x1 - x0) / 15;
    const gumU = 196, gumL = 300, amp = 16;

    const toothMarkup = (num, i, isUpper) => {
      const pos = num % 10;
      const cx = x0 + i * step;
      const off = amp * Math.pow((i - 7.5) / 7.5, 2);
      const gy = isUpper ? gumU - off : gumL + off;
      const st = status[num] || 'healthy';
      const selected = selSet.has(String(num));
      const tp = this._toothPaths(pos);
      const flip = isUpper ? '' : ' scale(1,-1)';
      const sc = selected ? 1.13 : 1;
      const op = st === 'missing' ? 0.25 : 1;
      const glow = selected ? ' filter="url(#ptGlow)"' : '';
      const outline = STC[st] ? `<path d="${tp.crown}" fill="none" stroke="${STC[st]}" stroke-width="2.6" stroke-linejoin="round"/>` : '';
      const numY = isUpper ? gy + 50 : gy + 52;
      return `
        <g class="pt-tooth" onclick="QF.toggleTooth('${num}')" style="cursor:pointer">
          <g transform="translate(${cx.toFixed(1)},${gy.toFixed(1)}) scale(${sc})${flip}" opacity="${op}"${glow}>
            ${tp.roots.map(r => `<path d="${r}" fill="url(#ptRoot)" stroke="#c9bba0" stroke-width="0.7"/>`).join('')}
            <path d="${tp.crown}" fill="url(#ptCrown)" stroke="#c7bca6" stroke-width="0.8"/>
            <path d="${tp.shine}" fill="#ffffff" opacity="0.45"/>
            ${outline}
          </g>
          <text x="${cx.toFixed(1)}" y="${numY.toFixed(1)}" class="pt-num ${selected ? 'on' : ''}" text-anchor="middle" ${STC[st] ? `fill="${STC[st]}"` : ''}>${num}</text>
        </g>`;
    };

    const guideU = `M ${x0},${gumU - amp} Q ${W / 2},${gumU + 8} ${x1},${gumU - amp}`;
    const guideL = `M ${x0},${gumL + amp} Q ${W / 2},${gumL - 8} ${x1},${gumL + amp}`;

    const legend = `
      <div class="pt-legend">
        <span class="pt-leg"><i class="d-healthy"></i>${L('سليم', 'Healthy')}</span>
        <span class="pt-leg"><i class="d-planned"></i>${L('علاج مخطط', 'Planned')}</span>
        <span class="pt-leg"><i class="d-intx"></i>${L('قيد العلاج', 'In Treatment')}</span>
        <span class="pt-leg"><i class="d-problem"></i>${L('مشكلة/طارئ', 'Problem')}</span>
        <span class="pt-leg"><i class="d-missing"></i>${L('مفقود', 'Missing')}</span>
      </div>`;

    const picker = this.state.activeTooth ? this._toothStatusPicker(this.state.activeTooth) : '';

    return `
      <div class="pt-chart-wrap">
        <div class="pt-orient">
          <span>${L('يمين المريض', 'Patient Right')}</span>
          <span>${L('يسار المريض', 'Patient Left')}</span>
        </div>
        <svg class="pt-chart" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ptCrown" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#fffefb"/><stop offset="0.55" stop-color="#f4eee0"/><stop offset="1" stop-color="#e6dcc6"/>
            </linearGradient>
            <linearGradient id="ptRoot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#efe6d2"/><stop offset="1" stop-color="#d9cdb2"/>
            </linearGradient>
            <filter id="ptGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="3.4" flood-color="#3b9bf4" flood-opacity="0.95"/>
            </filter>
          </defs>
          <path d="${guideU}" class="pt-guide"/>
          <path d="${guideL}" class="pt-guide"/>
          <line x1="${W / 2}" y1="116" x2="${W / 2}" y2="${H - 64}" class="pt-midline"/>
          ${upper.map((n, i) => toothMarkup(n, i, true)).join('')}
          ${lower.map((n, i) => toothMarkup(n, i, false)).join('')}
        </svg>
        ${legend}
        ${picker}
      </div>
    `;
  },

  // Anatomical tooth paths per morphology (local coords: gum line y=0, crown +y, roots -y)
  _toothPaths(pos) {
    if (pos === 1 || pos === 2) { // incisor — chisel, single root
      return {
        roots: ['M -5,0 L -2.5,-30 Q0,-34 2.5,-30 L 5,0 Z'],
        crown: 'M -7.5,0 L 7.5,0 L 6.8,26 Q0,33 -6.8,26 Z',
        shine: 'M -4,4 Q -5.5,15 -2.5,24 Q -1.5,15 -1.5,4 Z'
      };
    }
    if (pos === 3) { // canine — pointed, long single root
      return {
        roots: ['M -5,0 L -2,-36 Q0,-40 2,-36 L 5,0 Z'],
        crown: 'M -8,0 L 8,0 L 6,24 Q0,37 -6,24 Z',
        shine: 'M -4.5,4 Q -6,15 -1.5,26 Q 0,14 -1.5,4 Z'
      };
    }
    if (pos === 4 || pos === 5) { // premolar — bicuspid, single root
      return {
        roots: ['M -5,0 L -2.5,-30 Q0,-33 2.5,-30 L 5,0 Z'],
        crown: 'M -8.5,0 L 8.5,0 L 8,22 Q4.5,29 3,22 Q0,26 -3,22 Q-4.5,29 -8,22 Z',
        shine: 'M -5,4 Q -6,12 -3,18 Q -2,11 -2,4 Z'
      };
    }
    // molar — wide multi-cusp, two roots
    return {
      roots: ['M -10.5,0 L -8.5,-26 Q-6.5,-29 -4.5,-26 L -3,0 Z', 'M 3,0 L 4.5,-26 Q6.5,-29 8.5,-26 L 10.5,0 Z'],
      crown: 'M -12,0 L 12,0 L 11,22 Q8,28 6,22 Q4,27 2,22 Q0,27 -2,22 Q-4,27 -6,22 Q-8,28 -11,22 Z',
      shine: 'M -7,4 Q -8,12 -5,18 Q -4,11 -4,4 Z'
    };
  },

  _toothStatusPicker(n) {
    const cur = (this.state.toothStatus || {})[n] || 'healthy';
    const opts = [
      { k: 'healthy', ar: 'سليم', en: 'Healthy' },
      { k: 'planned', ar: 'علاج مخطط', en: 'Planned' },
      { k: 'in-treatment', ar: 'قيد العلاج', en: 'In Treatment' },
      { k: 'problem', ar: 'مشكلة/طارئ', en: 'Problem' },
      { k: 'missing', ar: 'مفقود', en: 'Missing' }
    ];
    return `
      <div class="pt-status-pop">
        <div class="pt-status-head">${State.lang === 'en' ? 'Tooth' : 'السن'} <b>${n}</b> — ${State.lang === 'en' ? 'clinical status' : 'الحالة السريرية'}</div>
        <div class="pt-status-opts">
          ${opts.map(o => `<button class="pt-status-opt ${o.k} ${cur === o.k ? 'active' : ''}" onclick="QF.setToothStatus('${n}','${o.k}')">${State.lang === 'en' ? o.en : o.ar}</button>`).join('')}
        </div>
      </div>`;
  },

  setToothStatus(n, st) {
    this.state.toothStatus = this.state.toothStatus || {};
    if (st === 'healthy') delete this.state.toothStatus[n];
    else this.state.toothStatus[n] = st;
    this._refreshToothAreas();
  },

  // Anatomical tooth (crown + root) for the treatment chart.
  // state: 'normal' | 'sel' (selected, no tx yet) | 'tx' (treatment assigned)
  _txToothSvg(n, isUpper, state) {
    const pos = parseInt(n, 10) % 10; // 1=central .. 8=2nd molar
    // Realistic style: pink gingiva + white anatomical crown (roots hidden in gum).
    const fill   = state === 'tx' ? '#d8b35e' : state === 'sel' ? '#86d9cb' : '#fbfaf6';
    const stroke = state === 'tx' ? '#9a7b2f' : state === 'sel' ? '#2f9c8a' : '#cfc6b6';
    let crown;
    if (pos === 1 || pos === 2) {        // incisor — flat incisal edge
      crown = 'M11,24 L29,24 L27,56 Q20,62 13,56 Z';
    } else if (pos === 3) {              // canine — pointed
      crown = 'M11,24 L29,24 L26,54 Q20,64 14,54 Z';
    } else if (pos === 4 || pos === 5) { // premolar — 2 cusps
      crown = 'M9,24 L31,24 L30,52 Q26,57 24,52 Q21,56 18,52 Q14,57 10,52 Z';
    } else {                             // molar — wide, multi-cusp
      crown = 'M7,24 L33,24 L32,52 Q28,56 26,52 Q24,55 22,52 Q20,55 18,52 Q16,55 14,52 Q12,56 8,52 Z';
    }
    // Gum band: full width, margin scallops up over each crown (papillae stay low between teeth)
    const gum = 'M0,0 H40 V32 Q20,24 0,32 Z';
    const inner =
      `<path d="${gum}" fill="#e0928f"/>` +
      `<path d="${gum}" fill="none" stroke="#cf7d7a" stroke-width="0.8" opacity="0.5"/>` +
      `<path d="${crown}" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="M${pos >= 6 ? 11 : 14},27 Q20,29 ${pos >= 6 ? 29 : 26},27" fill="none" stroke="rgba(0,0,0,.06)" stroke-width="1"/>`;
    return `<svg viewBox="0 0 40 64" class="qf-atooth-svg" xmlns="http://www.w3.org/2000/svg">${
      isUpper ? inner : `<g transform="translate(0,64) scale(1,-1)">${inner}</g>`
    }</svg>`;
  },

  // ═════════════════════════════════════════════════════════
  // ORTHO ANATOMICAL TOOTH CHART (status, not treatments)
  // ═════════════════════════════════════════════════════════
  _renderOrthoToothChart() {
    const upR = [18,17,16,15,14,13,12,11];
    const upL = [21,22,23,24,25,26,27,28];
    const loR = [48,47,46,45,44,43,42,41];
    const loL = [31,32,33,34,35,36,37,38];
    const status = this.state.orthoToothStatus || {};

    const renderTooth = (n, isUpper) => {
      const st = status[n] || 'normal';
      const isActive = this.state.activeTooth === String(n);
      return `
        <button class="qf-ortho-tooth status-${st} ${isActive ? 'active' : ''}"
                onclick="QF.toggleOrthoTooth('${n}')"
                title="السن ${n} - ${this._orthoStatusLabel(st)}">
          ${this._renderToothSvg(n, isUpper, st)}
          <span class="qf-ortho-tooth-num">${n}</span>
        </button>
      `;
    };

    const renderRow = (arr, isUpper) => arr.map(n => renderTooth(n, isUpper)).join('');

    return `
      <div class="qf-ortho-chart">
        <div class="qf-ortho-row qf-ortho-row-upper">${renderRow(upR, true)}${renderRow(upL, true)}</div>
        <div class="qf-ortho-midline"></div>
        <div class="qf-ortho-row qf-ortho-row-lower">${renderRow(loR, false)}${renderRow(loL, false)}</div>
      </div>
      ${this._renderOrthoStatusLegend()}
      ${this.state.activeTooth && status[this.state.activeTooth] !== undefined || this.state.activeTooth ? this._renderOrthoStatusPicker() : ''}
    `;
  },

  // SVG anatomical shape per tooth type (incisor / canine / premolar / molar)
  _renderToothSvg(num, isUpper, status) {
    const n = parseInt(num, 10);
    const pos = n % 10; // 1=central incisor, 2=lateral, 3=canine, 4-5=premolars, 6-8=molars
    let shape = '';

    // Colors based on status
    const fills = {
      'normal':    '#ffffff',
      'rotated':   '#fef3c7',
      'extracted': '#cbd5e1',
      'missing':   'transparent',
      'implant':   '#a5f3fc',
      'impacted':  '#1e3a8a',
      'spacing':   '#fed7aa',
      'crowding':  '#fecaca'
    };
    const fill = fills[status] || '#ffffff';
    const stroke = status === 'impacted' ? '#1e3a8a' : '#0d5c7a';
    const strokeDash = status === 'missing' ? '2,2' : '';
    const textColor = status === 'impacted' ? '#fff' : '#0d5c7a';

    if (pos === 1 || pos === 2) {
      // Incisor: tall rectangle with slightly rounded crown
      shape = `<path d="M6 8 Q6 4 18 4 Q30 4 30 8 L29 28 Q18 32 7 28 Z"
                     fill="${fill}" stroke="${stroke}" stroke-width="1.5"
                     stroke-dasharray="${strokeDash}"/>`;
    } else if (pos === 3) {
      // Canine: pointed
      shape = `<path d="M6 8 Q6 4 18 4 Q30 4 30 8 L29 22 Q18 34 7 22 Z"
                     fill="${fill}" stroke="${stroke}" stroke-width="1.5"
                     stroke-dasharray="${strokeDash}"/>`;
    } else if (pos === 4 || pos === 5) {
      // Premolar: 2 cusps
      shape = `<path d="M5 10 Q5 4 12 4 Q18 4 18 8 Q18 4 24 4 Q31 4 31 10 L30 28 Q18 32 6 28 Z"
                     fill="${fill}" stroke="${stroke}" stroke-width="1.5"
                     stroke-dasharray="${strokeDash}"/>`;
    } else {
      // Molar: 4 cusps
      shape = `<path d="M4 10 Q4 4 10 4 Q14 4 14 7 Q14 4 18 4 Q22 4 22 7 Q22 4 26 4 Q32 4 32 10 L31 28 Q18 32 5 28 Z"
                     fill="${fill}" stroke="${stroke}" stroke-width="1.5"
                     stroke-dasharray="${strokeDash}"/>`;
    }

    // Add status icon overlay
    const overlays = {
      'rotated':   `<text x="18" y="22" text-anchor="middle" font-size="14" fill="#92400e">↻</text>`,
      'extracted': `<text x="18" y="23" text-anchor="middle" font-size="16" fill="#64748b" font-weight="bold">✕</text>`,
      'missing':   `<text x="18" y="22" text-anchor="middle" font-size="14" fill="#94a3b8">⊘</text>`,
      'implant':   `<text x="18" y="22" text-anchor="middle" font-size="13" fill="#0e7490">⚙</text>`,
      'impacted':  `<text x="18" y="22" text-anchor="middle" font-size="14" fill="#fff" font-weight="bold">⊙</text>`,
      'spacing':   `<text x="18" y="22" text-anchor="middle" font-size="14" fill="#9a3412">↔</text>`,
      'crowding':  `<text x="18" y="22" text-anchor="middle" font-size="14" fill="#991b1b">⊕</text>`
    };
    const overlay = overlays[status] || '';

    return `
      <svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" class="qf-ortho-tooth-svg">
        ${isUpper ? shape : `<g transform="translate(36, 36) rotate(180)">${shape}</g>`}
        ${overlay}
      </svg>
    `;
  },

  _orthoStatusLabel(st) {
    const map = {
      'normal':    'طبيعي',
      'rotated':   'ملتف / مائل',
      'extracted': 'مقلوع',
      'missing':   'مفقود خلقياً',
      'implant':   'مزروع',
      'impacted':  'مدفون',
      'spacing':   'فجوة',
      'crowding':  'ازدحام'
    };
    return map[st] || 'طبيعي';
  },

  _renderOrthoStatusLegend() {
    const items = [
      { key: 'normal',    label: 'طبيعي',       color: '#ffffff', stroke: true },
      { key: 'rotated',   label: 'ملتف/مائل',   color: '#fef3c7', icon: '↻' },
      { key: 'extracted', label: 'مقلوع',       color: '#cbd5e1', icon: '✕' },
      { key: 'missing',   label: 'مفقود خلقياً', color: 'transparent', icon: '⊘', dashed: true },
      { key: 'implant',   label: 'مزروع',       color: '#a5f3fc', icon: '⚙' },
      { key: 'impacted',  label: 'مدفون',       color: '#1e3a8a', icon: '⊙', dark: true },
      { key: 'spacing',   label: 'فجوة',        color: '#fed7aa', icon: '↔' },
      { key: 'crowding',  label: 'ازدحام',      color: '#fecaca', icon: '⊕' }
    ];
    return `
      <div class="qf-ortho-legend">
        ${items.map(it => `
          <div class="qf-ortho-legend-item">
            <span class="qf-ortho-legend-swatch ${it.dashed ? 'dashed' : ''} ${it.dark ? 'dark' : ''}"
                  style="background:${it.color}">${it.icon || ''}</span>
            <span>${it.label}</span>
          </div>
        `).join('')}
      </div>
    `;
  },

  _renderOrthoStatusPicker() {
    const t = this.state.activeTooth;
    if (!t) return '';
    const current = (this.state.orthoToothStatus || {})[t] || 'normal';
    const options = [
      { key: 'normal',    label: '⚪ طبيعي' },
      { key: 'rotated',   label: '↻ ملتف / مائل' },
      { key: 'extracted', label: '✕ مقلوع' },
      { key: 'missing',   label: '⊘ مفقود خلقياً' },
      { key: 'implant',   label: '⚙ مزروع' },
      { key: 'impacted',  label: '⊙ مدفون' },
      { key: 'spacing',   label: '↔ فجوة' },
      { key: 'crowding',  label: '⊕ ازدحام' }
    ];
    return `
      <div class="qf-ortho-picker">
        <div class="qf-ortho-picker-title">
          <span>حالة السن <b>${t}</b>:</span>
          <button class="qf-ortho-picker-close" onclick="QF.state.activeTooth=null; QF.render()">✕</button>
        </div>
        <div class="qf-ortho-picker-grid">
          ${options.map(o => `
            <button class="qf-ortho-picker-btn ${current === o.key ? 'active' : ''}"
                    onclick="QF.setOrthoToothStatus('${t}', '${o.key}')">${o.label}</button>
          `).join('')}
        </div>
      </div>
    `;
  },

  toggleOrthoTooth(n) {
    const tooth = String(n);
    // Just set as active for status selection (no toggle add/remove)
    this.state.activeTooth = (this.state.activeTooth === tooth) ? null : tooth;
    this.render();
  },

  setOrthoToothStatus(tooth, status) {
    this.state.orthoToothStatus = this.state.orthoToothStatus || {};
    if (status === 'normal') {
      delete this.state.orthoToothStatus[tooth];
    } else {
      this.state.orthoToothStatus[tooth] = status;
    }
    this.state.activeTooth = null;
    this.render();
  },
  // ═════════ END ORTHO TOOTH CHART ═════════

  _renderOrthoStatusSummary() {
    const status = this.state.orthoToothStatus || {};
    const entries = Object.entries(status).filter(([t, s]) => s && s !== 'normal');
    if (!entries.length) {
      return `<div class="qf-empty muted">اضغط على أي سن لتحديد حالته (ملتف/مقلوع/مفقود...)</div>`;
    }
    // Group by status
    const groups = {};
    entries.forEach(([tooth, st]) => {
      if (!groups[st]) groups[st] = [];
      groups[st].push(tooth);
    });
    const icons = {
      'rotated':   '↻', 'extracted': '✕', 'missing':  '⊘',
      'implant':   '⚙', 'impacted':  '⊙', 'spacing':  '↔', 'crowding': '⊕'
    };
    return `
      <div class="qf-ortho-summary">
        <div class="qf-ortho-summary-title">📋 الحالات المسجّلة (${entries.length} سن)</div>
        ${Object.entries(groups).map(([st, teeth]) => `
          <div class="qf-ortho-summary-row">
            <span class="qf-ortho-summary-icon status-${st}">${icons[st] || '•'}</span>
            <span class="qf-ortho-summary-label">${this._orthoStatusLabel(st)}:</span>
            <span class="qf-ortho-summary-teeth">${teeth.sort().join('، ')}</span>
          </div>
        `).join('')}
        <button class="btn btn-ghost btn-sm" onclick="QF.clearOrthoStatuses()" style="margin-top:8px">
          🗑 مسح كل الحالات
        </button>
      </div>
    `;
  },

  clearOrthoStatuses() {
    if (!confirm(State.lang === 'en' ? 'Clear all recorded tooth statuses?' : 'مسح جميع حالات الأسنان المسجلة؟')) return;
    this.state.orthoToothStatus = {};
    this.state.activeTooth = null;
    this.render();
  },

  // ═════════════════════════════════════════════════════════
  // CONCURRENT TREATMENTS (separate fees, separate completion)
  // ═════════════════════════════════════════════════════════
  _renderConcurrentSection() {
    const enabled = this.state.concurrentEnabled;
    return `
      <div class="qf-section-title">
        <span class="lang-ar">🛠️ أعمال مرافقة (خارج التقويم)</span>
        <span class="lang-en">🛠️ Concurrent Work</span>
      </div>
      <div class="qf-concurrent-toggle">
        <button class="qf-toggle-btn ${!enabled ? 'active' : ''}" onclick="QF.setConcurrentEnabled(false)">
          لا
        </button>
        <button class="qf-toggle-btn ${enabled ? 'active' : ''}" onclick="QF.setConcurrentEnabled(true)">
          نعم، أجريت أعمالاً إضافية اليوم
        </button>
      </div>
      ${enabled ? this._renderConcurrentChart() : ''}
    `;
  },

  _renderConcurrentChart() {
    const upR = [18,17,16,15,14,13,12,11];
    const upL = [21,22,23,24,25,26,27,28];
    const loR = [48,47,46,45,44,43,42,41];
    const loL = [31,32,33,34,35,36,37,38];
    const list = this.state.concurrentTeeth || [];
    const selSet = new Set(list.map(t => t.tooth));

    const renderRow = (arr) => arr.map(n => {
      const tooth = String(n);
      const active = selSet.has(tooth);
      const item = list.find(t => t.tooth === tooth);
      const hasT = item && item.treatmentId;
      const incomplete = item && !item.completed;
      return `<button class="qf-tooth ${active ? 'sel' : ''} ${hasT ? 'has-tx' : ''} ${incomplete && hasT ? 'incomplete' : ''}"
              onclick="QF.toggleConcurrentTooth('${n}')">${n}</button>`;
    }).join('');

    const total = list.reduce((acc, t) => acc + (+t.cost || 0), 0);

    return `
      <div class="qf-concurrent-hint muted">
        اضغط على السن، ثم اختر نوع العمل والمبلغ. هذه المبالغ <b>منفصلة</b> عن مبلغ التقويم.
      </div>
      <div class="qf-tooth-chart">
        <div class="qf-tooth-row">${renderRow(upR)}${renderRow(upL)}</div>
        <div class="qf-tooth-row lower">${renderRow(loR)}${renderRow(loL)}</div>
      </div>
      ${this._renderConcurrentList()}
      ${list.length > 0 ? `
        <div class="qf-concurrent-total">
          مجموع الأعمال المرافقة:
          <b>${total.toLocaleString('ar-IQ')} د.ع</b>
        </div>
      ` : ''}
    `;
  },

  _renderConcurrentList() {
    const list = this.state.concurrentTeeth || [];
    if (!list.length) {
      return `<div class="qf-empty muted" style="margin-top:8px">لم تُختر أسنان للأعمال المرافقة</div>`;
    }
    const treatments = [
      { id: 'filling',   name: '🔵 حشوة' },
      { id: 'extract',   name: '🦷 قلع' },
      { id: 'rct',       name: '💉 علاج عصب' },
      { id: 'clean',     name: '✨ تنظيف وتلميع' },
      { id: 'scaling',   name: '🪥 إزالة جير' },
      { id: 'crown',     name: '👑 تركيب تاج' },
      { id: 'other',     name: '⋯ أخرى' }
    ];
    return `
      <div class="qf-concurrent-list">
        ${list.map((item, idx) => `
          <div class="qf-concurrent-item">
            <div class="qf-concurrent-item-head">
              <span class="qf-concurrent-tooth-badge">🦷 ${item.tooth}</span>
              <button class="qf-icon-btn-danger" onclick="QF.removeConcurrentTooth(${idx})">✕</button>
            </div>
            <div class="qf-concurrent-tx-chips">
              ${treatments.map(t => `
                <button class="qf-concurrent-tx-chip ${item.treatmentId === t.id ? 'active' : ''}"
                        onclick="QF.setConcurrentTx(${idx}, '${t.id}')">${t.name}</button>
              `).join('')}
            </div>
            ${item.treatmentId ? `
              <div class="qf-concurrent-item-row">
                <label>المبلغ:</label>
                <input type="number" inputmode="numeric" placeholder="0" value="${item.cost || ''}"
                       oninput="QF.setConcurrentCost(${idx}, +this.value || 0)" />
                <span>د.ع</span>
              </div>
              <div class="qf-concurrent-item-row">
                <label>الحالة:</label>
                <div class="qf-completion-row">
                  <button class="qf-completion-btn ${item.completed ? 'active done' : ''}"
                          onclick="QF.setConcurrentDone(${idx}, true)">✅ مكتمل</button>
                  <button class="qf-completion-btn ${!item.completed ? 'active pending' : ''}"
                          onclick="QF.setConcurrentDone(${idx}, false)">⏳ غير مكتمل</button>
                </div>
              </div>
              ${!item.completed ? `
                <div class="qf-concurrent-warning muted">
                  ⚠️ سيُسجّل كمتابعة معلّقة خارج خطة التقويم
                </div>
              ` : ''}
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
  },

  setConcurrentEnabled(v) {
    this.state.concurrentEnabled = !!v;
    if (!v) {
      this.state.concurrentTeeth = [];
      this.state.concurrentActiveTooth = null;
    }
    this.render();
  },

  toggleConcurrentTooth(n) {
    const tooth = String(n);
    const arr = this.state.concurrentTeeth || [];
    const idx = arr.findIndex(t => t.tooth === tooth);
    if (idx === -1) {
      arr.push({ tooth, treatmentId: null, cost: 0, completed: true });
    } else {
      arr.splice(idx, 1);
    }
    this.state.concurrentTeeth = arr;
    this.render();
  },

  setConcurrentTx(idx, txId) {
    if (!this.state.concurrentTeeth || !this.state.concurrentTeeth[idx]) return;
    this.state.concurrentTeeth[idx].treatmentId = txId;
    this.render();
  },

  setConcurrentCost(idx, cost) {
    if (!this.state.concurrentTeeth || !this.state.concurrentTeeth[idx]) return;
    this.state.concurrentTeeth[idx].cost = cost;
  },

  setConcurrentDone(idx, done) {
    if (!this.state.concurrentTeeth || !this.state.concurrentTeeth[idx]) return;
    this.state.concurrentTeeth[idx].completed = !!done;
    this.render();
  },

  removeConcurrentTooth(idx) {
    if (!this.state.concurrentTeeth) return;
    this.state.concurrentTeeth.splice(idx, 1);
    this.render();
  },
  // ═════════ END CONCURRENT TREATMENTS ═════════

  toggleTooth(n) {
    const tooth = String(n);
    const arr = this.state.selectedTeeth || [];
    const idx = arr.findIndex(t => t.tooth === tooth);
    if (idx === -1) {
      arr.push({ tooth, treatmentId: null, cost: 0, paid: 0, sessions: 1 });
      this.state.activeTooth = tooth;
    } else {
      arr.splice(idx, 1);
      if (this.state.activeTooth === tooth) this.state.activeTooth = null;
    }
    this.state.selectedTeeth = arr;
    // Re-render only the affected sections
    this._refreshToothAreas();
  },

  _refreshToothAreas() {
    // Find and replace the chart and selected-teeth areas
    const body = document.getElementById('qf-body');
    if (!body) return;
    // Update tooth buttons (just re-render whole step)
    this.render();
  },

  _renderSelectedTeeth(isComplex) {
    // For ortho: show status summary instead of treatment picker
    if (isComplex && this.state.complexCategory === 'ortho') {
      return this._renderOrthoStatusSummary();
    }
    const arr = this.state.selectedTeeth || [];
    if (!arr.length) {
      return `<div class="qf-empty muted">${State.lang === 'en' ? 'No teeth selected yet' : 'لم تُختر أسنان بعد'}</div>`;
    }
    return `
      <div class="qf-section-title">
        <span class="lang-ar">الأسنان المختارة (${arr.length})</span>
        <span class="lang-en">Selected Teeth (${arr.length})</span>
      </div>
      <div class="qf-tooth-config-list">
        ${arr.map((t, i) => this._renderToothConfig(t, i, isComplex)).join('')}
      </div>
      ${!isComplex ? `
      <div class="qf-section-title">
        <span class="lang-ar">💰 إجمالي المبلغ المسدد اليوم</span>
        <span class="lang-en">💰 Total Paid Today</span>
      </div>
      ${this._amtChips('amountPaid', this.state.amountPaid, true)}
      ` : ''}
    `;
  },

  _renderToothConfig(t, idx, isComplex) {
    const treatmentOptions = (DB.services || TREATMENT_TYPES).map(svc => {
      const tid = svc.id;
      const name = State.lang === 'en' ? (svc.nameEn || svc.en) : (svc.nameAr || svc.ar);
      const cost = svc.price || svc.defaultCost || 0;
      return `<button class="qf-tx-chip ${t.treatmentId === tid ? 'active' : ''}"
              onclick="QF.setToothTx(${idx}, '${esc(tid)}', ${cost})">${esc(name)}</button>`;
    }).join('');

    return `
      <div class="qf-tooth-cfg">
        <div class="qf-tooth-cfg-head">
          <span class="qf-tooth-badge">🦷 ${esc(t.tooth)}</span>
          <button class="link-btn" onclick="QF.toggleTooth('${t.tooth}')">✕</button>
        </div>
        <div class="qf-tx-chips">${treatmentOptions}</div>
        ${t.treatmentId ? `
          <div class="qf-tooth-amounts">
            <div class="field">
              <label><span class="lang-ar">الكلفة الكلية للسن</span><span class="lang-en">Cost</span></label>
              ${this._amtChipsFor(`tooth_${idx}_cost`, t.cost)}
            </div>
            ${!isComplex ? `
            <div class="field">
              <label><span class="lang-ar">عدد الجلسات</span><span class="lang-en">Sessions</span></label>
              <div class="qf-num-step">
                <button onclick="QF.adjustToothSessions(${idx}, -1)">−</button>
                <span><b>${t.sessions || 1}</b></span>
                <button onclick="QF.adjustToothSessions(${idx}, 1)">+</button>
              </div>
            </div>
            ` : ''}
          </div>
        ` : `<div class="muted" style="font-size:12px;padding:6px 4px">${State.lang === 'en' ? '↑ Pick treatment above' : '↑ اختر العلاج بالأعلى'}</div>`}
      </div>
    `;
  },

  setToothTx(idx, tid, defaultCost) {
    const t = this.state.selectedTeeth[idx];
    if (!t) return;
    t.treatmentId = tid;
    t.cost = defaultCost || t.cost || 0;
    t.sessions = (DB.services.find(s => s.id === tid)?.sessions) || (TREATMENT_TYPES.find(s => s.id === tid)?.sessions) || 1;
    this.render();
  },

  adjustToothSessions(idx, delta) {
    const t = this.state.selectedTeeth[idx];
    if (!t) return;
    t.sessions = Math.max(1, (t.sessions || 1) + delta);
    this.render();
  },

  _amtChips(field, value, alsoNumeric) {
    return this._amtChipsFor(field, value, alsoNumeric);
  },

  _amtChipsFor(target, currentValue, alsoNumeric) {
    const amounts = [5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];
    const isToothField = target.startsWith('tooth_');
    const handler = isToothField
      ? `QF.adjustToothAmount('${target}', AMOUNT)`
      : `QF.adjustAmount('${target}', AMOUNT)`;
    return `
      <div class="qf-amt-display">${fmtMoney(currentValue || 0)}</div>
      <div class="qf-amt-chips">
        ${amounts.map(a => `<button class="qf-amt-chip plus" onclick="${handler.replace('AMOUNT', a)}">+${a/1000}k</button>`).join('')}
      </div>
      <div class="qf-amt-chips minus">
        ${amounts.map(a => `<button class="qf-amt-chip minus" onclick="${handler.replace('AMOUNT', -a)}">−${a/1000}k</button>`).join('')}
        <button class="qf-amt-chip clear" onclick="${handler.replace('AMOUNT', 'CLEAR')}">↺</button>
      </div>
    `;
  },

  adjustAmount(field, amount) {
    if (amount === 'CLEAR' || amount === null) {
      this.state[field] = 0;
    } else {
      this.state[field] = Math.max(0, (+this.state[field] || 0) + (+amount || 0));
    }
    this.render();
  },

  adjustToothAmount(target, amount) {
    // target = "tooth_2_cost"
    const m = target.match(/^tooth_(\d+)_cost$/);
    if (!m) return;
    const idx = +m[1];
    const t = this.state.selectedTeeth[idx];
    if (!t) return;
    if (amount === 'CLEAR' || amount === null) {
      t.cost = 0;
    } else {
      t.cost = Math.max(0, (+t.cost || 0) + (+amount || 0));
    }
    this.render();
  },

  _sectionAmountStepper(arLabel, enLabel) {
    return `
      <div class="qf-section-title">
        <span class="lang-ar">💰 ${arLabel}</span>
        <span class="lang-en">💰 ${enLabel}</span>
      </div>
      ${this._amtChips('amountPaid', this.state.amountPaid, true)}
    `;
  },

  _sectionVoiceNote(title) {
    const vn = this.state.voiceNote;
    return `
      <div class="qf-section-title">
        <span class="lang-ar">🎤 إملاء صوتي (تحويل الكلام إلى نص)</span>
        <span class="lang-en">${title ? title.replace(/[\u0600-\u06FF]+\s*/g, '').trim() || '🎤 Voice Note' : '🎤 Voice Note'}</span>
      </div>
      <div class="qf-dict-row">
        <button class="btn ${this.state.dictating ? 'btn-danger' : 'btn-primary'} btn-bilingual qf-dict-btn ${this.state.dictating ? 'rec' : ''}"
                id="qf-dict-btn" onclick="QF.toggleDictation()">
          <span class="btn-ar">${this.state.dictating ? '⏹ إيقاف الإملاء' : '🎤 ابدأ الإملاء'}</span>
          <span class="btn-en">${this.state.dictating ? '⏹ Stop' : '🎤 Start Dictation'}</span>
        </button>
        <button class="btn btn-ghost btn-sm qf-dict-lang" onclick="QF.toggleDictLang()" title="${State.lang === 'en' ? 'Recognition language' : 'لغة التعرّف'}">
          🌐 ${Dictation.lang === 'ar-SA' ? 'عربي' : 'English'}
        </button>
      </div>
      <div id="qf-dict-live" class="qf-dict-live ${this.state.dictating ? 'on' : ''}">${this.state.dictating ? (State.lang === 'en' ? 'Listening…' : 'يستمع…') : ''}</div>
      <div class="qf-dict-hint muted">${State.lang === 'en'
        ? 'Speak clearly; words are written into the note below. Best in Google Chrome with internet.'
        : 'تحدّث بوضوح؛ تُكتب الكلمات في الملاحظة بالأسفل. يعمل بأفضل دقة في Chrome مع وجود إنترنت.'}</div>
      ${this._renderNlpSuggestion()}
    `;
  },

  toggleDictLang() {
    if (Dictation.active) return; // don't switch mid-session
    Dictation.setLang(Dictation.lang === 'ar-SA' ? 'en-US' : 'ar-SA');
    this.render();
  },

  toggleDictation() {
    if (Dictation.active) { Dictation.stop(); return; }
    if (!Dictation.supported()) {
      Toast.show(State.lang === 'en'
        ? 'Speech recognition not supported. Use Google Chrome.'
        : 'التعرّف على الكلام غير مدعوم. استخدم متصفح Chrome.', 'error');
      return;
    }
    this.state.dictating = true;
    const btn = document.getElementById('qf-dict-btn');
    if (btn) {
      btn.classList.remove('btn-primary'); btn.classList.add('btn-danger', 'rec');
      btn.innerHTML = '<span class="btn-ar">⏹ إيقاف الإملاء</span><span class="btn-en">⏹ Stop</span>';
    }
    const live = document.getElementById('qf-dict-live');
    if (live) { live.classList.add('on'); live.textContent = (State.lang === 'en' ? 'Listening…' : 'يستمع…'); }

    Dictation.start(
      this.state.noteText || '',
      (committed, interim) => {
        this.state.noteText = committed;
        const ta = document.querySelector('.qf-note-input');
        if (ta) ta.value = committed + (interim ? (committed ? ' ' : '') + interim : '');
        const liveEl = document.getElementById('qf-dict-live');
        if (liveEl) liveEl.textContent = interim || (State.lang === 'en' ? 'Listening…' : 'يستمع…');
      },
      (finalText) => {
        this.state.dictating = false;
        this.state.noteText = finalText;
        // Offline clinical NLP on the dictated text (human reviews before Save)
        this.state.nlpSuggestion = null;
        try {
          if (finalText && typeof ClinicalNLP !== 'undefined') {
            const ex = ClinicalNLP.extract(finalText);
            if (ex && ex.ok) { this.state.nlpSuggestion = ex; try { ClinicalNLP.logEntry(ex); } catch (e) {} }
          }
        } catch (e) { console.warn('NLP extract failed:', e); }
        this.render();
      }
    );
  },

  // ── Smart suggestion card from ClinicalNLP (review-before-apply) ──
  _renderNlpSuggestion() {
    const ex = this.state.nlpSuggestion;
    if (!ex || !ex.ok) return '';
    const f = ex.fields;
    const c = ex.confidence;
    const procTid = f.procedure.id ? (NLP_PROC_MAP[f.procedure.id] || 'other') : null;
    const tt = procTid ? TREATMENT_TYPES.find(t => (t.id || t.key) === procTid) : null;
    const rows = [];
    if (f.procedure.value) {
      const lbl = tt ? (State.lang === 'en' ? tt.en : tt.ar) : f.procedure.value;
      rows.push(['🦷 ' + (State.lang === 'en' ? 'Procedure' : 'العلاج'), lbl, c.breakdown.procedure]);
    }
    if (f.tooth.value || (f.tooth.all && f.tooth.all.length)) {
      const teeth = (f.tooth.all && f.tooth.all.length) ? f.tooth.all.join(', ') : f.tooth.value;
      rows.push(['# ' + (State.lang === 'en' ? 'Tooth' : 'السن'), teeth, c.breakdown.tooth]);
    }
    if (f.price.value || ex.fields.totalPlan) {
      const amt = (ex.fields.totalPlan || f.price.value) || 0;
      rows.push(['💰 ' + (State.lang === 'en' ? 'Cost' : 'الكلفة'), amt.toLocaleString() + ' د.ع', c.breakdown.price]);
    }
    if (f.sessions.total) {
      rows.push(['🔁 ' + (State.lang === 'en' ? 'Sessions' : 'الجلسات'), f.sessions.total, c.breakdown.sessions]);
    }
    if (f.status && f.status.value) {
      rows.push(['📌 ' + (State.lang === 'en' ? 'Status' : 'الحالة'), State.lang === 'en' ? f.status.label : f.status.labelAr, c.breakdown.status]);
    }
    if (!rows.length) return '';
    const lvlClass = c.level === 'high' ? 'nlp-high' : c.level === 'medium' ? 'nlp-med' : 'nlp-low';
    return `
      <div class="qf-nlp-card ${lvlClass}">
        <div class="qf-nlp-head">
          <b>🤖 <span class="lang-ar">اقتراح ذكي من الملاحظة</span><span class="lang-en">Smart suggestion</span></b>
          <span class="qf-nlp-conf">${c.overall}%</span>
        </div>
        <div class="qf-nlp-rows">
          ${rows.map(r => `<div class="qf-nlp-row"><span>${r[0]}</span><b>${esc(String(r[1]))}</b><i class="qf-nlp-pct">${r[2]}%</i></div>`).join('')}
        </div>
        <div class="qf-nlp-note muted" style="font-size:11px">
          <span class="lang-ar">⚠️ راجِع القيم قبل التطبيق — لن يُحفظ شيء تلقائياً</span>
          <span class="lang-en">⚠️ Review before applying — nothing is saved automatically</span>
        </div>
        <div class="qf-nlp-actions">
          <button class="btn btn-ghost btn-sm btn-bilingual" onclick="QF.dismissNlpSuggestion()">
            <span class="btn-ar">تجاهل</span><span class="btn-en">Dismiss</span>
          </button>
          <button class="btn btn-primary btn-sm btn-bilingual" onclick="QF.applyNlpSuggestion()">
            <span class="btn-ar">✓ تطبيق على الحقول</span><span class="btn-en">✓ Apply to fields</span>
          </button>
        </div>
      </div>
    `;
  },

  dismissNlpSuggestion() {
    this.state.nlpSuggestion = null;
    this.render();
  },

  // Fill QF fields from the extraction, mapped to the current action. Never commits.
  applyNlpSuggestion() {
    const ex = this.state.nlpSuggestion;
    if (!ex || !ex.ok) return;
    const s = this.state;
    const f = ex.fields;
    const procTid = f.procedure.id ? (NLP_PROC_MAP[f.procedure.id] || 'other') : null;
    const tt = procTid ? TREATMENT_TYPES.find(t => (t.id || t.key) === procTid) : null;
    const teeth = (f.tooth.all && f.tooth.all.length) ? f.tooth.all
                : (f.tooth.value ? [f.tooth.value] : []);
    const sessions = f.sessions.total || (tt ? tt.sessions : 1) || 1;
    const cost = (ex.fields.totalPlan || f.price.value) || (tt ? tt.defaultCost : 0) || 0;

    if (s.action === 'new') {
      // Build/replace selectedTeeth from the parsed teeth + treatment
      if (teeth.length && procTid) {
        const perTooth = teeth.length ? Math.round(cost / teeth.length) : cost;
        s.selectedTeeth = teeth.map(tn => ({
          tooth: String(tn),
          treatmentId: procTid,
          cost: perTooth,
          sessions: sessions
        }));
        s.activeTooth = String(teeth[0]);
      } else if (procTid && s.selectedTeeth && s.selectedTeeth.length) {
        // No tooth parsed — apply treatment to already-selected teeth
        s.selectedTeeth = s.selectedTeeth.map(t => ({
          ...t, treatmentId: procTid,
          cost: t.cost || (tt ? tt.defaultCost : 0), sessions
        }));
      }
      s.sessionsExpected = sessions;
      // status → was first session done today?
      if (f.status && f.status.value === 'planned') s.firstSessionDone = false;
      if (f.status && f.status.value === 'completed') s.firstSessionDone = true;
    } else if (s.action === 'complex') {
      if (cost > 0) s.totalCost = cost;
    } else if (s.action === 'continue') {
      // For an ongoing plan: mark done / set note only (don't fabricate payments)
      if (f.status && f.status.value === 'completed') s.sessionDone = true;
    }
    // Note is safe to apply for every action
    if (f.note && f.note.value) {
      s.noteText = (s.noteText ? s.noteText + ' · ' : '') + f.note.value;
    }
    this.state.nlpSuggestion = null;
    Toast.show(State.lang === 'en' ? '✓ Fields filled — review & Save' : '✓ تم ملء الحقول — راجِع ثم احفظ', 'success');
    this.render();
  },

  toggleVoiceRec() {
    if (Voice.recording) {
      Voice.stop();
      const btn = document.getElementById('qf-voice-btn');
      if (btn) btn.innerHTML = '<span class="btn-ar">🎤 ابدأ التسجيل</span><span class="btn-en">🎤 Start Recording</span>';
    } else {
      Voice.start((result) => {
        this.state.voiceNote = result;
        // ── Run offline clinical NLP on the transcript (human reviews before Save) ──
        this.state.nlpSuggestion = null;
        try {
          if (result && result.transcript && typeof ClinicalNLP !== 'undefined') {
            const ex = ClinicalNLP.extract(result.transcript);
            if (ex && ex.ok) {
              this.state.nlpSuggestion = ex;
              try { ClinicalNLP.logEntry(ex); } catch (e) {}
            }
          }
        } catch (e) { console.warn('NLP extract failed:', e); }
        this.render();
      });
      const btn = document.getElementById('qf-voice-btn');
      if (btn) btn.innerHTML = '<span class="btn-ar">⏹ إيقاف التسجيل</span><span class="btn-en">⏹ Stop Recording</span>';
    }
  },

  deleteVoice() {
    this.state.voiceNote = null;
    this.state.nlpSuggestion = null;
    this.render();
  },

  _sectionNote() {
    return `
      <div class="qf-section-title">
        <span class="lang-ar">📝 ملاحظة نصية</span>
        <span class="lang-en">📝 Text Note</span>
      </div>
      <textarea class="qf-note-input" rows="2"
                placeholder="${State.lang === 'en' ? 'Any note…' : 'أي ملاحظة…'}"
                oninput="QF.state.noteText = this.value">${esc(this.state.noteText || '')}</textarea>
    `;
  },

  _sectionReminder() {
    const r = this.state.reminder;
    if (!r) {
      return `
        <div class="qf-section-title">
          <span class="lang-ar">🔔 تذكير متابعة (اختياري)</span>
          <span class="lang-en">🔔 Follow-up reminder (optional)</span>
        </div>
        <div class="qf-reminder-quick">
          <button class="qf-rem-chip" onclick="QF.setReminder(24)">24 س</button>
          <button class="qf-rem-chip" onclick="QF.setReminder(48)">48 س</button>
          <button class="qf-rem-chip" onclick="QF.setReminder(72)">72 س</button>
          <button class="qf-rem-chip" onclick="QF.setReminder(168)">أسبوع</button>
        </div>
      `;
    }
    const dueStr = new Date(r.dueAt).toLocaleString('ar-IQ', { dateStyle: 'short', timeStyle: 'short' });
    return `
      <div class="qf-section-title">
        <span class="lang-ar">🔔 التذكير</span>
        <span class="lang-en">🔔 Reminder</span>
        <button class="link-btn" onclick="QF.state.reminder = null; QF.render()">✕</button>
      </div>
      <div class="qf-reminder-config">
        <div class="muted">${dueStr}</div>
        <textarea class="qf-note-input" rows="2"
                  placeholder="${State.lang === 'en' ? 'Reminder content…' : 'محتوى التذكير…'}"
                  oninput="QF.state.reminder.content = this.value">${esc(r.content || '')}</textarea>
        <div class="qf-rem-recipients">
          <label><input type="checkbox" ${r.recipients.includes('inApp') ? 'checked' : ''}
                 onchange="QF.toggleRemRecipient('inApp', this.checked)">
                 <span class="lang-ar">في التطبيق</span><span class="lang-en">In App</span></label>
          <label><input type="checkbox" ${r.recipients.includes('wa') ? 'checked' : ''}
                 onchange="QF.toggleRemRecipient('wa', this.checked)">
                 <span class="lang-ar">واتساب الكادر</span><span class="lang-en">Staff WA</span></label>
          <label><input type="checkbox" ${r.recipients.includes('notif') ? 'checked' : ''}
                 onchange="QF.toggleRemRecipient('notif', this.checked)">
                 <span class="lang-ar">إشعار متصفح</span><span class="lang-en">Browser Notif</span></label>
        </div>
      </div>
    `;
  },

  setReminder(hours) {
    this.state.reminder = {
      dueAt: Date.now() + hours * 3600 * 1000,
      content: '',
      recipients: ['inApp']
    };
    this.render();
  },

  _defaultComplexSessions() {
    if (typeof this.state.complexSessions === 'number') return this.state.complexSessions;
    const def = this.state.complexCategory === 'ortho' ? 24
              : this.state.complexCategory === 'implant' ? 4
              : 3;
    this.state.complexSessions = def;
    return def;
  },

  setComplexCat(cat) {
    this.state.complexCategory = cat;
    // Reset session count so default for new category kicks in
    this.state.complexSessions = undefined;
    // Ortho hides the "first session today" toggle → treat first session as started today
    if (cat === 'ortho') this.state.firstSessionDone = true;
    this.render();
  },

  adjustComplexSessions(delta) {
    const cur = this._defaultComplexSessions();
    this.state.complexSessions = Math.max(1, cur + delta);
    this.render();
  },

  toggleRemRecipient(kind, on) {
    if (!this.state.reminder) return;
    const arr = this.state.reminder.recipients;
    if (on && !arr.includes(kind)) arr.push(kind);
    else if (!on) this.state.reminder.recipients = arr.filter(r => r !== kind);
  },

  _footerSave() {
    return `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.state.step=2; QF.render()">
        <span class="btn-ar">→ رجوع</span><span class="btn-en">← Back</span>
      </button>
      <button class="btn btn-primary btn-bilingual" onclick="QF.save()" title="${State.lang === 'en' ? 'After save: Rx, Print, Appointment, Reminders' : 'بعد الحفظ: وصفة وطباعة وموعد وتذكير'}">
        <span class="btn-ar">💾 حفظ ← وصفة وموعد</span><span class="btn-en">💾 Save → Rx & Appt</span>
      </button>
    `;
  },

  // ───────── Quick add Rx / Appt while in flow
  quickRx() {
    App.closeModal('mo-quickflow');
    State.currentPtId = this.state.ptId;
    if (typeof App.openNewRx === 'function') App.openNewRx(this.state.ptId);
  },

  quickAppt() {
    App.closeModal('mo-quickflow');
    if (typeof App._openApptModal === 'function') App._openApptModal(null, this.state.ptId);
  },

  openRxModalAndClose() {
    App.closeModal('mo-quickflow');
    if (typeof App.openNewRx === 'function') App.openNewRx(this.state.ptId);
  },

  openApptModalAndClose() {
    App.closeModal('mo-quickflow');
    if (typeof App._openApptModal === 'function') App._openApptModal(null, this.state.ptId);
  },

  // ───────── SAVE: persist everything to DB
  save() {
    const s = this.state;
    let planIds = []; // hoisted to function scope so post-save tray (Rx/Appt/WA/Note) can link new plans

    // ───── Validations
    if (s.action === 'new') {
      const validTeeth = (s.selectedTeeth || []).filter(t => t.treatmentId);
      if (!validTeeth.length) {
        Toast.show(State.lang === 'en'
          ? '⚠️ Pick at least one tooth and assign a treatment'
          : '⚠️ اختر سناً واحداً على الأقل وحدّد العلاج له', 'warn');
        return;
      }
    }
    if (s.action === 'complex') {
      // Implant & smile need teeth; ortho can be jaw-wide
      if (s.complexCategory === 'implant' && !(s.selectedTeeth || []).length) {
        Toast.show(State.lang === 'en'
          ? '⚠️ Implant needs at least one tooth selected'
          : '⚠️ الزراعة تتطلب اختيار سن واحد على الأقل', 'warn');
        return;
      }
      if (s.complexCategory === 'smile' && !(s.selectedTeeth || []).length) {
        Toast.show(State.lang === 'en'
          ? '⚠️ Smile design needs teeth selected'
          : '⚠️ تصميم الابتسامة يتطلب اختيار الأسنان', 'warn');
        return;
      }
      if (!(+s.totalCost > 0)) {
        Toast.show(State.lang === 'en'
          ? '⚠️ Total cost must be greater than zero'
          : '⚠️ الكلفة الإجمالية يجب أن تكون أكبر من صفر', 'warn');
        return;
      }
    }
    if (s.action === 'continue' && !s.paymentOnlyMode && !s.sessionDone && !(+s.amountPaid > 0)) {
      // User clicked save but did nothing meaningful — confirm
      if (!confirm(State.lang === 'en'
        ? 'No payment and not marked done — save anyway?'
        : 'لا توجد دفعة ولم تُعلَّم منجزة — هل تريد الحفظ؟')) return;
    }

    let saved = 0;
    snapshotForUndo(State.lang === 'en' ? 'Quick flow save' : 'حفظ سريع');

    // Voice note
    if (s.voiceNote) {
      DB.voiceNotes = DB.voiceNotes || [];
      DB.voiceNotes.push({
        id: uid('vn_'),
        ptId: s.ptId,
        planId: s.planId || null,
        sessionIdx: s.sessionIdx,
        dataUrl: s.voiceNote.dataUrl,
        transcript: s.voiceNote.transcript || '',
        duration: s.voiceNote.duration || 0,
        createdAt: Date.now()
      });
      saved++;
    }

    if (s.action === 'continue') {
      const plan = DB.plans.find(p => p.id === s.planId);
      if (plan) {
        if (s.paymentOnlyMode) {
          // Payment only — don't touch sessions, just record the payment
          if (s.amountPaid > 0) {
            DB.payments.push({
              id: uid('pay_'),
              ptId: s.ptId, amount: s.amountPaid, date: todayStr(),
              method: 'cash', notes: s.noteText || 'دفعة إضافية', planId: s.planId, createdAt: Date.now()
            });
          }
          // Check if debt cleared → auto-complete
          const total = +plan.totalCost || 0;
          const paidTotal = DB.payments.filter(p => p.planId === plan.id).reduce((a, b) => a + (+b.amount || 0), 0);
          if (paidTotal >= total) plan.status = 'completed';
        } else if (plan.sessions[s.sessionIdx]) {
          const sess = plan.sessions[s.sessionIdx];
          sess.done = !!s.sessionDone;
          sess.completed = !!s.sessionDone;
          if (s.sessionDone && !sess.completedAt) sess.completedAt = Date.now();
          sess.date = todayStr();
          sess.paid = (+sess.paid || 0) + (+s.amountPaid || 0);
          sess.notes = ((sess.notes || '') + ' ' + (s.noteText || '')).trim();
          // Extra to total
          if (s.sessionExtraAmount > 0) {
            plan.totalCost = (+plan.totalCost || 0) + s.sessionExtraAmount;
          }
          // Record payment
          if (s.amountPaid > 0) {
            DB.payments.push({
              id: uid('pay_'),
              ptId: s.ptId, amount: s.amountPaid, date: todayStr(),
              method: 'cash', notes: s.noteText || '', planId: s.planId, sessionIdx: s.sessionIdx, createdAt: Date.now()
            });
          }
          // Auto-complete plan if all sessions done & no debt
          const allDone = plan.sessions.every(ss => ss.done || ss.completed);
          const paidTotal = DB.payments.filter(p => p.planId === plan.id).reduce((a, b) => a + (+b.amount || 0), 0);
          if (allDone && paidTotal >= plan.totalCost) plan.status = 'completed';
        }
      }
      saved++;
    } else if (s.action === 'new') {
      // Create one plan per tooth (or one plan with multiple teeth — let's group by treatment)
      const byTx = {};
      s.selectedTeeth.forEach(t => {
        if (!t.treatmentId) return;
        if (!byTx[t.treatmentId]) byTx[t.treatmentId] = { teeth: [], cost: 0, sessions: 1 };
        byTx[t.treatmentId].teeth.push(t.tooth);
        byTx[t.treatmentId].cost += +t.cost || 0;
        byTx[t.treatmentId].sessions = Math.max(byTx[t.treatmentId].sessions, t.sessions || 1);
      });
      planIds = [];
      Object.keys(byTx).forEach(tid => {
        const grp = byTx[tid];
        const firstDone = !!s.firstSessionDone;
        const plan = {
          id: uid('plan_'),
          ptId: s.ptId,
          type: tid,
          teeth: grp.teeth,
          doctorId: State.user.id,
          totalCost: grp.cost,
          sessions: Array.from({ length: grp.sessions }, (_, i) => ({
            idx: i,
            done: i === 0 ? firstDone : false,
            completed: i === 0 ? firstDone : false,
            completedAt: (i === 0 && firstDone) ? Date.now() : null,
            date: (i === 0 && firstDone) ? todayStr() : '',
            paid: 0, notes: ''
          })),
          notes: s.noteText || '',
          createdAt: Date.now(),
          status: 'active'
        };
        DB.plans.push(plan);
        planIds.push(plan.id);
        saved++;
      });
      // Distribute paid amount proportionally across all created plans
      if (s.amountPaid > 0 && planIds.length) {
        const grandTotal = planIds.reduce((acc, pid) => {
          const pl = DB.plans.find(p => p.id === pid);
          return acc + ((+pl?.totalCost) || 0);
        }, 0) || 1;
        let allocated = 0;
        planIds.forEach((pid, i) => {
          const pl = DB.plans.find(p => p.id === pid);
          if (!pl) return;
          let share;
          if (i === planIds.length - 1) {
            // Last one gets the remainder (avoid rounding loss)
            share = s.amountPaid - allocated;
          } else {
            share = Math.round((+pl.totalCost / grandTotal) * s.amountPaid);
          }
          if (share > 0) {
            DB.payments.push({
              id: uid('pay_'),
              ptId: s.ptId, amount: share, date: todayStr(),
              method: 'cash', notes: s.noteText || '', planId: pid, sessionIdx: 0, createdAt: Date.now()
            });
            if (pl.sessions[0]) pl.sessions[0].paid = (+pl.sessions[0].paid || 0) + share;
            allocated += share;
          }
        });
      }
    } else if (s.action === 'complex') {
      // Build a single plan and a case record
      const teeth = s.selectedTeeth.map(t => t.tooth);
      const planType = s.complexCategory === 'implant' ? 'implant'
                      : s.complexCategory === 'ortho' ? 'ortho'
                      : 'veneer';
      const firstDone = !!s.firstSessionDone;
      // Sessions are independent of installments; use user-set count (defaults per category)
      const sessionCount = Math.max(1, this._defaultComplexSessions());
      const plan = {
        id: uid('plan_'),
        ptId: s.ptId,
        type: planType,
        teeth,
        doctorId: State.user.id,
        totalCost: s.totalCost,
        installments: s.installments,
        followupFees: s.followupFees,
        paidPrevDocumented: s.paidPrev,
        complexClass: s.complexClass,
        sessions: Array.from({ length: sessionCount }, (_, i) => ({
          idx: i,
          done: i === 0 ? firstDone : false,
          completed: i === 0 ? firstDone : false,
          completedAt: (i === 0 && firstDone) ? Date.now() : null,
          date: (i === 0 && firstDone) ? todayStr() : '',
          paid: 0, notes: '',
          // Ortho per-session log (filled on first session if ortho)
          wireType: (i === 0 && s.complexCategory === 'ortho' && firstDone) ? (s.orthoWireType || '') : '',
          extraFees: (i === 0 && s.complexCategory === 'ortho' && firstDone) ? (s.orthoExtraFees || []).filter(f => f.label && f.amount > 0) : [],
          hygieneRating: (i === 0 && s.complexCategory === 'ortho' && firstDone) ? (s.orthoHygieneRating || 0) : 0,
          complianceRating: (i === 0 && s.complexCategory === 'ortho' && firstDone) ? (s.orthoComplianceRating || 0) : 0
        })),
        notes: s.noteText || '',
        createdAt: Date.now(),
        status: 'active',
        isComplex: true,
        complexCategory: s.complexCategory,
        // Ortho-specific plan fields
        orthoProblems: s.complexCategory === 'ortho' ? (s.orthoProblems || '') : undefined,
        orthoTreatmentType: s.complexCategory === 'ortho' ? (s.orthoTreatmentType || '') : undefined,
        orthoToothStatus: s.complexCategory === 'ortho' ? (s.orthoToothStatus || {}) : undefined
      };
      DB.plans.push(plan);
      planIds.push(plan.id);   // record so the post-save tray (Rx/Appt/WA) links this plan
      // Today's payment (base + any extra ortho fees)
      let todayTotal = s.amountPaid || 0;
      if (s.complexCategory === 'ortho' && firstDone) {
        const extraSum = (s.orthoExtraFees || []).reduce((acc, f) => acc + (+f.amount || 0), 0);
        if (extraSum > 0) todayTotal += extraSum;
      }
      if (todayTotal > 0) {
        DB.payments.push({
          id: uid('pay_'),
          ptId: s.ptId, amount: todayTotal, date: todayStr(),
          method: 'cash', notes: s.noteText || '', planId: plan.id, sessionIdx: 0, createdAt: Date.now()
        });
        if (plan.sessions[0]) plan.sessions[0].paid = todayTotal;
      }
      // Auto-create case entry
      DB.cases = DB.cases || [];
      DB.cases.push({
        id: uid('case_'),
        ptId: s.ptId, ptName: s.ptName,
        category: s.complexCategory,
        treatmentType: s.complexCategory === 'ortho' ? (s.orthoTreatmentType || s.complexClass || planType) : (s.complexClass || planType),
        date: todayStr(),
        notes: s.noteText || '',
        photosBefore: [], photosAfter: [],
        createdAt: Date.now()
      });
      // Create parent tasks as reminders (ortho only)
      if (s.complexCategory === 'ortho' && (s.orthoParentTasks || []).length) {
        s.orthoParentTasks.forEach(t => {
          if (!t.task || !t.task.trim()) return;
          const dueAt = t.dueAt ? new Date(t.dueAt + 'T09:00:00').getTime() : (Date.now() + 7*24*60*60*1000);
          try {
            Reminders.add(s.ptId, s.ptName, '👨‍👩‍👧 ' + t.task, dueAt, ['parent']);
          } catch (e) { console.warn('Parent task reminder failed:', e); }
        });
      }
      // ─── Save concurrent treatments as a SEPARATE plan (ortho only) ───
      if (s.complexCategory === 'ortho' && s.concurrentEnabled && (s.concurrentTeeth || []).length) {
        const valid = s.concurrentTeeth.filter(t => t.treatmentId && t.cost > 0);
        if (valid.length) {
          const concTotal = valid.reduce((acc, t) => acc + (+t.cost || 0), 0);
          const concPlan = {
            id: uid('plan_'),
            ptId: s.ptId,
            type: 'concurrent',
            teeth: valid.map(t => t.tooth),
            doctorId: State.user.id,
            totalCost: concTotal,
            installments: 0,
            followupFees: 0,
            paidPrevDocumented: 0,
            sessions: [{
              idx: 0,
              done: true,
              completed: valid.every(t => t.completed),
              completedAt: Date.now(),
              date: todayStr(),
              paid: concTotal, // fully paid same day (concurrent work)
              notes: '',
              concurrentItems: valid.map(t => ({
                tooth: t.tooth,
                treatmentId: t.treatmentId,
                cost: +t.cost || 0,
                completed: !!t.completed
              }))
            }],
            notes: 'أعمال مرافقة لخطة التقويم',
            createdAt: Date.now(),
            status: 'active',
            isConcurrentToOrthoPlan: plan.id  // link back to parent ortho plan
          };
          DB.plans.push(concPlan);
          DB.payments.push({
            id: uid('pay_'),
            ptId: s.ptId, amount: concTotal, date: todayStr(),
            method: 'cash', notes: 'أعمال مرافقة',
            planId: concPlan.id, sessionIdx: 0, createdAt: Date.now()
          });
          // Pending follow-ups for incomplete items
          DB.pendingFollowups = DB.pendingFollowups || [];
          valid.filter(t => !t.completed).forEach(t => {
            DB.pendingFollowups.push({
              id: uid('pf_'),
              ptId: s.ptId, ptName: s.ptName,
              tooth: t.tooth,
              treatmentId: t.treatmentId,
              originalPlanId: concPlan.id,
              relatedOrthoPlanId: plan.id,
              startedAt: Date.now(),
              status: 'pending'
            });
          });
          saved++;
        }
      }
      saved += 2;
    }

    // Reminder
    if (s.reminder) {
      Reminders.add(s.ptId, s.ptName, s.reminder.content || (s.ptName + ' — متابعة'), s.reminder.dueAt, s.reminder.recipients);
      saved++;
    }

    // Track saved entities for the post-save tray
    s.savedAt = Date.now();
    s.savedPlanIds = s.savedPlanIds || [];
    if (planIds.length) s.savedPlanIds = s.savedPlanIds.concat(planIds);
    if (s.action === 'continue' && s.planId) s.savedPlanIds.push(s.planId);

    // Audit log
    Audit.log('quickflow-save', 'plan', s.savedPlanIds.join(','), s.ptId, null, {
      action: s.action,
      amountPaid: s.amountPaid,
      teeth: (s.selectedTeeth || []).map(t => t.tooth),
      noteText: s.noteText
    }, s.action);

    dbSave();
    Toast.show(T('qfSavedOk'), 'success');

    // Show post-save tray instead of closing
    s.step = 4; // step 4 = post-save tray
    this.render();
  },

  // ════════════════════════════════════════════════════════
  //   STEP 4: Post-save tray (Rx, Print, Appt, WA, Finish, Park)
  // ════════════════════════════════════════════════════════
  renderStep4(body, foot) {
    const s = this.state;
    const planIds = s.savedPlanIds || [];
    const pendingActions = s.pendingActions || {
      rxDone: false,
      printDone: false,
      apptDone: false,
      waDone: false
    };
    s.pendingActions = pendingActions;

    // Get suggested treatment type (from first selected tooth or plan)
    let suggestedType = 'other';
    if (s.action === 'new' && s.selectedTeeth && s.selectedTeeth[0]) {
      suggestedType = s.selectedTeeth[0].treatmentId || 'other';
    } else if (s.action === 'complex') {
      suggestedType = s.complexCategory === 'implant' ? 'implant'
                    : s.complexCategory === 'ortho' ? 'ortho'
                    : 'veneer';
    } else if (s.action === 'continue' && s.planId) {
      const pl = DB.plans.find(p => p.id === s.planId);
      if (pl) suggestedType = pl.type;
    }
    s.rxSuggestedType = suggestedType;

    body.innerHTML = `
      <div class="qf-saved-banner">
        <div class="qf-saved-icon">✅</div>
        <div>
          <div class="qf-saved-title">
            <span class="lang-ar">تم الحفظ بنجاح</span>
            <span class="lang-en">Saved successfully</span>
          </div>
          <div class="qf-saved-sub">
            <span class="lang-ar">${esc(s.ptName)} · يمكنك التعديل لاحقاً من ملف المريض</span>
            <span class="lang-en">${esc(s.ptName)} · You can edit later from patient file</span>
          </div>
        </div>
      </div>

      <div class="qf-step-title">
        <span class="lang-ar">ماذا بعد؟</span>
        <span class="lang-en">What's next?</span>
      </div>

      <div class="qf-postsave-grid">
        <button class="qf-postsave-btn ${pendingActions.rxDone ? 'done' : ''}" onclick="QF.openPostRx()">
          <div class="qf-ps-icon">💊</div>
          <div class="qf-ps-label">
            <span class="lang-ar">وصفة طبية</span>
            <span class="lang-en">Prescription</span>
          </div>
          <div class="qf-ps-sub">
            <span class="lang-ar">${pendingActions.rxDone ? '✓ تمت' : 'مع نصائح حسب العلاج'}</span>
            <span class="lang-en">${pendingActions.rxDone ? '✓ Done' : 'With treatment-specific advice'}</span>
          </div>
        </button>

        <button class="qf-postsave-btn ${pendingActions.printDone ? 'done' : ''}"
                onclick="QF.doPrint()" ${pendingActions.rxDone ? '' : 'disabled'}>
          <div class="qf-ps-icon">🖨️</div>
          <div class="qf-ps-label">
            <span class="lang-ar">طباعة الوصفة</span>
            <span class="lang-en">Print Rx</span>
          </div>
          <div class="qf-ps-sub">
            <span class="lang-ar">${pendingActions.rxDone ? (pendingActions.printDone ? '✓ تمت' : 'جاهز') : 'احفظ الوصفة أولاً'}</span>
            <span class="lang-en">${pendingActions.rxDone ? (pendingActions.printDone ? '✓ Done' : 'Ready') : 'Save Rx first'}</span>
          </div>
        </button>

        <button class="qf-postsave-btn ${pendingActions.apptDone ? 'done' : ''}" onclick="QF.openPostAppt()">
          <div class="qf-ps-icon">📅</div>
          <div class="qf-ps-label">
            <span class="lang-ar">تثبيت موعد متابعة</span>
            <span class="lang-en">Book Follow-up</span>
          </div>
          <div class="qf-ps-sub">
            <span class="lang-ar">${pendingActions.apptDone ? '✓ تم' : 'تاريخ ووقت محدد'}</span>
            <span class="lang-en">${pendingActions.apptDone ? '✓ Booked' : 'Specific date & time'}</span>
          </div>
        </button>

        <button class="qf-postsave-btn ${pendingActions.waDone ? 'done' : ''}" onclick="QF.openPostWA()">
          <div class="qf-ps-icon">📱</div>
          <div class="qf-ps-label">
            <span class="lang-ar">تذكير واتساب</span>
            <span class="lang-en">WhatsApp Reminder</span>
          </div>
          <div class="qf-ps-sub">
            <span class="lang-ar">${pendingActions.waDone ? '✓ تم' : 'يُرسل في تاريخ محدد'}</span>
            <span class="lang-en">${pendingActions.waDone ? '✓ Sent/Scheduled' : 'Sent on a specific date'}</span>
          </div>
        </button>

        <button class="qf-postsave-btn staff-rem" onclick="QF.openStaffReminder()">
          <div class="qf-ps-icon">👨‍⚕️</div>
          <div class="qf-ps-label">
            <span class="lang-ar">تذكير للكادر</span>
            <span class="lang-en">Staff Reminder</span>
          </div>
          <div class="qf-ps-sub">
            <span class="lang-ar">مهمة محددة بوقت</span>
            <span class="lang-en">Specific task at a specific time</span>
          </div>
        </button>

        <button class="qf-postsave-btn note-add" onclick="QF.openExtraNote()">
          <div class="qf-ps-icon">📝</div>
          <div class="qf-ps-label">
            <span class="lang-ar">إضافة ملاحظة</span>
            <span class="lang-en">Add Note</span>
          </div>
          <div class="qf-ps-sub">
            <span class="lang-ar">للسجل</span>
            <span class="lang-en">For the record</span>
          </div>
        </button>
      </div>

      <div class="qf-park-row">
        <div class="qf-park-info">
          <b>⏸ <span class="lang-ar">إيقاف مؤقت</span><span class="lang-en">Park session</span></b>
          <div class="muted" style="font-size:11px">
            <span class="lang-ar">مريض ينتظر بالخارج، استئنف لاحقاً</span>
            <span class="lang-en">Patient waiting outside, resume later</span>
          </div>
        </div>
        <button class="btn btn-ghost btn-bilingual" onclick="QF.parkSession()">
          <span class="btn-ar">⏸ إيقاف مؤقت + مريض جديد</span>
          <span class="btn-en">⏸ Park + New Patient</span>
        </button>
      </div>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.editAfterSave()">
        <span class="btn-ar">✏️ تعديل البيانات</span><span class="btn-en">✏️ Edit Data</span>
      </button>
      <button class="btn btn-primary btn-bilingual" onclick="QF.finishSession()">
        <span class="btn-ar">✓ إنهاء كامل</span><span class="btn-en">✓ Finish Completely</span>
      </button>
    `;
  },

  editAfterSave() {
    // Go back to step 3 — they can re-save (which adds a new audit entry)
    this.state.step = 3;
    this.render();
  },

  finishSession() {
    const s = this.state;
    // Audit
    Audit.log('finish-session', 'session', s.savedPlanIds.join(','), s.ptId, null, null,
      State.lang === 'en' ? 'Session finalized' : 'الجلسة منتهية');
    // Remove from ActiveSessions if parked
    const session = ActiveSessions.list.find(x => x.ptId === s.ptId && x.status !== 'finalized');
    if (session) ActiveSessions.finalize(session.id);
    dbSave();
    Toast.show(State.lang === 'en' ? '✓ Session finished' : '✓ تم إنهاء الجلسة', 'success');
    this.close();
    App.renderActiveSessionsBar();
    App.renderCurrent();
  },

  parkSession() {
    const s = this.state;
    if (!s.ptId) return;
    ActiveSessions.park(s, s.savedPlanIds || []);
    Audit.log('park-session', 'session', '', s.ptId, null, null,
      State.lang === 'en' ? 'Session parked' : 'إيقاف مؤقت');
    Toast.show(State.lang === 'en'
      ? `⏸ Session parked. Now picking new patient.`
      : `⏸ تم إيقاف الجلسة مؤقتاً. اختر مريضاً جديداً.`, 'success');
    this.close();
    App.renderActiveSessionsBar();
    // Reopen QF for a new patient
    setTimeout(() => this.open(), 250);
  },

  resumeSession(sessionId) {
    const sess = ActiveSessions.resume(sessionId);
    if (!sess) return;
    this.state = sess.qfState;
    this.state.savedPlanIds = sess.savedPlanIds || [];
    if (this.state.step >= 3) this.state.step = 4; // jump to post-save tray
    App.openModal('mo-quickflow');
    setTimeout(() => this.render(), 50);
    App.renderActiveSessionsBar();
  },

  // ═════════ Post-save action handlers ═════════
  openPostRx() {
    const s = this.state;
    // Pre-populate Rx editor with template based on suggestedType
    const tpl = RX_TEMPLATES[s.rxSuggestedType] || RX_TEMPLATES.other;
    const meds = tpl.meds.map(m => ({
      name: State.lang === 'en' ? m.en : m.ar,
      dose: m.dose,
      freq: m.freq,
      duration: m.duration
    }));
    const tips = (tpl.tips && (State.lang === 'en' ? tpl.tips.en : tpl.tips.ar)) || '';
    // Stash into draft, open Rx mini-modal
    s.rxDraft = { meds, tips };
    this._renderRxDraftPanel();
  },

  _renderRxDraftPanel() {
    const s = this.state;
    const body = document.getElementById('qf-body');
    const foot = document.getElementById('qf-foot');
    const tpl = RX_TEMPLATES[s.rxSuggestedType] || RX_TEMPLATES.other;
    const typeLabel = (() => {
      const t = TREATMENT_TYPES.find(x => (x.id || x.key) === s.rxSuggestedType);
      return t ? (State.lang === 'en' ? t.en : t.ar) : s.rxSuggestedType;
    })();
    body.innerHTML = `
      <div class="qf-rx-banner">
        💊 <span class="lang-ar">وصفة مقترحة لـ: <b>${esc(typeLabel)}</b></span>
        <span class="lang-en">Suggested Rx for: <b>${esc(typeLabel)}</b></span>
      </div>

      <div class="qf-section-title">
        <span class="lang-ar">الأدوية (اضغط ✕ لحذف، أو + لإضافة)</span>
        <span class="lang-en">Medications (✕ to remove, + to add)</span>
      </div>
      <div id="qf-rx-meds-list">${this._renderRxMedsList()}</div>
      <button class="btn btn-ghost btn-sm btn-bilingual mt-2" onclick="QF.addRxMed()">
        <span class="btn-ar">+ إضافة دواء</span><span class="btn-en">+ Add Medication</span>
      </button>
      <details class="qf-seed-meds-details mt-2">
        <summary><span class="lang-ar">📋 إضافة من قائمة الأدوية الشائعة</span><span class="lang-en">📋 Add from common meds</span></summary>
        <div class="qf-seed-meds-grid">
          ${SEED_MEDS.map((m, i) => `<button class="qf-seed-med-chip" onclick="QF.addSeedMed(${i})">${esc(State.lang === 'en' ? m.en : m.ar)}</button>`).join('')}
        </div>
      </details>

      <div class="qf-section-title">
        <span class="lang-ar">💡 نصائح للمريض</span>
        <span class="lang-en">💡 Patient Tips</span>
      </div>
      <textarea class="qf-note-input" rows="5" id="qf-rx-tips"
                placeholder="${State.lang === 'en' ? 'Tips…' : 'نصائح…'}">${esc(s.rxDraft.tips || '')}</textarea>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.cancelRxDraft()">
        <span class="btn-ar">← رجوع</span><span class="btn-en">← Back</span>
      </button>
      <button class="btn btn-primary btn-bilingual" onclick="QF.commitRxDraft()">
        <span class="btn-ar">💾 حفظ الوصفة</span><span class="btn-en">💾 Save Rx</span>
      </button>
    `;
  },

  _renderRxMedsList() {
    const s = this.state;
    const meds = s.rxDraft.meds || [];
    if (!meds.length) return `<div class="qf-empty">${State.lang === 'en' ? 'No medications added' : 'لم تُضف أدوية'}</div>`;
    return meds.map((m, i) => `
      <div class="qf-rx-med-row">
        <input type="text" placeholder="${State.lang === 'en' ? 'Med name' : 'اسم الدواء'}"
               value="${esc(m.name || '')}" oninput="QF.updateRxMed(${i}, 'name', this.value)" style="flex:2">
        <input type="text" placeholder="${State.lang === 'en' ? 'Dose' : 'الجرعة'}"
               value="${esc(m.dose || '')}" oninput="QF.updateRxMed(${i}, 'dose', this.value)" style="flex:1">
        <input type="text" placeholder="${State.lang === 'en' ? 'Freq' : 'التكرار'}"
               value="${esc(m.freq || '')}" oninput="QF.updateRxMed(${i}, 'freq', this.value)" style="flex:1">
        <input type="text" placeholder="${State.lang === 'en' ? 'Duration' : 'المدة'}"
               value="${esc(m.duration || '')}" oninput="QF.updateRxMed(${i}, 'duration', this.value)" style="flex:1">
        <button class="icon-btn danger" onclick="QF.removeRxMed(${i})">✕</button>
      </div>
    `).join('');
  },

  updateRxMed(idx, field, value) {
    if (this.state.rxDraft && this.state.rxDraft.meds[idx]) {
      this.state.rxDraft.meds[idx][field] = value;
    }
  },

  addRxMed() {
    this.state.rxDraft = this.state.rxDraft || { meds: [], tips: '' };
    this.state.rxDraft.meds = this.state.rxDraft.meds || [];
    this.state.rxDraft.meds.push({ name: '', dose: '', freq: '', duration: '' });
    document.getElementById('qf-rx-meds-list').innerHTML = this._renderRxMedsList();
  },

  addSeedMed(idx) {
    const m = SEED_MEDS[idx];
    if (!m) return;
    this.state.rxDraft = this.state.rxDraft || { meds: [], tips: '' };
    this.state.rxDraft.meds.push({
      name: State.lang === 'en' ? m.en : m.ar,
      dose: m.dose, freq: m.freq, duration: m.duration
    });
    document.getElementById('qf-rx-meds-list').innerHTML = this._renderRxMedsList();
  },

  removeRxMed(idx) {
    this.state.rxDraft.meds.splice(idx, 1);
    document.getElementById('qf-rx-meds-list').innerHTML = this._renderRxMedsList();
  },

  cancelRxDraft() {
    this.state.rxDraft = null;
    this.state.step = 4;
    this.render();
  },

  commitRxDraft() {
    const s = this.state;
    if (!s.rxDraft) return;
    // Read tips from textarea
    const tipsEl = document.getElementById('qf-rx-tips');
    if (tipsEl) s.rxDraft.tips = tipsEl.value;
    // Save Rx
    snapshotForUndo(State.lang === 'en' ? 'Save Rx' : 'حفظ وصفة');
    const rx = {
      id: uid('rx_'),
      ptId: s.ptId,
      doctorId: State.user.id || State.user.staffId || 'owner',
      meds: s.rxDraft.meds.filter(m => m.name && m.name.trim()),
      tips: s.rxDraft.tips || '',
      notes: '',
      date: todayStr(),
      createdAt: Date.now(),
      planIds: s.savedPlanIds || []
    };
    DB.prescriptions.push(rx);
    Audit.log('create', 'prescription', rx.id, s.ptId, null, { medsCount: rx.meds.length }, '');
    dbSave();
    s.lastRxId = rx.id;
    s.pendingActions.rxDone = true;
    s.rxDraft = null;
    Toast.show(State.lang === 'en' ? '✓ Rx saved' : '✓ تم حفظ الوصفة', 'success');
    s.step = 4;
    this.render();
  },

  doPrint() {
    const s = this.state;
    if (!s.lastRxId) {
      Toast.show(State.lang === 'en' ? 'Save Rx first' : 'احفظ الوصفة أولاً', 'warn');
      return;
    }
    Audit.log('print', 'prescription', s.lastRxId, s.ptId);
    // Call existing printRx logic
    if (typeof App.printRx === 'function') {
      App.printRx(s.lastRxId);
    } else {
      Toast.show('Print not available', 'error');
      return;
    }
    s.pendingActions.printDone = true;
    setTimeout(() => this.render(), 200);
  },

  openPostAppt() {
    // Show inline appointment form within QF
    const s = this.state;
    s.apptDraft = s.apptDraft || {
      date: this._addDays(todayStr(), 7),
      time: '10:00',
      purpose: State.lang === 'en' ? 'Follow-up' : 'متابعة'
    };
    this._renderApptDraftPanel();
  },

  _addDays(dateStr, days) {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  },

  _renderApptDraftPanel() {
    const s = this.state;
    const body = document.getElementById('qf-body');
    const foot = document.getElementById('qf-foot');
    const d = s.apptDraft;
    body.innerHTML = `
      <div class="qf-section-title">
        <span class="lang-ar">📅 تثبيت موعد متابعة لـ ${esc(s.ptName)}</span>
        <span class="lang-en">📅 Book follow-up for ${esc(s.ptName)}</span>
      </div>
      <div class="qf-section-title">
        <span class="lang-ar">سريع</span><span class="lang-en">Quick</span>
      </div>
      <div class="qf-appt-quick-row">
        ${[
          { days: 2, ar: 'بعد يومين', en: '+2 days' },
          { days: 7, ar: 'بعد أسبوع', en: '+1 week' },
          { days: 14, ar: 'بعد أسبوعين', en: '+2 weeks' },
          { days: 30, ar: 'بعد شهر', en: '+1 month' },
          { days: 90, ar: 'بعد 3 شهور', en: '+3 months' },
        ].map(q => {
          const active = d.date === this._addDays(todayStr(), q.days);
          return `<button class="qf-appt-quick ${active ? 'active' : ''}" onclick="QF.setApptDays(${q.days})">${State.lang === 'en' ? q.en : q.ar}</button>`;
        }).join('')}
      </div>
      <div class="form-grid mt-3">
        <div class="field">
          <label><span class="lang-ar">التاريخ</span><span class="lang-en">Date</span></label>
          <input type="date" value="${esc(d.date)}" onchange="QF.setApptDate(this.value)">
        </div>
        <div class="field">
          <label><span class="lang-ar">الوقت</span><span class="lang-en">Time</span></label>
          <input type="time" value="${esc(d.time)}" oninput="QF.state.apptDraft.time = this.value; QF._refreshApptSlots()">
        </div>
        <div class="field span-2">
          <label><span class="lang-ar">الغرض</span><span class="lang-en">Purpose</span></label>
          <input type="text" value="${esc(d.purpose)}" oninput="QF.state.apptDraft.purpose = this.value">
        </div>
      </div>

      <div class="qf-section-title mt-3">
        <span class="lang-ar">🕐 ساعة متوفرة (نقرة سريعة)</span>
        <span class="lang-en">🕐 Available time (tap)</span>
      </div>
      <div class="qf-day-label muted">${esc(fmtDate(d.date))}</div>
      <div id="qf-appt-slots" class="qf-slot-grid">${this._renderApptSlots()}</div>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.cancelApptDraft()">
        <span class="btn-ar">← رجوع</span><span class="btn-en">← Back</span>
      </button>
      <button class="btn btn-primary btn-bilingual" onclick="QF.commitApptDraft()">
        <span class="btn-ar">📅 حفظ الموعد</span><span class="btn-en">📅 Book</span>
      </button>
    `;
  },

  setApptDays(days) {
    this.state.apptDraft.date = this._addDays(todayStr(), days);
    this._renderApptDraftPanel();
  },

  setApptDate(v) {
    if (!v) return;
    this.state.apptDraft.date = v;
    this._renderApptDraftPanel();
  },

  setApptTime(t) {
    this.state.apptDraft.time = t;
    this._renderApptDraftPanel();
  },

  // Clinic working-hours slots (09:00 → 21:00, every 30 min)
  _apptSlots() {
    const slots = [];
    for (let h = 9; h <= 21; h++) {
      slots.push(String(h).padStart(2, '0') + ':00');
      if (h !== 21) slots.push(String(h).padStart(2, '0') + ':30');
    }
    return slots;
  },

  _bookedTimes(dateStr, exceptId) {
    const set = new Set();
    DB.appointments.forEach(a => {
      if (a.date === dateStr && a.status !== 'cancelled' && a.id !== exceptId) set.add(a.time);
    });
    return set;
  },

  _renderApptSlots() {
    const d = this.state.apptDraft;
    if (!d) return '';
    const booked = this._bookedTimes(d.date);
    return this._apptSlots().map(t => {
      const isBooked = booked.has(t);
      const isSel = d.time === t;
      return `<button class="qf-slot ${isSel ? 'sel' : ''} ${isBooked ? 'booked' : ''}"
              ${isBooked ? 'disabled title="' + (State.lang === 'en' ? 'Booked' : 'محجوز') + '"' : `onclick="QF.setApptTime('${t}')"`}>${t}</button>`;
    }).join('');
  },

  _refreshApptSlots() {
    const el = document.getElementById('qf-appt-slots');
    if (el) el.innerHTML = this._renderApptSlots();
  },

  cancelApptDraft() {
    this.state.apptDraft = null;
    this.state.step = 4;
    this.render();
  },

  commitApptDraft() {
    const s = this.state;
    if (!s.apptDraft) return;
    snapshotForUndo(State.lang === 'en' ? 'Book appointment' : 'حجز موعد');
    const appt = {
      id: uid('appt_'),
      ptId: s.ptId,
      date: s.apptDraft.date,
      time: s.apptDraft.time,
      purpose: s.apptDraft.purpose,
      note: '',
      status: 'scheduled',
      createdAt: Date.now()
    };
    DB.appointments.push(appt);
    Audit.log('create', 'appointment', appt.id, s.ptId, null, { date: appt.date, time: appt.time });
    dbSave();
    s.lastApptId = appt.id;
    s.pendingActions.apptDone = true;
    s.apptDraft = null;
    Toast.show(State.lang === 'en' ? '✓ Appointment booked' : '✓ تم تثبيت الموعد', 'success');
    s.step = 4;
    this.render();
  },

  openPostWA() {
    // Show WA reminder draft
    const s = this.state;
    const pt = DB.patients.find(p => p.id === s.ptId);
    s.waDraft = s.waDraft || {
      content: State.lang === 'en'
        ? `Hello ${pt?.name || ''}, this is a reminder from ${DB.meta.clinicName || 'the clinic'} for your follow-up appointment.`
        : `السلام عليكم ${pt?.name || ''}، تذكير من ${DB.meta.clinicName || 'العيادة'} بخصوص موعد المتابعة.`,
      date: s.lastApptId ? (DB.appointments.find(a => a.id === s.lastApptId)?.date || this._addDays(todayStr(), 7)) : this._addDays(todayStr(), 1),
      sendNow: false
    };
    this._renderWADraftPanel();
  },

  _renderWADraftPanel() {
    const s = this.state;
    const pt = DB.patients.find(p => p.id === s.ptId);
    const phone = (pt && pt.phone) || '';
    const body = document.getElementById('qf-body');
    const foot = document.getElementById('qf-foot');
    const d = s.waDraft;
    body.innerHTML = `
      <div class="qf-section-title">
        <span class="lang-ar">📱 تذكير واتساب لـ ${esc(s.ptName)}</span>
        <span class="lang-en">📱 WhatsApp Reminder for ${esc(s.ptName)}</span>
      </div>
      ${!phone ? `
        <div class="qf-notice">
          <span class="lang-ar">⚠️ هذا المريض ليس له رقم هاتف. أضف الرقم من ملفه أولاً.</span>
          <span class="lang-en">⚠️ This patient has no phone. Add it from their file first.</span>
        </div>
      ` : `
        <div class="muted" style="font-size:12px">📞 ${esc(phone)}</div>
      `}

      <div class="qf-section-title">
        <span class="lang-ar">المحتوى</span><span class="lang-en">Content</span>
      </div>
      <textarea class="qf-note-input" rows="4" oninput="QF.state.waDraft.content = this.value">${esc(d.content)}</textarea>

      <div class="qf-section-title">
        <span class="lang-ar">متى يُرسل؟</span><span class="lang-en">When?</span>
      </div>
      <div class="qf-wa-when-row">
        <button class="qf-rem-chip ${d.sendNow ? 'active' : ''}" onclick="QF.setWASendNow(true)">
          <span class="lang-ar">🚀 أرسل الآن</span><span class="lang-en">🚀 Send now</span>
        </button>
        <button class="qf-rem-chip ${!d.sendNow ? 'active' : ''}" onclick="QF.setWASendNow(false)">
          <span class="lang-ar">⏰ في تاريخ محدد</span><span class="lang-en">⏰ On specific date</span>
        </button>
      </div>
      ${!d.sendNow ? `
        <div class="field mt-2">
          <label><span class="lang-ar">تاريخ الإرسال</span><span class="lang-en">Send date</span></label>
          <input type="date" value="${esc(d.date)}" oninput="QF.state.waDraft.date = this.value">
        </div>
      ` : ''}
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.cancelWADraft()">
        <span class="btn-ar">← رجوع</span><span class="btn-en">← Back</span>
      </button>
      <button class="btn btn-success btn-bilingual" onclick="QF.commitWADraft()" ${!phone ? 'disabled' : ''}>
        <span class="btn-ar">${d.sendNow ? '🚀 إرسال' : '⏰ جدولة'}</span>
        <span class="btn-en">${d.sendNow ? '🚀 Send' : '⏰ Schedule'}</span>
      </button>
    `;
  },

  setWASendNow(now) {
    this.state.waDraft.sendNow = now;
    this._renderWADraftPanel();
  },

  cancelWADraft() {
    this.state.waDraft = null;
    this.state.step = 4;
    this.render();
  },

  commitWADraft() {
    const s = this.state;
    if (!s.waDraft) return;
    const pt = DB.patients.find(p => p.id === s.ptId);
    if (!pt || !pt.phone) {
      Toast.show(State.lang === 'en' ? 'Patient phone required' : 'يحتاج رقم هاتف المريض', 'warn');
      return;
    }
    const phone = pt.phone.replace(/[^0-9]/g, '');
    if (s.waDraft.sendNow) {
      // Open wa.me link immediately
      const url = `https://wa.me/${phone}?text=${encodeURIComponent(s.waDraft.content)}`;
      window.open(url, '_blank');
      Audit.log('wa-send', 'patient', pt.id, pt.id, null, { phone, content: s.waDraft.content.slice(0, 100) });
    } else {
      // Schedule via Reminders
      const dueAt = new Date(s.waDraft.date + 'T09:00:00').getTime();
      Reminders.add(s.ptId, s.ptName,
        '📱 WA: ' + s.waDraft.content.slice(0, 80), dueAt, ['inApp', 'notif']);
      Audit.log('wa-schedule', 'patient', pt.id, pt.id, null, { dueDate: s.waDraft.date });
    }
    snapshotForUndo(State.lang === 'en' ? 'WA reminder' : 'تذكير واتساب');
    dbSave();
    s.pendingActions.waDone = true;
    s.waDraft = null;
    Toast.show(State.lang === 'en' ? '✓ Done' : '✓ تم', 'success');
    s.step = 4;
    this.render();
  },

  openStaffReminder() {
    const s = this.state;
    s.staffRemDraft = s.staffRemDraft || {
      task: State.lang === 'en' ? 'Follow up' : 'متابعة',
      hours: 48
    };
    this._renderStaffRemPanel();
  },

  _renderStaffRemPanel() {
    const s = this.state;
    const d = s.staffRemDraft;
    const body = document.getElementById('qf-body');
    const foot = document.getElementById('qf-foot');
    body.innerHTML = `
      <div class="qf-section-title">
        <span class="lang-ar">👨‍⚕️ تذكير للكادر — ${esc(s.ptName)}</span>
        <span class="lang-en">👨‍⚕️ Staff reminder — ${esc(s.ptName)}</span>
      </div>
      <div class="qf-section-title">
        <span class="lang-ar">المهمة</span><span class="lang-en">Task</span>
      </div>
      <textarea class="qf-note-input" rows="3"
                placeholder="${State.lang === 'en' ? 'e.g. Call lab about impression for tooth 26' : 'مثلاً: اتصل بالمختبر بخصوص طبعة سن 26'}"
                oninput="QF.state.staffRemDraft.task = this.value">${esc(d.task)}</textarea>
      <div class="qf-section-title">
        <span class="lang-ar">متى؟</span><span class="lang-en">When?</span>
      </div>
      <div class="qf-reminder-quick">
        <button class="qf-rem-chip ${d.hours === 1 ? 'active' : ''}" onclick="QF.setStaffRemHours(1)">${State.lang === 'en' ? '1h' : '1 س'}</button>
        <button class="qf-rem-chip ${d.hours === 4 ? 'active' : ''}" onclick="QF.setStaffRemHours(4)">${State.lang === 'en' ? '4h' : '4 س'}</button>
        <button class="qf-rem-chip ${d.hours === 24 ? 'active' : ''}" onclick="QF.setStaffRemHours(24)">24 ${State.lang === 'en' ? 'h' : 'س'}</button>
        <button class="qf-rem-chip ${d.hours === 48 ? 'active' : ''}" onclick="QF.setStaffRemHours(48)">48 ${State.lang === 'en' ? 'h' : 'س'}</button>
        <button class="qf-rem-chip ${d.hours === 72 ? 'active' : ''}" onclick="QF.setStaffRemHours(72)">72 ${State.lang === 'en' ? 'h' : 'س'}</button>
        <button class="qf-rem-chip ${d.hours === 168 ? 'active' : ''}" onclick="QF.setStaffRemHours(168)">${State.lang === 'en' ? '1w' : 'أسبوع'}</button>
      </div>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.cancelStaffRem()">
        <span class="btn-ar">← رجوع</span><span class="btn-en">← Back</span>
      </button>
      <button class="btn btn-primary btn-bilingual" onclick="QF.commitStaffRem()">
        <span class="btn-ar">💾 حفظ</span><span class="btn-en">💾 Save</span>
      </button>
    `;
  },

  setStaffRemHours(h) {
    this.state.staffRemDraft.hours = h;
    this._renderStaffRemPanel();
  },

  cancelStaffRem() {
    this.state.staffRemDraft = null;
    this.state.step = 4;
    this.render();
  },

  commitStaffRem() {
    const s = this.state;
    if (!s.staffRemDraft) return;
    const dueAt = Date.now() + s.staffRemDraft.hours * 3600 * 1000;
    Reminders.add(s.ptId, s.ptName, '👨‍⚕️ ' + s.staffRemDraft.task, dueAt, ['inApp', 'wa']);
    Audit.log('staff-reminder', 'reminder', '', s.ptId, null, { task: s.staffRemDraft.task, hours: s.staffRemDraft.hours });
    snapshotForUndo(State.lang === 'en' ? 'Staff reminder' : 'تذكير كادر');
    dbSave();
    s.staffRemDraft = null;
    Toast.show(State.lang === 'en' ? '✓ Staff reminder set' : '✓ تم تثبيت التذكير', 'success');
    s.step = 4;
    this.render();
  },

  openExtraNote() {
    const s = this.state;
    s.extraNoteDraft = '';
    const body = document.getElementById('qf-body');
    const foot = document.getElementById('qf-foot');
    body.innerHTML = `
      <div class="qf-section-title">
        <span class="lang-ar">📝 ملاحظة إضافية للسجل</span><span class="lang-en">📝 Additional note for the record</span>
      </div>
      <textarea class="qf-note-input" rows="6"
                placeholder="${State.lang === 'en' ? 'Any note…' : 'أي ملاحظة…'}"
                oninput="QF.state.extraNoteDraft = this.value"></textarea>
    `;
    foot.innerHTML = `
      <button class="btn btn-ghost btn-bilingual" onclick="QF.state.step=4; QF.render()">
        <span class="btn-ar">← رجوع</span><span class="btn-en">← Back</span>
      </button>
      <button class="btn btn-primary btn-bilingual" onclick="QF.commitExtraNote()">
        <span class="btn-ar">💾 حفظ</span><span class="btn-en">💾 Save</span>
      </button>
    `;
  },

  commitExtraNote() {
    const s = this.state;
    if (s.extraNoteDraft && s.extraNoteDraft.trim()) {
      // Save as a separate audit entry tied to this session
      Audit.log('add-note', 'session', s.savedPlanIds.join(','), s.ptId, null, null, s.extraNoteDraft.trim());
      // Also attach to first saved plan's notes
      const firstPlan = DB.plans.find(p => p.id === s.savedPlanIds[0]);
      if (firstPlan) {
        firstPlan.notes = ((firstPlan.notes || '') + '\n[' + todayStr() + '] ' + s.extraNoteDraft.trim()).trim();
      }
      snapshotForUndo(State.lang === 'en' ? 'Add note' : 'إضافة ملاحظة');
      dbSave();
      Toast.show(State.lang === 'en' ? '✓ Note added' : '✓ تم إضافة الملاحظة', 'success');
    }
    s.extraNoteDraft = null;
    s.step = 4;
    this.render();
  }
};

// ═══════════════════════════════════════════════════════════════
// FLOATING CALCULATOR + QURAN PLAYER (FAB)
// ═══════════════════════════════════════════════════════════════
const CalcQuran = {
  open: false,
  tab: 'calc',           // 'calc' | 'quran'
  expr: '',
  result: '',
  history: [],
  quran: {
    reciter: 'sudais',
    surah: 1,
    playing: false,
    audio: null
  },

  RECITERS: [
    { id: 'sudais',     name: 'عبد الرحمن السديس',      base: 'https://backup.qurango.net/Mishary' },
    { id: 'mishary',    name: 'مشاري العفاسي',           base: 'https://backup.qurango.net/Mishary' },
    { id: 'shuraim',    name: 'سعود الشريم',             base: 'https://backup.qurango.net/Shuraim' },
    { id: 'minshawi',   name: 'محمد صديق المنشاوي',      base: 'https://backup.qurango.net/Minshawi' },
    { id: 'husary',     name: 'محمود خليل الحصري',        base: 'https://backup.qurango.net/husary' },
    { id: 'abdulbaset', name: 'عبد الباسط عبد الصمد',    base: 'https://backup.qurango.net/AbdulBaset' },
    { id: 'ajmi',       name: 'أحمد بن علي العجمي',       base: 'https://backup.qurango.net/Ajamy' },
    { id: 'ghamdi',     name: 'سعد الغامدي',              base: 'https://backup.qurango.net/Ghamadi' },
    { id: 'maher',      name: 'ماهر المعيقلي',            base: 'https://backup.qurango.net/maher' },
    { id: 'shatry',     name: 'أبو بكر الشاطري',          base: 'https://backup.qurango.net/Shatri' },
    { id: 'huthaify',   name: 'علي الحذيفي',              base: 'https://backup.qurango.net/Hudhaify' },
    { id: 'bukhatir',   name: 'سالم بافلح',               base: 'https://backup.qurango.net/Bukhatir' },
    { id: 'banna',      name: 'محمود علي البنا',          base: 'https://backup.qurango.net/Banna' }
  ],

  SURAHS: [
    'الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس',
    'هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه',
    'الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم',
    'لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر',
    'فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق',
    'الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة',
    'الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج',
    'نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس',
    'التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد',
    'الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات',
    'القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر',
    'المسد','الإخلاص','الفلق','الناس'
  ],

  init() {
    // Restore saved preferences
    try {
      const saved = JSON.parse(localStorage.getItem('mukh_calcquran') || '{}');
      if (saved.reciter) this.quran.reciter = saved.reciter;
      if (saved.surah) this.quran.surah = saved.surah;
      if (Array.isArray(saved.history)) this.history = saved.history.slice(0, 20);
    } catch (e) {}
    this._injectFab();
  },

  _injectFab() {
    if (document.getElementById('cq-fab')) return;
    const fab = document.createElement('button');
    fab.id = 'cq-fab';
    fab.className = 'cq-fab';
    fab.title = 'الحاسبة والقرآن';
    fab.innerHTML = `<span class="cq-fab-icon">🧮</span>`;
    fab.onclick = () => this.toggle();
    document.body.appendChild(fab);

    const panel = document.createElement('div');
    panel.id = 'cq-panel';
    panel.className = 'cq-panel';
    panel.innerHTML = '<div class="cq-panel-inner"></div>';
    document.body.appendChild(panel);
  },

  toggle() {
    this.open = !this.open;
    const panel = document.getElementById('cq-panel');
    if (!panel) return;
    if (this.open) {
      panel.classList.add('show');
      this.render();
    } else {
      panel.classList.remove('show');
    }
  },

  close() {
    this.open = false;
    const panel = document.getElementById('cq-panel');
    if (panel) panel.classList.remove('show');
  },

  render() {
    const panel = document.querySelector('#cq-panel .cq-panel-inner');
    if (!panel) return;
    panel.innerHTML = `
      <div class="cq-head">
        <div class="cq-tabs">
          <button class="cq-tab ${this.tab === 'calc' ? 'active' : ''}" onclick="CalcQuran.setTab('calc')">🧮 حاسبة</button>
          <button class="cq-tab ${this.tab === 'quran' ? 'active' : ''}" onclick="CalcQuran.setTab('quran')">📖 القرآن</button>
        </div>
        <button class="cq-close" onclick="CalcQuran.close()">✕</button>
      </div>
      <div class="cq-body">
        ${this.tab === 'calc' ? this._renderCalc() : this._renderQuran()}
      </div>
    `;
  },

  setTab(t) {
    this.tab = t;
    this.render();
  },

  // ───────── CALCULATOR ─────────
  _renderCalc() {
    const buttons = [
      ['C', '⌫', '%', '÷'],
      ['7', '8', '9', '×'],
      ['4', '5', '6', '−'],
      ['1', '2', '3', '+'],
      ['00', '0', '.', '=']
    ];
    return `
      <div class="cq-calc-display">
        <div class="cq-calc-expr">${esc(this.expr) || '0'}</div>
        <div class="cq-calc-result">${this.result ? '= ' + esc(this.result) : ''}</div>
      </div>
      <div class="cq-calc-grid">
        ${buttons.flat().map(b => {
          const isOp = ['÷','×','−','+','='].includes(b);
          const isAct = ['C','⌫','%'].includes(b);
          const cls = isOp ? 'op' : (isAct ? 'act' : 'num');
          return `<button class="cq-calc-btn ${cls}" onclick="CalcQuran.press('${b}')">${b}</button>`;
        }).join('')}
      </div>
      ${this.history.length ? `
        <div class="cq-calc-history-title">آخر العمليات</div>
        <div class="cq-calc-history">
          ${this.history.slice(0, 5).map(h => `
            <button class="cq-calc-history-item" onclick="CalcQuran.useHistory('${esc(h.result)}')">
              <span class="cq-h-expr">${esc(h.expr)}</span>
              <span class="cq-h-result">= ${esc(h.result)}</span>
            </button>
          `).join('')}
        </div>
      ` : ''}
    `;
  },

  press(b) {
    if (b === 'C') { this.expr = ''; this.result = ''; }
    else if (b === '⌫') { this.expr = this.expr.slice(0, -1); }
    else if (b === '=') { this._evaluate(true); return; }
    else { this.expr += b; }
    this._evaluate(false);
    this.render();
  },

  _evaluate(commit) {
    if (!this.expr) { this.result = ''; return; }
    try {
      const safe = this.expr
        .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/%/g, '/100');
      if (!/^[0-9+\-*/.()\s]+$/.test(safe)) { this.result = ''; return; }
      // eslint-disable-next-line no-new-func
      const val = Function('"use strict";return (' + safe + ')')();
      if (typeof val !== 'number' || !isFinite(val)) { this.result = ''; return; }
      const formatted = Number(val).toLocaleString('ar-IQ', { maximumFractionDigits: 4 });
      this.result = formatted;
      if (commit) {
        this.history.unshift({ expr: this.expr, result: formatted });
        if (this.history.length > 20) this.history.pop();
        this._persist();
        this.expr = formatted.replace(/[^\d.-]/g, '');
        this.render();
      }
    } catch (e) {
      this.result = '';
    }
  },

  useHistory(val) {
    this.expr = String(val).replace(/[^\d.-]/g, '');
    this._evaluate(false);
    this.render();
  },

  // ───────── QURAN ─────────
  _renderQuran() {
    const reciter = this.RECITERS.find(r => r.id === this.quran.reciter) || this.RECITERS[0];
    const surahName = this.SURAHS[this.quran.surah - 1] || 'الفاتحة';
    const audioUrl = `${reciter.base}/${String(this.quran.surah).padStart(3, '0')}.mp3`;
    return `
      <div class="cq-quran-now">
        <div class="cq-quran-now-icon">📖</div>
        <div class="cq-quran-now-text">
          <div class="cq-quran-surah">سورة ${surahName}</div>
          <div class="cq-quran-reciter">${reciter.name}</div>
        </div>
      </div>
      <audio id="cq-audio" controls preload="none" src="${audioUrl}" style="width:100%;margin-top:8px"></audio>

      <div class="cq-quran-section-title">القارئ</div>
      <select class="cq-quran-select" onchange="CalcQuran.setReciter(this.value)">
        ${this.RECITERS.map(r => `
          <option value="${r.id}" ${r.id === this.quran.reciter ? 'selected' : ''}>${r.name}</option>
        `).join('')}
      </select>

      <div class="cq-quran-section-title">السورة (${this.quran.surah}/114)</div>
      <div class="cq-quran-surah-search">
        <input type="text" placeholder="🔍 ابحث عن سورة..." oninput="CalcQuran.filterSurahs(this.value)" />
      </div>
      <div class="cq-quran-surah-grid" id="cq-surah-grid">
        ${this.SURAHS.map((name, idx) => `
          <button class="cq-quran-surah-btn ${(idx + 1) === this.quran.surah ? 'active' : ''}"
                  data-name="${name}"
                  onclick="CalcQuran.setSurah(${idx + 1})">
            <span class="cq-quran-surah-num">${idx + 1}</span>
            <span>${name}</span>
          </button>
        `).join('')}
      </div>
    `;
  },

  setReciter(id) {
    this.quran.reciter = id;
    this._persist();
    this.render();
  },

  setSurah(n) {
    this.quran.surah = n;
    this._persist();
    this.render();
    // Auto-play
    setTimeout(() => {
      const audio = document.getElementById('cq-audio');
      if (audio) audio.play().catch(() => {});
    }, 100);
  },

  filterSurahs(q) {
    const grid = document.getElementById('cq-surah-grid');
    if (!grid) return;
    const ql = (q || '').trim();
    grid.querySelectorAll('.cq-quran-surah-btn').forEach(btn => {
      const name = btn.dataset.name || '';
      const numText = btn.querySelector('.cq-quran-surah-num')?.textContent || '';
      const match = !ql || name.includes(ql) || numText.includes(ql);
      btn.style.display = match ? '' : 'none';
    });
  },

  _persist() {
    try {
      localStorage.setItem('mukh_calcquran', JSON.stringify({
        reciter: this.quran.reciter,
        surah: this.quran.surah,
        history: this.history.slice(0, 20)
      }));
    } catch (e) {}
  }
};

window.CalcQuran = CalcQuran;

window.Voice = Voice;
window.Reminders = Reminders;
window.QF = QF;
window.PhotoEditor = PhotoEditor;
window.DesignGen = DesignGen;
window.App = App;
window.Toast = Toast;



// ─── BOOT ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  App.init();
  // Initialize floating calculator + Quran player (after App boots)
  setTimeout(() => {
    try { if (window.CalcQuran) CalcQuran.init(); }
    catch (e) { console.warn('CalcQuran init failed:', e); }
  }, 300);
});

// Global error handler
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
  if (window.Toast) Toast.show('Error: ' + (e.error?.message || 'unknown'), 'error');
});

// PWA service worker registration with update detection
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      // Listen for updates
      if (reg.waiting) showUpdateBanner(reg);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdateBanner(reg);
          }
        });
      });
      // Check for updates every 30 minutes
      setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    }).catch(err => console.warn('SW reg failed:', err));

    // Reload when a new SW takes control
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    // Open Tasks page when a push notification is clicked
    navigator.serviceWorker.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'OPEN_TASKS' && window.App && App.go) {
        try { App.go('tasks'); } catch (err) {}
      }
    });
  });

  function showUpdateBanner(reg) {
    if (document.getElementById('update-banner')) return;
    const bn = document.createElement('div');
    bn.id = 'update-banner';
    bn.className = 'update-banner';
    bn.innerHTML = `
      <span>🆕 نسخة محدّثة متوفرة — New version available</span>
      <button onclick="if(navigator.serviceWorker.controller){this.disabled=true;this.textContent='...';navigator.serviceWorker.getRegistration().then(r=>r&&r.waiting&&r.waiting.postMessage({type:'SKIP_WAITING'}))}">
        تحديث · Update
      </button>
    `;
    document.body.appendChild(bn);
  }
}
