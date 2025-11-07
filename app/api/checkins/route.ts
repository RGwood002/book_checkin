import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// POST /api/checkins - Create a check-in
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { qrCodeId, username, notes } = body;

    if (!qrCodeId || !username) {
      return NextResponse.json(
        { error: 'QR code ID and username are required' },
        { status: 400 }
      );
    }

    // Get the book by QR code ID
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

    // Create check-in
    const result = await query(
      `INSERT INTO checkins (book_id, username, notes)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [bookId, username, notes || null]
    );

    return NextResponse.json({ checkin: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Error creating check-in:', error);
    return NextResponse.json(
      { error: 'Failed to create check-in' },
      { status: 500 }
    );
  }
}
