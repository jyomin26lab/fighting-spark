# Musiques ElevenLabs du jeu. python sons/musique.py enregistre les thèmes manquants dans sons/originaux
# (supprimer un fichier pour le refaire), cherche la meilleure boucle et écrit ../music-data.js.
import base64, json, os, re, subprocess, sys, urllib.error, urllib.request
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "originaux")
RATE = 48000
LOUDNESS = -15  # en LUFS, musique réglée à 10 : les coups passent toujours devant
COMMON = " Strictly steady tempo from first to last beat, constant full energy, no intro, no breakdown, no ending, no fade out. Instrumental video game loop."
# nom: (description, secondes)
THEMES = {
    "menu": ("Character select theme of a stylish shonen anime fighting game. 100 BPM, D minor. Confident head-nodding hip-hop drums, "
             "fat electric bass riff, funky wah guitar, plucked shamisen hook, short brass stabs, taiko accents. Cool, cocky, waiting for the fight.", 80),
    "toit": ("Battle theme of a shonen anime fighting game on a city rooftop at sunset. 160 BPM, D minor. Driving Japanese rock, "
             "palm-muted distorted guitars, heroic lead guitar melody, punchy live drums, slap bass, bright brass hits, slight hip-hop swagger. Explosive and heroic.", 90),
    "cour": ("Battle theme of a shonen anime fighting game in a martial arts dojo. 150 BPM, A minor. Thundering taiko ensemble and rock drums, "
             "fierce shamisen riff, shakuhachi flute melody, heavy low guitars, koto runs. Tense rivalry, warrior spirit.", 90),
    # Arcade : un filtre s'ouvre avec l'intensité (sound.js), le morceau reste donc plein d'un bout à l'autre.
    "arcade": ("Arcade mode theme of a stylish shonen anime fighting game, choosing the next rival. 128 BPM, E minor. Pulsing analog synth bass arpeggio, "
             "breakbeat drums, bright electric guitar stabs, sparkling synth hook, growing electric energy. Playful, daring, burning.", 80),
    "finale": ("Final opponent battle theme of a shonen anime fighting game. 172 BPM, C minor. Epic Japanese metal, double kick drums, orchestral strings and choir, "
             "soaring lead guitar, taiko thunder, relentless intensity. The last fight at the top of the world.", 90),
    # Mode Histoire : trois lieux de l'âme. La ville accompagne de longues promenades : elle reste légère.
    "ville": ("Overworld theme of a warm Japanese adventure RPG, a small seaside town between mountains on a bright morning. 108 BPM, G major. Light acoustic guitar, "
              "bouncy bass, brushed drums and claps, playful marimba, a whistled flute melody, soft strings. Cheerful, gentle, full of curiosity, never tiring, melody with room to breathe.", 100),
    "academie": ("Campus theme of a Japanese school adventure RPG, a grand academy where young athletes train. 124 BPM, D major. Noble brass and strings over a light pop rhythm section, "
                 "snare drum march accents, glockenspiel, piano, slap bass. Bright, proud, inspiring first day, light enough to walk around to.", 90),
    "mystere": ("Quiet mystery theme of a Japanese adventure RPG at dusk in empty streets. 84 BPM, F minor. Muted piano notes, low pulsing analog synth, bowed bass, ticking hi-hat, "
                "a distant glassy bell motif. Unsettling, restrained, something is watching.", 80),
}


def record(name):
    path = os.path.join(RAW, "musique_" + name + ".mp3")
    if os.path.exists(path):
        return
    prompt, seconds = THEMES[name]
    body = json.dumps({"prompt": prompt + COMMON, "music_length_ms": seconds * 1000, "force_instrumental": True}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music", body,
                                 {"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try:
        data = urllib.request.urlopen(req, timeout=170).read()
    except urllib.error.HTTPError as e:
        sys.exit(f"{name}: {e.code} {e.read()[:400]}")
    with open(path, "wb") as f:
        f.write(data)
    print("enregistré", name, len(data) // 1024, "Ko")


def bands(x, hop, size, count):
    """énergie en décibels par bande d'octave fractionnée, une ligne toutes les `hop` prises"""
    mono = np.pad(x.mean(1), size // 2)
    frames = np.lib.stride_tricks.sliding_window_view(mono, size)[::hop] * np.hanning(size).astype(np.float32)
    power = np.abs(np.fft.rfft(frames, axis=1)) ** 2
    edges = np.unique(np.geomspace(50, 14000, count + 1) * size / RATE).astype(int)
    edges = np.unique(np.maximum(edges, 1))
    return np.log10(np.add.reduceat(power, edges, axis=1)[:, :-1] + 1e-4)


def find_loop(x):
    """(début, fin) en prises : les deux endroits du morceau dont les alentours se ressemblent le plus"""
    hop = RATE // 100
    f = bands(x, hop, 4096, 48)
    # Le spectre porte l'harmonie, ses montées portent le rythme.
    rise = np.maximum(np.diff(f, axis=0, prepend=f[:1]), 0)
    f = np.hstack([f - f.mean(0), 3 * (rise - rise.mean(0))])
    f /= np.linalg.norm(f, axis=1, keepdims=True)
    best = (-1, 0, 0)
    before, after = 150, 400
    last = len(f) - 300  # les dernières secondes retombent
    for lag in range(3200, last - before - after):
        same = np.concatenate([[0], np.cumsum((f[:last - lag] * f[lag:last]).sum(1))])
        score = (same[before + after:] - same[:-before - after]) / (before + after)
        i = int(score.argmax())
        if score[i] > best[0]:
            best = (float(score[i]), i + before, lag)
    score, a, lag = best
    # La couture se cache juste avant l'attaque la plus franche des environs.
    hit = rise.sum(1)
    a += int(hit[a - 60:a + 60].argmax()) - 60
    # Calage fin, à la milliseconde, sur les attaques.
    ms = RATE // 1000
    a, b = a * hop, (a + lag) * hop
    def attacks(at, n):
        e = bands(x[at - n * ms:at + (n + 1) * ms], ms, 512, 12)
        return np.maximum(np.diff(e, axis=0), 0)
    here, there = attacks(a, 1500), attacks(b, 1525)
    match = [(here * there[k:k + len(here)]).sum() for k in range(51)]
    b += (int(np.argmax(match)) - 25) * ms
    return a - 12 * ms, b - 12 * ms, score


def decode(name):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(RAW, "musique_" + name + ".mp3"), "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def prepare(name):
    x = decode(name)
    a, b, score = find_loop(x)
    # La fin de la boucle se fond dans ce qui précédait son début : le retour est continu.
    fade, tail = RATE // 20, RATE // 5
    w = np.linspace(0, np.pi / 2, fade)[:, None]
    x[b - fade:b] = x[b - fade:b] * np.cos(w) + x[a - fade:a] * np.sin(w)
    x[b:b + tail] = x[a:a + tail]
    first = max(0, int(np.argmax(np.abs(x).max(1) > .05)) - RATE // 200)
    x = x[first:b + tail].astype(np.float32)
    x[:48] *= np.linspace(0, 1, 48)[:, None].astype(np.float32)
    pcm = ["-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-"]
    heard = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *pcm, "-af", "ebur128", "-f", "null", "-"], input=x.tobytes(), capture_output=True, check=True).stderr.decode()
    x *= 10 ** ((LOUDNESS - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", heard)[-1])) / 20)
    ogg = subprocess.run(["ffmpeg", "-v", "error", *pcm, "-c:a", "libopus", "-b:a", "96k", "-f", "ogg", "-"], input=x.tobytes(), capture_output=True, check=True).stdout
    return name, ogg, (a - first) / RATE, (b - first) / RATE, score


if __name__ == "__main__":
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(record, THEMES))
    with ProcessPoolExecutor(3) as pool:
        done = list(pool.map(prepare, THEMES))
    for name, ogg, start, end, score in done:
        assert score > .6 and end - start > 30, name
        print(f"{name:5} ouverture {start:5.2f} s, boucle {end - start:5.2f} s, ressemblance {score:.2f}, {len(ogg) // 1024} Ko")
    with open(os.path.join(HERE, "..", "music-data.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write("'use strict';\n// Fichier produit par sons/musique.py : musiques ElevenLabs en Ogg Opus, boucle en secondes.\nconst songs={\n")
        f.write(",\n".join(f" {name}:{{start:{start:.6f},end:{end:.6f},data:'{base64.b64encode(ogg).decode()}'}}" for name, ogg, start, end, _ in done) + "\n};\n")
