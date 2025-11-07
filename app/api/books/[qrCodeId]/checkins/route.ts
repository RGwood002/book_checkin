import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/books/[qrCodeId]/checkins - Get check-ins for a book
export async function GET(
  request: NextRequest,
  { params }: { params: { qrCodeId: string } }
) {
  try {
    const { qrCodeId } = params;

    // First, get the book
    const bookResult = await query(
      'SELECT id FROM books WHERE qr_code_id = $1',
      [qrCodeId]
    );

    if (bookResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    const bookId = bookResult.rows[0].id;

    // Get check-ins
    const result = await query(
      `SELECT * FROM checkins
       WHERE book_id = $1
       ORDER BY checked_in_at DESC`,
      [bookId]
    );

    return NextResponse.json({ checkins: result.rows });
  } catch (error) {
    console.error('Error fetching check-ins:', error);
    return NextResponse.json(
      { error: 'Failed to fetch check-ins' },
      { status: 500 }
    );
  }
}
