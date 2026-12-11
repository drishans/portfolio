---
title: A shader you can play
description: Writing a kaleidoscope for a live LED wall, where every input becomes a knob and every knob position has to look good. Notes from a Durga Puja DJ night.
pubDate: 2026-10-15
tags: ['glsl', 'isf', 'shaders', 'live-visuals']
topics: ['graphics']
draft: true
---

In October I built visuals for a Durga Puja DJ and Dandiya night: a
1248×540 LED wall driven from Resolume, and a handful of shaders written
for it. A shader for a live show is a different animal from one for a
screenshot. Someone is going to grab its controls mid-song, so every input is
a knob, and every position of every knob has to look intentional.

## Inputs are a JSON header

The shaders are written in ISF, the Interactive Shader Format: an ordinary
GLSL fragment shader with a JSON block at the top declaring its inputs, each
with a name, a type, a default and a range. Here is the header of the
kaleidoscope effect, trimmed:

```glsl title="DiamondKaleidoscope.fs"
/*{
  "ISFVSN": "2.0",
  "INPUTS": [
    {"NAME":"inputImage","TYPE":"image"},
    {"NAME":"segments","LABEL":"Facets","TYPE":"float","DEFAULT":6.0,"MIN":2.0,"MAX":16.0},
    {"NAME":"zoom","LABEL":"Zoom","TYPE":"float","DEFAULT":1.15,"MIN":0.4,"MAX":3.0},
    {"NAME":"loopSeconds","LABEL":"Cycle (seconds)","TYPE":"float","DEFAULT":16.0,"MIN":4.0,"MAX":60.0},
    {"NAME":"phase","LABEL":"Phase","TYPE":"float","DEFAULT":0.0,"MIN":0.0,"MAX":1.0},
    {"NAME":"animate","LABEL":"Auto animate","TYPE":"bool","DEFAULT":true}
  ]
}*/
```

Getting them into Resolume takes a Wire patch: give each input a Float In
node and copy its default and range from the header. Those become labeled
sliders in Resolume. The `MIN` and `MAX` are design
decisions, not limits: they fence off the parts of the parameter space that
look broken, so nobody can reach them in the dark.

## Every knob position has to work

The kaleidoscope itself is a few lines. Convert the pixel to an angle and a
radius, fold the angle into one mirrored wedge, and sample the source image
there:

```glsl
float sector = TAU / floor(segments + 0.5);
float angle = length(p) < 0.000001 ? 0.0 : atan(p.y,p.x);
angle = abs(mod(angle + t + sector*0.5, sector) - sector*0.5);
```

Two details in those three lines exist only because a human holds the knob:

- **`floor(segments + 0.5)` rounds the facet count.** A fractional count
  leaves one wedge short and tears a seam into the picture. The slider moves
  smoothly; the pattern clicks from six facets to seven.
- **The center is special-cased.** `atan(0, 0)` is undefined on some GPU
  drivers, and the pixel at the exact center of the wall is the one place
  it gets asked.

## Lock it to the beat

Motion comes from one number, `t`, built from a Phase input that runs from
0 to 1:

```glsl
float t = TAU * fract(phase + (animate ? TIME / max(loopSeconds, 0.01) : 0.0));
```

With Auto animate off, Phase alone drives the rotation. In Resolume you set
Phase's animation to BPM Sync and pick a loop length, say eight beats. Now
the kaleidoscope turns once per phrase, in time with the DJ, without the
shader knowing anything about tempo. Tap the tempo when the music changes and
the visuals follow.

That split is the general trick: keep the shader's clock as a 0-to-1 phase,
and let the host decide what drives it.

## Try it

The shaders are in [durga-visuals](https://github.com/drishans/durga-visuals).
Load `shaders/DiamondKaleidoscope.fs` into any ISF host, point it at a camera
or a video, and push Facets between whole numbers to feel the clicks.
