
import React from 'react';
import { BoardState } from '../types';
import Square from './Square';

interface BoardProps {
  squares: BoardState;
  onClick: (i: number) => void;
  winningLine: number[] | null;
}

const Board: React.FC<BoardProps> = ({ squares, onClick, winningLine }) => {
  const renderSquare = (i: number) => {
    return (
      <Square
        key={i}
        value={squares[i]}
        onClick={() => onClick(i)}
        isWinning={winningLine?.includes(i) ?? false}
      />
    );
  };

  return (
    <div className="grid grid-cols-3 gap-2 md:gap-4 p-2 md:p-4 bg-gray-900 rounded-xl shadow-2xl">
      {squares.map((_, i) => renderSquare(i))}
    </div>
  );
};

export default Board;
