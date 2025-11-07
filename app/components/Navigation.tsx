'use client'

import { usePathname } from "next/navigation";
import {useSession, signOut} from "next-auth/react";
import Link from "next/link";

export default function Navigation(){
    const { data:session } = useSession();
    const pathname = usePathname();


    const isAdmin = pathname === '/admin';
    const isBooks = pathname === '/books';
    const isHome = pathname === '/';

    if(!session){
        return (
            <nav className = "bg-white dark:bg-gray-800 shadow-md">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex space-x-4 py-4">
                    <Link 
                    href="/"
                    className={`px-4 py-2 ${isHome ? 'text-gray400' : 'text-blue-600'}`}>
                        Home
                    </Link> 
                    <Link
                    href= "/books"
                    className = {`px-4 py-2 ${isBooks ? 'text-gray-400' : 'text-blue-600'}`}>
                        View Books
                    </Link>
                </div>
            </div>
        </nav>
        );
    }

    return (
        <nav className = "bg-white dark:bg-gray-800 shadow-md">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex space-x-4 py-4">
                    <Link 
                    href="/"
                    className={`px-4 py-2 ${isHome ? 'text-gray400' : 'text-blue-600'}`}>
                        Home
                    </Link>
                    <Link 
                    href="/admin"
                    className={`px-4 py-2 ${isAdmin ? 'text-gray-400' : 'text-blue-600'}`}>
                        Admin
                    </Link>
                    <Link
                    href= "/books"
                    className = {`px-4 py-2 ${isBooks ? 'text-gray-400' : 'text-blue-600'}`}>
                        View Books
                    </Link>

                    <button onClick={() => signOut()}
                        className="ml-auto bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors font-semibold">
                        Logout
                    </button>
                </div>

                
            </div>
        </nav>
    );
}