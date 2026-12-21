import {defineConfig} from 'vite';
const githubPagesBase=process.env.GITHUB_PAGES==='true'?'/School-Portal/':'/';
export default defineConfig({
 base:githubPagesBase,
 server:{host:'0.0.0.0',allowedHosts:true},
 preview:{host:'0.0.0.0',allowedHosts:true},
 build:{chunkSizeWarningLimit:600,rollupOptions:{output:{manualChunks(id){
  if(id.includes('/node_modules/@firebase/firestore/'))return 'firebase-firestore';
  if(id.includes('/node_modules/@firebase/auth/'))return 'firebase-auth';
  if(id.includes('/node_modules/@firebase/storage/'))return 'firebase-storage';
  if(id.includes('/node_modules/@firebase/'))return 'firebase-core';
  if(id.includes('/node_modules/firebase/'))return 'firebase-sdk';
  if(id.includes('/node_modules/fflate/'))return 'xlsx-parser';
 }}}}
});
