import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "@/app/components/SessionProvider";
import Navigation from '@/app/components/Navigation'
export const metadata: Metadata = {
  title: "Book Logger",
  description: "Track physical book check-ins with QR codes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        
        <AuthProvider>
          <Navigation/>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
