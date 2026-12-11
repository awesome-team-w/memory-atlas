import React, { useEffect, useMemo, useRef } from 'react';
import { MergedChapter } from '../data/chapters';

interface TimeDialProps {
  chapters: MergedChapter[];
  activeIndex: number;
  visitedIndices: Set<number>;
  onPreviewIndex: (idx: number | null) => void;
  onCommitIndex: (idx: number) => void;
  onUserInteract?: () => void;
}

const PX_PER_MONTH = 28;
const MIN_DOT_GAP_MONTHS = 0.34; // ~9.5px at cylinder center so tight multi-day trips never overlap

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function toRawMonthCoord(year: number, month: number, day: number): number {
  return year * 12 + (month - 1) + (day - 1) / 31;
}

/**
 * 60fps High-DPI Canvas Tactile Cylindrical Time Dial (iPhone Camera Zoom Wheel x Hand-Drawn Ink):
 * - True chronological monthly ticks (Jan = tall bold year tick, Apr/Jul/Oct = medium, others = fine, half-months = micro)
 * - Smart local micro-spread for closely spaced trip chapters so every dot stays crisp & catchable
 * - Cylindrical horizontal compression + subtle downward micro-arc + silky edge fade
 * - Momentum flicking, tap-to-spin, trackpad wheel, and magnetic snap onto nearest memory dot
 * - Live date & 3D globe preview during scrubbing; clean single commit on release
 */
export const TimeDial: React.FC<TimeDialProps> = ({
  chapters,
  activeIndex,
  visitedIndices,
  onPreviewIndex,
  onCommitIndex,
  onUserInteract,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Compute true monthly coordinates + gentle local separation for tight trip clusters
  const dialModel = useMemo(() => {
    if (chapters.length === 0) {
      return {
        dotCoords: [] as number[],
        minMonthTick: 2023 * 12,
        maxMonthTick: 2026 * 12,
        minCoord: 2023 * 12,
        maxCoord: 2026 * 12,
      };
    }

    const coords = chapters.map((ch) => toRawMonthCoord(ch.year, ch.month, ch.day));
    for (let pass = 0; pass < 18; pass++) {
      let moved = false;
      for (let i = 1; i < coords.length; i++) {
        const gap = coords[i] - coords[i - 1];
        if (gap < MIN_DOT_GAP_MONTHS) {
          const push = (MIN_DOT_GAP_MONTHS - gap) * 0.5;
          coords[i - 1] -= push;
          coords[i] += push;
          moved = true;
        }
      }
      if (!moved) break;
    }

    const minCoord = coords[0];
    const maxCoord = coords[coords.length - 1];
    // Add generous empty ticks on either end so cylinder edges always look continuously graduated
    const minMonthTick = Math.floor(minCoord) - 10;
    const maxMonthTick = Math.ceil(maxCoord) + 10;

    return {
      dotCoords: coords,
      minMonthTick,
      maxMonthTick,
      minCoord,
      maxCoord,
    };
  }, [chapters]);

  const propsRef = useRef({
    chapters,
    activeIndex,
    visitedIndices,
    dialModel,
    onPreviewIndex,
    onCommitIndex,
    onUserInteract,
  });
  propsRef.current = {
    chapters,
    activeIndex,
    visitedIndices,
    dialModel,
    onPreviewIndex,
    onCommitIndex,
    onUserInteract,
  };

  const initialCoord = dialModel.dotCoords[activeIndex] ?? dialModel.minCoord;

  const animRef = useRef({
    coord: initialCoord,
    startCoord: initialCoord,
    targetCoord: initialCoord,
    animStartMs: 0,
    animDurationMs: 420,
    isAnimating: false,
    isDragging: false,
    lastX: 0,
    dragDist: 0,
    velCoord: 0,
    dragStartIndex: activeIndex,
    previewIdx: null as number | null,
    wheelSnapTimer: 0 as number,
    width: 344,
    projectedDots: [] as { index: number; sx: number; sy: number }[],
  });

  const findNearestChapterIndex = (coord: number): number => {
    const dots = propsRef.current.dialModel.dotCoords;
    if (dots.length === 0) return 0;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < dots.length; i++) {
      const d = Math.abs(dots[i] - coord);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  // Sync dial smoothly whenever activeIndex changes externally (autoplay, 3D globe drag, Passport stamp)
  useEffect(() => {
    const a = animRef.current;
    const target = dialModel.dotCoords[activeIndex];
    if (target === undefined) return;
    if (a.isDragging) return;
    const delta = Math.abs(target - a.coord);
    if (delta < 0.004) {
      a.coord = target;
      a.isAnimating = false;
      return;
    }
    a.startCoord = a.coord;
    a.targetCoord = target;
    a.animStartMs = performance.now();
    a.animDurationMs = Math.max(360, Math.min(720, 320 + delta * 18));
    a.isAnimating = true;
  }, [activeIndex, dialModel]);

  // Continuous 60fps High-DPI Canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const H = 56;
    let dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    const resize = () => {
      const w = Math.max(240, Math.round(container.clientWidth));
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      animRef.current.width = w;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${H}px`;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;

    const render = (now: number) => {
      const a = animRef.current;
      const p = propsRef.current;
      const { dotCoords, minMonthTick, maxMonthTick } = p.dialModel;

      // 1. Advance smooth snap / sync animation
      if (!a.isDragging && a.isAnimating) {
        const rawT = Math.min(1, (now - a.animStartMs) / a.animDurationMs);
        const eased = easeOutCubic(rawT);
        a.coord = a.startCoord + (a.targetCoord - a.startCoord) * eased;
        if (rawT >= 1) {
          a.coord = a.targetCoord;
          a.isAnimating = false;
        }
      }

      const W = a.width;
      const cx = W / 2;
      const rCyl = W * 0.56;
      const maxTheta = Math.PI * 0.47;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Subtle micro-arc curved horizon track baseline
      ctx.save();
      ctx.beginPath();
      const segs = 36;
      for (let s = 0; s <= segs; s++) {
        const t = -maxTheta + (s / segs) * maxTheta * 2;
        const sx = cx + Math.sin(t) * rCyl;
        const drop = (1 - Math.cos(t)) * 9.5;
        const sy = 34 + drop;
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = 'rgba(17, 17, 17, 0.10)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // 2. Center fixed vermilion reference hairline (subtle needle stem)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, 8);
      ctx.lineTo(cx, 41);
      ctx.strokeStyle = a.isDragging ? 'rgba(223, 44, 28, 0.55)' : 'rgba(223, 44, 28, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // 3. Draw true chronological monthly ticks + half-month micro-ticks + year/mid-year labels
      const halfStepStart = minMonthTick * 2;
      const halfStepEnd = maxMonthTick * 2;

      for (let h = halfStepStart; h <= halfStepEnd; h++) {
        const mCoord = h * 0.5;
        const dx = (mCoord - a.coord) * PX_PER_MONTH;
        const theta = dx / rCyl;
        if (Math.abs(theta) > maxTheta) continue;

        const cosT = Math.cos(theta);
        const sx = cx + Math.sin(theta) * rCyl;
        const drop = (1 - cosT) * 9.5;
        const alpha = Math.pow(Math.max(0, cosT), 0.78);
        if (alpha < 0.04) continue;

        const isWholeMonth = h % 2 === 0;
        const monthIndex = Math.floor(mCoord);
        const year = Math.floor(monthIndex / 12);
        const monthNum = ((monthIndex % 12) + 12) % 12 + 1; // 1..12

        const isYearStart = isWholeMonth && monthNum === 1;
        const isQuarter = isWholeMonth && (monthNum === 4 || monthNum === 7 || monthNum === 10);

        let tickH = 4;
        let lineW = 1;
        let strokeRgba = `rgba(17, 17, 17, ${(0.18 * alpha).toFixed(3)})`;

        if (isYearStart) {
          tickH = 12.5;
          lineW = 2.1;
          strokeRgba = `rgba(17, 17, 17, ${(0.92 * alpha).toFixed(3)})`;
        } else if (isQuarter) {
          tickH = 9;
          lineW = 1.5;
          strokeRgba = `rgba(17, 17, 17, ${(0.58 * alpha).toFixed(3)})`;
        } else if (isWholeMonth) {
          tickH = 6.5;
          lineW = 1.2;
          strokeRgba = `rgba(17, 17, 17, ${(0.36 * alpha).toFixed(3)})`;
        }

        const baseY = 39 + drop;
        ctx.beginPath();
        ctx.moveTo(sx, baseY - tickH);
        ctx.lineTo(sx, baseY);
        ctx.strokeStyle = strokeRgba;
        ctx.lineWidth = lineW;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Year & mid-year labels underneath major ticks (strictly once per January + subtle 07 mid-year)
        if (isYearStart) {
          const fontSize = 9.5 * (0.86 + 0.14 * cosT);
          ctx.save();
          ctx.font = `800 ${fontSize.toFixed(1)}px "JetBrains Mono", "SF Mono", monospace`;
          ctx.fillStyle = `rgba(17, 17, 17, ${(0.88 * alpha).toFixed(3)})`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(String(year), sx, 43 + drop);
          ctx.restore();
        } else if (isWholeMonth && monthNum === 7 && cosT > 0.35) {
          const fontSize = 8.2 * (0.88 + 0.12 * cosT);
          ctx.save();
          ctx.font = `700 ${fontSize.toFixed(1)}px "JetBrains Mono", "SF Mono", monospace`;
          ctx.fillStyle = `rgba(107, 114, 128, ${(0.68 * alpha).toFixed(3)})`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText('07', sx, 43.5 + drop);
          ctx.restore();
        }
      }

      // 4. Draw memory chapter dots perched above the ticks along the micro-arc
      const featuredIdx = a.previewIdx !== null ? a.previewIdx : p.activeIndex;
      const projectedDots: { index: number; sx: number; sy: number }[] = [];
      let featuredDraw: { sx: number; sy: number; cosT: number; alpha: number } | null = null;

      for (let i = 0; i < dotCoords.length; i++) {
        const dx = (dotCoords[i] - a.coord) * PX_PER_MONTH;
        const theta = dx / rCyl;
        if (Math.abs(theta) > maxTheta) continue;

        const cosT = Math.cos(theta);
        const sx = cx + Math.sin(theta) * rCyl;
        const drop = (1 - cosT) * 9.5;
        const sy = 17.5 + drop;
        const alpha = Math.pow(Math.max(0, cosT), 0.72);
        if (alpha < 0.05) continue;

        projectedDots.push({ index: i, sx, sy });

        if (i === featuredIdx) {
          featuredDraw = { sx, sy, cosT, alpha };
          continue;
        }

        const isVisited = p.visitedIndices.has(i) || i < featuredIdx;
        const r = 3.1 * (0.76 + 0.24 * cosT);

        // Subtle connecting stem linking dot to its tick below
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(sx, sy + r + 0.8);
        ctx.lineTo(sx, 27 + drop);
        ctx.strokeStyle = 'rgba(17, 17, 17, 0.24)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = isVisited ? '#111111' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#111111';
        ctx.stroke();
        ctx.restore();
      }

      a.projectedDots = projectedDots;

      // Draw featured / hooked memory dot on top with crisp vermilion highlight
      if (featuredDraw) {
        const { sx, sy, cosT, alpha } = featuredDraw;
        const r = 4.6 * (0.85 + 0.15 * cosT);
        ctx.save();
        ctx.globalAlpha = alpha;

        // Soft halo ring
        ctx.beginPath();
        ctx.arc(sx, sy, r + 3.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(223, 44, 28, 0.22)';
        ctx.fill();

        // Crisp white collar + 2px ink outline
        ctx.beginPath();
        ctx.arc(sx, sy, r + 1.8, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = '#111111';
        ctx.stroke();

        // Vermilion core
        ctx.beginPath();
        ctx.arc(sx, sy, r - 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#DF2C1C';
        ctx.fill();
        ctx.restore();
      }

      // 5. Fixed center top vermilion pointer triangle (always on top, pointing down at the current needle!)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 5, 1.5);
      ctx.lineTo(cx + 5, 1.5);
      ctx.lineTo(cx, 8.2);
      ctx.closePath();
      ctx.fillStyle = '#DF2C1C';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#111111';
      ctx.stroke();
      ctx.restore();

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const a = animRef.current;
    if (a.wheelSnapTimer) {
      window.clearTimeout(a.wheelSnapTimer);
      a.wheelSnapTimer = 0;
    }
    a.isDragging = true;
    a.isAnimating = false;
    a.lastX = e.clientX;
    a.dragDist = 0;
    a.velCoord = 0;
    a.dragStartIndex = propsRef.current.activeIndex;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const a = animRef.current;
    if (!a.isDragging) return;
    const dx = e.clientX - a.lastX;
    a.lastX = e.clientX;
    a.dragDist += Math.abs(dx);

    if (a.dragDist > 3) {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      propsRef.current.onUserInteract?.();

      const { minCoord, maxCoord } = propsRef.current.dialModel;
      // Rubber-band resistance slightly past either end of the memory range
      let dCoord = -dx / PX_PER_MONTH;
      if ((a.coord < minCoord && dCoord < 0) || (a.coord > maxCoord && dCoord > 0)) {
        dCoord *= 0.25;
      }
      a.coord = Math.max(minCoord - 1.5, Math.min(maxCoord + 1.5, a.coord + dCoord));
      a.velCoord = a.velCoord * 0.45 + dCoord * 0.55;

      const nearest = findNearestChapterIndex(a.coord);
      if (nearest !== a.previewIdx) {
        a.previewIdx = nearest;
        propsRef.current.onPreviewIndex(nearest);
      }
    }
  };

  const snapAndCommit = (targetIdx: number) => {
    const a = animRef.current;
    const targetCoord = propsRef.current.dialModel.dotCoords[targetIdx];
    if (targetCoord === undefined) return;
    const delta = Math.abs(targetCoord - a.coord);

    a.startCoord = a.coord;
    a.targetCoord = targetCoord;
    a.animStartMs = performance.now();
    a.animDurationMs = Math.max(320, Math.min(640, 290 + delta * 24));
    a.isAnimating = true;
    a.previewIdx = null;

    propsRef.current.onPreviewIndex(null);
    propsRef.current.onCommitIndex(targetIdx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const a = animRef.current;
    if (!a.isDragging) return;
    const wasTap = a.dragDist < 8;
    a.isDragging = false;

    const dots = propsRef.current.dialModel.dotCoords;
    if (dots.length === 0) return;

    if (wasTap) {
      const rect = e.currentTarget.getBoundingClientRect();
      const tapX = e.clientX - rect.left;

      // Prefer a directly tapped visible memory dot within 20px
      let bestDotIdx: number | null = null;
      let bestDist = 22;
      for (const dot of a.projectedDots) {
        const d = Math.abs(tapX - dot.sx);
        if (d < bestDist) {
          bestDist = d;
          bestDotIdx = dot.index;
        }
      }

      if (bestDotIdx === null) {
        const cx = a.width / 2;
        const rCyl = a.width * 0.56;
        const ratio = Math.max(-0.96, Math.min(0.96, (tapX - cx) / rCyl));
        const tapCoord = a.coord + (Math.asin(ratio) * rCyl) / PX_PER_MONTH;
        bestDotIdx = findNearestChapterIndex(tapCoord);
      }

      propsRef.current.onUserInteract?.();
      snapAndCommit(bestDotIdx);
      return;
    }

    // Flick / scrub magnetic snap with natural inertia coasting
    const { minCoord, maxCoord } = propsRef.current.dialModel;
    const predicted = Math.max(minCoord, Math.min(maxCoord, a.coord + a.velCoord * 9.5));
    let targetIdx = findNearestChapterIndex(predicted);

    // Gentle flick assist: a clear flick never stubbornly bounces back to the same dot
    if (targetIdx === a.dragStartIndex && Math.abs(a.velCoord) > 0.045) {
      const step = a.velCoord > 0 ? 1 : -1;
      targetIdx = Math.max(0, Math.min(dots.length - 1, a.dragStartIndex + step));
    }

    snapAndCommit(targetIdx);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 1) return;
    e.preventDefault();

    const a = animRef.current;
    propsRef.current.onUserInteract?.();
    a.isAnimating = false;

    const { minCoord, maxCoord } = propsRef.current.dialModel;
    a.coord = Math.max(minCoord, Math.min(maxCoord, a.coord + (delta * 0.55) / PX_PER_MONTH));

    const nearest = findNearestChapterIndex(a.coord);
    if (nearest !== a.previewIdx) {
      a.previewIdx = nearest;
      propsRef.current.onPreviewIndex(nearest);
    }

    if (a.wheelSnapTimer) window.clearTimeout(a.wheelSnapTimer);
    a.wheelSnapTimer = window.setTimeout(() => {
      a.wheelSnapTimer = 0;
      const snapIdx = findNearestChapterIndex(animRef.current.coord);
      snapAndCommit(snapIdx);
    }, 150);
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '56px',
        position: 'relative',
        overflow: 'hidden',
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
        maskImage:
          'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        aria-label="可左右拨动的圆柱时间刻度拨盘"
        style={{
          display: 'block',
          cursor: 'grab',
          touchAction: 'none',
          userSelect: 'none',
        }}
      />
    </div>
  );
};
