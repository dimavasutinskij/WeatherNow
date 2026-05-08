import React, { useEffect, useRef } from 'react';
import type { WeatherTheme } from '../types/weather';

interface Props {
  theme: WeatherTheme;
}

const WeatherBackground: React.FC<Props> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    type Particle = {
      x: number; y: number; vx: number; vy: number;
      radius: number; opacity: number; color: string; type: string;
    };
    const particles: Particle[] = [];

    const createParticle = (): Particle => {
      if (theme === 'rainy') {
        return {
          x: Math.random() * canvas.width,
          y: -10,
          vx: 1,
          vy: 8 + Math.random() * 6,
          radius: 1,
          opacity: 0.6 + Math.random() * 0.4,
          color: '#93c5fd',
          type: 'rain',
        };
      } else if (theme === 'snowy') {
        return {
          x: Math.random() * canvas.width,
          y: -10,
          vx: (Math.random() - 0.5) * 1.5,
          vy: 0.8 + Math.random() * 1.2,
          radius: 2 + Math.random() * 4,
          opacity: 0.7 + Math.random() * 0.3,
          color: '#e0f2fe',
          type: 'snow',
        };
      } else if (theme === 'stormy') {
        return {
          x: Math.random() * canvas.width,
          y: -10,
          vx: 2,
          vy: 12 + Math.random() * 8,
          radius: 0.8,
          opacity: 0.5 + Math.random() * 0.3,
          color: '#94a3b8',
          type: 'rain',
        };
      } else if (theme === 'clear-day' || theme === 'clear-night') {
        return {
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
          radius: Math.random() * 2,
          opacity: Math.random() * 0.5,
          color: theme === 'clear-night' ? '#e2e8f0' : '#fef9c3',
          type: 'star',
        };
      } else {
        return {
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: 20 + Math.random() * 40,
          opacity: 0.03 + Math.random() * 0.05,
          color: '#cbd5e1',
          type: 'cloud',
        };
      }
    };

    const count = ['rainy', 'stormy'].includes(theme) ? 150
      : theme === 'snowy' ? 80
      : theme === 'clear-night' ? 120
      : theme === 'clear-day' ? 40
      : 20;

    for (let i = 0; i < count; i++) {
      const p = createParticle();
      if (theme === 'snowy' || theme.includes('cloud') || theme === 'foggy') {
        p.y = Math.random() * canvas.height;
      }
      particles.push(p);
    }

    let lightningTimer = 0;
    let showLightning = false;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (theme === 'stormy') {
        lightningTimer++;
        if (lightningTimer > 120 + Math.random() * 200) {
          showLightning = true;
          lightningTimer = 0;
        }
        if (showLightning) {
          ctx.fillStyle = 'rgba(255,255,200,0.08)';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          setTimeout(() => { showLightning = false; }, 80);
        }
      }

      particles.forEach((p, i) => {
        ctx.save();
        if (p.type === 'rain') {
          ctx.strokeStyle = `rgba(${hexToRgb(p.color)},${p.opacity})`;
          ctx.lineWidth = p.radius;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 2, p.y + p.vy * 2);
          ctx.stroke();
        } else if (p.type === 'snow') {
          ctx.fillStyle = `rgba(${hexToRgb(p.color)},${p.opacity})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'star') {
          ctx.fillStyle = `rgba(${hexToRgb(p.color)},${p.opacity + Math.sin(Date.now() / 1000 + i) * 0.2})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
          grad.addColorStop(0, `rgba(${hexToRgb(p.color)},${p.opacity})`);
          grad.addColorStop(1, `rgba(${hexToRgb(p.color)},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        p.x += p.vx;
        p.y += p.vy;

        if (p.type === 'star') {
          if (p.x < 0) p.x = canvas.width;
          if (p.x > canvas.width) p.x = 0;
          if (p.y < 0) p.y = canvas.height;
          if (p.y > canvas.height) p.y = 0;
        } else if (p.y > canvas.height + 20) {
          const fresh = createParticle();
          particles[i] = fresh;
        }
      });

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '255,255,255';
  return `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`;
}

export default WeatherBackground;
