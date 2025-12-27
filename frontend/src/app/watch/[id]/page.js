"use client";
import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
// Import your specific component file
import VideoPlayer from '../../../components/VideoPlayer'; // Adjust path if needed

export default function WatchPage() {
  const params = useParams();
  const { id } = params;
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Video Data
  useEffect(() => {
    if (id) {
      fetch(`http://localhost:8000/video/${id}`)
        .then(res => {
          if (!res.ok) throw new Error("Video not found");
          return res.json();
        })
        .then(data => {
          setVideo(data);
          setLoading(false);
        })
        .catch(err => {
          console.error("Failed to fetch video", err);
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Loading...</div>;
  if (!video) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Video not found.</div>;

  // --- CONFIGURATION FOR YOUR NEW COMPONENT ---
  // --- CONFIGURATION FOR YOUR NEW COMPONENT ---
  const playerOptions = {
    autoplay: false,
    controls: true,
    responsive: true,
    // CHANGE 1: Turn off 'fluid' (it causes the resizing issue)
    fluid: false,
    // CHANGE 2: Turn on 'fill' (forces player to match the parent container's 16:9 size)
    fill: true,
    // CHANGE 3: Explicitly set aspect ratio
    aspectRatio: '16:9',
    sources: [{
      src: video.videoUrl,
      type: 'application/x-mpegURL'
    }]
  };

  const handlePlayerReady = (player) => {
    console.log('Player is ready:', player);
    // You can handle player events here, for example:
    player.on('waiting', () => {
      videojs.log('player is waiting');
    });
    player.on('dispose', () => {
      videojs.log('player will dispose');
    });
  };

  return (
    <div style={{ backgroundColor: '#141414', minHeight: '100vh', color: 'white' }}>

      <div style={{
        width: '100%', maxWidth: '1200px', margin: '0 auto',
        paddingTop: '80px', paddingLeft: '20px', paddingRight: '20px'
      }}>

        {/* PLAYER SECTION */}
        <div style={{
          width: '100%', aspectRatio: '16/9', backgroundColor: '#000',
          borderRadius: '8px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
        }}>
          {video.videoUrl ? (
            // --- CRITICAL CHANGE HERE ---
            // We pass 'options' and 'onReady' instead of 'src'
            <VideoPlayer
              options={playerOptions}
              onReady={handlePlayerReady}
            />
          ) : (
            <div style={{ color: '#666', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              Video unavailable
            </div>
          )}
        </div>

        {/* INFO SECTION */}
        <div style={{ marginTop: '30px', paddingBottom: '50px' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '10px' }}>{video.title}</h1>
          <p style={{ color: '#ccc', lineHeight: '1.6', fontSize: '1rem', maxWidth: '800px' }}>
            {video.description || "No description available."}
          </p>
        </div>

      </div>
    </div>
  );
}