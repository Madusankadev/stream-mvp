"use client";
import React, { useState, useEffect } from 'react';
import HeroSection from '../components/HeroSection';
import MovieSection from '../components/MovieSection';

export default function Home() {
  const [allVideos, setAllVideos] = useState([]);

  useEffect(() => {
    fetch('http://localhost:8000/videos')
      .then(res => res.json())
      .then(data => setAllVideos(data))
      .catch(err => console.error(err));
  }, []);

  // Use the same video list for multiple rows for testing
  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#141414', overflowX: 'hidden' }}>
      <HeroSection />
      
      {/* Pulling sections up to overlap the Hero gradient slightly */}
      <div style={{ marginTop: '-80px', position: 'relative', zIndex: 10 }}>
        <MovieSection title="Trending Now" videoList={allVideos} />
        <MovieSection title="New Releases" videoList={[...allVideos].reverse()} />
        <MovieSection title="Top Rated K-Drama" videoList={allVideos} />
      </div>
    </main>
  );
}