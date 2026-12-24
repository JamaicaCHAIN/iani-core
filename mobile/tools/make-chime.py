"""Makes assets/chime.wav, the two notes a seller hears. Run from mobile/."""

import math
import struct
import wave

RATE = 44_100
NOTES = [(0.0, 1046.5), (0.13, 1568.0)]  # start in seconds, pitch in hertz
LENGTH = 0.9


def sample(t):
    total = 0.0
    for start, pitch in NOTES:
        age = t - start
        if age >= 0:
            swell = min(age / 0.005, 1) * math.exp(-5 * age)
            tone = math.sin(2 * math.pi * pitch * age)
            shine = 0.3 * math.sin(4 * math.pi * pitch * age)
            total += 0.38 * swell * (tone + shine)
    return total * min((LENGTH - t) / 0.05, 1)


with wave.open("assets/chime.wav", "wb") as out:
    out.setnchannels(1)
    out.setsampwidth(2)
    out.setframerate(RATE)
    for i in range(int(RATE * LENGTH)):
        out.writeframes(struct.pack("<h", round(32_767 * max(-1, min(1, sample(i / RATE))))))
