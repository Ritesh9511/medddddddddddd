'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProtectedRoute({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) {
  const { user, role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Not logged in -> send to Login
        router.replace('/login');
      } else if (requireAdmin && role !== 'admin') {
        // Forced intercept: Logged in, but NOT an admin -> fallback to normal generic Dashboard immediately
        router.replace('/dashboard'); 
      } else if (!requireAdmin && role === 'admin') {
        // Strict boundary: The user is an admin trying to view the normal student routes -> boot them straight into backend
        router.replace('/secure-admin-panel-x92');
      }
    }
  }, [user, role, loading, router, requireAdmin]);

  // Global loading blocker
  if (loading) return (
    <div className="flex justify-center items-center h-screen bg-gray-50 text-blue-600 font-bold">
      Authenticating...
    </div>
  );

  // If intercept logic bugs out, strictly render 403 Raw component for Admins to prevent data leaks
  if (requireAdmin && role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50 p-6 text-center">
        <h1 className="text-4xl font-bold text-red-600 mb-4">403 - Access Denied</h1>
        <p className="text-gray-600 text-lg">You do not have strict administrator privileges mapped in the database to view this page.</p>
        <button onClick={() => router.push('/dashboard')} className="mt-6 px-6 py-3 bg-blue-600 font-bold text-white rounded-lg hover:bg-blue-700 transition">Return to Safe Dashboard</button>
      </div>
    );
  }

  return <>{user ? children : null}</>;
}
