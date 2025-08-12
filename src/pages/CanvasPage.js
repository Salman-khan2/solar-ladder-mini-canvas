// src/pages/CanvasPage.js
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import * as fabric from 'fabric';
import debounce from 'lodash.debounce';
import {
  doc as firestoreDoc,
  getDoc,
  setDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import Toolbar from '../components/Toolbar';
import PropertiesPanel from '../components/PropertiesPanel';

export default function CanvasPage() {
  const { id: sceneId } = useParams();
  const canvasElRef = useRef(null);
  const fabricRef = useRef(null);
  const applyingRemoteRef = useRef(false);
  const clientIdRef = useRef(`client_${Math.random().toString(36).slice(2, 9)}`);
  const [selectedObject, setSelectedObject] = useState(null);

  const getDocRef = () => firestoreDoc(db, 'scenes', sceneId);

  const saveToFirestore = useCallback(async () => {
    try {
      const c = fabricRef.current;
      if (!c) return;
      applyingRemoteRef.current = true;

      const json = c.toJSON();
      const docRef = getDocRef();

      await setDoc(docRef, {
        content: json,
        updatedAt: serverTimestamp(),
        lastSavedBy: clientIdRef.current
      }, { merge: true });

      setTimeout(() => {
        applyingRemoteRef.current = false;
      }, 200);
    } catch (e) {
      console.error('save error', e);
      applyingRemoteRef.current = false;
    }
  }, [sceneId]);

  const debouncedSave = useCallback(debounce(() => {
    saveToFirestore();
  }, 1500), [saveToFirestore]);

  useEffect(() => {
    if (!sceneId) return;

    // Canvas dimensions
    const canvasHeight = 600;
    const canvasWidth = window.innerWidth - 280;

    // Initialize Fabric canvas
    const canvas = new fabric.Canvas(canvasElRef.current, {
      backgroundColor: '#fff',
      preserveObjectStacking: true,
      selection: true
    });

    canvas.setHeight(canvasHeight);
    canvas.setWidth(canvasWidth);

    fabricRef.current = canvas;

    const updateSelection = () => {
      const obj = canvas.getActiveObject();
      setSelectedObject(obj ? obj.toObject(['id']) : null);
    };

    canvas.on('selection:created', updateSelection);
    canvas.on('selection:updated', updateSelection);
    canvas.on('selection:cleared', () => setSelectedObject(null));

    const queueSave = () => {
      if (applyingRemoteRef.current) return;
      debouncedSave();
    };
    canvas.on('object:modified', queueSave);
    canvas.on('path:created', queueSave);

    let unsub = () => {};
    (async () => {
      const docRef = getDocRef();
      try {
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data && data.content) {
            applyingRemoteRef.current = true;
            console.log('data content---', data.content);

            canvas.loadFromJSON(data.content, () => {
              requestAnimationFrame(() => {
                canvas.setHeight(canvasHeight);
                canvas.setWidth(canvasWidth);
                canvas.renderAll();

                applyingRemoteRef.current = false;

                console.log('[LOAD] Canvas fully loaded from Firestore:', canvas.toJSON());
              });
            });
          }
        } else {
          // Create document if not exists
          await setDoc(docRef, {
            content: canvas.toJSON(),
            updatedAt: serverTimestamp(),
            lastSavedBy: clientIdRef.current
          });
        }
      } catch (e) {
        console.error('initial load error', e);
      }

      // Live updates
      unsub = onSnapshot(docRef, (docSnap) => {
        const data = docSnap.data();
        if (!data || !data.content) return;
        if (data.lastSavedBy === clientIdRef.current) return;
        if (applyingRemoteRef.current) return;

        try {
          const currentJSON = canvas.toJSON();
          const remoteJSON = data.content;
          if (JSON.stringify(currentJSON) === JSON.stringify(remoteJSON)) return;

          applyingRemoteRef.current = true;
          canvas.loadFromJSON(remoteJSON, () => {
            requestAnimationFrame(() => {
              canvas.setHeight(canvasHeight);
              canvas.setWidth(canvasWidth);
              canvas.renderAll();

              applyingRemoteRef.current = false;
              console.log('[SNAPSHOT] Canvas updated from Firestore');
            });
          });
        } catch (e) {
          console.error('snapshot apply error', e);
          applyingRemoteRef.current = false;
        }
      });
    })();

    return () => {
      unsub();
      debouncedSave.cancel && debouncedSave.cancel();
      try { canvas.dispose(); } catch {}
      fabricRef.current = null;
    };
  }, [sceneId, debouncedSave, saveToFirestore]);

  // Shape methods
  const addRect = async () => {
    const rect = new fabric.Rect({
      left: 100, top: 100, width: 120, height: 80,
      fill: '#f59', stroke: '#333', strokeWidth: 1
    });
    fabricRef.current.add(rect);
    fabricRef.current.setActiveObject(rect);
    await saveToFirestore();
  };

  const addCircle = async () => {
    const circle = new fabric.Circle({
      left: 140, top: 140, radius: 50,
      fill: '#59f', stroke: '#333'
    });
    fabricRef.current.add(circle);
    fabricRef.current.setActiveObject(circle);
    await saveToFirestore();
  };

  const addText = async () => {
    const itext = new fabric.IText('Edit me', {
      left: 160, top: 160, fontSize: 24
    });
    fabricRef.current.add(itext);
    fabricRef.current.setActiveObject(itext);
    itext.enterEditing?.();
    await saveToFirestore();
  };

  const togglePen = () => {
    const c = fabricRef.current;
    c.isDrawingMode = !c.isDrawingMode;
    if (c.isDrawingMode) c.freeDrawingBrush.width = 3;
  };

  const deleteSelection = async () => {
    const c = fabricRef.current;
    const active = c.getActiveObjects();
    if (active.length) {
      active.forEach(o => c.remove(o));
      c.discardActiveObject();
      c.requestRenderAll();
      await saveToFirestore();
    }
  };

  const clearAll = async () => {
    const c = fabricRef.current;
    c.clear();
    c.backgroundColor = '#fff';
    c.requestRenderAll();
    await saveToFirestore();
  };

  const setFill = (color) => {
    const obj = fabricRef.current.getActiveObject();
    if (!obj) return;
    obj.set('fill', color);
    fabricRef.current.requestRenderAll();
    debouncedSave();
  };

  const setStroke = (color) => {
    const obj = fabricRef.current.getActiveObject();
    if (!obj) return;
    obj.set('stroke', color);
    fabricRef.current.requestRenderAll();
    debouncedSave();
  };

  const updateText = (text) => {
    const obj = fabricRef.current.getActiveObject();
    if (!obj) return;
    if ((obj.isType && obj.isType('i-text')) || obj.type === 'textbox') {
      obj.text = text;
      fabricRef.current.requestRenderAll();
      debouncedSave();
    }
  };

  const shareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    } catch {
      alert(window.location.href);
    }
  };

  const downloadPNG = () => {
    const dataURL = fabricRef.current.toDataURL({ format: 'png', multiplier: 2 });
    const a = document.createElement('a');
    a.href = dataURL;
    a.download = `canvas-${sceneId}.png`;
    a.click();
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ width: 450, padding: 12, borderRight: '1px solid #eee' }}>
        <Toolbar
          addRect={addRect}
          addCircle={addCircle}
          addText={addText}
          
          deleteSelection={deleteSelection}
          clearAll={clearAll}
          shareLink={shareLink}
          downloadPNG={downloadPNG}
        />
      </div>

      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <canvas
          ref={canvasElRef}
          width={window.innerWidth - 280}
          height={600}
          style={{ border: '1px solid #ccc' }}
        />
      </div>

      <div style={{ width: 240, padding: 12, borderLeft: '1px solid #eee' }}>
        <PropertiesPanel
          selectedObject={fabricRef.current?.getActiveObject()}
          onSetFill={setFill}
          onSetStroke={setStroke}
          onUpdateText={updateText}
        />
        <div style={{ marginTop: 12 }}>
          <small>Scene ID: {sceneId}</small>
        </div>
      </div>
    </div>
  );
}
