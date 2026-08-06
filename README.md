# 🗄️ مسارك Backend — دليل الإعداد الكامل

## 1. إنشاء قاعدة بيانات Supabase (مجاني)

1. اذهب إلى **supabase.com** → Create new project
2. اسم المشروع: `masarak-db`
3. اختر كلمة مرور قوية → Create project
4. انتظر دقيقتين حتى يُنشأ المشروع

## 2. إنشاء جدول البيانات

في Supabase Dashboard → **SQL Editor** → انسخ وشغّل هذا:

```sql
CREATE TABLE masarak_results (
  id                      BIGSERIAL PRIMARY KEY,
  session_id              TEXT UNIQUE,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  country                 TEXT,
  age_range               TEXT,
  education               TEXT,
  marital_status          TEXT,
  financial_status        TEXT,
  recommended_path        TEXT,
  recommended_path_2      TEXT,
  confidence_level        TEXT,
  full_report             TEXT,
  conversation_history    JSONB,
  question_count          INT DEFAULT 0,
  session_duration_seconds INT DEFAULT 0
);

-- فهرس للبحث السريع
CREATE INDEX idx_country ON masarak_results(country);
CREATE INDEX idx_path ON masarak_results(recommended_path);
CREATE INDEX idx_created ON masarak_results(created_at DESC);
```

## 3. الحصول على مفاتيح Supabase

Project Settings → API:
- **Project URL** → هذا SUPABASE_URL
- **service_role key** (Secret) → هذا SUPABASE_SERVICE_KEY

## 4. نشر Backend على Vercel

ارفع مجلد `masarak-backend` على Vercel (نفس طريقة مسارك).

أضف هذه Environment Variables:
```
SUPABASE_URL=https://xxxxxxxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
API_SECRET_KEY=اختر-كلمة-سر-طويلة-وصعبة-2026
MASARAK_FRONTEND_URL=https://رابط-مسارك.vercel.app
```

## 5. ربط مسارك بالـ Backend

في مشروع مسارك، أضف هذه Environment Variables:
```
NEXT_PUBLIC_BACKEND_URL=https://masarak-backend.vercel.app
NEXT_PUBLIC_BACKEND_KEY=نفس-API_SECRET_KEY-المستخدم-في-Backend
```

ثم أضف الكود من ملف `INTEGRATION_GUIDE.ts` في `MasarakApp.tsx`

## 6. تصدير البيانات

**CSV (يفتح في Excel مباشرة):**
```
https://masarak-backend.vercel.app/api/export?key=مفتاحك&format=csv
```

**JSON (للتدريب والتحليل):**
```
https://masarak-backend.vercel.app/api/export?key=مفتاحك&format=json
```

**لوحة التحكم:**
```
https://masarak-backend.vercel.app
```

## 7. هيكل البيانات المحفوظة

كل جلسة تحفظ:
- ✅ معلومات المستخدم (بلد، عمر، تعليم، حالة اجتماعية، وضع مادي)
- ✅ المسار/المسارات الموصى بها
- ✅ التقرير الكامل
- ✅ كامل نص المحادثة (للتدريب لاحقاً)
- ✅ عدد الأسئلة ومدة الجلسة
- ✅ التاريخ والوقت

---

© مسارك 2026 — أنور جعفر
