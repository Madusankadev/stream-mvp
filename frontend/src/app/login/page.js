"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8000/admin/login', { 
        username, 
        password 
      });

      // Save token to localStorage (The browser's safe)
      localStorage.setItem('adminToken', res.data.token);
      
      // Redirect to dashboard
      router.push('/admin');

    } catch (err) {
      setError("Invalid Username or Password");
    }
  };

  return (
    <div style={{ 
      display: 'flex', justifyContent: 'center', alignItems: 'center', 
      height: '100vh', backgroundColor: '#111', color: 'white' 
    }}>
      <form onSubmit={handleLogin} style={{ 
        padding: '40px', backgroundColor: '#222', borderRadius: '8px', width: '300px', display: 'flex', flexDirection: 'column', gap: '15px'
      }}>
        <h2 style={{ textAlign: 'center' }}>Admin Login</h2>
        
        {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

        <input 
          type="text" 
          placeholder="Username" 
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ padding: '10px' }}
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: '10px' }}
        />
        <button type="submit" style={{ 
          padding: '10px', backgroundColor: '#e50914', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' 
        }}>
          Login
        </button>
      </form>
    </div>
  );
}