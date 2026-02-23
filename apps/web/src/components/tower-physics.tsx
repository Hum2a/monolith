"use client";

import { useEffect, useRef } from "react";
import Matter from "matter-js";
import type { Block } from "@/lib/api";

const BLOCK_WIDTH = 320;
const BLOCK_HEIGHT = 72;
const GROUND_HEIGHT = 28;

const PALETTE: Record<string, string> = {
  peach: "#ffab91",
  mint: "#a7ffeb",
  sky: "#84ffff",
  lavender: "#b388ff",
  coral: "#ff8a65",
  sage: "#aed581",
  cream: "#fff9c4",
  slate: "#b0bec5",
};

function getBlockColor(color: string | null): string {
  if (!color) return "#27272a";
  if (color.startsWith("#")) return color;
  return PALETTE[color] ?? "#27272a";
}

interface TowerPhysicsProps {
  blocks: Block[];
  onShare: (block: Block) => void;
  onReport: (block: Block) => void;
}

export function TowerPhysics({ blocks, onShare, onReport }: TowerPhysicsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const blockDataRef = useRef<Map<number, Block>>(new Map());
  const addedBlocksRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { Engine, Runner, Bodies, World } = Matter;
    const engine = Engine.create({
      enableSleeping: false,
      positionIterations: 12,
      velocityIterations: 8,
      gravity: { x: 0, y: 1 },
    });
    engineRef.current = engine;

    const width = Math.max(container.offsetWidth || 600, 400);
    const height = Math.max(container.offsetHeight - GROUND_HEIGHT, 600);

    const ground = Bodies.rectangle(width / 2, height + GROUND_HEIGHT / 2, width * 3, GROUND_HEIGHT, {
      isStatic: true,
      friction: 0.3,
      render: { visible: false },
    });
    World.add(engine.world, ground);

    const leftWall = Bodies.rectangle(-20, height / 2, 40, height * 3, {
      isStatic: true,
      friction: 0.2,
      render: { visible: false },
    });
    const rightWall = Bodies.rectangle(width + 20, height / 2, 40, height * 3, {
      isStatic: true,
      friction: 0.2,
      render: { visible: false },
    });
    World.add(engine.world, [leftWall, rightWall]);

    const runner = Runner.create();

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = "#18181b";
      ctx.fillRect(0, height, w, GROUND_HEIGHT);

      ctx.fillStyle = "#3f3f46";
      ctx.fillRect(0, height, w, 2);

      const blockBodies = engine.world.bodies.filter((b) => !b.isStatic);
      blockBodies.forEach((body) => {
        const blockIdx = (body as Matter.Body & { blockIdx?: number }).blockIdx;
        if (blockIdx == null) return;
        const block = blockDataRef.current.get(blockIdx);
        if (!block) return;

        ctx.save();
        ctx.translate(body.position.x, body.position.y);
        ctx.rotate(body.angle);

        const color = getBlockColor(block.color);
        const isLight = !!block.color;

        ctx.fillStyle = color;
        ctx.strokeStyle = "rgba(0,0,0,0.2)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.rect(-BLOCK_WIDTH / 2, -BLOCK_HEIGHT / 2, BLOCK_WIDTH, BLOCK_HEIGHT);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isLight ? "#0f0f12" : "#e4e4e7";
        ctx.font = "12px monospace";
        ctx.textAlign = "left";
        ctx.fillText(`#${block.idx}`, -BLOCK_WIDTH / 2 + 16, -BLOCK_HEIGHT / 2 + 20);

        ctx.font = "14px system-ui, sans-serif";
        ctx.fillText(block.content, -BLOCK_WIDTH / 2 + 16, -BLOCK_HEIGHT / 2 + 44);

        ctx.restore();
      });
    };

    const loop = () => {
      Engine.update(engine, 1000 / 60);
      render();
    };

    const interval = setInterval(loop, 1000 / 60);
    Runner.run(runner, engine);

    const handleResize = () => {
      const w = Math.max(container.offsetWidth || 600, 400);
      const h = Math.max(container.offsetHeight - GROUND_HEIGHT, 600);
      canvas.width = w;
      canvas.height = h + GROUND_HEIGHT;
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    return () => {
      clearInterval(interval);
      Runner.stop(runner);
      ro.disconnect();
      Engine.clear(engine);
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.offsetWidth || 600, 400);
    const height = Math.max(container.offsetHeight - GROUND_HEIGHT, 600);

    const { Bodies, World } = Matter;
    const reversedBlocks = [...blocks].reverse();

    reversedBlocks.forEach((block, index) => {
      if (addedBlocksRef.current.has(block.idx)) return;
      addedBlocksRef.current.add(block.idx);
      blockDataRef.current.set(block.idx, block);

      const spawnX = width / 2 + (Math.random() - 0.5) * 80;
      const spawnY = -BLOCK_HEIGHT * 2 - index * (BLOCK_HEIGHT + 8) - Math.random() * 30;

      const body = Bodies.rectangle(spawnX, spawnY, BLOCK_WIDTH, BLOCK_HEIGHT, {
        restitution: 0.6,
        friction: 0.4,
        frictionAir: 0.002,
        density: 0.003,
      });

      (body as Matter.Body & { blockIdx?: number }).blockIdx = block.idx;
      World.add(engine.world, body);
    });
  }, [blocks]);

  const containerHeight = Math.max(600, blocks.length * 90);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-visible"
      style={{
        height: containerHeight,
        minHeight: "calc(100vh - 6rem)",
      }}
    >
      {blocks.length === 0 && (
        <div className="flex min-h-[400px] items-center justify-center text-zinc-500">
          No blocks yet. Add the first one!
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full"
        style={{ display: blocks.length > 0 ? "block" : "none" }}
        width={400}
        height={600}
      />
    </div>
  );
}
