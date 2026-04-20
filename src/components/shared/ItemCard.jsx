import { motion } from 'framer-motion';

export default function ItemCard({ item, size = 'sm', onRemove }) {
  return (
    <motion.div
      className={`item-card item-card-${size}`}
      initial={{ scale: 0, rotate: -10 }}
      animate={{ scale: 1, rotate: 0 }}
      exit={{ scale: 0, rotate: 10 }}
      whileHover={{ scale: 1.1, y: -2 }}
      layout
    >
      <span className="item-icon">{item.icon}</span>
      <span className="item-name">{item.name}</span>
      {size === 'lg' && (
        <span className="item-desc">{item.description}</span>
      )}
      {onRemove && (
        <button
          className="item-remove"
          onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
          title="Remove item"
        >
          ×
        </button>
      )}
    </motion.div>
  );
}
