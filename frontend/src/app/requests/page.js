"use client";
import React, { useState } from 'react';
import { useSession, signIn } from "next-auth/react";
import { Send } from 'lucide-react';

export default function RequestPage() {
  const { data: session } = useSession();
  const [title, setTitle] = useState("");
  const [info, setInfo] = useState("");
  const [status, setStatus] = useState("idle"); // idle, submitting, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) return;

    setStatus("submitting");

    try {
      const res = await fetch('http://localhost:8000/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: session?.user?.email || 'Anonymous',
          requestTitle: title,
          additionalInfo: info
        })
      });

      if (res.ok) {
        setStatus("success");
        setTitle("");
        setInfo("");
      } else {
        setStatus("error");
      }
    } catch (err) {
      setStatus("error");
    }
  };

  if (!session) {
    return (
      <div style={{ padding: '100px 20px', textAlign: 'center', color: 'white', minHeight: '80vh' }}>
        <h2>Please Sign In</h2>
        <p style={{ color: '#aaa', marginBottom: '20px' }}>You must be logged in to submit a request.</p>
        <button 
          onClick={() => signIn('google')}
          style={{ padding: '10px 20px', backgroundColor: '#e50914', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '60px 20px', maxWidth: '600px', margin: '0 auto', color: 'white', minHeight: '100vh' }}>
      <h1 style={{ borderBottom: '1px solid #333', paddingBottom: '20px', marginBottom: '30px' }}>
        Request a Movie or Drama
      </h1>

      {status === 'success' ? (
        <div style={{ backgroundColor: '#2f4f2f', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: 0 }}>Request Submitted! 🚀</h3>
          <p>We will try to upload "{title}" as soon as possible.</p>
          <button 
            onClick={() => setStatus('idle')}
            style={{ marginTop: '15px', padding: '8px 16px', background: 'transparent', border: '1px solid white', color: 'white', cursor: 'pointer', borderRadius: '4px' }}
          >
            Submit Another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Drama / Movie Title</label>
            <input 
              type="text" 
              placeholder="e.g. Squid Game Season 2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ width: '100%', padding: '15px', borderRadius: '4px', border: 'none', backgroundColor: '#333', color: 'white' }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Additional Info (Optional)</label>
            <textarea 
              placeholder="Release year, specific version, or link..."
              value={info}
              onChange={(e) => setInfo(e.target.value)}
              style={{ width: '100%', padding: '15px', borderRadius: '4px', border: 'none', backgroundColor: '#333', color: 'white', height: '100px' }}
            />
          </div>

          <button 
            type="submit" 
            disabled={status === 'submitting'}
            style={{ 
              padding: '15px', backgroundColor: '#e50914', color: 'white', 
              border: 'none', borderRadius: '4px', fontWeight: 'bold', fontSize: '1rem',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
            }}
          >
            {status === 'submitting' ? 'Sending...' : <><Send size={18}/> Submit Request</>}
          </button>

          {status === 'error' && <p style={{ color: 'orange', textAlign: 'center' }}>Something went wrong. Please try again.</p>}
        </form>
      )}
    </div>
  );
}