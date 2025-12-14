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

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const API_BASE_URL = "http://localhost:8000/api/v1";

function ReportPage({ token }) {
  const [gameTypes, setGameTypes] = useState([]);
  const [players, setPlayers] = useState([]);

  const [selectedGameTypeID, setSelectedGameTypeID] = useState(0);
  const [selectedPlayerID, setSelectedPlayerID] = useState(0);

  const handleSaveReport = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.get(
        `${API_BASE_URL}/games_history/admin/${selectedPlayerID}/${selectedGameTypeID}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const gamesData = response.data;

      if (!gamesData || gamesData.length === 0) {
        alert("Нет данных для сохранения.");
        return;
      }
      const formattedData = gamesData.map((game) => ({
        "ID игры": game.id,
        "ID игрока": game.player_id,
        "Название игры": game.game_name,
        "Сумма ставки": game.bet_amount,
        "Коэффициент": game.coefficient,
        "Выигрыш?": game.is_win ? "Да" : "Нет",
        "Сумма выигрыша": game.winning_amount,
        "Дата": new Date(game.date).toLocaleString(),
      }));

      // 2. Создаем рабочий лист из данных
      const ws = XLSX.utils.json_to_sheet(formattedData);

      // 3. Создаем рабочую книгу (workbook) и добавляем лист
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Игры");

      // 4. Генерируем XLSX файл в виде Blob
      const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const blob = new Blob([wbout], { type: "application/octet-stream" });

      // 5. Сохраняем файл
      const filename = `Отчет_Игры_${new Date().toISOString().slice(0, 10)}.xlsx`;
      saveAs(blob, filename);

      alert("Отчет успешно сохранен в формате XLSX!");
    } catch (error) {
      console.error("Error fetching or saving games:", error);
      alert(
        "Не удалось загрузить или сохранить отчет. Проверьте консоль для деталей."
      );
    }
  };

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

    const fetchPlayers = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/players/all`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPlayers(response.data);
      } catch (error) {
        console.error("Error fetching players:", error);
        alert("Failed to fetch players. Check the console for details.");
      }
    };

    fetchGameTypes();
    fetchPlayers();
  }, [token]);

  const handleGameTypeChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedGameTypeID(selectedValue === "all" ? 0 : selectedValue);
  };

  const handlePlayerChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedPlayerID(selectedValue === "all" ? 0 : selectedValue);
  };

  return (
    <div>
      <h2 className="Chapter-title">Отчёт с параметрами</h2>
      <div className="Auth-form-container">
        <form className="Auth-form" onSubmit={handleSaveReport}>
          <div className="Auth-form-content">
            <select
              className="Select-combobox"
              onChange={handleGameTypeChange}
              value={selectedGameTypeID || "all"}
            >
              <option value="all">Выберите вид игры</option>
              {gameTypes.map((gameType) => (
                <option key={gameType.id} value={gameType.id}>
                  {gameType.game_name}
                </option>
              ))}
            </select>

            <select
              className="Select-combobox"
              onChange={handlePlayerChange}
              value={selectedPlayerID || "all"}
            >
              <option value="all">Выберите игрока</option>
              {players.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.surname} {player.name}
                </option>
              ))}
            </select>

            <div className="d-grid gap-2 mt-3">
              <button type="submit" className="btn btn-primary">
                Скачать отчёт
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReportPage;
