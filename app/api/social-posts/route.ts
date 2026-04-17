// app/api/social-posts/route.ts
// API endpoint لجلب منشورات السوشيال ميديا من جوجل شيت

import { NextResponse } from 'next/server'
import { getSocialPosts } from '@/lib/sheets'

export const dynamic = 'force-dynamic'
export const revalidate = 300 // تحديث كل 5 دقائق

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50', 10)
    
    const posts = await getSocialPosts(Math.min(limit, 100))
    
    // تصفية: إرجاع فقط المنشورات المنشورة أو الجاهزة
    const filtered = posts
      .filter(p => p.status === 'published' || p.status === 'ready')
      .slice(0, 20)
    
    return NextResponse.json(filtered, {
      headers: {
        'Cache-Control': 's-maxage=300, stale-while-revalidate',
      },
    })
  } catch (error) {
    console.error('❌ Error in /api/social-posts:', error)
    return NextResponse.json([], { status: 200 })
  }
}