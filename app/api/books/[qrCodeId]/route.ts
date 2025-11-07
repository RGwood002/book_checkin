import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/books/[qrCodeId] - Get a book by QR code ID
export async function GET(
  request: NextRequest,
  { params }: { params: { qrCodeId: string } }
) {
  try {
    const { qrCodeId } = params;

    const result = await query(
      'SELECT * FROM books WHERE qr_code_id = $1',
      [qrCodeId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ book: result.rows[0] });
  } catch (error) {
    console.error('Error fetching book:', error);
    return NextResponse.json(
      { error: 'Failed to fetch book' },
      { status: 500 }
    );
  }
}
