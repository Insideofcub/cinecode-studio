import http from 'node:http';
import { readFile } from 'node:fs/promises';
const files = { '/': ['index.html','text/html'], '/index.html':['index.html','text/html'], '/studio.js':['studio.js','text/javascript'], '/scenes.js':['scenes.js','text/javascript'], '/style.css':['style.css','text/css'] };
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || '127.0.0.1';
http.createServer(async (req,res)=>{
  const entry=files[new URL(req.url,'http://localhost').pathname];
  if(!entry){res.writeHead(404);res.end('Not found');return;}
  try {res.writeHead(200,{'Content-Type':entry[1]+'; charset=utf-8','Cache-Control':'no-cache'});res.end(await readFile(new URL(entry[0],import.meta.url)));}
  catch {res.writeHead(500);res.end('Unable to load file');}
}).listen(port,host,()=>console.log('CineCode Studio: http://'+host+':'+port));
