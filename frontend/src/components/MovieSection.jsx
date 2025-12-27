"use client";
import React, { useRef, useState } from 'react';
import ExpandableMovieCard from './ExpandableMovieCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MovieSection = ({ title, videoList }) => {
  const rowRef = useRef(null);
  const [isMoved, setIsMoved] = useState(false);

  const scroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      // Scroll about half the screen width per click
      const scrollTo = direction === 'left' 
        ? scrollLeft - (clientWidth * 0.5) 
        : scrollLeft + (clientWidth * 0.5);

      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
      if (direction === 'left' && scrollTo <= 0) setIsMoved(false);
      else setIsMoved(true);
    }
  };

  return (
    <div style={{ marginBottom: '40px', position: 'relative', zIndex: 5 }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '15px', paddingLeft: '40px', color: '#e5e5e5' }}>
        {title}
      </h2>

      <div className="group" style={{ position: 'relative' }}>
        {/* Left Arrow */}
        <button
          onClick={() => scroll('left')}
          style={{
            position: 'absolute', top: 0, bottom: 0, left: 0, zIndex: 20,
            background: 'linear-gradient(to right, rgba(0,0,0,0.7), transparent)',
            border: 'none', color: 'white', width: '50px', cursor: 'pointer',
            display: isMoved ? 'flex' : 'none', alignItems: 'center', justifyContent: 'center',
            opacity: 0, transition: 'opacity 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
          onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
        >
          <ChevronLeft size={40} />
        </button>

        {/* SCROLL CONTAINER */}
        <div 
          ref={rowRef}
          style={{
            display: 'flex',
            overflowX: 'auto',
            // Padding reduced, just enough for shadow
            padding: '20px 40px', 
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            scrollBehavior: 'smooth',
            alignItems: 'center', // Keep cards vertically centered
            height: '320px' // Fixed height for the row container
          }}
        >
          {/* Add LayoutGroup to synchronize animations across the row */}
          {videoList.map((video) => (
             <ExpandableMovieCard key={video._id} video={video} />
          ))}
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scroll('right')}
          style={{
            position: 'absolute', top: 0, bottom: 0, right: 0, zIndex: 20,
            background: 'linear-gradient(to left, rgba(0,0,0,0.7), transparent)',
            border: 'none', color: 'white', width: '50px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: 0, transition: 'opacity 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
          onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
        >
          <ChevronRight size={40} />
        </button>

      </div>
      <style jsx>{` div::-webkit-scrollbar { display: none; } `}</style>
    </div>
  );
};

export default MovieSection;