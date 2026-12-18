import React from 'react';
import './App.css';
import Weather from './weather';

function App() {
  const today = new Date().toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format
  const tomorrow = new Date(new Date().getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // Get tomorrow's date in YYYY-MM-DD format

  return (
    <div className="App">
      <header className="App-header">
        <Weather location="Southampton" days={0} />
      </header>
    </div>
  );
}

export default App;
