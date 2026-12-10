
import React from 'react';
import { motion } from 'framer-motion';

interface CursorProps {
  x: number;
  y: number;
  isClicking: boolean;
}

export const Cursor: React.FC<CursorProps> = ({ x, y, isClicking }) => {
  return (
    <motion.div
      className="fixed pointer-events-none z-50 flex flex-col items-center justify-center"
      animate={{ 
        x, 
        y,
        scale: isClicking ? 0.8 : 1
      }}
      transition={{ 
        type: 'spring', 
        damping: 30, 
        stiffness: 250,
        mass: 0.5
      }}
      style={{ left: 0, top: 0 }}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-lg"
      >
        <path
          d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19841L11.7841 12.3673H5.65376Z"
          fill="black"
          stroke="white"
        />
      </svg>
      {isClicking && (
        <motion.div
          initial={{ scale: 0.5, opacity: 0.8 }}
          animate={{ scale: 2, opacity: 0 }}
          className="absolute w-8 h-8 rounded-full border border-black"
        />
      )}
    </motion.div>
  );
};
