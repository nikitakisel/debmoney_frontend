import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";
import "../../App.css";

const API_BASE_URL = "http://localhost:8000/api/v1";

function GamesHistory({ token }) {
  const [gameTypeID, setGameTypeID] = useState(null);
  const [gameTypes, setGameTypes] = useState([]);
  const [gameHistory, setGameHistory] = useState([]);

  useEffect(() => {
    const fetchGameTypes = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/game_types/all`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setGameTypes(response.data);
      } catch (error) {
        console.error("Error fetching game types:", error);
        alert("Failed to fetch game types. Check the console for details.");
      }
    };

    const fetchAllGameHistory = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/games_history/player/all`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const responseGameHistory = response.data
        responseGameHistory.reverse()
        setGameHistory(responseGameHistory);
      } catch (error) {
        console.error("Error fetching games history:", error);
        alert("Failed to fetch game history. Check the console for details.");
      }
    };

    fetchGameTypes();
    fetchAllGameHistory();
  }, [token]);

  const fetchGameHistory = async () => {
    try {
      if (gameTypeID) {
        const response = await axios.get(
          `${API_BASE_URL}/games_history/player/${gameTypeID}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const responseGameHistory = response.data
        responseGameHistory.reverse()
        setGameHistory(responseGameHistory);
      } else {
        const response = await axios.get(
          `${API_BASE_URL}/games_history/player/all`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const responseGameHistory = response.data
        responseGameHistory.reverse()
        setGameHistory(responseGameHistory);
      }
    } catch (error) {
      console.error("Error fetching games history:", error);
      alert("Failed to fetch game history. Check the console for details.");
    }
  };

  const handleGameTypeChanged = (event) => {
    const selectedValue = event.target.value;
    setGameTypeID(selectedValue === "all" ? null : selectedValue);
  };

  return (
    <div className="Cabura-wrapper">
      <h2 className="Chapter-title">История игр</h2>
      <div className="Select-wrapper">
        <select
          className="Select-combobox"
          onChange={handleGameTypeChanged}
          value={gameTypeID || "all"}
        >
          <option value="all">Все виды игр</option>
          {gameTypes.map((gameType) => (
            <option key={gameType.id} value={gameType.id}>
              {gameType.game_name}
            </option>
          ))}
        </select>
        <button className="Select-button" onClick={fetchGameHistory}>
          Применить фильтр
        </button>
      </div>

      <div className="Games-history-wraper">
        <table className="games-history-table">
          <thead>
            <tr>
              <th>Игра</th>
              <th>Ставка</th>
              <th>Коэффициент</th>
              <th>Выигрыш</th>
              <th>Дата</th>
            </tr>
          </thead>
          <tbody>
            {gameHistory.map((history) => (
              <tr key={history.id} className={history.is_win ? "win-row" : "lose-row"}>
                <td>{history.game_name}</td>
                <td>{history.bet_amount.toFixed(2)}</td>
                <td>{history.coefficient.toFixed(2)}</td>
                <td>{history.winning_amount.toFixed(2)}</td>
                <td>{new Date(history.date).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {gameHistory.length === 0 && <p>История игр пуста</p>}
      </div>
    </div>
  );
}

export default GamesHistory;
