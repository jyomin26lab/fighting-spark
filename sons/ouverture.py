# Bande-son de la cinématique d'ouverture. python sons/ouverture.py enregistre les prises manquantes dans sons/originaux
# (supprimer un fichier pour le refaire), les monte aux instants du film et écrit ../ouverture-son.js : musique et bruitages à part,
# pour suivre les deux réglages de volume du jeu.
import base64, json, os, subprocess, sys, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import generer
from generer import RATE, RAW, highpass

HERE = os.path.dirname(os.path.abspath(__file__))
LENGTH = 17.0
# nom: (description, secondes)
SOUNDS = {
    "ouv_etincelle": ("A tiny crystalline spark being born in total silence: one delicate glass chime, then faint glittering high crystal particles slowly gathering, magical, intimate, very clean", 3),
    "ouv_noyau": ("Unstable energy core humming and growing: deep warm electric hum rising slowly, soft electrical flickers around it, alive, mysterious, sci-fi", 3.2),
    "ouv_coeur": ("One single very deep heartbeat, lub-dub, huge low sub thump, close, cinematic, dry", 1),
    "ouv_aspire": ("Fast reverse suction whoosh, energy imploding into a single point, ending in an abrupt dead stop, cinematic", 1),
    "ouv_chute": ("A shooting star falling through space faster and faster: stylized whistling descent, accelerating airy whoosh, building intensity until the very end, cinematic", 3.2),
    "ouv_contact": ("Cinematic deep impact: one enormous low sub boom, soft attack, then a long atmospheric resonance ringing around a whole planet", 4),
    "ouv_onde": ("Wide shimmering energy wave sweeping outward across a planet, smooth airy whoosh with glowing electrical shimmer", 2),
    "ouv_veines": ("Electric arcs spreading and branching everywhere, delicate crackling multiplying from a few to thousands, glittering crystal sparks igniting, growing", 4.5),
    "ouv_explosion": ("Gigantic cinematic explosion of crystal and energy: massive punchy impact, bright glass shards bursting in every direction, electric discharge, long glittering tail", 4),
    "ouv_choc": ("Arcade fighting game title impact: heavy punchy metallic slam with electric zap, short, powerful, dry", 1.4),
    "ouv_eclat": ("One bright crystal glint, star sparkle ping, clean, high, short shimmer tail", 1.2),
    "ouv_crepite": ("Short last electric crackle, energy discharging and fading out", 1),
}
# nom: (description, secondes)
MUSIC = {
    "ouv_montee": ("Epic orchestral and electronic trailer build-up, D minor, 120 BPM. Starts instantly with a tense pulsing synth arpeggio and low strings, no silent intro. "
                   "Every second adds a layer: rising string ostinato, ethereal synthetic choir, French horns, taiko rolls, bright bells. Emotional and awe-inspiring, "
                   "continuous crescendo that never releases and reaches its maximum in the very last second. Birth of a legend. Instrumental.", 10),
    "ouv_signature": ("Short title logo sting of a Japanese arcade fighting game, D minor resolving to D major, starts instantly. "
                      "A memorable heroic motif of five notes played by bright brass and electric lead guitar over one huge taiko and orchestra hit, "
                      "then a sparkling synth bell answer and a ringing final chord fading out. Triumphant, sporty, iconic, instantly recognizable. Instrumental.", 6),
}

# Montage : [prise, instant du film, volume, options]. from/to : bornes dans la prise, back : à l'envers, speed : vitesse, up/down : fondus.
FX = [
    ["ouv_etincelle", .3, .9, {}], ["ouv_noyau", .5, .3, {"to": 2.3, "up": 1.6, "down": .12}],
    ["ouv_coeur", 1.1, .8, {}], ["ouv_coeur", 1.75, 1.0, {}], ["ouv_coeur", 2.2, 1.2, {}],
    ["ouv_aspire", 2.05, .3, {"down": .05}],
    ["ouv_chute", 2.68, .55, {"back": True, "up": .5, "down": .03}],
    ["ouv_coeur", 5.98, .9, {"speed": .7}],
    ["ouv_contact", 6.49, .95, {}], ["ouv_eclat", 6.5, .35, {"speed": .8}], ["ouv_onde", 6.45, .5, {}],
    ["ouv_veines", 7.5, .55, {"to": 3.8, "up": 2.6, "down": .03}],
    ["ouv_coeur", 9.25, .7, {}], ["ouv_coeur", 9.75, .8, {}], ["ouv_coeur", 10.25, .9, {}], ["ouv_coeur", 10.75, 1.0, {}],
    ["ouv_aspire", 10.55, .6, {"down": .03}],
    ["ouv_explosion", 11.5, 1.05, {"from": "hit"}], ["ouv_contact", 11.5, .7, {}],
    ["ouv_etincelle", 12.15, .5, {"speed": 1.3}],
    ["ouv_choc", 13.1, .5, {"from": "hit"}], ["ouv_choc", 13.6, .9, {"from": "hit", "speed": .85}], ["ouv_contact", 13.6, .5, {"speed": 1.2}],
    ["ouv_eclat", 14.05, .8, {}], ["ouv_crepite", 14.75, .4, {}],
]
SCORE = [["ouv_montee_b", 2.85, 1.5, {"to": 8.45, "down": .012}], ["ouv_signature_c", 13.565, .8, {}]]


def take(name, opt):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(RAW, name + ".mp3"), "-f", "f32le", "-ac", "2", "-ar", str(int(RATE / opt.get("speed", 1))), "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    if opt.get("back"):
        x = x[::-1]
    a = opt.get("from", 0)
    if a == "hit":  # le choc tombe sur l'image : départ juste avant l'attaque
        level = np.abs(x).max(1)
        a = max(0, int(np.argmax(level > .5 * level.max())) / RATE - .004)
    x = x[int(a * RATE):int(opt.get("to", 99) * RATE)].copy()
    for edge, k in ((slice(None), "up"), (slice(None, None, -1), "down")):
        n = min(len(x), int(opt.get(k, .003) * RATE))
        x[edge][:n] *= np.linspace(0, 1, n, dtype=np.float32)[:, None]
    return x


def mix(tracks, loud):
    out = np.zeros((int(LENGTH * RATE), 2), np.float32)
    for name, at, volume, opt in tracks:
        x = take(name, opt) * volume
        i = int(at * RATE)
        n = min(len(x), len(out) - i)
        out[i:i + n] += x[:n]
    # La montée s'arrête net : vrai silence avant l'explosion.
    a, b = int(11.3 * RATE), int(11.49 * RATE)
    out[a:b] *= np.linspace(1, 0, b - a, dtype=np.float32)[:, None] ** 8
    out[-RATE:] *= np.linspace(1, 0, RATE, dtype=np.float32)[:, None]
    out = np.tanh(highpass(out, 28) * loud) * .95
    ogg = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-", "-c:a", "libopus", "-b:a", "96k", "-f", "ogg", "-"],
                         input=out.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return out, base64.b64encode(ogg).decode()


def music(name, take=""):
    path = os.path.join(RAW, name + take + ".mp3")
    if os.path.exists(path):
        return
    prompt, seconds = MUSIC[name]
    body = json.dumps({"prompt": prompt, "music_length_ms": seconds * 1000, "force_instrumental": True}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music", body, {"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try:
        data = urllib.request.urlopen(req, timeout=170).read()
    except urllib.error.HTTPError as e:
        sys.exit(f"{name}: {e.code} {e.read()[:300]}")
    with open(path, "wb") as f:
        f.write(data)
    print("enregistré", name + take)


if __name__ == "__main__":
    generer.SOUNDS.update({k: (p, s, .02) for k, (p, s) in SOUNDS.items()})
    # L'abonnement accepte deux musiques à la fois.
    with ThreadPoolExecutor(4) as fx, ThreadPoolExecutor(2) as songs:
        for j in [fx.submit(generer.record, k) for k in SOUNDS] + [songs.submit(music, k, t) for k in MUSIC for t in ("", "_b", "_c")]:
            j.result()
    data = {"ouv_musique": mix(SCORE, .9), "ouv_effets": mix(FX, .8)}
    for name, (x, code) in data.items():
        print(name, len(code) // 1024, "Ko ", " ".join(f"{20 * np.log10(np.abs(x[int(i * RATE / 2):int((i + 1) * RATE / 2)]).max() + 1e-5):.0f}" for i in range(int(LENGTH * 2))))
    with open(os.path.join(HERE, "..", "ouverture-son.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write("'use strict';\n// Fichier produit par sons/ouverture.py : bande-son de l'ouverture (prises ElevenLabs montées), en Ogg Opus.\nconst openingSound={\n")
        f.write(",\n".join(f" {name}:'{code}'" for name, (_, code) in data.items()) + "\n};\n")
