import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import '../styles.css';
import '../modules.css';
import '../public.css';
import './react.css';
import './dashboard.css';
import './landing.css';

const recoveryRoute=new URLSearchParams(location.search).get('route');if(recoveryRoute&&recoveryRoute.startsWith('/')&&!recoveryRoute.startsWith('//'))history.replaceState(null,'',`${import.meta.env.BASE_URL.replace(/\/$/,'')}${recoveryRoute}`);
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
