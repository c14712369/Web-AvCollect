import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { upcomingMovies } from '@/lib/db/schema';
import { getConfig } from '@/lib/config';
import { extractMaker } from '@/lib/metadata';
import { asc, eq, sql, lt, gte, or } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });

    // 自動清理已過期的預售新片 (releaseDate < today)；下面的查詢本來就排除過期片，可同時進行
    const cleanupExpired = db
      .delete(upcomingMovies)
      .where(lt(upcomingMovies.releaseDate, today))
      .catch((cleanupErr) => {
        console.warn('[GET /api/upcoming] auto cleanup expired upcoming failed:', cleanupErr);
      });

    const [, , rows] = await Promise.all([
      cleanupExpired,
      getConfig(),
      db
        .select()
        .from(upcomingMovies)
        .where(
          or(
            gte(upcomingMovies.releaseDate, today),
            sql`${upcomingMovies.releaseDate} is null`
          )
        )
        .orderBy(
          sql`case when ${upcomingMovies.releaseDate} is null then 1 else 0 end`,
          asc(upcomingMovies.releaseDate)
        ),
    ]);
    const moviesWithMaker = rows.map((row) => ({
      ...row,
      maker: extractMaker(row.code),
    }));
    return NextResponse.json({ success: true, movies: moviesWithMaker });
  } catch (error) {
    console.error('[GET /api/upcoming]', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    if (!code) {
      return NextResponse.json(
        { success: false, error: 'Missing code' },
        { status: 400 }
      );
    }
    await db.delete(upcomingMovies).where(eq(upcomingMovies.code, code));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/upcoming]', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
