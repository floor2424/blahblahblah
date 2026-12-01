import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { BUG_KING_BOSS, PETS, getMissionsForTrack } from '../data/curriculums';
import {
  ARMOR_SHOP_COORD,
  BRIDGES,
  BUG_KING_COORD,
  EQUIPMENT_ITEMS,
  ISLANDS,
  SIDE_QUESTS,
  computeSafeWaypointPath,
  isWalkableWorldPoint,
  resolveActiveMainQuest,
} from '../data/questsAndItems';
import type { WorldCoord } from '../types/game';

interface InteractiveLandmark {
  id: string;
  label: string;
  badgeText: string;
  badgeColor: string;
  coord: WorldCoord;
  kind: 'mentor' | 'practice' | 'sidequest' | 'shop' | 'boss';
  accentColor: string;
  onInteract: () => void;
}

export const OverworldCanvas: React.FC = () => {
  const {
    player,
    updatePosition,
    autoWalkTarget,
    setAutoWalkTarget,
    guidePulseTick,
    openLearningMission,
    openPracticeMission,
    openBossBattle,
    openSideQuest,
    setIsArmoryOpen,
    activeLearningMission,
    activePracticeMission,
    isBossBattleOpen,
    activeSideQuest,
    isArmoryOpen,
    isWorldMapOpen,
  } = useGame();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posRef = useRef<WorldCoord>(player?.position || { x: 265, y: 760 });
  const waypointsRef = useRef<WorldCoord[]>([]);
  const pendingInteractRef = useRef<(() => void) | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const guideGlowUntilRef = useRef<number>(0);

  const [nearbyPrompt, setNearbyPrompt] = useState<{
    label: string;
    badge: string;
    action: () => void;
  } | null>(null);

  const modalsOpen = Boolean(
    activeLearningMission ||
      activePracticeMission ||
      isBossBattleOpen ||
      activeSideQuest ||
      isArmoryOpen ||
      isWorldMapOpen
  );

  // Sync external fast-travel or save changes into posRef
  useEffect(() => {
    if (!player) return;
    const d = Math.hypot(
      player.position.x - posRef.current.x,
      player.position.y - posRef.current.y
    );
    if (d > 35) {
      posRef.current = { ...player.position };
      waypointsRef.current = [];
    }
  }, [player?.position.x, player?.position.y]);

  // Trigger extra bright sparkle trail & auto-walk when "Guide Me!" is clicked
  useEffect(() => {
    if (guidePulseTick > 0) {
      guideGlowUntilRef.current = performance.now() + 8000;
    }
  }, [guidePulseTick]);

  // Compute safe waypoint queue whenever autoWalkTarget is set
  useEffect(() => {
    if (!autoWalkTarget) return;
    const path = computeSafeWaypointPath(posRef.current, autoWalkTarget);
    waypointsRef.current = path.slice(1);
  }, [autoWalkTarget]);

  // Build interactive landmarks list for current track
  const buildLandmarks = (): InteractiveLandmark[] => {
    if (!player) return [];
    const trackMissions = getMissionsForTrack(player.activeTrack);
    const prog = player.trackProgress[player.activeTrack];
    const items: InteractiveLandmark[] = [];

    for (const m of trackMissions) {
      const learned = prog.completedLearningIds.includes(m.id);
      const practiced = prog.completedPracticeIds.includes(m.id);

      items.push({
        id: `mentor-${m.id}`,
        label: `${m.mentorName} (${m.learningTitle})`,
        badgeText: learned ? '✅ SCROLL READ' : '⭐ LEARN SCROLL',
        badgeColor: learned ? '#10b981' : '#fbbf24',
        coord: m.mentorCoord,
        kind: 'mentor',
        accentColor: m.mentorColor,
        onInteract: () => openLearningMission(m),
      });

      items.push({
        id: `practice-${m.id}`,
        label: `${m.practiceTitle} vs ${m.monster.name}`,
        badgeText: practiced
          ? '🏆 MASTERED'
          : learned
          ? '⚔️ PRACTICE TRIAL!'
          : '🔒 LEARN FIRST',
        badgeColor: practiced ? '#34d399' : learned ? '#f97316' : '#94a3b8',
        coord: m.practiceCoord,
        kind: 'practice',
        accentColor: m.monster.primaryColor,
        onInteract: () => openPracticeMission(m),
      });
    }

    for (const sq of SIDE_QUESTS) {
      const done = player.completedSideQuestIds.includes(sq.id);
      items.push({
        id: `sq-${sq.id}`,
        label: `${sq.npcName}: ${sq.title}`,
        badgeText: done ? '✅ DONE' : `❗ ${sq.exclamationText}`,
        badgeColor: done ? '#34d399' : '#38bdf8',
        coord: sq.coord,
        kind: 'sidequest',
        accentColor: sq.npcColor,
        onInteract: () => openSideQuest(sq),
      });
    }

    items.push({
      id: 'harbor-armor-shop',
      label: 'Royal Armory & Spell Shop',
      badgeText: '🛡️ ARMOR SHOP',
      badgeColor: '#fde047',
      coord: ARMOR_SHOP_COORD,
      kind: 'shop',
      accentColor: '#2563eb',
      onInteract: () => setIsArmoryOpen(true),
    });

    items.push({
      id: 'boss-bug-king',
      label: `${BUG_KING_BOSS.name}`,
      badgeText: player.defeatedBugKing ? '👑 DEFEATED!' : '👑 FINAL BOSS!',
      badgeColor: '#f43f5e',
      coord: BUG_KING_COORD,
      kind: 'boss',
      accentColor: '#991b1b',
      onInteract: () => openBossBattle(),
    });

    return items;
  };

  // Keyboard listeners (WASD / Arrows / Space / Enter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalsOpen) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysRef.current.add(k);
        // Manual movement cancels auto-walk cleanly
        waypointsRef.current = [];
        pendingInteractRef.current = null;
        setAutoWalkTarget(null);
      }
      if ((e.key === ' ' || e.key === 'Enter') && nearbyPrompt) {
        e.preventDefault();
        nearbyPrompt.action();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [modalsOpen, nearbyPrompt, setAutoWalkTarget]);

  // Main 60fps Canvas Game Loop
  useEffect(() => {
    if (!player) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let lastSaveSync = performance.now();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const landmarks = buildLandmarks();
      const directive = resolveActiveMainQuest(player);

      // 1. Update Hero Movement (Keyboard OR Safe Auto-Walk)
      if (!modalsOpen) {
        const speed = 255; // brisk kid-friendly walking speed!
        let vx = 0;
        let vy = 0;
        if (keysRef.current.has('w') || keysRef.current.has('arrowup')) vy -= 1;
        if (keysRef.current.has('s') || keysRef.current.has('arrowdown')) vy += 1;
        if (keysRef.current.has('a') || keysRef.current.has('arrowleft')) vx -= 1;
        if (keysRef.current.has('d') || keysRef.current.has('arrowright')) vx += 1;

        if (vx !== 0 || vy !== 0) {
          const mag = Math.hypot(vx, vy);
          const nextPt = {
            x: posRef.current.x + (vx / mag) * speed * dt,
            y: posRef.current.y + (vy / mag) * speed * dt,
          };
          if (isWalkableWorldPoint(nextPt)) {
            posRef.current = nextPt;
          } else if (isWalkableWorldPoint({ x: nextPt.x, y: posRef.current.y })) {
            posRef.current = { x: nextPt.x, y: posRef.current.y };
          } else if (isWalkableWorldPoint({ x: posRef.current.x, y: nextPt.y })) {
            posRef.current = { x: posRef.current.x, y: nextPt.y };
          }
        } else if (waypointsRef.current.length > 0) {
          const nextWp = waypointsRef.current[0];
          const dx = nextWp.x - posRef.current.x;
          const dy = nextWp.y - posRef.current.y;
          const dist = Math.hypot(dx, dy);
          const step = speed * 1.15 * dt;

          if (dist <= step + 6) {
            posRef.current = { ...nextWp };
            waypointsRef.current.shift();
            if (waypointsRef.current.length === 0) {
              setAutoWalkTarget(null);
              if (pendingInteractRef.current) {
                const fn = pendingInteractRef.current;
                pendingInteractRef.current = null;
                fn();
              }
            }
          } else {
            posRef.current = {
              x: posRef.current.x + (dx / dist) * step,
              y: posRef.current.y + (dy / dist) * step,
            };
          }
        }
      }

      // Sync position back to React state periodically (every 350ms)
      if (now - lastSaveSync > 350) {
        lastSaveSync = now;
        updatePosition({ ...posRef.current });

        // Check nearest interactive landmark within 75px
        let closest: InteractiveLandmark | null = null;
        let minD = 78;
        for (const lm of landmarks) {
          const d = Math.hypot(lm.coord.x - posRef.current.x, lm.coord.y - posRef.current.y);
          if (d < minD) {
            minD = d;
            closest = lm;
          }
        }
        if (closest) {
          setNearbyPrompt({
            label: closest.label,
            badge: closest.badgeText,
            action: closest.onInteract,
          });
        } else {
          setNearbyPrompt(null);
        }
      }

      // 2. Camera centered smoothly on Hero
      const camX = posRef.current.x - canvas.width / 2;
      const camY = posRef.current.y - canvas.height / 2;

      // 3. Draw Sunlit Turquoise Ocean Background
      const oceanGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      oceanGrad.addColorStop(0, '#0e4166');
      oceanGrad.addColorStop(0.5, '#135d8a');
      oceanGrad.addColorStop(1, '#0c3757');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(-camX, -camY);

      // Gentle animated ocean wave sparkles
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.lineWidth = 2;
      for (let wx = 60; wx < 2450; wx += 150) {
        for (let wy = 80; wy < 1400; wy += 130) {
          const drift = Math.sin(now * 0.002 + wx * 0.01 + wy * 0.01) * 10;
          ctx.beginPath();
          ctx.moveTo(wx + drift, wy);
          ctx.quadraticCurveTo(wx + 18 + drift, wy - 5, wx + 36 + drift, wy);
          ctx.stroke();
        }
      }

      // 4. Draw All 5 Archipelago Islands (Sandy Shore + Lush Interior + Cobblestone Paths)
      for (const isl of ISLANDS) {
        const { x, y, w, h } = isl.bounds;

        // Shallow turquoise lagoon halo
        ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
        drawRoundedRect(ctx, x - 20, y - 20, w + 40, h + 40, 68);
        ctx.fill();

        // Warm Sandy Shore
        ctx.fillStyle = isl.shoreColor;
        drawRoundedRect(ctx, x, y, w, h, 54);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#d97706';
        ctx.stroke();

        // Lush Grass / Stone Interior
        ctx.fillStyle = isl.themeColor;
        drawRoundedRect(ctx, x + 18, y + 18, w - 36, h - 36, 42);
        ctx.fill();

        // Subtle grass tufts & cobblestone courtyard circle
        ctx.fillStyle = 'rgba(254, 243, 199, 0.34)';
        ctx.beginPath();
        ctx.ellipse(x + w * 0.52, y + h * 0.52, w * 0.34, h * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();

        // Decorative Trees / Pillars around corners
        drawIslandDecor(ctx, isl.id, x, y, w, h, now);

        // Island Banner Nameplate on Ground
        ctx.fillStyle = 'rgba(43, 24, 10, 0.82)';
        drawRoundedRect(ctx, x + w / 2 - 110, y + 26, 220, 30, 12);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        ctx.font = '700 13px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isl.name, x + w / 2, y + 46);
      }

      // 5. Draw Golden-Timber Bridges Connecting Islands
      for (const br of BRIDGES) {
        const angle = Math.atan2(br.to.y - br.from.y, br.to.x - br.from.x);
        const length = Math.hypot(br.to.x - br.from.x, br.to.y - br.from.y);
        ctx.save();
        ctx.translate(br.from.x, br.from.y);
        ctx.rotate(angle);

        // Bridge shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
        ctx.fillRect(0, -br.width / 2 + 6, length, br.width);

        // Warm wooden deck
        ctx.fillStyle = '#92400e';
        ctx.fillRect(0, -br.width / 2, length, br.width);

        // Planks
        ctx.fillStyle = '#b45309';
        for (let px = 6; px < length - 6; px += 16) {
          ctx.fillRect(px, -br.width / 2 + 4, 10, br.width - 8);
        }

        // Golden Rope Rails
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -br.width / 2);
        ctx.lineTo(length, -br.width / 2);
        ctx.moveTo(0, br.width / 2);
        ctx.lineTo(length, br.width / 2);
        ctx.stroke();

        ctx.restore();
      }

      // 6. GLOWING GOLDEN BREADCRUMB TRAIL (Impossible-to-Get-Lost Wayfinder!)
      const guideTrail = computeSafeWaypointPath(posRef.current, directive.targetCoord);
      const isBoostedGlow = now < guideGlowUntilRef.current;
      drawGoldenBreadcrumbs(ctx, guideTrail, now, isBoostedGlow);

      // 7. Click-to-Walk Destination Ring (if walking to a custom spot)
      if (waypointsRef.current.length > 0) {
        const finalDest = waypointsRef.current[waypointsRef.current.length - 1];
        const pulse = 14 + Math.sin(now * 0.008) * 5;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(finalDest.x, finalDest.y, pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 8. Draw Interactive Landmarks (Mentors, Practice Pillars, Side-Quest Villagers, Shop, Boss)
      for (const lm of landmarks) {
        const isQuestTarget =
          Math.hypot(lm.coord.x - directive.targetCoord.x, lm.coord.y - directive.targetCoord.y) <
          15;
        drawLandmark(ctx, lm, now, isQuestTarget);
      }

      // 9. FLOATING GOLDEN COMPASS RING & ARROW AROUND PLAYER'S FEET
      const angleToQuest = Math.atan2(
        directive.targetCoord.y - posRef.current.y,
        directive.targetCoord.x - posRef.current.x
      );
      const distToQuest = Math.hypot(
        directive.targetCoord.x - posRef.current.x,
        directive.targetCoord.y - posRef.current.y
      );

      ctx.save();
      ctx.translate(posRef.current.x, posRef.current.y + 16);
      // Soft golden aura ring under hero
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();

      if (distToQuest > 55) {
        ctx.rotate(angleToQuest);
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(48, 0);
        ctx.lineTo(32, -10);
        ctx.lineTo(35, 0);
        ctx.lineTo(32, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 10. Draw Hero Character (with Equipped Hat, Armor, Weapon, Shield & Companion Pet!)
      drawHeroOnCanvas(ctx, posRef.current, player, now);

      ctx.restore();

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [player, modalsOpen]);

  // Click / Tap Anywhere on Canvas to Auto-Walk or Interact!
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!player || modalsOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickScreenX = e.clientX - rect.left;
    const clickScreenY = e.clientY - rect.top;

    const worldX = clickScreenX + (posRef.current.x - canvas.width / 2);
    const worldY = clickScreenY + (posRef.current.y - canvas.height / 2);
    const clickedWorld: WorldCoord = { x: worldX, y: worldY };

    const landmarks = buildLandmarks();
    // Did the player click directly on an NPC / Pillar / Shop / Boss?
    for (const lm of landmarks) {
      if (Math.hypot(lm.coord.x - worldX, lm.coord.y - worldY) <= 46) {
        const distFromHero = Math.hypot(
          lm.coord.x - posRef.current.x,
          lm.coord.y - posRef.current.y
        );
        if (distFromHero <= 85) {
          lm.onInteract();
        } else {
          pendingInteractRef.current = lm.onInteract;
          setAutoWalkTarget({ x: lm.coord.x, y: lm.coord.y + 34 });
        }
        return;
      }
    }

    // Otherwise auto-walk safely toward the clicked spot (snapping to nearest island if water clicked)
    pendingInteractRef.current = null;
    if (isWalkableWorldPoint(clickedWorld)) {
      setAutoWalkTarget(clickedWorld);
    } else {
      // Snap to nearest island center/spawn if ocean clicked so kids never get confused
      let nearest = ISLANDS[0].spawnCoord;
      let bestD = Infinity;
      for (const isl of ISLANDS) {
        const cx = isl.bounds.x + isl.bounds.w / 2;
        const cy = isl.bounds.y + isl.bounds.h / 2;
        const d = Math.hypot(cx - worldX, cy - worldY);
        if (d < bestD) {
          bestD = d;
          nearest = { x: cx, y: cy };
        }
      }
      setAutoWalkTarget(nearest);
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none">
      <canvas
        id="syntaxia-overworld-canvas"
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="block w-full h-full cursor-pointer"
      />

      {/* Touch / Mobile Web-Game D-Pad (for phones, tablets & touch Chromebooks) */}
      {!modalsOpen && (
        <div
          aria-label="Touch Movement Pad"
          className="md:hidden fixed bottom-16 right-3 z-20 grid grid-cols-3 gap-1 w-28 h-28 pointer-events-auto opacity-90"
        >
          <div />
          <button
            type="button"
            onPointerDown={() => {
              waypointsRef.current = [];
              keysRef.current.add('arrowup');
            }}
            onPointerUp={() => keysRef.current.delete('arrowup')}
            onPointerLeave={() => keysRef.current.delete('arrowup')}
            className="royal-wood-panel rounded-xl text-amber-200 font-extrabold text-sm flex items-center justify-center active:scale-95"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => {
              waypointsRef.current = [];
              keysRef.current.add('arrowleft');
            }}
            onPointerUp={() => keysRef.current.delete('arrowleft')}
            onPointerLeave={() => keysRef.current.delete('arrowleft')}
            className="royal-wood-panel rounded-xl text-amber-200 font-extrabold text-sm flex items-center justify-center active:scale-95"
          >
            ◀
          </button>
          <div className="rounded-xl bg-amber-500/20 border border-amber-400/40" />
          <button
            type="button"
            onPointerDown={() => {
              waypointsRef.current = [];
              keysRef.current.add('arrowright');
            }}
            onPointerUp={() => keysRef.current.delete('arrowright')}
            onPointerLeave={() => keysRef.current.delete('arrowright')}
            className="royal-wood-panel rounded-xl text-amber-200 font-extrabold text-sm flex items-center justify-center active:scale-95"
          >
            ▶
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => {
              waypointsRef.current = [];
              keysRef.current.add('arrowdown');
            }}
            onPointerUp={() => keysRef.current.delete('arrowdown')}
            onPointerLeave={() => keysRef.current.delete('arrowdown')}
            className="royal-wood-panel rounded-xl text-amber-200 font-extrabold text-sm flex items-center justify-center active:scale-95"
          >
            ▼
          </button>
          <div />
        </div>
      )}

      {/* Contextual Bottom-Center Interaction Button When Standing Beside Any NPC / Pillar */}
      {nearbyPrompt && !modalsOpen && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <button
            id="btn-interact-nearby"
            type="button"
            onClick={nearbyPrompt.action}
            className="royal-gold-btn px-6 py-3 rounded-2xl font-extrabold text-sm sm:text-base flex items-center gap-2.5 cursor-pointer animate-pulse-gentle shadow-2xl"
          >
            <span>{nearbyPrompt.badge}</span>
            <span>•</span>
            <span>Open {nearbyPrompt.label}</span>
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// CANVAS DRAWING HELPERS
// ============================================================================
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawIslandDecor(
  ctx: CanvasRenderingContext2D,
  islandId: string,
  x: number,
  y: number,
  w: number,
  h: number,
  now: number
) {
  const spots = [
    { dx: 54, dy: 72 },
    { dx: w - 58, dy: 72 },
    { dx: 54, dy: h - 62 },
    { dx: w - 60, dy: h - 58 },
  ];
  const wave = Math.sin(now * 0.005) * 4;
  const flicker = Math.sin(now * 0.018) * 2.5;

  // Draw Crenellated Castle Watchtower + Waving Heraldic Pennant on Top-Left of Every Island!
  const towerX = x + 52;
  const towerY = y + 66;
  ctx.fillStyle = '#44403c';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.5;
  ctx.fillRect(towerX - 16, towerY - 20, 32, 36);
  ctx.strokeRect(towerX - 16, towerY - 20, 32, 36);
  // Battlement merlons
  ctx.fillStyle = '#57534e';
  for (let mx = -18; mx <= 10; mx += 11) {
    ctx.fillRect(towerX + mx, towerY - 27, 8, 8);
    ctx.strokeRect(towerX + mx, towerY - 27, 8, 8);
  }
  // Flagpole & Crimson/Gold Pennant
  ctx.strokeStyle = '#d49b35';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(towerX, towerY - 27);
  ctx.lineTo(towerX, towerY - 50);
  ctx.stroke();
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.moveTo(towerX, towerY - 50);
  ctx.lineTo(towerX + 20, towerY - 44 + wave * 0.5);
  ctx.lineTo(towerX, towerY - 38);
  ctx.closePath();
  ctx.fill();

  for (let idx = 1; idx < spots.length; idx++) {
    const s = spots[idx];
    const tx = x + s.dx;
    const ty = y + s.dy;
    if (islandId === 'cpp-fortress') {
      ctx.fillStyle = '#44403c';
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx, ty, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Medieval Pine/Oak + Flickering Brazier Torch beside paths
      ctx.fillStyle = '#5c381e';
      ctx.fillRect(tx - 4, ty + 2, 8, 15);
      ctx.fillStyle = islandId === 'borrow-island' ? '#b45309' : '#166534';
      ctx.strokeStyle = '#142814';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx + wave * 0.3, ty - 6, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Flickering Medieval Brazier Torches near Island Center Courtyard
  const braziers = [
    { bx: x + w * 0.32, by: y + h * 0.5 },
    { bx: x + w * 0.72, by: y + h * 0.5 },
  ];
  for (const bz of braziers) {
    ctx.fillStyle = '#292524';
    ctx.fillRect(bz.bx - 4, bz.by, 8, 12);
    ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
    ctx.beginPath();
    ctx.arc(bz.bx, bz.by - 4, 14 + flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(bz.bx, bz.by - 4, 6 + flicker * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(bz.bx, bz.by - 5, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGoldenBreadcrumbs(
  ctx: CanvasRenderingContext2D,
  points: WorldCoord[],
  now: number,
  boosted: boolean
) {
  if (points.length < 2) return;

  // Sample evenly spaced pearls every 34px along the polyline
  const spacing = 34;
  let carry = 0;
  let stepIndex = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    if (segLen < 1) continue;
    const ux = (b.x - a.x) / segLen;
    const uy = (b.y - a.y) / segLen;

    let d = spacing - carry;
    while (d <= segLen) {
      const px = a.x + ux * d;
      const py = a.y + uy * d;
      const wave = Math.sin(now * 0.007 - stepIndex * 0.55);
      const r = (boosted ? 7.5 : 5.2) + wave * 1.8;

      ctx.save();
      ctx.fillStyle = boosted ? 'rgba(254, 240, 138, 0.95)' : 'rgba(253, 224, 71, 0.82)';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = boosted ? 16 : 9;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(2.5, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      stepIndex++;
      d += spacing;
    }
    carry = segLen - (d - spacing);
  }
}

function drawLandmark(
  ctx: CanvasRenderingContext2D,
  lm: InteractiveLandmark,
  now: number,
  isQuestTarget: boolean
) {
  const { x, y } = lm.coord;
  const bob = Math.sin(now * 0.004 + x) * 3.5;

  // Pulsing Golden Quest Target Ring on Ground
  if (isQuestTarget) {
    const ringR = 34 + Math.sin(now * 0.007) * 6;
    ctx.save();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(x, y + 8, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 20, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (lm.kind === 'practice') {
    // Glowing Magical Trial Obelisk Pillar
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 18);
    ctx.lineTo(x - 11, y - 22);
    ctx.lineTo(x, y - 34);
    ctx.lineTo(x + 11, y - 22);
    ctx.lineTo(x + 16, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Rune Gem Core
    ctx.fillStyle = lm.badgeColor;
    ctx.beginPath();
    ctx.arc(x, y - 6 + bob * 0.4, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (lm.kind === 'shop') {
    // Royal Armory Stall Canopy
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 24, y - 10, 48, 28);
    ctx.fillStyle = '#2563eb';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, x - 30, y - 28, 60, 20, 6);
    ctx.fill();
    ctx.stroke();
  } else if (lm.kind === 'boss') {
    // Malakor, The Bug King on his Obsidian Throne
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y - 4 + bob * 0.5, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Golden Crown
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 22);
    ctx.lineTo(x - 8, y - 36);
    ctx.lineTo(x, y - 27);
    ctx.lineTo(x + 8, y - 36);
    ctx.lineTo(x + 14, y - 22);
    ctx.closePath();
    ctx.fill();
  } else {
    // Friendly Mentor or Side-Quest Villager Character
    ctx.fillStyle = lm.accentColor;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 15, y + 18);
    ctx.lineTo(x - 11, y - 6);
    ctx.lineTo(x + 11, y - 6);
    ctx.lineTo(x + 15, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Friendly Face
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(x, y - 15, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wizard Hat on Mentors
    if (lm.kind === 'mentor') {
      ctx.fillStyle = lm.accentColor;
      ctx.beginPath();
      ctx.moveTo(x - 16, y - 22);
      ctx.lineTo(x, y - 42);
      ctx.lineTo(x + 16, y - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Floating Overhead Pill Badge (`⭐ LEARN SCROLL`, `⚔️ PRACTICE`, `❗ Count Pies!`, etc.)
  ctx.font = '800 11px Nunito, sans-serif';
  const textW = ctx.measureText(lm.badgeText).width + 18;
  const bx = x - textW / 2;
  const by = y - 62 + bob;

  ctx.fillStyle = lm.badgeColor;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, bx, by, textW, 22, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.fillText(lm.badgeText, x, by + 15);
}

function drawHeroOnCanvas(
  ctx: CanvasRenderingContext2D,
  pos: WorldCoord,
  player: NonNullable<ReturnType<typeof useGame>['player']>,
  now: number
) {
  const { x, y } = pos;
  const armor = EQUIPMENT_ITEMS.find((i) => i.id === player.equipped.armor);
  const hat = EQUIPMENT_ITEMS.find((i) => i.id === player.equipped.hat);
  const weapon = EQUIPMENT_ITEMS.find((i) => i.id === player.equipped.weapon);
  const shield = EQUIPMENT_ITEMS.find((i) => i.id === player.equipped.shield);
  const pet = PETS[player.avatar.petId] || PETS['byte-owl'];

  const robeColor = armor ? armor.visualColor : player.avatar.robeColor;
  const bob = Math.sin(now * 0.008) * 2;

  // Shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 20, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Equipped Weapon (Staff / Runeblade)
  ctx.strokeStyle = weapon?.visualColor || '#92400e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 17, y + 14);
  ctx.lineTo(x - 21, y - 18 + bob);
  ctx.stroke();
  ctx.fillStyle = weapon?.secondaryColor || '#fde047';
  ctx.beginPath();
  ctx.arc(x - 21, y - 20 + bob, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Robe / Armor Body
  ctx.fillStyle = robeColor;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 18);
  ctx.lineTo(x - 10, y - 6 + bob);
  ctx.lineTo(x + 10, y - 6 + bob);
  ctx.lineTo(x + 14, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Equipped Shield
  if (shield) {
    ctx.fillStyle = shield.visualColor;
    ctx.strokeStyle = shield.secondaryColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x + 16, y + 5 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Hero Head
  ctx.fillStyle = player.avatar.skinTone;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y - 15 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x - 4, y - 16 + bob, 2, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 16 + bob, 2, 0, Math.PI * 2);
  ctx.fill();

  // Hair or Equipped Hat / Crown
  if (hat) {
    ctx.fillStyle = hat.visualColor;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 22 + bob);
    ctx.lineTo(x, y - 41 + bob);
    ctx.lineTo(x + 15, y - 22 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = player.avatar.hairColor;
    ctx.beginPath();
    ctx.arc(x, y - 21 + bob, 11, Math.PI, 0);
    ctx.fill();
  }

  // Floating Companion Pet Orbiting Gently Beside Hero!
  const petX = x + 28;
  const petY = y - 22 + Math.sin(now * 0.006) * 5;
  ctx.fillStyle = pet.primaryColor;
  ctx.strokeStyle = '#fffbeb';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(petX, petY, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // "YOU" Hero Nameplate
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  drawRoundedRect(ctx, x - 34, y + 24, 68, 18, 8);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.font = '800 10px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🧭 YOU', x, y + 36);
}
