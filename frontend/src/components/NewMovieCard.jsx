"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Plus, ThumbsUp, ChevronDown } from 'lucide-react';
import Link from 'next/link';

const NewMovieCard = ({ video, index }) => {
  const [isHovered, setIsHovered] = useState(false);

  // Calculate if card is on the edge (to prevent it going off-screen)
  // We assume roughly 6-7 items per row. 
  // If index % 6 === 0, it's left edge. If (index + 1) % 6 === 0, it's right edge.
  // Note: For a truly robust solution, CSS 'transform-origin' is safer than hardcoding edges, 
  // but this works for basic grids.
  
  return (
    <motion.div
      className="movie-card-wrapper"
      style={{
        width: '240px', // Adjusted width so ~7 fit on a standard 1920px screen
        aspectRatio: '16/9',
        position: 'relative',
        flexShrink: 0,
        margin: '0 5px', // Tiny gap between base cards
        zIndex: isHovered ? 99 : 1
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ANIMATED CONTAINER 
         This is what actually expands. It sits INSIDE the wrapper.
      */}
      <motion.div
        animate={{
          scale: isHovered ? 1.5 : 1,
          y: isHovered ? -50 : 0, // Move UP slightly so it doesn't get cut off at bottom
        }}
        transition={{ duration: 0.3, delay: 0.2 }} // Wait 0.2s before popping (avoids flashing)
        style={{
          width: '100%',
          height: '100%',
          position: isHovered ? 'absolute' : 'relative', // Switch to absolute to break flow when hovering
          top: 0,
          left: 0,
          borderRadius: '6px',
          backgroundColor: '#181818',
          boxShadow: isHovered ? '0 10px 40px rgba(0,0,0,0.8)' : 'none',
          cursor: 'pointer'
        }}
      >
        {/* THUMBNAIL */}
        <img
          src={video.thumbnailUrl || "https://via.placeholder.com/320x180"}
          alt={video.title}
          style={{
            width: '100%',
            height: isHovered ? '60%' : '100%', // Shrink image to make room for text on hover
            objectFit: 'cover',
            borderRadius: isHovered ? '6px 6px 0 0' : '6px',
            transition: 'height 0.3s'
          }}
        />

        {/* EXPANDED INFO (Only visible on Hover) */}
        {isHovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '8px' }}
          >
            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <Link href={`/watch/${video._id}`}>
                <button style={{
                  width: '32px', height: '32px', borderRadius: '50%', background: 'white', 
                  border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                }}>
                  <Play fill="black" size={16} />
                </button>
              </Link>
              <button className="icon-btn-small"><Plus size={16} /></button>
              <button className="icon-btn-small"><ThumbsUp size={16} /></button>
            </div>

            {/* Metadata */}
            <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'white' }}>{video.title}</h4>
            <div style={{ display: 'flex', gap: '8px', fontSize: '0.7rem', fontWeight: 'bold' }}>
              <span style={{ color: '#46d369' }}>98% Match</span>
              <span style={{ border: '1px solid #666', padding: '0 3px', color: '#ccc' }}>HD</span>
            </div>
            
            {/* Tags */}
            <div style={{ display: 'flex', gap: '5px', fontSize: '0.7rem', color: '#aaa' }}>
               <span>Drama</span> • <span>Action</span>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default NewMovieCard;