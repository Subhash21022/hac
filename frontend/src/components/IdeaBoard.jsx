import React, { useEffect, useRef } from 'react';
import IdeaCard from './IdeaCard';
import LinkLine from './LinkLine';
import gsap from 'gsap';

export default function IdeaBoard({ ideas, links }) {
  const boardRef = useRef(null);

  useEffect(() => {
    // Initial load stagger animation for cards already in the DOM
    if (ideas.length > 0) {
      const cards = boardRef.current.querySelectorAll('.glass');
      gsap.fromTo(cards, 
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }
      );
    }
  }, [ideas.length === 0]); // only run on first populate

  return (
    <div className="ideaboard-container">
      <div className="board-header" style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', letterSpacing: '-0.02em', background: 'linear-gradient(to right, #60a5fa, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Idea Vault
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Your captured thoughts and connections.</p>
      </div>
      
      <div ref={boardRef} style={{ 
        display: 'flex', 
        flexWrap: 'wrap', 
        gap: '24px', 
        alignItems: 'flex-start',
        position: 'relative',
        width: '100%',
        height: 'calc(100% - 100px)',
        overflowY: 'auto'
      }}>
        {links.map(link => (
          <LinkLine key={link.id} link={link} />
        ))}
        
        {ideas.map(idea => (
          <IdeaCard key={idea.id} idea={idea} />
        ))}
        
        {ideas.length === 0 && (
          <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: '40px', width: '100%', textAlign: 'center' }}>
            No ideas yet. Ask the agent to capture one!
          </div>
        )}
      </div>
    </div>
  );
}
