import React, { useState, useRef, useEffect } from 'react';
import videojs from 'video.js';

// --- SUB-COMPONENT: HANDLES THE MINI PLAYER SAFELY ---
// This isolates the video logic so it doesn't crash React when unmounting
const MiniPlayer = ({ src }) => {
  const videoNode = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    // 1. Initialize Player
    if (videoNode.current) {
      playerRef.current = videojs(videoNode.current, {
        autoplay: true,   // Auto-start when this component mounts
        muted: true,      // REQUIRED for autoplay to work
        controls: false,  // Hide interface (play buttons, timeline)
        loop: true,       // Loop the preview
        fill: true,       // Force video to fill container
        responsive: true,
        preload: 'auto',
        sources: [{ src: src, type: 'application/x-mpegURL' }]
      });
    }

    // 2. Safe Cleanup when component is removed
    return () => {
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [src]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <video 
        ref={videoNode} 
        className="video-js vjs-fill" 
        playsInline 
        webkit-playsinline="true" 
        // 'contain' ensures we see the full video frame without cropping
        style={{ objectFit: 'contain', backgroundColor: '#000' }} 
      />
    </div>
  );
};

// --- MAIN COMPONENT ---
const VideoCard = ({ video, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [shouldPlay, setShouldPlay] = useState(false); // separate state for delayed play
  const timerRef = useRef(null);

  // 1. Handle Mouse Enter (Start the timer)
  const handleMouseEnter = () => {
    setIsHovered(true);
    // Wait 0.8 seconds before actually playing to avoid flashing
    timerRef.current = setTimeout(() => {
      setShouldPlay(true);
    }, 800); 
  };

  // 2. Handle Mouse Leave (Reset everything)
  const handleMouseLeave = () => {
    setIsHovered(false);
    setShouldPlay(false); // This triggers React to unmount the <MiniPlayer>
    clearTimeout(timerRef.current);
  };

  return (
    <div 
      onClick={() => onClick(video)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleMouseEnter} // Support for mobile tap/hold
      onTouchEnd={handleMouseLeave}
      style={{
        width: '100%', 
        cursor: 'pointer',
        transition: 'transform 0.3s',
        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
        position: 'relative',
        zIndex: isHovered ? 10 : 1
      }}
    >
      {/* THUMBNAIL AREA */}
      <div style={{
        aspectRatio: '16/9', // Enforce standard video ratio
        backgroundColor: '#222', 
        marginBottom: '10px',
        overflow: 'hidden',
        borderRadius: '8px',
        position: 'relative',
        boxShadow: isHovered ? '0 10px 20px rgba(0,0,0,0.5)' : 'none'
      }}>
        
        {/* A. The Static Image (Always sits at the back) */}
        <img 
          src={video.thumbnailUrl || "https://via.placeholder.com/320x180?text=No+Image"} 
          alt={video.title} 
          style={{ 
            width: '100%', 
            height: '100%', 
            objectFit: 'cover', // Fills the box perfectly
            position: 'absolute',
            top: 0,
            left: 0,
            opacity: shouldPlay ? 0 : 1, // Fade out image when video starts
            transition: 'opacity 0.3s ease-in-out'
          }} 
        />

        {/* B. The Mini Player (Only mounts when timer finishes) */}
        {shouldPlay && (
          <div style={{ 
            width: '100%', 
            height: '100%', 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            zIndex: 2,
            backgroundColor: 'black' 
          }}>
            <MiniPlayer src={video.videoUrl} />
          </div>
        )}

        {/* C. Badges (HD / Episode) */}
        <div style={{
          position: 'absolute', bottom: '8px', right: '8px', zIndex: 5,
          display: 'flex', gap: '5px'
        }}>
          {/* Mock Episode Badge */}
          <span style={{
             backgroundColor: 'rgba(0,0,0,0.7)', padding: '2px 6px', borderRadius: '4px',
             fontSize: '0.7rem', fontWeight: 'bold', color: 'white', border: '1px solid #555'
          }}>
            EP 1
          </span>
          {/* HD Badge */}
          <span style={{
             backgroundColor: '#e50914', padding: '2px 6px', borderRadius: '4px',
             fontSize: '0.7rem', fontWeight: 'bold', color: 'white'
          }}>
            HD
          </span>
        </div>

      </div>

      {/* TEXT INFO */}
      <h3 style={{ 
        margin: '0 0 5px 0', 
        fontSize: '0.95rem', 
        color: 'white', 
        fontWeight: '500',
        whiteSpace: 'nowrap', 
        overflow: 'hidden', 
        textOverflow: 'ellipsis' 
      }}>
        {video.title}
      </h3>
      
      {/* Optional: Show status if processing */}
      {video.status === 'processing' && (
         <span style={{ fontSize: '0.7rem', color: '#e58e26' }}>
           • Processing...
         </span>
      )}
    </div>
  );
};

export default VideoCard;