'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';

interface Book {
  id: number;
  title: string;
  author: string;
  description: string;
  qr_code_id: string;
}

interface CheckIn {
  id: number;
  username: string;
  checked_in_at: string;
  notes: string;
}

export default function CheckInPage({ params }: { params: { qrCodeId: string } }) {
  const [book, setBook] = useState<Book | null>(null);
  const [checkins, setCheckins] = useState<CheckIn[]>([]);
  const [username, setUsername] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchBookAndCheckins();
  }, [params.qrCodeId]);

  const fetchBookAndCheckins = async () => {
    try {
      // Fetch book details
      const bookResponse = await fetch(`/api/books/${params.qrCodeId}`);
      if (!bookResponse.ok) {
        throw new Error('Book not found');
      }
      const { book } = await bookResponse.json();
      setBook(book);

      // Fetch check-ins
      const checkinsResponse = await fetch(`/api/books/${params.qrCodeId}/checkins`);
      const { checkins } = await checkinsResponse.json();
      setCheckins(checkins);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch('/api/checkins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          qrCodeId: params.qrCodeId,
          username,
          notes,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to check in');
      }

      setSuccess(true);
      setUsername('');
      setNotes('');

      // Refresh check-ins list
      await fetchBookAndCheckins();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-gray-600 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  if (error && !book) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center">
          <h1 className="text-2xl font-bold mb-4 text-red-600 dark:text-red-400">Error</h1>
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Book Information */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8">
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
            {book?.title}
          </h1>
          {book?.author && (
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
              by {book.author}
            </p>
          )}
          {book?.description && (
            <p className="text-gray-600 dark:text-gray-400">
              {book.description}
            </p>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Check-in Form */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
              Check In
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="username" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Your Name *
                </label>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                  placeholder="Enter your name"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="notes" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Notes (optional)
                </label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Add a note (optional)"
                />
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-md">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 rounded-md">
                  Successfully checked in!
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Checking in...' : 'Check In'}
              </button>
            </form>
          </div>

          {/* Recent Check-ins */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
              Recent Check-ins
            </h2>
            {checkins.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {checkins.map((checkin) => (
                  <div
                    key={checkin.id}
                    className="p-3 bg-gray-50 dark:bg-gray-700 rounded-md"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {checkin.username}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {format(new Date(checkin.checked_in_at), 'MMM d, yyyy')}
                      </span>
                    </div>
                    {checkin.notes && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {checkin.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                No check-ins yet. Be the first!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
