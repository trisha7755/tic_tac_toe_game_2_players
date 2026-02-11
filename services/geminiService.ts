
import { GoogleGenAI } from "@google/genai";
import { BoardState, Player } from '../types';

function getBoardString(board: BoardState): string {
    return `
    ${board[0] || '_'} | ${board[1] || '_'} | ${board[2] || '_'}
    ---------
    ${board[3] || '_'} | ${board[4] || '_'} | ${board[5] || '_'}
    ---------
    ${board[6] || '_'} | ${board[7] || '_'} | ${board[8] || '_'}
    `;
}

export async function getGameCommentary(
    board: BoardState, 
    lastPlayer: Player, 
    winner: Player | null,
    isDraw: boolean
): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    let situation: string;
    if (winner) {
        situation = `Player ${winner} has just won the game!`;
    } else if (isDraw) {
        situation = `The game has ended in a draw.`;
    } else {
        situation = `Player ${lastPlayer} just made a move.`;
    }

    const prompt = `
        You are a witty and dramatic Tic Tac Toe commentator.
        The current board state is:
        ${getBoardString(board)}

        The situation: ${situation}

        Provide a short, punchy, and entertaining comment on the game. Keep it under 20 words.
        Your tone should be like a sports announcer. Do not repeat the board state or the situation. Just give the commentary.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt
        });
        
        const text = response.text;
        
        if (!text) {
             return "The commentator is speechless!";
        }
        
        return text.trim().replace(/^"|"$/g, '');
    } catch (error) {
        console.error("Error getting game commentary:", error);
        return "The commentator seems to be on a coffee break...";
    }
}
