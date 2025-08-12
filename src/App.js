// src/App.js
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomeRedirect from './pages/HomeRedirect';
import CanvasPage from './pages/CanvasPage';

function App(){
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/canvas/:id" element={<CanvasPage />} />
    </Routes>
  );
}

export default App;