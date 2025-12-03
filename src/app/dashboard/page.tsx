'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, logoutUser } from '@/lib/auth';
import { API_BASE } from '@/lib/config';

// --- SHADCN STYLE UI COMPONENTS (Built-in for easy copy-paste) ---
const Button = ({ variant = "default", className = "", ...props }: any) => {
  const baseStyle = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2";
  const variants = {
    default: "bg-slate-900 text-slate-50 hover:bg-slate-900/90", // Black
    destructive: "bg-red-600 text-slate-50 hover:bg-red-600/90", // Red
    outline: "border border-slate-200 bg-white hover:bg-slate-100 hover:text-slate-900", // White/Border
    ghost: "hover:bg-slate-100 hover:text-slate-900",
  };
  // @ts-ignore
  return <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props} />;
};

const Input = ({ className = "", ...props }: any) => (
  <input 
    className={`flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} 
    {...props} 
  />
);

const Card = ({ className = "", ...props }: any) => (
  <div className={`rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm ${className}`} {...props} />
);

// --- MAIN DASHBOARD LOGIC ---

interface Position {
  id?: number;
  position_id?: number;
  position_code: string;
  position_name: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [positionCode, setPositionCode] = useState('');
  const [positionName, setPositionName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  // 1. Auth Check
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push('/login');
    } else {
      fetchPositions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function authHeaders() {
    const token = getToken();
    return {
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : '',
    };
  }

  // 2. Fetch Data
  async function fetchPositions() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/positions`, {
        method: 'GET',
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setPositions(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  // 3. Create or Update
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { position_code: positionCode, position_name: positionName };

    try {
      const url = editingId 
        ? `${API_BASE}/positions/${editingId}` 
        : `${API_BASE}/positions`;
      
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: authHeaders(),
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        handleCancel();
        fetchPositions();
      }
    } catch (error) {
      console.error(error);
    }
  }

  // 4. Delete
  async function handleDelete(id: number) {
    if (!confirm('Are you sure you want to delete this position?')) return;
    try {
      await fetch(`${API_BASE}/positions/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      fetchPositions();
    } catch (error) {
      console.error(error);
    }
  }

  // Helpers
  function startEdit(p: Position) {
    const validId = p.id || p.position_id; 
    setEditingId(validId ?? null);
    setPositionCode(p.position_code);
    setPositionName(p.position_name);
  }

  function handleCancel() {
    setEditingId(null);
    setPositionCode('');
    setPositionName('');
  }

  function handleLogout() {
    logoutUser();
    router.push('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* --- Header --- */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Positions Dashboard</h1>
          <div className="flex gap-3">
            <Button variant="outline" onClick={fetchPositions}>
              Refresh
            </Button>
            <Button variant="destructive" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>

        {/* --- Form Section --- */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">
            {editingId ? 'Edit Position' : 'Add Position'}
          </h2>
          
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-6 items-end">
            <div className="flex-1 w-full space-y-2">
              <Input
                placeholder="Code (e.g. BMXXXX)"
                value={positionCode}
                onChange={(e: any) => setPositionCode(e.target.value)}
                required
              />
            </div>
            
            <div className="flex-[2] w-full space-y-2">
              <Input
                placeholder="Name (e.g. Business Manager)"
                value={positionName}
                onChange={(e: any) => setPositionName(e.target.value)}
                required
              />
            </div>

            <div className="flex gap-3 pb-[1px]">
              <Button type="submit">
                {editingId ? 'Update' : 'Create'}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>

        {/* --- Table Section --- */}
        <div className="rounded-md border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-200">
             <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Positions List</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left caption-bottom text-sm">
              <thead className="[&_tr]:border-b">
                <tr className="border-b transition-colors hover:bg-slate-100/50 data-[state=selected]:bg-slate-100">
                  <th className="h-12 px-6 text-left align-middle font-medium text-slate-500 w-[80px]">ID</th>
                  <th className="h-12 px-6 text-left align-middle font-medium text-slate-500">Code</th>
                  <th className="h-12 px-6 text-left align-middle font-medium text-slate-500">Name</th>
                  <th className="h-12 px-6 text-left align-middle font-medium text-slate-500 w-[200px]">Actions</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {positions.length === 0 && !loading && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">
                      No positions found.
                    </td>
                  </tr>
                )}

                {positions.map((p) => {
                  const id = p.id || p.position_id;
                  return (
                    <tr key={id} className="border-b transition-colors hover:bg-slate-100/50 data-[state=selected]:bg-slate-100">
                      <td className="p-6 align-middle">{id}</td>
                      <td className="p-6 align-middle font-medium">{p.position_code}</td>
                      <td className="p-6 align-middle">{p.position_name}</td>
                      <td className="p-6 align-middle">
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            className="h-8 px-3"
                            onClick={() => startEdit(p)}
                          >
                            Edit
                          </Button>
                          <Button 
                            variant="destructive" 
                            className="h-8 px-3"
                            onClick={() => id && handleDelete(id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}