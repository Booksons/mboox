"""Adds Heart and Bella narration to a Studio project file.

usage: python narrate.py MODEL_DIR project.json passages.json out.json
Needs kokoro-onnx, soundfile and ffmpeg; model files come from the
kokoro-onnx "model-files-v1.0" release.
"""
import base64, io, json, subprocess, sys
import soundfile as sf
from kokoro_onnx import Kokoro

models, project, passages, out = sys.argv[1:]
kokoro = Kokoro(models + '/kokoro-v1.0.onnx', models + '/voices-v1.0.bin')
data = json.load(open(project, encoding='utf-8'))
segments = json.load(open(passages, encoding='utf-8'))
clips = [n for n in data['state'].get('narration') or [] if not n.get('auto')]

for name, voice in (('Heart', 'af_heart'), ('Bella', 'af_bella')):
    for i, seg in enumerate(segments, 1):
        samples, rate = kokoro.create(seg['text'], voice=voice, speed=0.95, lang='en-us')
        wav = io.BytesIO()
        sf.write(wav, samples, rate, format='WAV')
        mp3 = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'pipe:0', '-b:a', '64k', '-f', 'mp3', 'pipe:1'],
                             input=wav.getvalue(), capture_output=True, check=True).stdout
        clip = {k: seg[k] for k in ('page', 'block', 'phrase') if k in seg}
        clip.update(auto=True, voice=name, name=f'{name} {i}',
                    data='data:audio/mpeg;base64,' + base64.b64encode(mp3).decode())
        clips.append(clip)
    print(name, 'done', flush=True)

data['state']['narration'] = clips
json.dump(data, open(out, 'w', encoding='utf-8'))
