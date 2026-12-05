from array import array
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from mix_sound_cues import SAMPLE_RATE, mix, probe


@unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe'), 'FFmpeg is required to mix a video')
class MixSoundCues(unittest.TestCase):
    def test_picture_is_preserved_and_music_ducks_without_moving_foley(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary)
            video = folder / 'picture.mp4'
            voice = folder / 'voice.wav'
            output = folder / 'result.mp4'
            manifest = folder / 'audio_manifest.json'
            cues = folder / 'sound_cues.json'
            self.ffmpeg('-f', 'lavfi', '-i', 'color=blue:s=64x64:r=30:d=4', '-c:v', 'mpeg4', video)
            self.ffmpeg('-f', 'lavfi', '-i',
                        r'aevalsrc=if(between(t\,1\,2)\,0.5*sin(2*PI*600*t)\,0):s=48000:d=4', voice)
            self.ffmpeg('-f', 'lavfi', '-i', 'sine=f=250:r=24000:d=4', folder / 'music.wav')
            self.ffmpeg('-f', 'lavfi', '-i', 'sine=f=1400:r=48000:d=0.3', folder / 'hit.wav')
            manifest.write_text(json.dumps({'assets': [
                {'id': 'music', 'path': 'music.wav', 'duration': 4, 'type': 'short_music'},
                {'id': 'hit', 'path': 'hit.wav', 'duration': 0.3, 'type': 'sfx'},
            ]}))
            cues.write_text(json.dumps({'duration': 4, 'cues': [
                {'asset': 'music', 'time': 0, 'duration': 3.7, 'scene': 'hook_music',
                 'type': 'short_music', 'fade_in': 0.3, 'fade_out': 0.45},
                {'asset': 'hit', 'time': 2.518, 'duration': 0.3, 'scene': 'highlight', 'type': 'sfx'},
            ]}))

            stats = mix(video, manifest, cues, output, voice)
            picture = self.ffmpeg('-i', video, '-map', '0:v:0', '-c', 'copy', '-f', 'hash', '-')
            result = self.ffmpeg('-i', output, '-map', '0:v:0', '-c', 'copy', '-f', 'hash', '-')
            self.assertEqual(picture, result)
            self.assertEqual(stats['cue_count'], 2)
            self.assertLessEqual(stats['true_peak_dbtp'], -1)
            audio = array('f')
            audio.frombytes(self.ffmpeg('-i', output, '-map', '0:a:0', '-ac', '1', '-f', 'f32le', '-'))
            self.assertAlmostEqual(float(probe(output)['format']['duration']), 4)
            self.assertGreaterEqual(len(audio), 4 * SAMPLE_RATE)
            self.assertLess(len(audio) - 4 * SAMPLE_RATE, 1024)  # AAC pads the final packet.
            self.assertLess(self.tone(audio, 250, 1.25, 1.65), self.tone(audio, 250, 0.45, 0.85) * 0.7)
            self.assertLess(self.tone(audio, 250, 3.50, 3.60), self.tone(audio, 250, 0.45, 0.85) * 0.6)
            self.assertLess(self.tone(audio, 1400, 2.48, 2.51), 0.005)
            self.assertGreater(self.tone(audio, 1400, 2.525, 2.565), 0.08)

    @staticmethod
    def ffmpeg(*args):
        return subprocess.check_output(['ffmpeg', '-v', 'error', '-nostdin', *map(str, args)])

    @staticmethod
    def tone(audio, hz, start, end):
        samples = audio[round(start * SAMPLE_RATE):round(end * SAMPLE_RATE)]
        step = hz * math.tau / SAMPLE_RATE
        real = sum(sample * math.sin(i * step) for i, sample in enumerate(samples))
        imaginary = sum(sample * math.cos(i * step) for i, sample in enumerate(samples))
        return 2 * math.hypot(real, imaginary) / len(samples)
