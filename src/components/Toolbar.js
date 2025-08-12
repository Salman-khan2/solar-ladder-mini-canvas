import React from 'react';
import { RiRectangleLine } from "react-icons/ri";
import { FaRegCircle } from "react-icons/fa";
import { IoTextOutline } from "react-icons/io5";
import { MdDelete } from "react-icons/md";
import { AiOutlineClear } from "react-icons/ai";
import { FaRegShareFromSquare } from "react-icons/fa6";
import { MdDownload } from "react-icons/md";

export default function Toolbar({
  addRect, addCircle, addText, togglePen, deleteSelection, clearAll, shareLink, downloadPNG
}){
  return (
    <div>
      <h3>Tools</h3>
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        <button onClick={addRect} ><RiRectangleLine className='icno-colors'/>Add Rectangle</button>
        <button onClick={addCircle}><FaRegCircle className='icno-colors'/> Add Circle</button>
        <button onClick={addText}><IoTextOutline className='icno-colors'/> Add Text</button>
        <button onClick={deleteSelection}><MdDelete className='icno-delete'/>Delete Selected</button>
        <button onClick={clearAll}><AiOutlineClear className='icno-delete'/>Clear</button>
        <hr />
        <button onClick={shareLink}><FaRegShareFromSquare className='icno-colors'/>Share Canvas</button>
        <button onClick={downloadPNG}><MdDownload className='icno-colors'/>Download PNG</button>
      </div>
    </div>
  );
}
