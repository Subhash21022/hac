import { useState, useEffect, useCallback } from 'react';

export function useIdeas() {
  const [ideas, setIdeas] = useState([]);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch initial state
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [ideasRes, linksRes] = await Promise.all([
          fetch('http://localhost:8000/ideas'),
          fetch('http://localhost:8000/idea_links')
        ]);
        
        if (ideasRes.ok && linksRes.ok) {
          const ideasData = await ideasRes.json();
          const linksData = await linksRes.json();
          setIdeas(ideasData);
          setLinks(linksData);
        }
      } catch (err) {
        console.error("Error fetching initial data", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchInitialData();
  }, []);

  const updateStateFromSSE = useCallback((event) => {
    if (!event) return;
    
    switch (event.type) {
      case 'idea_added':
        setIdeas(prev => [event.idea, ...prev]);
        break;
      case 'idea_updated':
        setIdeas(prev => prev.map(i => i.id === event.idea.id ? event.idea : i));
        break;
      case 'idea_deleted':
        setIdeas(prev => prev.filter(i => i.id !== event.id));
        setLinks(prev => prev.filter(l => l.idea_id_1 !== event.id && l.idea_id_2 !== event.id));
        break;
      case 'idea_linked':
        setLinks(prev => [...prev, event.link]);
        break;
      default:
        break;
    }
  }, []);

  return { ideas, links, loading, updateStateFromSSE };
}
