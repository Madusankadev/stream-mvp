"use client";
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Plus, ThumbsUp } from 'lucide-react';
import Link from 'next/link';
import videojs from 'video.js';

// --- MINI PLAYER SUB-COMPONENT ---
const MiniPlayer = ({ src }) => {
  const videoNode = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    if (videoNode.current) {
      playerRef.current = videojs(videoNode.current, {
        autoplay: true,
        muted: true,
        controls: false,
        loop: true,
        fill: true,
        preload: 'auto',
        sources: [{ src: src, type: 'application/x-mpegURL' }]
      });
    }
    return () => {
      if (playerRef.current) playerRef.current.dispose();
    };
  }, [src]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <video ref={videoNode} className="video-js vjs-fill" style={{ objectFit: 'cover' }} />
    </div>
  );
};

// --- MAIN CARD COMPONENT ---
const ExpandableMovieCard = ({ video }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const timerRef = useRef(null);

  // 1. Detect Mobile to disable expansion logic
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile(); // Run on mount
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 2. Interaction Handlers
  const handleMouseEnter = () => {
    if (isMobile) return; // Do nothing on mobile
    setIsHovered(true);
    // Wait 1.2s before playing video preview
    timerRef.current = setTimeout(() => {
      setShowVideo(true);
    }, 1200);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setShowVideo(false);
    clearTimeout(timerRef.current);
  };

  // 3. Animation Dimensions
  const CARD_HEIGHT = '260px'; // Fixed height
  const PORTRAIT_WIDTH = 180; // Default width
  const LANDSCAPE_WIDTH = 400; // Expanded width

  return (
    <motion.div
      layout={!isMobile} // Only animate layout changes on Desktop
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      initial={{ width: PORTRAIT_WIDTH }}
      animate={{ 
        // If mobile: keep strict portrait width. If desktop & hovered: expand.
        width: (!isMobile && isHovered) ? LANDSCAPE_WIDTH : PORTRAIT_WIDTH,
        zIndex: (!isMobile && isHovered) ? 10 : 1,
        boxShadow: (!isMobile && isHovered) ? '0 10px 30px rgba(0,0,0,0.5)' : 'none'
      }}
      transition={{ 
        type: "spring", 
        stiffness: 200, 
        damping: 25 
      }}
      style={{
        height: CARD_HEIGHT,
        position: 'relative', // Relative ensures it pushes neighbors in flexbox
        flexShrink: 0,
        margin: '0 8px',
        borderRadius: '8px',
        backgroundColor: '#181818',
        overflow: 'hidden',
        cursor: 'pointer'
      }}
    >
      <Link href={`/watch/${video._id}`} style={{ textDecoration: 'none', color: 'inherit', height: '100%', display: 'block' }}>
        
        {/* MEDIA CONTAINER */}
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
          
          {/* THUMBNAIL */}
          <img
            src={video.thumbnailUrl || "https://via.placeholder.com/320x180"}
            alt={video.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              // Center-top crop ensures faces are usually visible in portrait
              objectPosition: 'center top', 
              opacity: showVideo ? 0 : 1,
              transition: 'opacity 0.3s'
            }}
          />

          {/* VIDEO PLAYER (Desktop Only) */}
          <AnimatePresence>
            {showVideo && !isMobile && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2 }}
              >
                <MiniPlayer src={video.videoUrl} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* INFO OVERLAY (Only visible when expanded) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: (!isMobile && isHovered) ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'absolute', bottom: 0, left: 0, width: '100%',
              padding: '20px',
              background: 'linear-gradient(to top, rgba(0,0,0,0.95) 20%, transparent)',
              display: 'flex', flexDirection: 'column', gap: '5px',
              zIndex: 10
            }}
          >
            {/* Metadata Content */}
            <div style={{overflow: 'hidden', whiteSpace: 'nowrap'}}>
               {/* Buttons */}
               <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%', background: 'white', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Play fill="black" size={16} />
                  </div>
                  <Plus color="white" />
                  <ThumbsUp color="white" />
               </div>

               <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>
                {video.title}
               </h3>
               
               <div style={{ display: 'flex', gap: '8px', fontSize: '0.8rem', color: '#aaa', marginTop: '5px' }}>
                 <span style={{ color: '#46d369', fontWeight: 'bold' }}>98% Match</span>
                 <span style={{ border: '1px solid #666', padding: '0 3px'}}>HD</span>
                 <span>Action • Drama</span>
              </div>
            </div>
          </motion.div>

        </div>
      </Link>
    </motion.div>
  );
};

export default ExpandableMovieCard;