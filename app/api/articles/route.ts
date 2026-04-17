// app/api/articles/route.ts
// API endpoint لجلب مقالات ووردبريس من جوجل شيت

import { NextResponse } from 'next/server'
import { getArticles } from '@/lib/sheets'

export const dynamic = 'force-dynamic'
export const revalidate = 300

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50', 10)
    
    const articles = await getArticles(Math.min(limit, 100))
    
    // تصفية: إرجاع فقط المقالات المنشورة أو الجاهزة
    const filtered = articles
      .filter(a => a.status === 'published' || a.status === 'ready')
      .slice(0, 20)
    
    return NextResponse.json(filtered, {
      headers: {
        'Cache-Control': 's-maxage=300, stale-while-revalidate',
      },
    })
  } catch (error) {
    console.error('❌ Error in /api/articles:', error)
    return NextResponse.json([], { status: 200 })
  }
}