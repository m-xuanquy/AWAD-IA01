import { useState } from "react";
import "./App.css";

function Square({ value, onSquareClick, isWinningSquare }) {
  return (
    <button
      className={"square" + (isWinningSquare ? " winning-square" : "")}
      onClick={onSquareClick}
    >
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = "X";
    } else {
      nextSquares[i] = "O";
    }
    onPlay(nextSquares);
  }

  const winningLine = calculateWinner(squares);

  const winner = winningLine ? squares[winningLine[0]] : null;

  let status;
  if (winner) {
    status = "Winner: " + winner;
  } else if (squares.every(Boolean)) {
    status = "Draw";
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }

  return (
    <>
      <div className="status">{status}</div>
      {Array.from({ length: 3 }).map((_, row) => {
        return (
          <div className="board-row">
            {Array.from({ length: 3 }).map((_, col) => {
              const index = row * 3 + col;

              return (
                <Square
                  key={index}
                  value={squares[index]}
                  isWinningSquare={winningLine && winningLine.includes(index)}
                  onSquareClick={() => handleClick(index)}
                />
              );
            })}
          </div>
        );
      })}
    </>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [order, setOrder] = useState("descending");

  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  const moves = history.map((squares, move) => {
    const displayMove =
      order === "ascending" ? move : history.length - move - 1;

    const current = history[displayMove];
    let location = null;

    if (displayMove > 0) {
      const prev = history[displayMove - 1];
      const changedIndex =
        current.findIndex((square, idx) => square !== prev[idx]) ?? 0;
      const idx = changedIndex === -1 ? 0 : changedIndex;
      location = `(${Math.floor(idx / 3) + 1}, ${(idx % 3) + 1})`;
    }

    if (displayMove === currentMove) {
      return (
        <li key={move}>{`You are at move #${displayMove} ${location || ''}`}</li>
      );
    }

    const description =
      displayMove > 0 ? `Go to move #${displayMove}` : "Go to game start";

    return (
      <li key={move}>
        <button onClick={() => jumpTo(displayMove)}>
          {description} {location}
        </button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <button
          onClick={() =>
            setOrder((prev) =>
              prev === "ascending" ? "descending" : "ascending"
            )
          }
        >
          {order.toUpperCase()}
        </button>
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return [a, b, c];
    }
  }
  return null;
}
