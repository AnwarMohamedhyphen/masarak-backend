import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const corsHeaders = {
  'Access-Control-Allow-Origin': process.env.MASARAK_FRONTEND_URL || '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  // CORS
  const origin = req.headers.get('origin') || '';
  const allowed = process.env.MASARAK_FRONTEND_URL || '';
  if (allowed && !origin.includes(allowed.replace('https://', ''))) {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
  }

  // Auth
  const auth = req.headers.get('authorization');
  if (auth !== `Bearer ${process.env.API_SECRET_KEY}`) {
    return NextResponse.json({ error: 'مفتاح غير صحيح' }, { status: 401 });
  }

  // Parse body
  let body: Record<string, unknown>;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 }); }

  const {
    session_id,
    country,
    age_range,
    education,
    marital_status,
    financial_status,
    recommended_path,
    recommended_path_2,
    confidence_level,
    full_report,
    conversation_history,
    question_count,
    session_duration_seconds,
  } = body;

  // Supabase
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );

  const { data, error } = await supabase
    .from('masarak_results')
    .insert([{
      session_id:               session_id || crypto.randomUUID(),
      created_at:               new Date().toISOString(),
      country:                  country || null,
      age_range:                age_range || null,
      education:                education || null,
      marital_status:           marital_status || null,
      financial_status:         financial_status || null,
      recommended_path:         recommended_path || null,
      recommended_path_2:       recommended_path_2 || null,
      confidence_level:         confidence_level || null,
      full_report:              full_report || null,
      conversation_history:     conversation_history || null,
      question_count:           question_count || 0,
      session_duration_seconds: session_duration_seconds || 0,
    }])
    .select();

  if (error) {
    console.error('Supabase error:', error);
    return NextResponse.json(
      { error: 'خطأ في حفظ البيانات', details: error.message },
      { status: 500, headers: corsHeaders }
    );
  }

  return NextResponse.json(
    { success: true, id: data?.[0]?.id },
    { status: 200, headers: corsHeaders }
  );
}
