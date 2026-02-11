
import React, { useState, useCallback } from 'react';
import Board from './components/Board';
import { BoardState, Player } from './types';
import { getGameCommentary } from './services/geminiService';

// --- Helper Functions ---
function calculateWinner(squares: BoardState): { winner: Player; line: number[] } | null {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a] as Player, line: [a, b, c] };
    }
  }
  return null;
}

// --- Icons & UI Components ---
const ReplayIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l1.5 1.5A9 9 0 0120.5 11M20 20l-1.5-1.5A9 9 0 003.5 13" />
    </svg>
);

const LoadingDots = () => (
    <div className="flex space-x-1 justify-center items-center">
        <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></div>
    </div>
);

const App: React.FC = () => {
    const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
    const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
    const [winnerInfo, setWinnerInfo] = useState<{ winner: Player; line: number[] } | null>(null);
    const [isDraw, setIsDraw] = useState<boolean>(false);
    const [commentary, setCommentary] = useState<string>("The game is afoot! Player X begins.");
    const [isCommentaryLoading, setIsCommentaryLoading] = useState<boolean>(false);
    
    const handleReset = useCallback(() => {
        setBoard(Array(9).fill(null));
        setCurrentPlayer('X');
        setWinnerInfo(null);
        setIsDraw(false);
        setCommentary("A new challenger appears! Player X starts.");
        setIsCommentaryLoading(false);
    }, []);

    const fetchCommentary = async (currentBoard: BoardState, lastPlayer: Player, winnerResult: { winner: Player; line: number[] } | null, draw: boolean) => {
        setIsCommentaryLoading(true);
        const newCommentary = await getGameCommentary(
            currentBoard, 
            lastPlayer, 
            winnerResult ? winnerResult.winner : null,
            draw
        );
        setCommentary(newCommentary);
        setIsCommentaryLoading(false);
    };

    const handleClick = (i: number) => {
        if (winnerInfo || board[i] || isDraw) {
            return;
        }

        const newBoard = board.slice();
        newBoard[i] = currentPlayer;
        setBoard(newBoard);

        const winnerResult = calculateWinner(newBoard);
        if (winnerResult) {
            setWinnerInfo(winnerResult);
            fetchCommentary(newBoard, currentPlayer, winnerResult, false);
        } else if (newBoard.every(square => square !== null)) {
            setIsDraw(true);
            fetchCommentary(newBoard, currentPlayer, null, true);
        } else {
            const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';
            setCurrentPlayer(nextPlayer);
            fetchCommentary(newBoard, currentPlayer, null, false);
        }
    };
    
    const getStatusMessage = (): string => {
        if (winnerInfo) {
            return `Player ${winnerInfo.winner} wins!`;
        }
        if (isDraw) {
            return "It's a draw!";
        }
        return `Player ${currentPlayer}'s turn`;
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-900 text-white font-sans">
            <header className="text-center mb-8">
                <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
                    <span className="text-cyan-400">Tic</span>-
                    <span className="text-yellow-400">Tac</span>-
                    <span className="text-white">Toe</span>
                </h1>
                <p className="text-gray-400 mt-2">AI Commentary Edition</p>
            </header>

            <main className="flex flex-col items-center">
                <div className="mb-4 h-20 w-full max-w-md bg-gray-800 rounded-lg p-4 flex flex-col justify-center items-center shadow-lg">
                    <p className="text-2xl font-semibold mb-2">{getStatusMessage()}</p>
                    <div className="text-gray-300 italic h-6 text-center">
                       {isCommentaryLoading ? <LoadingDots /> : `“${commentary}”`}
                    </div>
                </div>

                <Board 
                    squares={board} 
                    onClick={handleClick}
                    winningLine={winnerInfo ? winnerInfo.line : null}
                />

                <button 
                    onClick={handleReset}
                    className="mt-8 flex items-center justify-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
                >
                    <ReplayIcon />
                    New Game
                </button>
            </main>
            
            <footer className="absolute bottom-4 text-gray-500 text-sm">
                Powered by Gemini API
            </footer>
        </div>
    );
};

export default App;
