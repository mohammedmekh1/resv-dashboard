// app/api/leads/route.ts
// API endpoint لجلب العملاء الحقيقيين من جوجل شيت

import { NextResponse } from 'next/server'
import { getLeads } from '@/lib/sheets'

export const dynamic = 'force-dynamic'
export const revalidate = 60 // تحديث كل دقيقة

export async function GET(request: Request) {
  try {
    // جلب عدد العملاء من الباراميتر (افتراضي: 10)
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10', 10)
    
    const leads = await getLeads(Math.min(limit, 100)) // حد أقصى 100
    
    // تصفية: إرجاع فقط العملاء الجدد والـ HOT للتجربة الأولى
    const filtered = leads
      .filter(l => l.status === 'new' && l.category === 'HOT')
      .slice(0, 10)
    
    return NextResponse.json(filtered, {
      headers: {
        'Cache-Control': 's-maxage=60, stale-while-revalidate',
      },
    })
  } catch (error) {
    console.error('❌ Error in /api/leads:', error)
    // نعود بمصفوفة فارغة بدلاً من كسر التطبيق
    return NextResponse.json([], { status: 200 })
  }
}