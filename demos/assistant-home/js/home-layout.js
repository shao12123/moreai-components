// Share the 16:9 tile geometry with the draggable wall.
window.homeTileMetrics = function(width) {
  const tileW = width * .234;
  const tileH = tileW * 9 / 16;
  const gap = Math.min(width * .016, Math.max(10, Math.round(tileW * 14 / 251)));
  return {tileW, tileH, gap};
};

// Use the usable stage (excluding navigation) for both layout and the ASCII field.
window.homeLayout = function(width, height, dockHeight) {
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const ease = value => {
    const t = clamp(value, 0, 1);
    return t*t*(3-2*t);
  };
  // Keep the editor anchored to the viewport when the sidebar moves above it.
  const viewportHeight = window.innerHeight;
  const stageTop = Math.max(0, viewportHeight-height);
  const gap = clamp(viewportHeight*.09, 48, 70);
  const title = clamp(viewportHeight*.32-103, 56, 194) - stageTop;
  const heading = Math.max(8, Math.min(title, viewportHeight-454));
  const start = Math.round(heading + gap);
  const compact = 1-ease((width-1080)/150)*ease((height-720)/90);
  const headingSpace = viewportHeight <= 440 ? 32 : 48;
  const {tileH, gap: rowGap} = homeTileMetrics(width);
  const twoRows = 2*tileH + rowGap;
  // Use the full-height preview as the width reference at every height.
  // A shorter viewport exposes fewer rows without shrinking the four columns.
  const fullPreviewHeight = 330;
  const previewScale = Math.min(.94-.22*ease((width-520)/1060), fullPreviewHeight/twoRows);
  // Keep the preview stable when the landscape toolbar or suggestions collapse.
  const short = viewportHeight <= 370 || (window.innerWidth <= 800 && viewportHeight <= 510);
  const previewHeight = short ? 60 : clamp(viewportHeight*.5-125, 96, fullPreviewHeight);
  const wallStart = Math.max(height-previewHeight, start+dockHeight+headingSpace+12);
  return {start, heading: Math.round(heading), previewScale, wallStart, headingSpace, compact};
};
