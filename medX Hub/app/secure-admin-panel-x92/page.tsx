'use client';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';

export default function SecureAdminPanel() {
  const { user, role, logout } = useAuth();

  return (
    <ProtectedRoute requireAdmin={true}>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
        
        <div className="max-w-4xl mx-auto w-full bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
          
          <div className="flex justify-between items-center mb-10 pb-6 border-b border-gray-100">
            <div>
              <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Database Architecture</h1>
              <p className="text-gray-500 mt-2 font-medium">Verified Official Infrastructure Terminal</p>
            </div>
            
            <div className="flex flex-col items-end gap-2">
              <span className="bg-green-100 text-green-800 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase shadow-sm">
                CLEARANCE LEVEL: {role}
              </span>
              <button onClick={logout} className="px-5 py-2 mt-2 bg-red-600 font-bold text-white text-sm rounded-xl hover:bg-red-700 transition shadow-md">
                Terminate Session
              </button>
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Welcome, Executive ({user?.email})</h3>
            
            <p className="text-gray-600 leading-relaxed text-lg mb-6">
              You have bypassed the <strong>Row Level Security (RLS)</strong> locks. Because you hold the manual <code className="bg-gray-200 px-2 py-1 rounded text-red-600 font-bold">"admin"</code> role in your private Supabase configuration profile, 
              the database will natively allow any SQL mutations, INSERTs, and DELETEs transmitted from this interface globally.
            </p>
            
            <div className="grid grid-cols-2 gap-4 mt-8">
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center cursor-pointer hover:shadow-md transition">
                  <h4 className="font-bold text-blue-700">Taxonomy Routes</h4>
                  <p className="text-sm text-gray-500 mt-2">Manage backend Subjects, Topics</p>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center cursor-pointer hover:shadow-md transition">
                  <h4 className="font-bold text-blue-700">Content Buckets</h4>
                  <p className="text-sm text-gray-500 mt-2">Handle Cloudinary / Supabase Blobs</p>
               </div>
            </div>
          </div>

        </div>

      </div>
    </ProtectedRoute>
  );
}
