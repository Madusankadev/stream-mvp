"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Star, Trash2, UploadCloud } from 'lucide-react'; // Icons

export default function AdminPage() {
  const router = useRouter();
  
  // Auth & Data State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [videoList, setVideoList] = useState([]);
  const [requests, setRequests] = useState([]); // User Requests
  const [activeTab, setActiveTab] = useState('videos'); // 'videos' or 'requests'

  // Form State
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [isHero, setIsHero] = useState(false); // Checkbox state
  
  // Status State
  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/login');
    } else {
      setIsAuthenticated(true);
      fetchData();
    }
  }, [router]);

  const fetchData = async () => {
    try {
      const [vidRes, reqRes] = await Promise.all([
        axios.get('http://localhost:8000/videos'),
        axios.get('http://localhost:8000/requests') // Fetch user requests
      ]);
      setVideoList(vidRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      console.error("Failed to fetch data");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a video file!");

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', desc);
    formData.append('file', file);
    formData.append('isHeroBanner', isHero); // Send Hero Flag
    if (thumbnail) formData.append('thumbnail', thumbnail);

    try {
      setStatus("uploading");
      await axios.post('http://localhost:8000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => setUploadProgress(Math.round((ev.loaded * 100) / ev.total))
      });
      
      // Reset
      setTitle(""); setDesc(""); setFile(null); setThumbnail(null); setIsHero(false);
      setStatus("processing");
      alert("Upload Complete!");
      fetchData();
    } catch (error) {
      setStatus("error");
      alert("Upload failed.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this video?")) return;
    try {
      await axios.delete(`http://localhost:8000/video/${id}`);
      fetchData();
    } catch (err) { alert("Failed to delete"); }
  };

  const toggleHero = async (id) => {
    try {
      await axios.put(`http://localhost:8000/video/${id}/hero`);
      fetchData(); // Refresh to see the Star update
    } catch (err) { alert("Failed to update"); }
  };

  if (!isAuthenticated) return null;

  return (
    <div style={{ padding: '40px', maxWidth: '900px', margin: '0 auto', color: '#eee', backgroundColor: '#111', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
        <h1>Admin Dashboard</h1>
        <button onClick={() => { localStorage.removeItem('adminToken'); router.push('/login'); }} style={{ background: '#333', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
      </div>

      {/* TABS */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', borderBottom: '1px solid #333' }}>
        <button onClick={() => setActiveTab('videos')} style={{ padding: '10px', background: 'none', border: 'none', color: activeTab === 'videos' ? '#e50914' : '#aaa', fontSize: '1.1rem', cursor: 'pointer', borderBottom: activeTab === 'videos' ? '2px solid #e50914' : 'none' }}>Manage Videos</button>
        <button onClick={() => setActiveTab('requests')} style={{ padding: '10px', background: 'none', border: 'none', color: activeTab === 'requests' ? '#e50914' : '#aaa', fontSize: '1.1rem', cursor: 'pointer', borderBottom: activeTab === 'requests' ? '2px solid #e50914' : 'none' }}>User Requests ({requests.length})</button>
      </div>

      {/* --- TAB 1: UPLOAD & MANAGE VIDEOS --- */}
      {activeTab === 'videos' && (
        <>
          {/* UPLOAD FORM */}
          <div style={{ backgroundColor: '#222', padding: '25px', borderRadius: '8px', marginBottom: '40px' }}>
            <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '10px' }}><UploadCloud/> Upload New</h2>
            <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} style={{ padding: '12px', background: '#333', border: 'none', color: 'white', borderRadius: '4px' }} required />
              <textarea placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} style={{ padding: '12px', background: '#333', border: 'none', color: 'white', borderRadius: '4px', height: '80px' }} />
              
              <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ flex: 1 }}>
                   <label>Video File</label>
                   <input type="file" accept="video/*" onChange={(e) => setFile(e.target.files[0])} style={{ marginTop: '5px' }} required />
                </div>
                <div style={{ flex: 1 }}>
                   <label>Thumbnail</label>
                   <input type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files[0])} style={{ marginTop: '5px' }} />
                </div>
              </div>

              {/* HERO CHECKBOX */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', backgroundColor: '#333', padding: '10px', borderRadius: '4px' }}>
                <input type="checkbox" checked={isHero} onChange={(e) => setIsHero(e.target.checked)} />
                <span>Set as <b>Hero Banner</b> (Featured Movie)</span>
              </label>

              <button type="submit" disabled={status === 'uploading'} style={{ padding: '15px', backgroundColor: '#e50914', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                {status === 'uploading' ? `Uploading... ${uploadProgress}%` : 'Upload Video'}
              </button>
            </form>
          </div>

          {/* VIDEO LIST */}
          <h3>Video Library</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {videoList.map((video) => (
              <div key={video._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', backgroundColor: '#1a1a1a', borderRadius: '5px', border: '1px solid #333' }}>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                  <img src={video.thumbnailUrl} style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                  <div>
                    <h4 style={{ margin: 0, color: video.isHeroBanner ? '#e50914' : 'white' }}>{video.title}</h4>
                    <span style={{ fontSize: '0.8rem', color: '#666' }}>{video.status}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => toggleHero(video._id)} title="Toggle Hero Banner" style={{ background: 'none', border: 'none', cursor: 'pointer', color: video.isHeroBanner ? '#e50914' : '#555' }}>
                    <Star fill={video.isHeroBanner ? "#e50914" : "none"} />
                  </button>
                  <button onClick={() => handleDelete(video._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d9534f' }}>
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* --- TAB 2: USER REQUESTS --- */}
      {activeTab === 'requests' && (
        <div>
          <h3>Pending User Requests</h3>
          {requests.length === 0 ? <p style={{color:'#666'}}>No requests yet.</p> : null}
          <div style={{ display: 'grid', gap: '15px' }}>
             {requests.map(req => (
               <div key={req._id} style={{ padding: '20px', backgroundColor: '#222', borderRadius: '8px', borderLeft: '4px solid #e50914' }}>
                 <h4 style={{ margin: '0 0 5px 0' }}>{req.requestTitle}</h4>
                 <p style={{ margin: 0, color: '#aaa', fontSize: '0.9rem' }}>{req.additionalInfo || "No details provided"}</p>
                 <div style={{ marginTop: '10px', fontSize: '0.8rem', color: '#666' }}>
                    Requested by: {req.userEmail} | {new Date(req.createdAt).toLocaleDateString()}
                 </div>
               </div>
             ))}
          </div>
        </div>
      )}
    </div>
  );
}