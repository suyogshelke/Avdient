import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export default function BrandBadge({ className = '' }) {
  return (
    <div className={`flex justify-center ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      >
        <Link
          to="/"
          aria-label="AVDIENT — Building Beyond Possibilities"
          className="glass-surface glass-shimmer relative inline-flex items-center justify-center overflow-hidden rounded-2xl px-6 py-3 sm:px-8 sm:py-3.5 shadow-[0_14px_38px_-14px_rgba(37,99,235,0.18)]"
        >
          <img
            src="/images/avdient-logo-badge.png"
            alt="AVDIENT — Building Beyond Possibilities."
            width={1000}
            height={268}
            className="h-10 sm:h-12 w-auto select-none object-contain"
          />
        </Link>
      </motion.div>
    </div>
  );
}

