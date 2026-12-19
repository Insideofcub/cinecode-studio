"""Render exact 9:16 frames using Chromium; encode with local FFmpeg."""
import argparse, pathlib, shutil, subprocess, tempfile, os
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--scene', choices=['moon','cosmos','aurora'], default='moon')
    p.add_argument('--duration',type=int,default=20,choices=range(1,61),metavar='1-60')
    p.add_argument('--fps',type=int,choices=[24,30,60],default=30)
    p.add_argument('--quality',choices=['low','medium','high'],default='high')
    p.add_argument('--title',default=None)
    p.add_argument('--code',action='store_true')
    p.add_argument('--audio',type=pathlib.Path)
    p.add_argument('--output',type=pathlib.Path,default=pathlib.Path('cinecode-reel.mp4'))
    p.add_argument('--port',type=int,default=5173)
    p.add_argument('--chromium',default=os.environ.get('CHROMIUM_PATH'))
    a=p.parse_args()
    if not shutil.which('ffmpeg'): p.error('FFmpeg must be installed and on PATH')
    if a.audio and not a.audio.is_file(): p.error('Audio file not found')
    if a.output.suffix.lower()!='.mp4': p.error('Output must end in .mp4')
    w,h={'low':(360,640),'medium':(540,960),'high':(1080,1920)}[a.quality]
    query={'reel':'','render':'','scene':a.scene,'q':a.quality,'duration':a.duration}
    if a.title is not None: query['title']=a.title
    if a.code: query['code']=''
    with tempfile.TemporaryDirectory(prefix='cinecode-') as temp:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=a.chromium)
            page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
            page.goto(f'http://127.0.0.1:{a.port}/?'+urlencode(query),wait_until='load')
            page.wait_for_function('window.reelReady === true')
            for i in range(a.fps*a.duration):
                page.evaluate('(t)=>window.setTime(t)',i/a.fps)
                page.locator('#view').screenshot(path=f'{temp}/frame-{i:05d}.png',animations='disabled')
                if i%a.fps==0: print(f'{i//a.fps}/{a.duration} seconds rendered',flush=True)
            browser.close()
        cmd=['ffmpeg','-n','-hide_banner','-loglevel','error','-framerate',str(a.fps),'-i',f'{temp}/frame-%05d.png']
        if a.audio: cmd+=['-stream_loop','-1','-i',str(a.audio),'-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','192k','-shortest']
        cmd+=['-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',str(a.output)]
        subprocess.run(cmd,check=True)
    print(f'Saved {a.output}')
if __name__=='__main__': main()
