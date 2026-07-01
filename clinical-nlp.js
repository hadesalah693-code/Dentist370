/* ============================================================
   CLINICAL NLP ENGINE — Mukhtasar Dental
   Arabic dental treatment extraction (offline-capable)
   Author: د. أحمد عبيد المحمدي · مؤسسة الإبداع الرقمي
   ============================================================
   
   Purpose: Extract structured clinical data from natural Arabic
   speech without server dependency. Falls back to Claude API
   proxy if available for ambiguous cases.
   
   Standards compliance:
   - ISO 3950 / FDI tooth numbering
   - WHO ICD-10 dental procedure mapping (subset)
   - HL7 FHIR-compatible output structure
   ============================================================ */

'use strict';

// ============================================================
// 1. TEXT NORMALIZATION
// ============================================================

const ClinicalNLP = (function () {

  // Arabic-Indic digits → Western digits
  const DIGIT_MAP = {
    '٠':'0','١':'1','٢':'2','٣':'3','٤':'4',
    '٥':'5','٦':'6','٧':'7','٨':'8','٩':'9',
    '۰':'0','۱':'1','۲':'2','۳':'3','۴':'4',
    '۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'
  };

  // Arabic word numbers (cardinal + ordinal, masc + fem)
  const WORD_NUMBERS = {
    'صفر':0,
    'واحد':1,'واحدة':1,'وحدة':1,'اول':1,'أول':1,'اولى':1,'أولى':1,'الاولى':1,'الأولى':1,
    'اثنين':2,'اثنان':2,'اثنتين':2,'اثنتان':2,'ثاني':2,'ثانية':2,'الثاني':2,'الثانية':2,'ثنين':2,
    'ثلاثة':3,'ثلاث':3,'ثالث':3,'ثالثة':3,'الثالث':3,'الثالثة':3,'تلاتة':3,'تلات':3,
    'اربعة':4,'أربعة':4,'اربع':4,'أربع':4,'رابع':4,'رابعة':4,'الرابع':4,'الرابعة':4,'اربع':4,
    'خمسة':5,'خمس':5,'خامس':5,'خامسة':5,'الخامس':5,'الخامسة':5,
    'ستة':6,'ست':6,'سادس':6,'سادسة':6,'السادس':6,'السادسة':6,
    'سبعة':7,'سبع':7,'سابع':7,'سابعة':7,'السابع':7,'السابعة':7,
    'ثمانية':8,'ثمان':8,'ثامن':8,'ثامنة':8,'الثامن':8,'الثامنة':8,
    'تسعة':9,'تسع':9,'تاسع':9,'تاسعة':9,'التاسع':9,'التاسعة':9,
    'عشرة':10,'عشر':10,'عاشر':10,'عاشرة':10,
    'حدعش':11,'احدعش':11,'احد عشر':11,
    'اثنعش':12,'اثنا عشر':12,
    'ثلاطعش':13,'ثلاثة عشر':13,
    'اربعطعش':14,'اربعة عشر':14,
    'خمسطعش':15,
    'ستطعش':16,
    'سبعطعش':17,
    'ثمنطعش':18,
    'عشرين':20,'ثلاثين':30,'اربعين':40,'خمسين':50,
    'ستين':60,'سبعين':70,'ثمانين':80,'تسعين':90,
    'مية':100,'مائة':100,'ميه':100
  };

  // Common Arabic diacritics + tatweel
  const DIACRITICS_RX = /[\u064B-\u0652\u0670\u0640]/g;

  function normalizeDigits(text) {
    return text.replace(/[٠-٩۰-۹]/g, ch => DIGIT_MAP[ch] || ch);
  }

  function normalizeLetters(text) {
    return text
      .replace(/[إأآا]/g, 'ا')   // unify alef
      .replace(/ى/g, 'ي')        // alef maksura → ya
      .replace(/ؤ/g, 'و')        // waw with hamza
      .replace(/ئ/g, 'ي')        // ya with hamza
      .replace(/ة/g, 'ه');       // ta marbuta → ha (loose match)
  }

  function stripDiacritics(text) {
    return text.replace(DIACRITICS_RX, '');
  }

  function normalize(text) {
    if (!text) return '';
    let t = String(text);
    t = stripDiacritics(t);
    t = normalizeDigits(t);
    t = t.toLowerCase();
    // collapse whitespace but preserve newlines
    t = t.replace(/[\u00A0\t ]+/g, ' ').trim();
    return t;
  }

  function normalizeLoose(text) {
    return normalizeLetters(normalize(text));
  }

  // Convert Arabic word numbers to digits in text
  function wordsToNumbers(text) {
    let t = ' ' + normalizeLoose(text) + ' ';
    // sort longest first to avoid partial matches
    const keys = Object.keys(WORD_NUMBERS).sort((a, b) => b.length - a.length);
    keys.forEach(word => {
      const wn = normalizeLoose(word);
      const rx = new RegExp(`(^|[^\\u0600-\\u06FF])${escapeRx(wn)}([^\\u0600-\\u06FF]|$)`, 'g');
      t = t.replace(rx, `$1${WORD_NUMBERS[word]}$2`);
    });
    return t.trim();
  }

  function escapeRx(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // ============================================================
  // 2. TOOTH EXTRACTOR (FDI numbering)
  // ============================================================
  // Valid FDI: 11-18, 21-28, 31-38, 41-48, 51-55, 61-65, 71-75, 81-85

  const VALID_FDI = new Set();
  [1,2,3,4,5,6,7,8].forEach(q => {
    for (let i = 1; i <= 8; i++) VALID_FDI.add(q * 10 + i);
    // primary (deciduous) 5-8 quadrants, 1-5 each
    if (q >= 5 && q <= 8) for (let i = 1; i <= 5; i++) VALID_FDI.add(q * 10 + i);
  });

  // Anatomical Arabic terms → tooth ranges (used when no FDI given)
  const ANATOMICAL_TERMS = {
    // canines
    'الناب': [13, 23, 33, 43], 'ناب': [13, 23, 33, 43],
    'الانياب': [13, 23, 33, 43], 'انياب': [13, 23, 33, 43],
    // incisors
    'الثنية': [11, 21, 31, 41], 'ثنية': [11, 21, 31, 41],
    'الثنايا': [11, 21, 31, 41, 12, 22, 32, 42],
    'القاطع': [11, 21, 31, 41], 'القواطع': [11, 21, 31, 41, 12, 22, 32, 42],
    // premolars (ضواحك)
    'الضاحك': [14, 15, 24, 25, 34, 35, 44, 45],
    'الضواحك': [14, 15, 24, 25, 34, 35, 44, 45],
    // molars (أرحاء / طواحن)
    'الرحى': [16, 17, 26, 27, 36, 37, 46, 47],
    'الارحاء': [16, 17, 26, 27, 36, 37, 46, 47],
    'الطاحونة': [16, 17, 26, 27, 36, 37, 46, 47],
    'الطواحن': [16, 17, 26, 27, 36, 37, 46, 47],
    // wisdom
    'العقل': [18, 28, 38, 48], 'ضرس العقل': [18, 28, 38, 48],
    'الحكمة': [18, 28, 38, 48]
  };

  function extractTooth(text) {
    const norm = normalizeLoose(text);
    const numericText = wordsToNumbers(text);

    // Strategy 1: Direct FDI mention like "السن رقم 36" or "سن ٣٦"
    const patterns = [
      /(?:سن|ضرس|رقم|تووث|tooth)\s*(?:رقم\s*)?(\d{2})/i,
      /(\d{2})\s*(?:tooth|ضرس|سن)/i,
      /(?:^|\s)(\d{2})(?:\s|$|[.,،؟])/  // standalone 2-digit
    ];

    const candidates = [];
    for (const rx of patterns) {
      const matches = numericText.matchAll(new RegExp(rx, 'g'));
      for (const m of matches) {
        const num = parseInt(m[1]);
        if (VALID_FDI.has(num)) {
          candidates.push({ tooth: num, confidence: 0.95, source: 'fdi-direct' });
        }
      }
    }

    if (candidates.length > 0) {
      return {
        value: candidates[0].tooth,
        all: [...new Set(candidates.map(c => c.tooth))],
        confidence: candidates[0].confidence,
        source: candidates[0].source
      };
    }

    // Strategy 2: Anatomical term + quadrant
    for (const term in ANATOMICAL_TERMS) {
      if (norm.includes(normalizeLoose(term))) {
        return {
          value: null,
          all: ANATOMICAL_TERMS[term],
          confidence: 0.45,
          source: 'anatomical',
          term: term,
          needsConfirmation: true
        };
      }
    }

    return { value: null, all: [], confidence: 0, source: 'none' };
  }

  // ============================================================
  // 3. PROCEDURE EXTRACTOR
  // ============================================================

  const PROCEDURES = [
    {
      id: 'rct',
      name: 'Root Canal Treatment (RCT)',
      nameAr: 'علاج عصب (حشو جذر)',
      icd: 'D3310-D3330',
      keywords: [
        'حشو جذر','حشوة جذر','حشو الجذر','جذر سن','سحب عصب','علاج عصب',
        'علاج العصب','معالجة عصب','معالجه عصب','rct','root canal','اندو','اندودنتك',
        'تنظيف قنوات','تنظيف القنوات','endo'
      ],
      avgPrice: 100000,
      multiSession: true,
      defaultSessions: 3
    },
    {
      id: 'filling-permanent',
      name: 'Permanent filling',
      nameAr: 'حشوة دائمية',
      icd: 'D2391-D2394',
      keywords: [
        'حشوة دائمية','حشو دائمي','حشو دايمي','حشوه دائميه','حشوة كومبوزيت','كومبوزيت',
        'composite','حشوة بيضاء','حشو ابيض','حشوة ابيض'
      ],
      avgPrice: 25000
    },
    {
      id: 'filling-temp',
      name: 'Temporary filling',
      nameAr: 'حشوة مؤقتة',
      icd: 'D2940',
      keywords: ['حشوة مؤقتة','حشو مؤقت','حشوة موقته','حشوه مؤقته','مؤقت','temporary']
    },
    {
      id: 'filling-amalgam',
      name: 'Amalgam filling',
      nameAr: 'حشوة املغم',
      icd: 'D2140-D2161',
      keywords: ['املغم','املقم','amalgam','حشوة فضة','حشو فضة','حشوة سوداء']
    },
    {
      id: 'cleaning',
      name: 'Scaling & Polishing',
      nameAr: 'تنظيف وتلميع',
      icd: 'D1110-D1330',
      keywords: ['تنظيف','تنضيف','سكيلر','scaling','polishing','تلميع','جرب الاسنان','جير','ازالة جير']
    },
    {
      id: 'extraction',
      name: 'Extraction',
      nameAr: 'خلع',
      icd: 'D7140-D7250',
      keywords: ['خلع','قلع','خلعت','قلعت','شلع','extraction','اقتلاع']
    },
    {
      id: 'extraction-surgical',
      name: 'Surgical extraction',
      nameAr: 'خلع جراحي',
      icd: 'D7210-D7250',
      keywords: ['خلع جراحي','شق لثة','flap','surgical extraction','خلع جراحه','جراحة خلع']
    },
    {
      id: 'crown',
      name: 'Crown (PFM/Zirconia)',
      nameAr: 'تلبيس (تاج)',
      icd: 'D2710-D2799',
      keywords: ['تلبيس','تلبيسه','تلبيسة','تاج','crown','زيركون','زيركونيا','pfm','بورسلين','بورسيلين']
    },
    {
      id: 'bridge',
      name: 'Fixed bridge',
      nameAr: 'جسر ثابت',
      icd: 'D6210-D6253',
      keywords: ['جسر','بريدج','bridge','جسر ثلاثي','جسر ثلاثيه']
    },
    {
      id: 'denture-full',
      name: 'Full denture',
      nameAr: 'طقم كامل',
      icd: 'D5110-D5120',
      keywords: ['طقم كامل','طقم اسنان','طقم','denture','بدلة كاملة','complete denture']
    },
    {
      id: 'denture-partial',
      name: 'Partial denture',
      nameAr: 'طقم جزئي',
      icd: 'D5211-D5286',
      keywords: ['طقم جزئي','partial denture','بدلة جزئية']
    },
    {
      id: 'implant',
      name: 'Dental implant',
      nameAr: 'زراعة',
      icd: 'D6010-D6199',
      keywords: ['زراعة','زرع','زرعة','implant','implants','زراعه','زرع سن','زرع اسنان']
    },
    {
      id: 'ortho',
      name: 'Orthodontic (braces)',
      nameAr: 'تقويم',
      icd: 'D8010-D8999',
      keywords: ['تقويم','براكتس','براكت','braces','aligners','اقواس','مقوم','تقويم اسنان']
    },
    {
      id: 'whitening',
      name: 'Teeth whitening',
      nameAr: 'تبييض',
      icd: 'D9972',
      keywords: ['تبييض','whitening','bleaching','تفتيح','تبييض اسنان']
    },
    {
      id: 'veneer',
      name: 'Veneer',
      nameAr: 'فينير',
      icd: 'D2962',
      keywords: ['فينير','veneer','veneers','عدسات','عدسة لاصقة','لومينير']
    },
    {
      id: 'pulpotomy',
      name: 'Pulpotomy',
      nameAr: 'بتر لب',
      icd: 'D3220',
      keywords: ['بتر لب','بتر اللب','pulpotomy','معالجة لب','بتر العصب']
    },
    {
      id: 'apicoectomy',
      name: 'Apicoectomy',
      nameAr: 'قطع ذروة',
      icd: 'D3410-D3426',
      keywords: ['قطع ذروة','قطع الذروة','apicoectomy','استئصال ذروة']
    },
    {
      id: 'gum-treatment',
      name: 'Gum / Periodontal treatment',
      nameAr: 'علاج لثة',
      icd: 'D4210-D4346',
      keywords: ['علاج لثة','معالجة لثة','periodontal','لثة','التهاب لثة','جراحة لثة','curettage']
    },
    {
      id: 'fluoride',
      name: 'Fluoride application',
      nameAr: 'فلورايد',
      icd: 'D1206-D1208',
      keywords: ['فلورايد','fluoride','فلوريد','تطبيق فلورايد']
    },
    {
      id: 'sealant',
      name: 'Pit & Fissure sealant',
      nameAr: 'سيلانت',
      icd: 'D1351',
      keywords: ['سيلانت','sealant','حماية اخاديد','مادة عازلة','pit fissure']
    },
    {
      id: 'xray',
      name: 'X-ray (Periapical / OPG)',
      nameAr: 'صورة شعاعية',
      icd: 'D0210-D0274',
      keywords: ['صورة','اشعة','x-ray','xray','بانوراما','opg','شعاعي','شعاعية','periapical','صور']
    },
    {
      id: 'consultation',
      name: 'Consultation / Examination',
      nameAr: 'استشارة وفحص',
      icd: 'D0120-D0150',
      keywords: ['استشارة','فحص','كشف','checkup','consultation','examination','مراجعة']
    },
    {
      id: 'post-core',
      name: 'Post & Core',
      nameAr: 'وتد وقلب',
      icd: 'D2950-D2954',
      keywords: ['وتد','بوست','post core','post and core','وتد ولب','بوست اند كور']
    }
  ];

  function extractProcedure(text) {
    const norm = normalizeLoose(text);
    const scores = [];

    PROCEDURES.forEach(proc => {
      let best = 0;
      let matchedKW = null;
      proc.keywords.forEach(kw => {
        const k = normalizeLoose(kw);
        if (norm.includes(k)) {
          // longer match = higher confidence
          const s = Math.min(0.98, 0.6 + (k.length / 50));
          if (s > best) { best = s; matchedKW = kw; }
        }
      });
      if (best > 0) scores.push({ proc, confidence: best, matched: matchedKW });
    });

    if (scores.length === 0) {
      return { value: null, id: null, confidence: 0, source: 'none' };
    }

    scores.sort((a, b) => b.confidence - a.confidence);
    const top = scores[0];

    return {
      value: top.proc.name,
      id: top.proc.id,
      nameAr: top.proc.nameAr,
      icd: top.proc.icd,
      avgPrice: top.proc.avgPrice || null,
      multiSession: !!top.proc.multiSession,
      defaultSessions: top.proc.defaultSessions || 1,
      matchedKeyword: top.matched,
      confidence: top.confidence,
      alternatives: scores.slice(1, 3).map(s => ({
        name: s.proc.name, id: s.proc.id, confidence: s.confidence
      })),
      source: 'keyword'
    };
  }

  // ============================================================
  // 4. PRICE EXTRACTOR
  // ============================================================

  function extractPrice(text) {
    const numericText = wordsToNumbers(text);
    const candidates = [];

    // Pattern: "X الف" / "X ألف" / "X k"
    // Note: \b doesn't work with Arabic, so we use explicit boundaries
    const thousandPatterns = [
      /(\d+(?:\.\d+)?)\s*(?:الف|ألف|الاف|آلاف|ثلاف|تلاف)/gi,
      /(\d+(?:\.\d+)?)\s*k(?:\s|$|\.|,|،)/gi,
      /(\d+)\s*كي(?:\s|$)/gi
    ];

    // Pattern: "X مليون" / "X مليون ونص" / "X m"
    const millionPatterns = [
      /(\d+(?:\.\d+)?)\s*مليون\s*(?:و\s*)?(?:نص|نصف|نصف)/gi,  // "1 مليون ونص" = 1.5M
      /(\d+(?:\.\d+)?)\s*مليون\s*(?:و\s*)?(?:ربع)/gi,            // "1 مليون وربع" = 1.25M
      /(\d+(?:\.\d+)?)\s*(?:مليون|مليونين|ملايين)/gi,
      /(\d+(?:\.\d+)?)\s*m(?:\s|$|\.|,|،)/gi
    ];

    // Pattern: raw number followed by IQD/د.ع/دينار
    const currencyPatterns = [
      /(\d{4,})\s*(?:د\.?\s*ع|دينار|دنانير|iqd|عراقي)/gi,
      /(\d{4,})(?:\s|$|[.,،؟])/g
    ];

    for (const rx of thousandPatterns) {
      const matches = [...numericText.matchAll(rx)];
      matches.forEach(m => {
        const val = parseFloat(m[1]) * 1000;
        candidates.push({
          value: val, confidence: 0.92, source: 'thousand-word', raw: m[0]
        });
      });
    }
    for (const rx of millionPatterns) {
      const matches = [...numericText.matchAll(rx)];
      matches.forEach(m => {
        let val = parseFloat(m[1]) * 1000000;
        // Detect "ونص" / "ونصف" / "وربع" suffix
        if (/ون[صف]/i.test(m[0])) val += 500000;
        else if (/ربع/i.test(m[0])) val += 250000;
        candidates.push({
          value: val, confidence: 0.92, source: 'million-word', raw: m[0]
        });
      });
    }

    // Only fall to raw numbers if no labeled match
    if (candidates.length === 0) {
      for (const rx of currencyPatterns) {
        const matches = [...numericText.matchAll(rx)];
        matches.forEach(m => {
          const val = parseInt(m[1]);
          if (val >= 1000 && val <= 10000000) {
            candidates.push({
              value: val, confidence: 0.65, source: 'raw-number', raw: m[0]
            });
          }
        });
      }
    }

    if (candidates.length === 0) {
      return { value: null, confidence: 0, source: 'none' };
    }

    // Detect "per session" hint
    const perSessionRX = /(?:لكل\s*جلسة|للجلسة|per\s*session|\/جلسة|الجلسة\s*ب)/i;
    const isPerSession = perSessionRX.test(numericText);

    const top = candidates.sort((a, b) => b.confidence - a.confidence)[0];

    return {
      value: top.value,
      pricePerSession: isPerSession ? top.value : null,
      isPerSession,
      all: candidates.map(c => c.value),
      confidence: top.confidence,
      source: top.source,
      raw: top.raw
    };
  }

  // ============================================================
  // 5. SESSION COUNT EXTRACTOR
  // ============================================================

  function extractSessions(text) {
    const t = wordsToNumbers(text);

    // IMPORTANT: First, mask out tooth numbers so they're not counted as sessions
    // Remove patterns like "السن 36" / "سن رقم 14" before running session regex
    const masked = t.replace(/(?:سن|ضرس|tooth)\s*(?:رقم\s*)?\d{2}/gi, '___')
                    .replace(/\d{2}\s*(?:tooth|ضرس|سن)/gi, '___');

    // "X جلسات من Y" or "جلسة X من Y"
    let current = null, total = null, confidence = 0;

    // try "current of total" patterns first
    let m = masked.match(/جلسة\s*(\d+)\s*من\s*(\d+)/i);
    if (m) { current = parseInt(m[1]); total = parseInt(m[2]); confidence = 0.95; }
    else {
      m = masked.match(/(\d+)\s*من\s*(\d+)\s*جلسات/i);
      if (m) { current = parseInt(m[1]); total = parseInt(m[2]); confidence = 0.92; }
    }

    // total only — look for "من X جلسات" or "X جلسات"
    if (total === null) {
      m = masked.match(/من\s*(\d+)\s*جلسات/i);
      if (m) { total = parseInt(m[1]); confidence = 0.85; }
      else {
        m = masked.match(/(\d+)\s*جلسات/i);
        if (m) { total = parseInt(m[1]); confidence = 0.78; }
      }
    }

    // ordinal first/second session
    if (current === null) {
      if (/جلسة\s*(اولى|أولى|الاولى|الأولى|1|واحدة)/i.test(masked)) { current = 1; confidence = Math.max(confidence, 0.85); }
      else if (/جلسة\s*(ثانية|2)/i.test(masked)) { current = 2; confidence = Math.max(confidence, 0.85); }
      else if (/جلسة\s*(ثالثة|3)/i.test(masked)) { current = 3; confidence = Math.max(confidence, 0.85); }
      else if (/جلسة\s*(رابعة|4)/i.test(masked)) { current = 4; confidence = Math.max(confidence, 0.85); }
    }

    // Sanity check: session count must be reasonable
    if (total !== null && (total < 1 || total > 30)) {
      total = null; confidence = 0;
    }
    if (current !== null && total !== null && current > total) {
      // swap if obviously wrong
      [current, total] = [total, current];
    }

    if (current === null && total === null) {
      return { current: null, total: null, confidence: 0, source: 'none', display: null };
    }

    return {
      current: current,
      total: total,
      confidence,
      display: (current && total) ? `${current} of ${total}` :
               (total ? `1 of ${total}` : (current ? `Session ${current}` : null)),
      source: 'pattern'
    };
  }

  // ============================================================
  // 6. STATUS EXTRACTOR
  // ============================================================

  const STATUS_RULES = [
    {
      id: 'completed',
      label: 'Completed today',
      labelAr: 'منجز اليوم',
      patterns: [
        /(?:سوينا|اكملنا|انجزنا|انتهينا|خلصنا|انهينا|عملنا|نجزنا|completed|done|انتهت)/i,
        /(?:تم|اتمت|اكتمل|انتهى)/i
      ],
      confidence: 0.88
    },
    {
      id: 'planned',
      label: 'Planned only',
      labelAr: 'خطة فقط',
      patterns: [
        /(?:خطه|خطة|plan|planning|مقرر|سنعمل|راح نسوي|بنسوي|بنشتغل|لاحقا|بعدين)/i,
        /(?:مخطط|مجدول|scheduled)/i
      ],
      confidence: 0.82
    },
    {
      id: 'continued',
      label: 'Continuing from plan',
      labelAr: 'إكمال من خطة',
      patterns: [
        /(?:متابعه|متابعة|اكمال|نكمل|اكملنا اللي|متابع|continuing|follow-?up|من سابق)/i,
        /(?:كنا قد|سابقا|كنا)/i
      ],
      confidence: 0.78
    }
  ];

  function extractStatus(text) {
    const norm = normalizeLoose(text);

    for (const rule of STATUS_RULES) {
      for (const pat of rule.patterns) {
        if (pat.test(norm)) {
          return {
            value: rule.id,
            label: rule.label,
            labelAr: rule.labelAr,
            confidence: rule.confidence,
            source: 'pattern'
          };
        }
      }
    }

    // Default: if "اليوم" or "today" mentioned, likely completed
    if (/اليوم|today/i.test(norm)) {
      return {
        value: 'completed',
        label: 'Completed today',
        labelAr: 'منجز اليوم',
        confidence: 0.72,
        source: 'inferred-today'
      };
    }

    return {
      value: 'completed', // safe default
      label: 'Completed today',
      labelAr: 'منجز اليوم',
      confidence: 0.4,
      source: 'default'
    };
  }

  // ============================================================
  // 7. NOTE EXTRACTOR (verbatim clinical observation)
  // ============================================================

  function extractNote(text) {
    // Patterns like "ثبت ملاحظة أن X" / "لاحظت X" / "المريض X"
    const patterns = [
      /(?:ثبت|سجل|اكتب|اكتبي)\s*(?:ملاحظ[هة])?\s*(?:ان|أن|انه)?\s*(.+?)(?:[.،]|$)/i,
      /(?:لاحظت|لاحظنا|نلاحظ)\s*(?:ان|أن)?\s*(.+?)(?:[.،]|$)/i,
      /(?:المريض|الطفل|الطفله)\s+(خواف|قلقان|متعاون|غير متعاون|متذمر|يتالم|يتذمر|.+?)(?:[.،]|$)/i,
      /(?:ملاحظ[هة])\s*:?\s*(.+?)(?:[.،]|$)/i
    ];

    for (const rx of patterns) {
      const m = text.match(rx);
      if (m && m[1]) {
        const note = m[1].trim();
        if (note.length > 2 && note.length < 200) {
          return { value: note, confidence: 0.78, source: 'pattern' };
        }
      }
    }

    return { value: '', confidence: 0, source: 'none' };
  }

  // ============================================================
  // 8. MASTER EXTRACTOR
  // ============================================================

  function extract(text) {
    const startedAt = Date.now();
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return {
        ok: false,
        error: 'Empty input',
        transcript: '',
        confidence: { overall: 0, level: 'low', breakdown: {
          procedure: 0, tooth: 0, price: 0, sessions: 0, status: 0, note: 0
        }},
        fields: {
          procedure: { value: null, id: null, confidence: 0, source: 'none' },
          tooth:     { value: null, all: [], confidence: 0, source: 'none' },
          sessions:  { current: null, total: null, confidence: 0, display: null, source: 'none' },
          price:     { value: null, pricePerSession: null, isPerSession: false, confidence: 0, source: 'none' },
          totalPlan: null,
          status:    { value: 'completed', label: 'Completed today', labelAr: 'منجز اليوم', confidence: 0, source: 'default' },
          note:      { value: '', confidence: 0, source: 'none' }
        },
        fhirPreview: { resourceType: 'Procedure', status: 'unknown' }
      };
    }

    const cleaned = text.trim();

    const tooth = extractTooth(cleaned);
    const procedure = extractProcedure(cleaned);
    const price = extractPrice(cleaned);
    const sessions = extractSessions(cleaned);
    const status = extractStatus(cleaned);
    const note = extractNote(cleaned);

    // Auto-fill missing pricePerSession with total/sessions
    if (price.value && sessions.total && !price.isPerSession) {
      price.pricePerSession = Math.round(price.value / sessions.total);
    }

    // Compute total plan
    let totalPlan = null;
    if (price.pricePerSession && sessions.total) {
      totalPlan = price.pricePerSession * sessions.total;
    } else if (price.value && !sessions.total) {
      totalPlan = price.value;
    }

    // Overall confidence (weighted)
    const weights = { procedure: 0.30, tooth: 0.25, price: 0.20, sessions: 0.10, status: 0.10, note: 0.05 };
    const overallScore =
      procedure.confidence * weights.procedure +
      tooth.confidence    * weights.tooth +
      price.confidence    * weights.price +
      sessions.confidence * weights.sessions +
      status.confidence   * weights.status +
      note.confidence     * weights.note;

    const overallPct = Math.round(overallScore * 100);
    const elapsedMs = Date.now() - startedAt;

    return {
      ok: true,
      transcript: cleaned,
      processedAt: new Date().toISOString(),
      elapsedMs,
      fields: {
        procedure,
        tooth,
        sessions,
        price,
        totalPlan,
        status,
        note
      },
      confidence: {
        overall: overallPct,
        level: overallPct >= 80 ? 'high' : overallPct >= 60 ? 'medium' : 'low',
        breakdown: {
          procedure: Math.round(procedure.confidence * 100),
          tooth:     Math.round(tooth.confidence * 100),
          price:     Math.round(price.confidence * 100),
          sessions:  Math.round(sessions.confidence * 100),
          status:    Math.round(status.confidence * 100),
          note:      Math.round(note.confidence * 100)
        }
      },
      // FHIR-compatible payload (Procedure resource)
      fhirPreview: {
        resourceType: 'Procedure',
        status: status.value === 'completed' ? 'completed' :
                status.value === 'planned' ? 'preparation' : 'in-progress',
        code: procedure.icd ? {
          coding: [{ system: 'http://www.ada.org/cdt', code: procedure.icd, display: procedure.value }]
        } : null,
        bodySite: tooth.value ? {
          coding: [{ system: 'http://snomed.info/sct', display: `Tooth ${tooth.value} (FDI)` }],
          text: `Tooth ${tooth.value}`
        } : null,
        performedDateTime: new Date().toISOString().slice(0, 10),
        note: note.value ? [{ text: note.value }] : []
      }
    };
  }

  // ============================================================
  // 9. CLAUDE API PROXY (optional remote enhancement)
  // ============================================================

  async function callClaudeProxy(transcript, opts = {}) {
    const proxyUrl = localStorage.getItem('mokh2_proxy_url') || opts.proxyUrl;
    if (!proxyUrl) {
      return { ok: false, error: 'No proxy configured', useLocal: true };
    }

    const systemPrompt = `You are a clinical dental NLP assistant. Extract structured treatment data from Arabic dental records. Return ONLY valid JSON, no markdown.

Output shape:
{
  "procedure": {"id": string, "name": string, "icd": string|null, "confidence": 0-1},
  "tooth": {"fdi": number|null, "confidence": 0-1},
  "sessions": {"current": number|null, "total": number|null, "confidence": 0-1},
  "price": {"perSession": number|null, "total": number|null, "currency": "IQD", "confidence": 0-1},
  "status": {"value": "completed"|"planned"|"continued", "confidence": 0-1},
  "note": {"text": string, "confidence": 0-1},
  "overallConfidence": 0-1
}

Valid procedure IDs: ${PROCEDURES.map(p => p.id).join(', ')}
Use FDI tooth numbering (11-48 permanent, 51-85 deciduous).`;

    try {
      const ctrl = new AbortController();
      const timeoutId = setTimeout(() => ctrl.abort(), 15000);

      const res = await fetch(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1024,
          system: systemPrompt,
          messages: [{ role: 'user', content: transcript }]
        }),
        signal: ctrl.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const textBlock = data.content?.find(c => c.type === 'text')?.text || '';
      const cleaned = textBlock.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      return { ok: true, source: 'claude-proxy', data: parsed };
    } catch (err) {
      return { ok: false, error: err.message, useLocal: true };
    }
  }

  // ============================================================
  // 10. HYBRID EXTRACTION (local + remote fallback)
  // ============================================================

  async function extractHybrid(text, opts = {}) {
    const localResult = extract(text);
    const useProxy = opts.useProxy !== false && localStorage.getItem('mokh2_proxy_url');

    // If local confidence is high, skip remote (saves cost + latency)
    if (localResult.confidence.overall >= 85 || !useProxy) {
      return { ...localResult, engine: 'local' };
    }

    // Otherwise try remote enhancement
    const remote = await callClaudeProxy(text, opts);
    if (remote.ok && remote.data) {
      // Merge: prefer remote where local was uncertain
      return mergeResults(localResult, remote.data, text);
    }

    return { ...localResult, engine: 'local', proxyError: remote.error };
  }

  function mergeResults(local, remote, transcript) {
    // Convert remote schema → local schema for unified UI
    const m = { ...local, engine: 'hybrid' };
    if (remote.procedure?.confidence > local.fields.procedure.confidence) {
      m.fields.procedure = {
        ...m.fields.procedure,
        value: remote.procedure.name,
        id: remote.procedure.id,
        icd: remote.procedure.icd,
        confidence: remote.procedure.confidence,
        source: 'claude-proxy'
      };
    }
    if (remote.tooth?.fdi && remote.tooth.confidence > local.fields.tooth.confidence) {
      m.fields.tooth = {
        value: remote.tooth.fdi,
        all: [remote.tooth.fdi],
        confidence: remote.tooth.confidence,
        source: 'claude-proxy'
      };
    }
    if (remote.price && remote.price.confidence > local.fields.price.confidence) {
      m.fields.price = {
        value: remote.price.total || remote.price.perSession,
        pricePerSession: remote.price.perSession,
        isPerSession: !!remote.price.perSession,
        all: [remote.price.total, remote.price.perSession].filter(Boolean),
        confidence: remote.price.confidence,
        source: 'claude-proxy'
      };
    }
    if (remote.overallConfidence) {
      m.confidence.overall = Math.round(remote.overallConfidence * 100);
      m.confidence.level = m.confidence.overall >= 80 ? 'high' :
                           m.confidence.overall >= 60 ? 'medium' : 'low';
    }
    return m;
  }

  // ============================================================
  // 11. AUDIT LOG (LocalStorage, last 50 entries)
  // ============================================================

  const AUDIT_KEY = 'mokh2_audit_log';
  const AUDIT_MAX = 50;

  function logEntry(entry) {
    try {
      const log = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
      log.unshift({
        ts: new Date().toISOString(),
        transcript: entry.transcript,
        confidence: entry.confidence?.overall,
        engine: entry.engine || 'local',
        fields: entry.fields ? {
          procedure: entry.fields.procedure?.value,
          tooth: entry.fields.tooth?.value,
          price: entry.fields.price?.value,
          status: entry.fields.status?.value
        } : null
      });
      if (log.length > AUDIT_MAX) log.length = AUDIT_MAX;
      localStorage.setItem(AUDIT_KEY, JSON.stringify(log));
    } catch (e) { /* ignore quota errors */ }
  }

  function getAuditLog() {
    try { return JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]'); }
    catch { return []; }
  }

  function clearAuditLog() {
    localStorage.removeItem(AUDIT_KEY);
  }

  // ============================================================
  // PUBLIC API
  // ============================================================

  return {
    // Main extraction
    extract,
    extractHybrid,

    // Individual extractors (testable)
    extractTooth,
    extractProcedure,
    extractPrice,
    extractSessions,
    extractStatus,
    extractNote,

    // Utilities
    normalize,
    normalizeLoose,
    wordsToNumbers,

    // Proxy
    callClaudeProxy,

    // Audit
    logEntry,
    getAuditLog,
    clearAuditLog,

    // Constants (read-only access)
    get PROCEDURES() { return PROCEDURES.slice(); },
    get VALID_FDI() { return new Set(VALID_FDI); },

    version: '1.0.0'
  };
})();

// Make available globally for the app
if (typeof window !== 'undefined') window.ClinicalNLP = ClinicalNLP;
if (typeof module !== 'undefined' && module.exports) module.exports = ClinicalNLP;
