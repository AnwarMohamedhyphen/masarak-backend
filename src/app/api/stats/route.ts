import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const key = searchParams.get('key');

  if (key !== process.env.API_SECRET_KEY) {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
  }

  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );

  const { data, error } = await supabase
    .from('masarak_results')
    .select('country, age_range, education, recommended_path, recommended_path_2, question_count, session_duration_seconds, created_at');

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const rows = data || [];
  const total = rows.length;

  // توزيع البلدان
  const byCountry: Record<string, number> = {};
  rows.forEach(r => { if (r.country) byCountry[r.country] = (byCountry[r.country] || 0) + 1; });

  // توزيع المسارات
  const byPath: Record<string, number> = {};
  rows.forEach(r => {
    if (r.recommended_path) byPath[r.recommended_path] = (byPath[r.recommended_path] || 0) + 1;
    if (r.recommended_path_2) byPath[r.recommended_path_2] = (byPath[r.recommended_path_2] || 0) + 1;
  });

  // متوسطات
  const avgQuestions = total ? rows.reduce((s, r) => s + (r.question_count || 0), 0) / total : 0;
  const avgDuration = total ? rows.reduce((s, r) => s + (r.session_duration_seconds || 0), 0) / total : 0;

  // جلسات اليوم
  const today = new Date().toISOString().split('T')[0];
  const todayCount = rows.filter(r => r.created_at?.startsWith(today)).length;

  return NextResponse.json({
    total_sessions: total,
    today_sessions: todayCount,
    avg_questions: Math.round(avgQuestions),
    avg_duration_minutes: Math.round(avgDuration / 60),
    by_country: byCountry,
    by_path: byPath,
  });
}
