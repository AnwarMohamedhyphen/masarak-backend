import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: NextRequest) {
  // Auth بمفتاح سري
  const { searchParams } = new URL(req.url);
  const key = searchParams.get('key');
  const format = searchParams.get('format') || 'csv'; // csv | json | excel

  if (key !== process.env.API_SECRET_KEY) {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
  }

  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );

  // جلب كل البيانات
  const { data, error } = await supabase
    .from('masarak_results')
    .select(`
      id, session_id, created_at,
      country, age_range, education,
      marital_status, financial_status,
      recommended_path, recommended_path_2,
      confidence_level, question_count,
      session_duration_seconds, full_report
    `)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = data || [];

  // ── JSON ──
  if (format === 'json') {
    return NextResponse.json(rows, {
      headers: {
        'Content-Disposition': `attachment; filename="masarak-data-${Date.now()}.json"`,
        'Content-Type': 'application/json',
      },
    });
  }

  // ── CSV / Excel ──
  const headers = [
    'ID', 'Session ID', 'التاريخ',
    'البلد', 'الفئة العمرية', 'التعليم',
    'الحالة الاجتماعية', 'الوضع المادي',
    'المسار الأول', 'المسار الثاني',
    'مستوى الثقة', 'عدد الأسئلة',
    'مدة الجلسة (ثانية)', 'ملخص التقرير',
  ];

  const csvRows = rows.map(r => [
    r.id,
    r.session_id,
    new Date(r.created_at).toLocaleString('ar-SA'),
    r.country || '',
    r.age_range || '',
    r.education || '',
    r.marital_status || '',
    r.financial_status || '',
    r.recommended_path || '',
    r.recommended_path_2 || '',
    r.confidence_level || '',
    r.question_count || 0,
    r.session_duration_seconds || 0,
    // ملخص أول 200 حرف من التقرير
    (r.full_report || '').replace(/\n/g, ' ').substring(0, 200),
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));

  const csv = [headers.join(','), ...csvRows].join('\n');
  const bom = '\uFEFF'; // BOM لدعم العربية في Excel

  return new NextResponse(bom + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="masarak-results-${Date.now()}.csv"`,
    },
  });
}
