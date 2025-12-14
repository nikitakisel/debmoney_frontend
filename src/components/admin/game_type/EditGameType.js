import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";
import "../../../App.css";

const API_BASE_URL = "http://localhost:8000/api/v1";

function EditGameType({ token, gameTypeID, setActiveTab }) {
  const [gameName, setGameName] = useState("");
  const [description, setDescription] = useState("");

  const handleEditGameType = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `${API_BASE_URL}/game_types/${gameTypeID}`,
        {
          game_name: gameName,
          description: description,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Данные успешно изменены!");
      setActiveTab("infoGameTypes");
    } catch (error) {
      console.error("Edit game type failed:", error);
      alert("Edit game type failed. Check the console for details.");
    }
  };

  useEffect(() => {
    const fetchGameType = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/game_types/${gameTypeID}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = response.data;
        setGameName(data.game_name);
        setDescription(data.description);
      } catch (error) {
        console.error("Fetch game type failed:", error);
        alert("Fetch game type failed. Check the console for details.");
      }
    };
    fetchGameType();
  }, [token]);

  return (
    <div>
      <h2 className="Chapter-title">Изменить вид игры</h2>
      <div className="Auth-form-container">
        <form className="Auth-form" onSubmit={handleEditGameType}>
          <div className="Auth-form-content">
            <div className="form-group mt-3">
              <label>Вид игры</label>
              <input
                type="text"
                className="form-control mt-1"
                placeholder="Введите вид игры"
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
              />
            </div>
            <div className="form-group mt-3">
              <label>Описание</label>
              <input
                type="text"
                className="form-control mt-1"
                placeholder="Введите описание вида игры"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="d-grid gap-2 mt-3">
              <button type="submit" className="btn btn-primary">
                Сохранить изменения
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditGameType;
