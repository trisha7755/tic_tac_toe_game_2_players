
import React from 'react';
import { SquareValue } from '../types';

interface SquareProps {
  value: SquareValue;
  onClick: () => void;
  isWinning: boolean;
}

const Square: React.FC<SquareProps> = ({ value, onClick, isWinning }) => {
  const playerXColor = 'text-cyan-400';
  const playerOColor = 'text-yellow-400';
  const winningBg = 'bg-green-500/30';
  
  const textColor = value === 'X' ? playerXColor : playerOColor;
  const background = isWinning ? winningBg : 'bg-gray-800 hover:bg-gray-700';

  return (
    <button
      className={`w-24 h-24 md:w-32 md:h-32 flex items-center justify-center text-5xl md:text-6xl font-bold rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 ${background} ${textColor}`}
      onClick={onClick}
    >
      {value}
    </button>
  );
};

export default Square;
