'use client';
import { useState, useEffect } from 'react';

const T = {
  bg:'#f8fafc', card:'#fff', border:'#e2e8f0',
  primary:'#3b82f6', text:'#0f172a', muted:'#64748b',
  green:'#10b981', red:'#ef4444', shadow:'0 1px 3px rgba(0,0,0,0.08)',
};

export default function Dashboard() {
  const [key, setKey] = useState('');
  const [authed, setAuthed] = useState(false);
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const login = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch(`/api/stats?key=${key}`);
      if (!res.ok) { setError('مفتاح خاطئ'); setLoading(false); return; }
      const data = await res.json();
      setStats(data); setAuthed(true);
    } catch { setError('خطأ في الاتصال'); }
    setLoading(false);
  };

  const exportCSV = () => window.open(`/api/export?key=${key}&format=csv`,'_blank');
  const exportJSON = () => window.open(`/api/export?key=${key}&format=json`,'_blank');

  const S = (label: string, value: unknown, color = T.primary) => (
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:'20px 24px',boxShadow:T.shadow}}>
      <div style={{color:T.muted,fontSize:13,fontWeight:600,marginBottom:8}}>{label}</div>
      <div style={{color,fontSize:28,fontWeight:900}}>{String(value)}</div>
    </div>
  );

  if (!authed) return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:T.bg}}>
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:20,padding:'40px 36px',width:360,boxShadow:'0 10px 30px rgba(0,0,0,0.1)',textAlign:'center'}}>
        <div style={{fontSize:40,marginBottom:16}}>🧭</div>
        <h1 style={{color:T.text,fontSize:22,fontWeight:900,marginBottom:6}}>لوحة تحكم مسارك</h1>
        <p style={{color:T.muted,fontSize:13,marginBottom:24}}>أدخل مفتاح الوصول للمتابعة</p>
        <input value={key} onChange={e=>setKey(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&login()}
          type="password" placeholder="API_SECRET_KEY"
          style={{width:'100%',border:`1.5px solid ${T.border}`,borderRadius:12,padding:'12px 14px',fontSize:14,fontFamily:'Cairo,sans-serif',color:T.text,background:T.bg,outline:'none',marginBottom:12,boxSizing:'border-box'}}
        />
        {error && <div style={{color:T.red,fontSize:13,marginBottom:12}}>{error}</div>}
        <button onClick={login} disabled={!key||loading} style={{width:'100%',background:T.primary,border:'none',borderRadius:50,padding:'13px',color:'#fff',fontSize:15,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif'}}>
          {loading ? 'جارٍ الدخول...' : 'دخول ←'}
        </button>
      </div>
    </div>
  );

  const byCountry = (stats?.by_country || {}) as Record<string,number>;
  const byPath    = (stats?.by_path    || {}) as Record<string,number>;

  return (
    <div style={{minHeight:'100vh',background:T.bg,padding:'32px 24px'}}>
      <div style={{maxWidth:1000,margin:'0 auto'}}>

        {/* Header */}
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:32,flexWrap:'wrap',gap:12}}>
          <div>
            <h1 style={{color:T.text,fontSize:26,fontWeight:900,margin:0}}>🧭 لوحة تحكم مسارك</h1>
            <p style={{color:T.muted,fontSize:13,margin:'4px 0 0'}}>بيانات حية من قاعدة Supabase</p>
          </div>
          <div style={{display:'flex',gap:10}}>
            <button onClick={exportCSV} style={{background:T.green,border:'none',borderRadius:12,padding:'10px 18px',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif'}}>
              ⬇️ تصدير CSV
            </button>
            <button onClick={exportJSON} style={{background:T.primary,border:'none',borderRadius:12,padding:'10px 18px',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif'}}>
              ⬇️ تصدير JSON
            </button>
            <button onClick={()=>setAuthed(false)} style={{background:'transparent',border:`1px solid ${T.border}`,borderRadius:12,padding:'10px 18px',color:T.muted,fontSize:13,cursor:'pointer',fontFamily:'Cairo,sans-serif'}}>
              خروج
            </button>
          </div>
        </div>

        {/* Stats cards */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:16,marginBottom:28}}>
          {S('إجمالي الجلسات', stats?.total_sessions, T.primary)}
          {S('جلسات اليوم', stats?.today_sessions, T.green)}
          {S('متوسط الأسئلة', stats?.avg_questions, T.text)}
          {S('متوسط المدة (دقائق)', stats?.avg_duration_minutes, T.muted)}
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:28}}>

          {/* By Country */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:'22px',boxShadow:T.shadow}}>
            <h3 style={{color:T.text,fontWeight:900,fontSize:15,marginBottom:16}}>🌍 توزيع البلدان</h3>
            {Object.entries(byCountry).sort((a,b)=>b[1]-a[1]).map(([country,count])=>(
              <div key={country} style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                <span style={{color:T.text,fontSize:13,fontWeight:600}}>{country}</span>
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <div style={{width:80,height:6,borderRadius:3,background:'#e2e8f0',overflow:'hidden'}}>
                    <div style={{width:`${((count as number)/((stats?.total_sessions as number)||1))*100}%`,height:'100%',background:T.primary,borderRadius:3}}/>
                  </div>
                  <span style={{color:T.muted,fontSize:12,fontWeight:700,minWidth:20}}>{count as number}</span>
                </div>
              </div>
            ))}
            {Object.keys(byCountry).length===0&&<p style={{color:T.muted,fontSize:13}}>لا بيانات بعد</p>}
          </div>

          {/* By Path */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:'22px',boxShadow:T.shadow}}>
            <h3 style={{color:T.text,fontWeight:900,fontSize:15,marginBottom:16}}>🎯 توزيع المسارات</h3>
            {Object.entries(byPath).sort((a,b)=>b[1]-a[1]).map(([path,count])=>(
              <div key={path} style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                <span style={{color:T.text,fontSize:13,fontWeight:600}}>{path}</span>
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <div style={{width:80,height:6,borderRadius:3,background:'#e2e8f0',overflow:'hidden'}}>
                    <div style={{width:`${((count as number)/((stats?.total_sessions as number)||1))*100}%`,height:'100%',background:T.green,borderRadius:3}}/>
                  </div>
                  <span style={{color:T.muted,fontSize:12,fontWeight:700,minWidth:20}}>{count as number}</span>
                </div>
              </div>
            ))}
            {Object.keys(byPath).length===0&&<p style={{color:T.muted,fontSize:13}}>لا بيانات بعد</p>}
          </div>
        </div>

        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:'20px',boxShadow:T.shadow,textAlign:'center'}}>
          <p style={{color:T.muted,fontSize:13,margin:0}}>
            💡 لتحميل بيانات التدريب الكاملة (مع المحادثات) استخدم <strong>تصدير JSON</strong> —
            تحتوي على كامل نص كل محادثة لتدريب نموذج مسارك المستقبلي.
          </p>
        </div>
      </div>
    </div>
  );
}
