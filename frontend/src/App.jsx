import React from 'react';
import ChatPanel from './components/ChatPanel';
import IdeaBoard from './components/IdeaBoard';
import { useIdeas } from './hooks/useIdeas';
import './App.css'; // Extra layout styles if needed

function App() {
  const { ideas, links, updateStateFromSSE } = useIdeas();

  return (
    <div className="app-container">
      <IdeaBoard ideas={ideas} links={links} />
      <ChatPanel onSSEEvent={updateStateFromSSE} />
    </div>
  );
}

export default App;
