'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function Signup() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleChoice, setRoleChoice] = useState('user');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Trigger metadata so our SQL Trigger assigns the real name and the selected role natively!
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, requested_role: roleChoice } },
    });
    
    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <div className="p-10 bg-white rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-3xl font-bold text-blue-800 mb-2 text-center">Student Portal</h1>
        <p className="text-center text-gray-500 mb-8">Join MedX Hub frontend</p>
        
        {error && <div className="p-3 mb-4 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
        
        <form onSubmit={handleSignup} className="flex flex-col space-y-4">
          <input type="text" placeholder="Directory Student Name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="p-3 border rounded-lg focus:outline-blue-500" />
          <input type="email" placeholder="Verified Academic Email" required value={email} onChange={(e) => setEmail(e.target.value)} className="p-3 border rounded-lg focus:outline-blue-500" />
          <input type="password" placeholder="Passphrase Matrix (Min 6)" required value={password} onChange={(e) => setPassword(e.target.value)} className="p-3 border rounded-lg focus:outline-blue-500" />
          
          <div className="flex flex-col mb-2">
            <label className="text-sm font-bold text-gray-600 mb-1">Select Account Type:</label>
            <select value={roleChoice} onChange={(e) => setRoleChoice(e.target.value)} className="p-3 border rounded-lg focus:outline-blue-500 bg-white">
              <option value="user">Student (Read Only)</option>
              <option value="admin">Administrator (Full DB Access)</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-bold disabled:opacity-50">
            {loading ? 'Engaging Matrix...' : 'Generate New Student ID'}
          </button>
        </form>
        <p className="text-center text-sm mt-6 text-gray-600">Have an established key account? <a href="/login" className="text-blue-600 font-bold hover:underline">Log in securely</a></p>
      </div>
    </div>
  );
}
