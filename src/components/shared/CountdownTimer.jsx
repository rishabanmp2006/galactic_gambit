import { motion } from 'framer-motion';
import { formatTime } from '../../utils/helpers';

export default function CountdownTimer({ seconds, size = 'lg', label = '' }) {
  const radius = size === 'lg' ? 90 : size === 'md' ? 60 : 40;
  const stroke = size === 'lg' ? 6 : 4;
  const circumference = 2 * Math.PI * radius;
  const maxSeconds = 60; // use for arc fill calculation
  const progress = Math.min(seconds / maxSeconds, 1);
  const dashOffset = circumference * (1 - progress);
  const isUrgent = seconds <= 10 && seconds > 0;

  return (
    <div className="countdown-timer" style={{ width: radius * 2 + 30, height: radius * 2 + 30 }}>
      <svg
        width={radius * 2 + 30}
        height={radius * 2 + 30}
        className="countdown-svg"
      >
        {/* Background circle */}
        <circle
          cx={radius + 15}
          cy={radius + 15}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        {/* Progress arc */}
        <motion.circle
          cx={radius + 15}
          cy={radius + 15}
          r={radius}
          fill="none"
          stroke={isUrgent ? '#ff2d55' : '#00d4ff'}
          strokeWidth={stroke + 1}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${radius + 15} ${radius + 15})`}
          style={{
            filter: `drop-shadow(0 0 ${isUrgent ? '12px' : '6px'} ${isUrgent ? '#ff2d55' : '#00d4ff'})`,
          }}
          animate={{
            strokeDashoffset: dashOffset,
            stroke: isUrgent ? '#ff2d55' : '#00d4ff',
          }}
          transition={{ duration: 0.5 }}
        />
        {/* Glow ring */}
        {isUrgent && (
          <motion.circle
            cx={radius + 15}
            cy={radius + 15}
            r={radius + 8}
            fill="none"
            stroke="#ff2d55"
            strokeWidth={1}
            opacity={0.3}
            animate={{ opacity: [0.1, 0.4, 0.1] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
          />
        )}
      </svg>
      <div className="countdown-text">
        <motion.span
          className={`countdown-digits ${isUrgent ? 'urgent' : ''}`}
          key={seconds}
          initial={{ scale: 1.2, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {formatTime(seconds)}
        </motion.span>
        {label && <span className="countdown-label">{label}</span>}
      </div>
    </div>
  );
}
