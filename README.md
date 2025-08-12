# Collaborative Canvas Editor

## What I Built

A real-time collaborative canvas editor using React, Fabric.js, and Firebase Firestore. Users can add shapes (rectangles, circles), text, freehand drawings, and manipulate properties like fill and stroke colors. The canvas state syncs in real-time via Firestore, allowing multiple users to collaborate seamlessly without logging in. It supports saving, loading, sharing via URL, and downloading the canvas as a PNG image.

## Trade-offs Made

- **Realtime syncing:** Used Firestore's `onSnapshot` for simplicity and ease of integration instead of building a custom WebSocket server. This reduces backend complexity but might have minor latency or scaling limits.
- **Undo/Redo:** Did not implement undo/redo functionality to keep the project scope manageable.
- **Authentication:** No user authentication is implemented, so collaboration is anonymous but simple.
- **Performance:** Debounced saving reduces write operations but could still be optimized for very large canvases.

## Bonus Features

- Shareable URL copied to clipboard for easy collaboration.
- Download canvas as a high-resolution PNG.
- Basic properties panel to edit fill and stroke colors and text content.
- Responsive layout with toolbar, canvas, and properties panel.
