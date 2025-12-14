import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../App.css";

const API_BASE_URL = "http://localhost:8000/api/v1";

function Bombs({ token }) {
  const [playerID, setPlayerID] = useState(null);
  const [playerBalance, setPlayerBalance] = useState(0.0);
  const [betAmount, setBetAmount] = useState(0.0);

  const [availableBombCounts, setAvailableBombCounts] = useState([]); // Список вариантов выбора кол-ва бомб
  const [selectedBombCount, setSelectedBombCount] = useState(1); // Выбранное кол-во бомб
  const [bombs, setBombs] = useState([]); // Список сгенерированных бомб
  const [caburaBoard, setCaburaBoard] = useState([]); // Игровое поле

  const [gameStarted, setGameStarted] = useState(false); // New state to track if game has started
  const [xMoney, setXMoney] = useState(1.0);
  const [diamondsLeft, setDiamondsLeft] = useState(null);
  const [caburaButtonsLeft, setCaburaButtonsLeft] = useState(null);

  useEffect(() => {
    const initGameOptions = () => {
      const numbers = Array.from({ length: 24 }, (_, i) => i + 1);
      setAvailableBombCounts(numbers);
      if (numbers.length > 0) {
        setSelectedBombCount(numbers[0]);
      }

      const initialBoard = Array.from({ length: 25 }, (_, i) => [i, "?"]);
      setCaburaBoard(initialBoard);
    };

    const fetchPlayer = async () => {
      try {
        const getPlayerIdResponse = await axios.get(
          `${API_BASE_URL}/users/me`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setPlayerID(getPlayerIdResponse.data.id);
        fetchPlayerBalance(getPlayerIdResponse.data.id);
      } catch (error) {
        console.error("Error fetching resident info:", error);
        alert("Failed to fetch resident info. Check the console for details.");
      }
    };

    initGameOptions();
    fetchPlayer();
  }, [token]);

  const fetchPlayerBalance = async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/players/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlayerBalance(response.data.balance);
    } catch (error) {
      console.error("Error fetching player balance:", error);
      alert("Failed to fetch player balance. Check the console for details.");
    }
  };

  const handleStartCabura = async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/bet/`,
        {
          player_id: playerID,
          bet_amount: parseFloat(betAmount),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchPlayerBalance(playerID);
      setGameStarted(false);

      setBombs([]);
      setXMoney(1.0);
      setDiamondsLeft(25 - selectedBombCount);
      setCaburaButtonsLeft(25);

      const initialBoard = Array.from({ length: 25 }, (_, i) => [i, "?"]);
      setCaburaBoard(initialBoard);

      try {
        const response = await axios.get(
          `${API_BASE_URL}/bombs/${selectedBombCount}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const generatedBombs = response.data.bombs_indexes;
        setBombs(generatedBombs);
        setGameStarted(true);
        console.log("Bombs generated:", generatedBombs);
      } catch (error) {
        console.error("Error getting bombs:", error);
        alert("Failed to get bombs. Check the console for details.");
        setGameStarted(false);
      }
    } catch (error) {
      console.error("Error minusing deposit:", error);
      alert("Failed to minus deposit. Check the console for details.");
    }
  };

  const handleSelectCaburaButton = (buttonIndex) => {
    if (!gameStarted) {
      console.log("Game not started. Click 'Применить' first.");
      return;
    }

    if (bombs.includes(buttonIndex)) {
      showBombs();
      saveGameResults(false, xMoney);
      setGameStarted(false);
      setXMoney(0.0);
    } else {
      const newCaburaBoard = caburaBoard.map((tile, index) => {
        if (tile[1] !== "?") {
          return tile;
        }

        if (index === buttonIndex) {
          const newTile = [...tile];
          newTile[1] = "💎";
          setXMoney(
            xMoney * (parseFloat(caburaButtonsLeft) / parseFloat(diamondsLeft))
          );
          setDiamondsLeft(diamondsLeft - 1);
          setCaburaButtonsLeft(caburaButtonsLeft - 1);
          return newTile;
        }
        return tile;
      });
      setCaburaBoard(newCaburaBoard);
    }
  };

  const showBombs = () => {
    const newCaburaBoard = caburaBoard.map((tile, index) => {
      if (tile[1] !== "?") {
        return tile;
      }

      if (bombs.includes(index)) {
        const newTile = [...tile];
        newTile[1] = "💣";
        return newTile;
      }
      return tile;
    });
    setCaburaBoard(newCaburaBoard);
  };

const saveGameResults = async (isWin, coefficient) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/games_history/`,
        {
          player_id: playerID,
          game_type_id: 1,
          bet_amount: betAmount,
          coefficient: coefficient,
          is_win: isWin,
          winning_amount: isWin ? betAmount * coefficient : 0
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchPlayerBalance(playerID);
    } catch (error) {
      console.error("Error save game history:", error);
      alert("Failed to save game history. Check the console for details.");
    }
  };

  const handleEndGame = () => {
    saveGameResults(true, xMoney);
    alert(`Ваш выигрыш: ${betAmount * xMoney}`);
    showBombs();
    setGameStarted(false);
  };

  const handleBombsCountChange = (event) => {
    const selectedValue = parseInt(event.target.value, 10);
    setSelectedBombCount(selectedValue);
  };

  return (
    <div className="Cabura-wrapper">
      <h2 className="Chapter-title">Режим "Сапёр"</h2>
      <h3 className="Chapter-title">Ваш баланс: {playerBalance.toFixed(2)}</h3>
      <div className="Select-wrapper">
        <select
          className="Select-combobox"
          onChange={handleBombsCountChange}
          value={selectedBombCount}
          disabled={gameStarted}
        >
          {availableBombCounts.map((bombCount) => (
            <option key={bombCount} value={bombCount}>
              {bombCount}
            </option>
          ))}
        </select>
        <div className="form-group mt-3">
          <input
            type="text"
            className="form-control mt-1"
            placeholder="Введите ставку"
            onChange={(e) => setBetAmount(e.target.value)}
          />
        </div>

        <button
          className="Select-button"
          onClick={handleStartCabura}
          disabled={gameStarted}
        >
          Применить
        </button>
      </div>
      <div className="Bombs-wraper">
        <div className="Bombs-list">
          {caburaBoard.map((caburaButton) => (
            <button
              key={caburaButton[0]}
              className="Cabura-button"
              onClick={() => handleSelectCaburaButton(caburaButton[0])}
              disabled={!gameStarted || caburaButton[1] !== "?"}
            >
              {caburaButton[1]}
            </button>
          ))}
        </div>
      </div>
      <h3 className="Chapter-title">Ваш коэффициент: x{xMoney.toFixed(2)}</h3>
      <button
        className="Select-button"
        onClick={handleEndGame}
        disabled={!gameStarted}
      >
        Завершить
      </button>
    </div>
  );
}

export default Bombs;
