"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Info } from 'lucide-react';

const HeroSection = () => {
  const [heroMovie, setHeroMovie] = useState(null);

  useEffect(() => {
    // In a real app, you'd fetch a specific "featured" movie
    fetch('http://localhost:8000/videos')
      .then(res => res.json())
      .then(data => {
        // For demo, just pick the first one. 
        // You should implement a "Featured" flag in your backend.
        setHeroMovie(data[0]); 
      })
      .catch(err => console.error(err));
  }, []);

  if (!heroMovie) return null;

  return (
    <div style={{
      width: '100%',
      height: '85vh', // Taller for a more cinematic feel
      position: 'relative',
      marginBottom: '20px'
    }}>
      {/* Background Image */}
      <div style={{
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        backgroundImage: `url(${heroMovie.thumbnailUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
      }}></div>

      {/* Gradient Overlay - Crucial for text readability */}
      <div style={{
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        background: 'linear-gradient(to top, #141414 10%, transparent 90%)'
      }}></div>
      <div style={{
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        background: 'linear-gradient(to right, #141414 20%, transparent 80%)'
      }}></div>

      {/* Content */}
      <div style={{ 
        position: 'absolute', 
        bottom: '15%', // Move it up a bit
        left: '4%', 
        maxWidth: '600px', 
        zIndex: 10 
      }}>
         {/* Title (You might want to use an image logo here instead of text) */}
         <h1 style={{ 
           fontSize: '4rem', fontWeight: '800', margin: '0 0 20px 0', 
           lineHeight: '1', textShadow: '2px 2px 4px rgba(0,0,0,0.6)' 
         }}>
            {heroMovie.title}
         </h1>

         {/* Metadata Row */}
         <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', fontSize: '1.1rem', fontWeight: '600' }}>
            <span style={{ color: '#46d369' }}>98% Match</span>
            <span style={{ color: '#ccc' }}>2023</span>
            <span style={{ border: '1px solid #ccc', padding: '0 5px', fontSize: '0.9rem', borderRadius: '2px' }}>4K</span>
         </div>
         
         {/* Description */}
         <p style={{ 
           fontSize: '1.1rem', color: '#e5e5e5', lineHeight: '1.5', 
           marginBottom: '30px', textShadow: '1px 1px 2px rgba(0,0,0,0.6)',
           display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden'
         }}>
            {heroMovie.description}
         </p>

         {/* Buttons */}
         <div style={{ display: 'flex', gap: '15px' }}>
            <Link href={`/watch/${heroMovie._id}`}>
                <button style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '12px 30px', backgroundColor: 'white', color: 'black', 
                    border: 'none', fontWeight: 'bold', borderRadius: '4px', 
                    fontSize: '1.1rem', cursor: 'pointer', transition: 'background 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.9)'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                   <Play fill="black" size={24} /> Play
                </button>
            </Link>
            <button style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '12px 30px', backgroundColor: 'rgba(109, 109, 110, 0.7)', color: 'white', 
                border: 'none', fontWeight: 'bold', borderRadius: '4px', 
                fontSize: '1.1rem', cursor: 'pointer', transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(109, 109, 110, 0.9)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(109, 109, 110, 0.7)'}
            >
               <Info size={24} /> More Info
            </button>
         </div>
      </div>
    </div>
  );
};

export default HeroSection;