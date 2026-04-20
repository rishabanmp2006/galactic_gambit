import { motion } from 'framer-motion';
import { getCreditRange } from '../../utils/helpers';

export default function CreditBadge({ credits }) {
  const { label, color, bg, border } = getCreditRange(credits);

  return (
    <motion.div
      className="credit-badge"
      style={{
        background: bg,
        borderColor: border,
        color: color,
      }}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      layout
    >
      <span className="credit-dot" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
      <span className="credit-label">{label}</span>
    </motion.div>
  );
}
