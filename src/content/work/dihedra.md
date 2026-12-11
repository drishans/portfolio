---
title: Dihedra
summary: A kaleidoscope and drone for iPhone Duo where the hinge is the instrument. Folding the phone changes the mirror angle, so the picture's symmetry and the sound's harmony change together.
role: Solo build
stack: ['Swift', 'C++20', 'Metal', 'AVAudioEngine', 'iOS 27.1']
year: 2026
length: In progress
order: 1
glyph: polar
topics: ['audio', 'graphics']
repo: https://github.com/drishans/dihedra
draft: true
---

Dihedra turns Apple's first foldable into an instrument. Two mirrors meeting
at an angle of 180/k degrees make a kaleidoscope with 2k images, and the
phone's hinge sets k. Open it flat and you get a single mirror; fold it to
about 100° and you get eight.

The sound follows the same number. The drone is two-operator FM with its
ratio set to k:1, and FM is only harmonic when that ratio is a whole number,
the same condition under which the kaleidoscope closes without a seam. So the
picture and the sound lock into place at the same moments, and drift out of
tune together in between.

## How it's built

**The hinge becomes detents.** iOS 27.1 reports the hinge angle with a
stated accuracy of 5°. Dihedra smooths it with a One Euro filter and splits
the fold into eight bands about 11° wide. A new k only commits after the
hinge passes a band's edge by about 2° and rests there for 0.2 s, so a quick
fold changes nothing along the way.

**Picture and sound share their motion.** The audio thread and the Metal
renderer run the same critically damped spring toward the same target, so a
new symmetry and its new harmony glide in together over about 0.7 s.

**A real-time core.** The DSP and hinge logic are a header-only C++20 core
with no Apple dependencies. The audio callback calls only C++: no Swift, no
locks, no allocation, and a test enforces the no-allocation rule.

**A borrowed voice, kept exact.** The FM voice is ported from Émilie Gillet's
open-source [eurorack](https://github.com/pichenettes/eurorack) code (MIT),
with its synthesis unchanged. The only difference is that it takes k directly
instead of snapping to a table of musical ratios. Tests pin samples rendered
by the original engine and require the port to match them within 1e-4.

**The camera as glass.** Behind the mirrors sits drifting stained glass or
the live camera. On a foldable, which way a camera faces changes when the app
moves between screens, so Dihedra picks cameras by the direction they face
rather than front or back.

## Status

Three phases are built: the hinge-driven kaleidoscope, the camera, and the
FM voice. Next on the roadmap are audio-reactive shading and resonator and
granular layers.

<!-- TODO(drishan): App Store status or TestFlight link, and a short screen
recording of the fold. Neither is in the repo. -->
