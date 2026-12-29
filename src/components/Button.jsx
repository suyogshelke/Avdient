import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

const VARIANT_CLASSES = {
  primary:
    'bg-blue-600 text-white hover:bg-blue-700 shadow-[0_14px_30px_-10px_rgba(37,99,235,0.45)] border border-blue-500/40',
  dark:
    'bg-slate-950 text-white hover:bg-slate-900 shadow-[0_14px_30px_-12px_rgba(15,23,42,0.45)] border border-slate-800',
  glass:
    'glass-surface text-slate-900 hover:text-blue-700 hover:border-blue-200/80',
  ghost:
    'bg-transparent text-slate-700 hover:text-slate-950 hover:bg-slate-100/80 border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-xs font-semibold rounded-full gap-1.5',
  md: 'px-5 py-2.5 text-sm font-semibold rounded-full gap-2',
  lg: 'px-7 py-3.5 text-sm sm:text-base font-semibold rounded-full gap-2.5',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...props
}) {
  const classes = [
    'relative overflow-hidden inline-flex items-center justify-center transition-colors duration-200 cursor-pointer select-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
    disabled ? 'opacity-60 pointer-events-none' : 'glass-shimmer',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className,
  ].join(' ');

  if (to) {
    return (
      <motion.div
        className="inline-block"
        whileHover={{ y: -1.5 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      >
        <Link to={to} className={classes} {...props}>
          {children}
        </Link>
      </motion.div>
    );
  }

  if (href) {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        whileHover={{ y: -1.5 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        {...props}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={classes}
      whileHover={disabled ? undefined : { y: -1.5 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      {...props}
    >
      {children}
    </motion.button>
  );
}

