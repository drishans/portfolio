---
title: Two mirrors and a hinge
description: How a kaleidoscope works in seven lines of shader code, and why the number that closes the picture also tunes the sound. Part 1 of Dihedra.
pubDate: 2026-11-08
tags: ['metal', 'shaders', 'fm-synthesis', 'iphone-duo']
topics: ['graphics', 'audio']
series:
  id: dihedra
  part: 1
draft: true
---

Stand two mirrors on a table, hinged at one edge, and look into the gap. At
90° you see four copies of whatever sits between them. At 60°, six. At 180/k
degrees, 2k. That pattern is called the dihedral group, and it's where
Dihedra gets its name: an app for Apple's folding iPhone Duo where the
phone's hinge is the pair of mirrors.

This part covers the one idea everything else hangs on.

## The fold

A shader doesn't bounce light off mirrors. It works backwards: for every
pixel on screen, it asks which point in the original picture this pixel is a
reflection of, and paints that. Here is the whole kaleidoscope, from
Dihedra's Metal shader:

```cpp title="Shaders.metal"
static float2 dihedral_fold(float2 p, float k) {
  const float r = length(p);
  // Angle from straight up, clockwise, in (0, 2pi]. The wrap sits at 6 o'clock.
  const float a = atan2(p.x, p.y) + M_PI_F;
  const float w = M_PI_F / k;
  float m = fmod(a, 2.0 * w);
  if (m > w) m = 2.0 * w - m;
  return r * float2(cos(m), sin(m));
}
```

Keep the distance from the center, fold the angle. `w` is the width of one
wedge. `fmod` repeats the picture every two wedges, and the `if` flips every
other wedge, which is exactly what a mirror does. Everything drawn afterwards
only ever sees the first wedge, so whatever sits there appears 2k times.

## When the mirrors don't close

The fold closes cleanly only if 2k wedges fill the circle exactly, which
means k has to be a whole number. Dihedra lets the hinge sit between whole
numbers on purpose, so you can see what happens: the last wedge comes up
short, and a seam opens where the angle wraps, at 6 o'clock.

![The stained-glass picture folded at k = 3, k = 3.5 and k = 5. The middle panel has a visible seam running down from the center](../../../assets/figures/dihedra/fold-k3-k3p5-k5.png)

## The same number in the sound

The drone is two-operator FM synthesis: one sine wave, the modulator, wobbles
the phase of another, the carrier. Dihedra runs the modulator at k times the
carrier's frequency. FM creates partials at the carrier plus and minus whole
multiples of the modulator, so with the carrier on a D at 146.83 Hz:

- **k = 2** puts partials at 1, 3, 5, 7 … times 146.83 Hz. Every one is a
  multiple of the root. In tune.
- **k = 2.3** puts them at 1, 1.3, 3.3, 3.6 … times the root. They're no
  longer multiples of one root, so the drone stops sounding like a single
  pitch.

The condition for a clean picture and the condition for a clean sound are the
same condition. The picture seams exactly when the sound detunes, and both
snap back together at the next whole number. The rest of the app is about
making that number feel good under your thumb.

## Try it

You don't need the phone. The core needs any C++20 compiler and the preview
needs numpy and Pillow:

```bash frame="terminal"
git clone https://github.com/drishans/dihedra && cd dihedra
make -C core test                         # includes the in-tune-only-at-whole-k check
python3 tools/shader_preview.py out.png   # the glass at k = 1, 3, 3.5, 5 and 8
```

Next: turning a noisy hinge reading into clean clicks.
