import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../App.css";

const API_BASE_URL = "http://localhost:8000/api/v1";

function Dice({ token }) {
  const [playerID, setPlayerID] = useState(null);
  const [playerBalance, setPlayerBalance] = useState(0.0);
  const [betAmount, setBetAmount] = useState(0.0);

  const [xMoney, setXMoney] = useState(1.0);
  const [generatedValue, setGeneratedValue] = useState(0);
  const [availableMiddleValue, setAvailableMiddleValue] = useState([]);
  const [selectedMiddleValue, setSelectedMiddleValue] = useState(50);

  useEffect(() => {
    const initGameOptions = () => {
      const numbers = Array.from({ length: 99 }, (_, i) => i + 1);
      setAvailableMiddleValue(numbers);
      if (numbers.length > 0) {
        setSelectedMiddleValue(numbers[49]);
      }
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

  const saveGameResults = async (isWin, coefficient) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/games_history/`,
        {
          player_id: playerID,
          game_type_id: 2,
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

  const handleDice = async (isLower) => {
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
        const getDiceResponse = await axios.get(`${API_BASE_URL}/dice`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const diceResponseGeneratedValue = getDiceResponse.data.dice_value;

        if (isLower) {
          setXMoney(diceResponseGeneratedValue <= selectedMiddleValue ? 100.0 / selectedMiddleValue : 0);
          saveGameResults(diceResponseGeneratedValue <= selectedMiddleValue, 100.0 / selectedMiddleValue);
        } else {
          setXMoney(diceResponseGeneratedValue >= selectedMiddleValue ? 100.0 / (100 - selectedMiddleValue) : 0);
          saveGameResults(diceResponseGeneratedValue >= selectedMiddleValue, 100.0 / (100 - selectedMiddleValue));
        }

        setGeneratedValue(diceResponseGeneratedValue);
        
      } catch (error) {
        console.error("Error fetching resident info:", error);
        alert("Failed to fetch resident info. Check the console for details.");
      }
    } catch (error) {
      console.error("Error minusing deposit:", error);
      alert("Failed to minus deposit. Check the console for details.");
    }
  };

  const handleMiddleValueChange = (event) => {
    const selectedValue = parseInt(event.target.value, 10);
    setSelectedMiddleValue(selectedValue);
  };

  return (
    <div className="Cabura-wrapper">
      <h2 className="Chapter-title">Режим "50 на 50"</h2>
      <h3 className="Chapter-title">Ваш баланс: {playerBalance.toFixed(2)}</h3>
      <div className="Select-wrapper">
        <select
          className="Select-combobox"
          onChange={handleMiddleValueChange}
          value={selectedMiddleValue}
        >
          {availableMiddleValue.map((middleValue) => (
            <option key={middleValue} value={middleValue}>
              {middleValue}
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
      </div>

      <div className="Dice-wraper">
        {xMoney ? (
          <h1 style={{ color: "green" }}>{generatedValue}</h1>
        ) : (
          <h1 style={{ color: "red" }}>{generatedValue}</h1>
        )}
      </div>

      <h3 className="Chapter-title">Ваш коэффициент: x{xMoney.toFixed(2)}</h3>
      <div className="Select-wrapper">
        <button
          className="Select-button"
          style={{ backgroundColor: "red" }}
          onClick={() => handleDice(true)}
        >
          Меньше
        </button>
        <button className="Select-button" onClick={() => handleDice(false)}>
          Больше
        </button>
      </div>
    </div>
  );
}

export default Dice;
