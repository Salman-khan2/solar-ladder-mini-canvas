// src/components/PropertiesPanel.js
import React, { useState, useEffect } from 'react';

export default function PropertiesPanel({ selectedObject, onSetFill, onSetStroke, onUpdateText }){
  const [fill, setFill] = useState('#000000');
  const [stroke, setStroke] = useState('#000000');
  const [text, setText] = useState('');

  useEffect(() => {
    if (!selectedObject) return;
    setFill(selectedObject.fill || '#000000');
    setStroke(selectedObject.stroke || '#000000');
    setText(selectedObject.text || '');
  }, [selectedObject]);

  if (!selectedObject) return <div><em>No object selected</em></div>;

  return (
    <div>
      <h4>Properties</h4>
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        <label>Fill</label>
        <input type="color" value={fill} onChange={e => { setFill(e.target.value); onSetFill(e.target.value); }} />
        <label>Stroke</label>
        <input type="color" value={stroke} onChange={e => { setStroke(e.target.value); onSetStroke(e.target.value); }} />
        { (selectedObject.type === 'i-text' || selectedObject.type === 'textbox' || selectedObject.text) && (
          <>
            <label>Text</label>
            <input value={text} onChange={e => { setText(e.target.value); onUpdateText(e.target.value); }} />
          </>
        )}
      </div>
    </div>
  );
}
