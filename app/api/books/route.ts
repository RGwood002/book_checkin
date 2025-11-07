import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { nanoid } from 'nanoid';

// GET /api/books - Get all books
export async function GET() {
  try {
    const result = await query(
      'SELECT * FROM books ORDER BY created_at DESC'
    );
    return NextResponse.json({ books: result.rows });
  } catch (error) {
    console.error('Error fetching books:', error);
    return NextResponse.json(
      { error: 'Failed to fetch books' },
      { status: 500 }
    );
  }
}

// POST /api/books - Create a new book
export async function POST(request: NextRequest) {
  try {
    // Check admin secret
    const adminSecret = request.headers.get('x-admin-secret');
    if (adminSecret !== process.env.ADMIN_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, author, isbn, description } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    // Generate unique QR code ID
    const qrCodeId = nanoid(10);

    const result = await query(
      `INSERT INTO books (title, author, isbn, description, qr_code_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, author || null, isbn || null, description || null, qrCodeId]
    );

    return NextResponse.json({ book: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Error creating book:', error);
    return NextResponse.json(
      { error: 'Failed to create book' },
      { status: 500 }
    );
  }
}
