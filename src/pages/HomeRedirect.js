// src/pages/HomeRedirect.js
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { nanoid } from 'nanoid';

export default function HomeRedirect(){
  const navigate = useNavigate();
  useEffect(() => {
    const id = nanoid(10);
    navigate(`/canvas/${id}`);
  }, [navigate]);
  return null;
}
