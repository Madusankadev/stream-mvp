"use client";
import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, Search } from 'lucide-react';
import VideoCard from './VideoCard'; // Re-using your existing card
import { motion, AnimatePresence } from 'framer-motion';

const SearchOverlay = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("");
  const [videos, setVideos] = useState([]); // All videos
  const [displayVideos, setDisplayVideos] = useState([]); // Filtered videos
  const [activeFilter, setActiveFilter] = useState("All");

  // Mock Filters based on your design
  const filters = ["All", "TVSeries", "Movie", "Anime", "Hollywood"];

  // 1. Fetch Data on Mount (so it's ready instantly)
  useEffect(() => {
    if (isOpen) {
      fetch('http://localhost:8000/videos')
        .then(res => res.json())
        .then(data => {
          setVideos(data);
          setDisplayVideos(data.slice(0, 8)); // Initial "Popular" set
        })
        .catch(err => console.error(err));
    }
  }, [isOpen]);

  // 2. Handle Search & Filtering Logic
  useEffect(() => {
    if (!videos.length) return;

    let result = videos;

    // A. Filter by Text
    if (query.trim()) {
      result = result.filter(v => 
        v.title.toLowerCase().includes(query.toLowerCase())
      );
    }

    // B. Filter by Category (Mock logic since we don't have real categories yet)
    // In a real app, you would check: v.category === activeFilter
    if (activeFilter !== "All") {
      // For demo: Just shuffle or limit results to simulate filtering
      result = result.slice(0, 5); 
    }

    setDisplayVideos(result);

  }, [query, activeFilter, videos]);

  // Prevent background scrolling when open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            backgroundColor: '#1a1a1a', zIndex: 2000, overflowY: 'auto',
            padding: '20px'
          }}
        >
          {/* --- TOP BAR --- */}
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            
            {/* Input Row */}
            <div style={{ 
              display: 'flex', alignItems: 'center', gap: '15px', 
              borderBottom: '1px solid #333', paddingBottom: '15px', marginBottom: '20px'
            }}>
              <button 
                onClick={onClose}
                style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
              >
                <ChevronLeft size={28} />
              </button>
              
              <input 
                type="text" 
                placeholder="Search..." 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
                style={{
                  flex: 1, background: 'transparent', border: 'none', 
                  color: 'white', fontSize: '1.2rem', outline: 'none'
                }}
              />
              
              {query && (
                <button onClick={() => setQuery("")} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              )}
            </div>

            {/* Filter Chips */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', flexWrap: 'wrap' }}>
              {filters.map(filter => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  style={{
                    padding: '8px 20px', borderRadius: '20px', border: 'none',
                    fontSize: '0.9rem', cursor: 'pointer',
                    backgroundColor: activeFilter === filter ? 'white' : '#333',
                    color: activeFilter === filter ? 'black' : 'white',
                    fontWeight: activeFilter === filter ? 'bold' : 'normal',
                    transition: 'all 0.2s'
                  }}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* --- RESULTS GRID --- */}
            <h2 style={{ fontSize: '1.2rem', color: 'white', marginBottom: '20px' }}>
              {query ? "Search Results" : "Popular Search"}
            </h2>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
              gap: '20px' 
            }}>
              {displayVideos.map(video => (
                // We use a simplified wrapper for standard cards in grid
                <div key={video._id} style={{ width: '100%' }}>
                  <VideoCard 
                    video={video} 
                    onClick={(v) => window.location.href=`/watch/${v._id}`} 
                  />
                </div>
              ))}
            </div>

            {displayVideos.length === 0 && (
              <div style={{ textAlign: 'center', color: '#666', marginTop: '50px' }}>
                <Search size={48} style={{ opacity: 0.2, marginBottom: '10px' }} />
                <p>No results found for "{query}"</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchOverlay;