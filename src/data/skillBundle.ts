/**
 * Privacy-clean, self-contained Agent Skill bundle (`illustrated-memory-atlas`)
 * embedded directly in the app so anyone can one-click copy and recreate their own
 * 60fps Illustrated 3D Memory Atlas from their own Apple/DSLR photo folder!
 */
export const ILLUSTRATED_MEMORY_ATLAS_SKILL_MD = `---
name: illustrated-memory-atlas
description: >-
  Build or incrementally expand an interactive 3D Illustrated Memory Atlas web app
  (React + TypeScript + Framer Motion + 60fps High-DPI Canvas 3D Globe + Unfolded 2D Map +
  Cylindrical Rotary Time Dial) from a folder of Apple/DSLR photos (.HEIC / .JPG / .PNG).
  Supports responsive Mobile iPhone framing AND Desktop Left-Right Split Studio layout.
---

# Illustrated Memory Atlas — Complete Replication Skill

Turn a folder of raw Apple/DSLR photos (\`.HEIC\` / \`.JPG\` / \`.PNG\`) into a silky 60fps editorial 2D hand-drawn picture-book memory web app with EXIF time-and-geography storytelling, responsive Mobile & PC split layouts (Full-Sphere 3D Globe ↔ Unfolded 2D World Map), photo-matched hand-drawn sky weather, and a tactile cylindrical monthly time dial.

## 1. Core Principles (Never Violate)
1. **Zero Deletion**: Never delete original photos or previously generated cutouts. Store converted JPEGs in \`public/photos/\` and versioned cutouts in \`public/cutouts_v2/\`.
2. **Sample-First Gate (New Projects)**: Before batch-generating portraits, generate **1 sample beautified scene (Frame A + Frame B)** and get user approval on facial likeness, slimming/beautification, and line weight. Then pass that approved Frame A as the **fixed Character Sheet reference** for every subsequent chapter.
3. **Natural Photo Framing**: Never invent artificial legs on waist-up selfies. Preserve each photo's authentic crop (clean closed horizontal bottom ink hem for waist-up shots; full-body only when the original photo is full-body) and connect it to the globe via a vermilion map-pin anchor (\`📍\`).
4. **Native Place Names & Zero Count Clutter**: Use native Chinese for Chinese stops and authentic English for overseas stops (e.g., \`Kyoto\`, \`Yosemite\`, \`Oahu\`). Do not show \`"2张"\` / \`"3张"\` photo-count badges on the main stage.

---

## 2. Visual System & Palette
- **Outer Canvas**: Warm golden graph paper (\`#F2CF43\` base + \`#E1BD32\` 26px fine grid).
- **Inner Paper**: Pure \`#FFFFFF\` background; all illustrations, globe continents, clouds, weather, landmarks, and UI chrome use uniform **\`2px–2.2px #111111\` closed hand-drawn ink outlines** + flat solid editorial colors (no 3D gradients or drop shadows):
  - Cobalt Blue \`#0D5ED8\` · Vermilion Red \`#DF2C1C\` · Mustard Gold \`#F6C324\` · Warm Peach \`#F5E2D3\` · Charcoal \`#3D4043\` · Soft Ocean \`#DCEBFB\`.

---

## 3. Step-by-Step Workflow

### Step 1: EXIF Extraction & HEIC Conversion (Zero Manual Tagging)
- Read \`DateTimeOriginal\`, \`OffsetTimeOriginal\`, GPS \`latitude / longitude / altitude\`, and camera/lens metadata via macOS \`ImageIO\` (Swift) or \`exifr\`.
- Convert \`.HEIC\` to upright web \`.jpg\` with EXIF orientation baked in.
- Reverse-geocode GPS coordinates to \`{ country, city, landmark, cityCode }\`, sort strictly by UTC timestamp, and compute Haversine great-circle distances & bearings between consecutive stops.
- **Auto-Cluster**: Automatically merge consecutive photos within \`<= 18 hours && <= 260 km\` (or sharing an explicit \`tripGroup\`) into unified chapters, keeping all original photos inside the Polaroid carousel.

### Step 2: Consistent Beautified 2D Cutouts (Nano Banana 3)
#### Template A — Initial Character Sheet Sample (Approve First!)
\`\`\`text
Using the reference photo at <PHOTO_PATH>, generate a 1:1 square 2D hand-drawn indie editorial picture-book WAIST-UP portrait of this exact couple, preserving the natural framing of the original photo WITHOUT adding fake legs.
- Beautified, slimmer, stylish faces & silhouette (clean tapered oval jawlines, NO chubby/wide faces, warm peach skin tint) while preserving true facial likeness, glasses, hair, outfits, props, and interactive pose.
- Uniform 2.2px #111111 closed black ink outlines (including cleanly closed bottom horizontal hem), pure flat solid editorial fills (#0D5ED8, #DF2C1C, #F6C324, #3D4043, #F5E2D3, #FFFFFF), minimal fold lines. NO 3D shading, NO gradients, NO background scenery, NO shadows, NO text.
- Pure solid #FFFFFF white background ONLY with >=15% empty margins on all four sides.
\`\`\`

#### Template B — Batch Chapter Frame A (Locked Character Sheet)
\`\`\`text
Generate a 1:1 square 2D hand-drawn indie editorial picture-book <WAIST-UP | FULL-BODY> portrait from <SCENE_PHOTO_PATH>, STRICTLY matching the exact beautified slim face shapes, likeness, 2.2px #111111 line weight, and flat color style of the locked Character Sheet at <CHARACTER_SHEET_PATH>.
- Scene Details: <EXACT OUTFITS, ACCESSORIES, PROPS & POSE FROM PHOTO>.
- Pure solid #FFFFFF white background with >=15% margins on all four sides. Zero background scenery, zero ground shadows.
\`\`\`

#### Template C — One-Shot Living Gesture Frame B (Pixel-Locked)
\`\`\`text
Using <CHAPTER_FRAME_A_PATH> as strict animation keyframe reference, generate Frame 2 with identical 1:1 framing, locked bottom baseline, faces, outfits, and 2.2px #111111 outlines on pure #FFFFFF background. Change ONLY one charming subtle micro-gesture (e.g., wink, crinkled-eye laugh, V-sign wave, rising steam, or floating vermilion heart).
\`\`\`

### Step 3: Pixel-Locked Transparent Matting
- Run 4-connected outer-border BFS white flood-fill (preserving interior whites like shirts, teeth, and eyes inside closed ink lines) + 2-pass anti-aliased edge fringe decontamination toward \`#111111\` ink.
- Crop each \`(Frame A, Frame B)\` pair to their shared **union bounding box** so the one-shot \`Frame A → Frame B\` transition (~1s after arrival, crisp 180ms opacity dissolve, plays ONCE and settles calmly) has zero pixel jitter.

---

## 4. 60fps Architecture & Responsive PC + Mobile UX Guardrails
1. **Responsive Dual Layout**:
   - **Mobile (\`< 960px\`)**: Centered rounded iPhone Dynamic Island frame (auto full-screen \`<= 520px\`), top frameless eyebrow meta + rock-steady \`308×48px\` SpeechBubble (constant width, \`...\` loading dots only, zero shrinkage/border jitter), drifting photo-matched SkyWeather + LandmarkBackdrop + Couple + unified \`[📍 City]\` horizon pill tethered directly via a 60fps live dashed ink curve to the active red 3D pin on the bottom globe, and thumb-zone bottom dock with Play/Pause + Date + Passport/Wish + Cylindrical TimeDial.
   - **PC / Desktop (\`>= 960px\`)**: Editorial Left–Right Split Studio Canvas on golden graph paper:
     - **Top Bar**: Title badge, live stats, Passport, Wish Collector, and one-click **Copy Skill** button.
     - **Left Stage Card**: Frameless eyebrow + steady SpeechBubble + spacious SkyWeather + LandmarkBackdrop + Couple + bottom controls & 60fps Cylindrical TimeDial.
     - **Right Interactive World Panel**: Segmented toggle between **Full-Sphere 3D Rotatable Globe** (360° drag + magnetic nearest-stop snap + lifted 3D geodesic arcs + clickable pins) and **Unfolded 2D Hand-Drawn Flat World Map** (Pacific-centered panoramic projection so Asia → Japan → Hawaii → USA flows in one unbroken arc with interactive pins).
2. **60fps High-DPI Canvas 3D Globe**: Zero React \`setState\` per frame; precompute subdivided continent & graticule 3D vertices once; defer \`setPointerCapture\` until \`dragDist > 4px\` so pin taps work reliably; magnetically snap to the closest 3D pin on drag release.
3. **60fps Cylindrical Rotary Time Dial**: High-DPI \`<canvas>\` micro-arc wheel (iPhone Camera Zoom Wheel feel) on true chronological monthly spacing with local micro-spread for tight multi-day trips; live-updates Date + Anchor Pill + 3D Globe/Map while scrubbing, and cleanly commits the couple illustration on release.
4. **Photo-Matched GPU Sky Weather**: Pure CSS \`@keyframes\` (\`transform\` / \`opacity\` only) adapting clouds, spinning sun, crescent moon & twinkling stars, raindrops, snowflakes, cherry petals, gliding plane, or festive stars/hearts to each photo's scene & EXIF time.
5. **Interactive Modals**:
   - **Polaroid Album**: Multi-photo carousel per merged chapter, Original ↔ 2D Cutout toggle, full EXIF inspector.
   - **Passport Stamp Book**: Visited city stamps, total distance, jump-to-stop, and browser EXIF photo importer.
   - **Personal Travel Wish Collector**: \`localStorage\` persistent wish list with author tags (no hardcoded destination promos or mascots).
`;

export async function copySkillToClipboard(): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(ILLUSTRATED_MEMORY_ATLAS_SKILL_MD);
      return true;
    }
  } catch {
    // Fall back to legacy textarea copy
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = ILLUSTRATED_MEMORY_ATLAS_SKILL_MD;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
