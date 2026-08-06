// ═══════════════════════════════════════════════════════
// أضف هذا الكود في ملف MasarakApp.tsx
// في قسم HELPERS (بعد دالة generatePDF)
// ═══════════════════════════════════════════════════════

// رابط Backend المنفصل (غيّره بعد نشر masarak-backend)
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://masarak-backend.vercel.app';
const BACKEND_KEY = process.env.NEXT_PUBLIC_BACKEND_KEY || '';

// دالة استخراج المعلومات من المحادثة تلقائياً
function extractInfoFromHistory(history: Msg[]) {
  const text = history.map(m => m.content).join(' ');
  
  // استخراج البلد
  const countries = ['السودان','مصر','إثيوبيا','إريتريا','تشاد'];
  const country = countries.find(c => text.includes(c)) || 'غير محدد';

  // استخراج الفئة العمرية
  const ages = ['أقل من 18','18-24','25-34','35-44','45+'];
  const age_range = ages.find(a => text.includes(a)) || 'غير محدد';

  // استخراج التعليم
  const edu = ['ثانوي أو أقل','طالب جامعي','خريج جامعي','دراسات عليا'];
  const education = edu.find(e => text.includes(e)) || 'غير محدد';

  // استخراج الحالة الاجتماعية
  const marital = ['أعزب','متزوج وأعول أسرة','متزوج'];
  const marital_status = marital.find(m => text.includes(m)) || 'غير محدد';

  // استخراج الوضع المادي
  const financial = ['مستقر ومريح','مقبول ويكفي','محدود وأبحث عن تحسين'];
  const financial_status = financial.find(f => text.includes(f)) || 'غير محدد';

  return { country, age_range, education, marital_status, financial_status };
}

// دالة استخراج المسار من التقرير
function extractPathFromReport(report: string) {
  const paths = ['التقنية','التجارة','التصميم','التعليم','الخدمات','الصناعة','الفنون'];
  const found = paths.filter(p => report.includes(p));
  return {
    recommended_path: found[0] || 'غير محدد',
    recommended_path_2: found[1] || null,
  };
}

// الدالة الرئيسية — تُستدعى تلقائياً عند ظهور النتيجة
async function saveResultToBackend(
  report: string,
  history: Msg[],
  startTime: number
) {
  try {
    const info = extractInfoFromHistory(history);
    const paths = extractPathFromReport(report);
    const duration = Math.round((Date.now() - startTime) / 1000);

    await fetch(`${BACKEND_URL}/api/save-result`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BACKEND_KEY}`,
      },
      body: JSON.stringify({
        session_id: crypto.randomUUID(),
        ...info,
        ...paths,
        confidence_level: paths.recommended_path_2 ? 'medium' : 'high',
        full_report: report,
        conversation_history: history,
        question_count: history.filter(m => m.role === 'user').length,
        session_duration_seconds: duration,
      }),
    });
    console.log('✅ تم حفظ النتيجة في قاعدة البيانات');
  } catch (e) {
    console.error('⚠️ تعذّر حفظ النتيجة:', e);
    // لا نوقف التطبيق لو فشل الحفظ
  }
}

// ═══════════════════════════════════════════════════════
// في دالة AssessmentPage، أضف:
// 1. متغير وقت البداية:
//    const startTime = useRef(Date.now());
//
// 2. عند isFinal (حيث setFinalResult(clean)):
//    setFinalResult(clean);
//    setStage('results');
//    generatePDF(clean);                    // PDF تلقائي
//    saveResultToBackend(clean, fullH, startTime.current); // حفظ تلقائي
// ═══════════════════════════════════════════════════════
