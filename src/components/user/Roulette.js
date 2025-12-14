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

function Roulette({ token }) {
  const [playerID, setPlayerID] = useState(null);
  const [playerBalance, setPlayerBalance] = useState(0.0);
  const [betAmount, setBetAmount] = useState(0.0);

  const [xMoney, setXMoney] = useState(1.0);
  const [generatedValue, setGeneratedValue] = useState(0);

  useEffect(() => {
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

  const saveGameResults = async (isWin, coefficient) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/games_history/`,
        {
          player_id: playerID,
          game_type_id: 3,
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

  const handleSpinRoulette = async (playerChioce) => {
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

      try {
        const getRouletteResponse = await axios.get(
          `${API_BASE_URL}/roulette`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const rouletteResponseGeneratedValue =
          getRouletteResponse.data.dice_value;

        if (playerChioce == 0) {
          if (rouletteResponseGeneratedValue == 0) {
            setXMoney(25.0);
            saveGameResults(true, 25);
          } else {
            setXMoney(0.0);
            saveGameResults(false, 25);
          }
        } else {
          if (rouletteResponseGeneratedValue % 2 == playerChioce % 2 && rouletteResponseGeneratedValue != 0) {
            setXMoney(2.0);
            saveGameResults(true, 2);
          } else {
            setXMoney(0.0);
            saveGameResults(false, 2);
          }
        }

        setGeneratedValue(rouletteResponseGeneratedValue);

      } catch (error) {
        console.error("Error fetching resident info:", error);
        alert("Failed to fetch resident info. Check the console for details.");
      }
    } catch (error) {
      console.error("Error minusing deposit:", error);
      alert("Failed to minus deposit. Check the console for details.");
    }
  };

  return (
    <div className="Cabura-wrapper">
      <h2 className="Chapter-title">Режим "Рулетка"</h2>
      <h3 className="Chapter-title">Ваш баланс: {playerBalance.toFixed(2)}</h3>
      <div className="Select-wrapper">
        <div className="form-group mt-3">
          <input
            type="text"
            className="form-control mt-1"
            placeholder="Введите ставку"
            onChange={(e) => setBetAmount(e.target.value)}
          />
        </div>
      </div>

      <div className="Dice-wraper">
        {generatedValue == 0 ? (
          <div
            className="Roulette-ball"
            style={{ backgroundColor: "green", color: "white" }}
          >
            <h1>{generatedValue}</h1>
          </div>
        ) : generatedValue % 2 == 0 ? (
          <div
            className="Roulette-ball"
            style={{ backgroundColor: "red", color: "white" }}
          >
            <h1>{generatedValue}</h1>
          </div>
        ) : (
          <div
            className="Roulette-ball"
            style={{ backgroundColor: "black", color: "white" }}
          >
            <h1>{generatedValue}</h1>
          </div>
        )}
      </div>

      <h3 className="Chapter-title">Ваш коэффициент: x{xMoney.toFixed(2)}</h3>
      <div className="Select-wrapper">
        <button
          className="Select-button"
          style={{ backgroundColor: "green" }}
          onClick={() => handleSpinRoulette(0)}
        >
          Зелёный
        </button>
        <button
          className="Select-button"
          style={{ backgroundColor: "black" }}
          onClick={() => handleSpinRoulette(1)}
        >
          Черный
        </button>
        <button
          className="Select-button"
          style={{ backgroundColor: "red" }}
          onClick={() => handleSpinRoulette(2)}
        >
          Красный
        </button>
      </div>
    </div>
  );
}

export default Roulette;
