import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

export default function GlassCard({
  children,
  className = '',
  tilt = true,
  spotlight = true,
  onClick,
  as = 'div',
}) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 26 });

  const rotateX = useTransform(smoothY, [0, 1], [3.5, -3.5]);
  const rotateY = useTransform(smoothX, [0, 1], [-4, 4]);

  const handleMouseMove = (event) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    mouseX.set(x);
    mouseY.set(y);

    if (spotlight) {
      cardRef.current.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      cardRef.current.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const MotionComponent = motion[as] || motion.div;

  return (
    <MotionComponent
      ref={cardRef}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        tilt
          ? {
              transformStyle: 'preserve-3d',
              rotateX,
              rotateY,
            }
          : undefined
      }
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={[
        'glass-surface relative overflow-hidden rounded-3xl transition-shadow duration-300',
        hovered
          ? 'shadow-[0_28px_60px_-18px_rgba(37,99,235,0.16),0_8px_24px_-6px_rgba(15,23,42,0.08)]'
          : '',
        className,
      ].join(' ')}
    >
      {spotlight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background:
              'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.14), rgba(37, 99, 235, 0.05) 40%, transparent 72%)',
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-90"
      />
      <div className="relative z-10">{children}</div>
    </MotionComponent>
  );
}

