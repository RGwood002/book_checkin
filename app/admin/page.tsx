'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {useSession, signIn, signOut} from "next-auth/react";

interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  description: string;
  qr_code_id: string;
}


export default function AdminPage() {
  const [adminSecret, setAdminSecret] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    description: '',
  });
  const [createdBook, setCreatedBook] = useState<Book | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const {data: session, status } = useSession();

  const handleAuth = async (e: React.FormEvent) => 
    {
      e.preventDefault();

      const result = await signIn('credentials', {
        password: adminSecret,
        redirect: false,
      });

      if (result?.error){
        setError('Invalid admin secret');
      } else {
        setError('');
      }
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Create the book
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': adminSecret,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create book');
      }

      const { book } = await response.json();
      setCreatedBook(book);

      // Generate QR code
      const qrResponse = await fetch(`/api/qrcode?qrCodeId=${book.qr_code_id}`);
      const { qrCodeDataUrl } = await qrResponse.json();
      setQrCodeDataUrl(qrCodeDataUrl);

      // Reset form
      setFormData({ title: '', author: '', isbn: '', description: '' });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = () => {
    if (!qrCodeDataUrl || !createdBook) return;

    const link = document.createElement('a');
    link.href = qrCodeDataUrl;
    link.download = `${createdBook.title.replace(/\s+/g, '_')}_QR.png`;
    link.click();
  };

  if (status === 'loading') {
    return <div>Loading...</div>
  }

  if (!session){
    return (
        <div className="min-h-screen flex
  items-center justify-center bg-gray-50
  dark:bg-gray-900 px-4">
          <div className="max-w-md w-full bg-white
  dark:bg-gray-800 rounded-lg shadow-md p-8">
            <h1 className="text-2xl font-bold mb-6
  text-gray-900 dark:text-white">
              Admin Login
            </h1>
            <form onSubmit={handleAuth}>
              <div className="mb-4">
                <label htmlFor="secret"
  className="block text-sm font-medium mb-2
  text-gray-700 dark:text-gray-300">
                  Admin Secret
                </label>
                <input
                  type="password"
                  id="secret"
                  value={adminSecret}
                  onChange={(e) =>
  setAdminSecret(e.target.value)}
                  className="w-full px-3 py-2 border
   border-gray-300 dark:border-gray-600 rounded-md
  focus:outline-none focus:ring-2
  focus:ring-blue-500 bg-white dark:bg-gray-700
  text-gray-900 dark:text-white"
                  required
                />
              </div>
              {error && (
                <div className="mb-4 p-3 bg-red-100
  dark:bg-red-900 text-red-700 dark:text-red-200
  rounded-md">
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="w-full bg-blue-600
  text-white py-2 px-4 rounded-md hover:bg-blue-700
  transition-colors font-semibold"
              >
                Login
              </button>
            </form>
          </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
            Admin Panel
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Create books and generate QR codes
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Create Book Form */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
              Create New Book
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="title" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Title *
                </label>
                <input
                  type="text"
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="mb-4">
                <label htmlFor="author" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Author
                </label>
                <input
                  type="text"
                  id="author"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="isbn" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  ISBN
                </label>
                <input
                  type="text"
                  id="isbn"
                  value={formData.isbn}
                  onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="description" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Description
                </label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-md">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : 'Create Book'}
              </button>
            </form>
          </div>

          {/* QR Code Display */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
              Generated QR Code
            </h2>
            {createdBook && qrCodeDataUrl ? (
              <div>
                <div className="mb-4">
                  <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                    {createdBook.title}
                  </h3>
                  {createdBook.author && (
                    <p className="text-gray-600 dark:text-gray-400">
                      by {createdBook.author}
                    </p>
                  )}
                </div>
                <div className="flex justify-center mb-4">
                  <Image
                    src={qrCodeDataUrl}
                    alt="QR Code"
                    width={300}
                    height={300}
                    className="border-2 border-gray-200 dark:border-gray-600 rounded-md"
                  />
                </div>
                <button
                  onClick={downloadQRCode}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors font-semibold"
                >
                  Download QR Code
                </button>
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">
                  QR Code ID: {createdBook.qr_code_id}
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-400 dark:text-gray-500">
                Create a book to generate a QR code
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
