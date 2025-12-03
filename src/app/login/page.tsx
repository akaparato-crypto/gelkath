'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE } from '@/lib/config';
import { saveToken } from '@/lib/auth'; // ⚠️ Make sure this import path is correct!
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log("1. Sending request to:", `${API_BASE}/auth/login`);

      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      console.log("2. Backend Response:", data); // Check your console to see what the backend sent!

      setLoading(false);

      if (!res.ok) {
        setError(data.message || 'Invalid credentials');
        return;
      }

      // NestJS usually returns 'access_token'. We check all possibilities.
      const validToken = data.access_token || data.accessToken || data.token;

      if (!validToken) {
        console.error("3. Token missing in response!", data);
        setError("Login successful, but no token received.");
        return;
      }

      console.log("3. Token found:", validToken);

      // 👇 THIS IS THE KEY FIX
      // We use saveToken() to ensure it is saved as "accessToken"
      saveToken(validToken); 
      
      console.log("4. Token saved. Redirecting...");
      
      // Small delay to ensure LocalStorage is set before redirecting
      setTimeout(() => {
        router.push('/dashboard');
      }, 100);

    } catch (err) {
      console.error("Login Error:", err);
      setLoading(false);
      setError("Server connection failed.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-lg border-slate-200">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Sign in</CardTitle>
          <CardDescription className="text-center">
            Enter your credentials to access the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input 
                id="username" 
                placeholder="Ex: fimperial" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
            <Button className="w-full bg-slate-900 hover:bg-slate-800" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}