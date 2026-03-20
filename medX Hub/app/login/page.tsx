'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Actual Supabase Backend POST request handling Security validation
    const { error: authError } = await supabase.auth.signInWithPassword({ 
       email, 
       password 
    });
    
    if (authError) {
      setError(authError.message);
      setLoading(false);
    } else {
      // Success. The global AuthContext hook will intercept the Session & fetch the precise Role via `profiles` table.
      router.push('/dashboard');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <div className="p-10 bg-white rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-3xl font-bold text-blue-800 mb-2 text-center">Backend Dashboard</h1>
        <p className="text-center text-gray-500 mb-8">Authenticate with Admin Level</p>
        
        {error && <div className="p-3 mb-4 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
        
        <form onSubmit={handleLogin} className="flex flex-col space-y-4">
          <input type="email" placeholder="Database Registered Email" required value={email} onChange={(e) => setEmail(e.target.value)} className="p-3 border rounded-lg focus:outline-blue-500" />
          <input type="password" placeholder="Key Password" required value={password} onChange={(e) => setPassword(e.target.value)} className="p-3 border rounded-lg focus:outline-blue-500" />
          <button type="submit" disabled={loading} className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-bold disabled:opacity-50">
            {loading ? 'Performing Handshake...' : 'Authorized Login'}
          </button>
        </form>
        <p className="text-center text-sm mt-6 text-gray-600">Need frontend access instead? <a href="/signup" className="text-blue-600 font-bold hover:underline">Sign Up as Student</a></p>
      </div>
    </div>
  );
}
