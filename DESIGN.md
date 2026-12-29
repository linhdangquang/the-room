---
name: DEAD
description: A fluted glass flower turns behind a fixed ivory title.
colors:
  field: "#010101"
  ivory: "#fffef0"
  porcelain: "#fffef5"
  silver: "#9b9b99"
  ice: "#79e5fb"
typography:
  display:
    fontFamily: "'Dead Display', 'Times New Roman', serif"
    fontSize: "min(20vw, 26.667svh)"
    fontWeight: 400
    lineHeight: 1
  year:
    fontFamily: "'Wix Madefor Display', sans-serif"
    fontSize: "clamp(1rem, 2.67vmin, 2rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-.03em"
  prompt:
    fontFamily: "'Wix Madefor Display', sans-serif"
    fontSize: "clamp(.8125rem, 2.1vmin, 1.375rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-.02em"
spacing:
  gutter: "max(64px, 5.14vw)"
  control-gap: "clamp(8px, 1.4vw, 24px)"
components:
  rotation:
    textColor: "{colors.porcelain}"
    typography: "{typography.prompt}"
  reset:
    textColor: "{colors.porcelain}"
    padding: "0"
---

# Design System: DEAD

## Overview
**Creative North Star: "Glass Bloom"**

Six curling petals catch narrow bands of light against black. The dark glass bead at their center sits in the gap between the E and A.

The silver frame holds the composition still as the flower turns. The year and controls stay near the edges, leaving the glass and lettering room to overlap.

**Key Characteristics:**
- Fluted blue glass with bright rims
- Fixed ivory lettering across the bloom
- A single square-cornered frame

## Colors
Ivory belongs to DEAD. Porcelain carries the year, prompt and arrows. Silver edges the near-black field. The glass shifts from deep teal to frosted blue as it turns.

**The Ice Rule.** Reserve ice blue in the controls for hover and keyboard focus.

## Typography
Dead Display spans the flower in one line. Keep its optical offsets (0.1em left padding and 0.02em downward shift). Wix Madefor Display sets the year in tabular figures and the smaller “Drag to rotate” prompt in capitals.

## Layout
Center the title and square artwork independently in one 100svh stage. Size the artwork to the smaller of 90svh and 94vw. Align the year, playback and reset across the top. Center the rotation row 8.5svh above the bottom, or 12.22svh in tall portraits.

- Square or portrait: inset the frame 3vw on all sides with a 1.3vw border.
- Up to 639px wide: use 24px gutters and inset the year another 1.5vw.
- Up to 520px tall: cap the artwork at 76svh, place the top row at 12svh and the control row’s bottom edge at 4svh.

## Elevation & Depth
Reflections follow the ribs and soften toward the petal tips. A fine bevel catches light on the frame. A faint dark shadow separates the title from bright glass.

## Components
**Glass bloom.** The petals turn clockwise around the center bead every 14 seconds. Drag around the bead to spin, or drag the bead vertically to tilt. Keep DEAD solid ivory throughout. Without a live render, show the matching still and hide the controls.

**Rotation and reset.** Left and Right spin the flower by 30°. Up and Down tilt it in 10° steps up to 30°. The top right holds play/pause and reset. Home restores the opening pose. Motion resumes 2.2 seconds after manual input unless paused. Reduced motion starts paused. Keyboard focus adds a 2px outline with a 3px offset.

## Do's and Don'ts
### Do:
- **Do** keep the current year and DEAD visible in one frame.
- **Do** preserve at least 44px by 44px for each arrow target.

### Don't:
- **Don't** rotate the lettering with the glass.
- **Don't** animate the entrance or ease turns when reduced motion is requested.
