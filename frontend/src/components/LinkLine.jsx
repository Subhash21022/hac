import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function LinkLine({ link }) {
  const lineRef = useRef(null);
  const [positions, setPositions] = useState(null);

  useEffect(() => {
    const updatePositions = () => {
      const el1 = document.getElementById(`idea-card-${link.idea_id_1}`);
      const el2 = document.getElementById(`idea-card-${link.idea_id_2}`);
      
      if (el1 && el2) {
        const rect1 = el1.getBoundingClientRect();
        const rect2 = el2.getBoundingClientRect();
        
        // We need coordinates relative to the board container.
        // Assuming LinkLine is rendered inside a relative container that covers the board.
        // For simplicity in this demo, let's just use the centers of the cards.
        
        const boardRect = el1.parentElement.parentElement.getBoundingClientRect(); // rough guess
        
        const x1 = rect1.left + rect1.width / 2 - boardRect.left;
        const y1 = rect1.top + rect1.height / 2 - boardRect.top;
        const x2 = rect2.left + rect2.width / 2 - boardRect.left;
        const y2 = rect2.top + rect2.height / 2 - boardRect.top;
        
        const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
        const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
        
        setPositions({ x: x1, y: y1, length, angle });
      }
    };

    updatePositions();
    window.addEventListener('resize', updatePositions);
    // Needs a slight delay to ensure cards are mounted and laid out
    setTimeout(updatePositions, 100);

    return () => window.removeEventListener('resize', updatePositions);
  }, [link]);

  useEffect(() => {
    if (positions && lineRef.current) {
      gsap.fromTo(lineRef.current, 
        { width: 0, opacity: 0 }, 
        { width: positions.length, opacity: 0.5, duration: 0.8, ease: "power2.out" }
      );
    }
  }, [positions]);

  if (!positions) return null;

  return (
    <div
      ref={lineRef}
      style={{
        position: 'absolute',
        top: `${positions.y}px`,
        left: `${positions.x}px`,
        width: `${positions.length}px`,
        height: '2px',
        background: 'var(--accent)',
        transformOrigin: '0 50%',
        transform: `rotate(${positions.angle}deg)`,
        zIndex: 1, // behind cards
        pointerEvents: 'none'
      }}
    >
      <div style={{
        position: 'absolute',
        top: '-20px',
        left: '50%',
        transform: 'translateX(-50%) rotate('+ (-positions.angle) +'deg)',
        background: 'var(--card-bg)',
        padding: '2px 8px',
        borderRadius: '8px',
        fontSize: '10px',
        color: 'var(--text-secondary)',
        whiteSpace: 'nowrap',
        border: '1px solid var(--card-border)'
      }}>
        {link.relationship}
      </div>
    </div>
  );
}
