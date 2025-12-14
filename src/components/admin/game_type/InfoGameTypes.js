import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../../App.css";

const API_BASE_URL = "http://localhost:8000/api/v1";

function InfoGameTypes({ token, handleEditGameType }) {
  const [gameTypes, setGameTypes] = useState([]);

  const handleDeleteGameType = async (gameTypeID) => {
    try {
      await axios.delete(`${API_BASE_URL}/game_types/${gameTypeID}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setGameTypes(gameTypes.filter((gameType) => gameType.id !== gameTypeID));
      alert("Game type deleting cancelled successfully!");
    } catch (error) {
      console.error("Error cancelling game type deleting:", error);
      alert("Failed to delete game type. Check the console for details.");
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

    fetchGameTypes();
  }, [token]);

  return (
    <div>
      <h2 className="Chapter-title">Виды игр</h2>
      {gameTypes.length > 0 ? (
        <div className="Coach-wrapper">
          <div className="Coach-list">
            {gameTypes.map((gameType) => (
              <div key={gameType.id} className="Training-item Admin-training-item">
                <div className="Training-info">
                  <div className="Admin-training-title">
                    <button
                      className="Delete-button"
                      onClick={() => handleDeleteGameType(gameType.id)}
                    >
                      X
                    </button>
                    <button
                      className="Edit-button"
                      onClick={() => handleEditGameType(gameType.id)}
                    >
                      Изменить
                    </button>
                  </div>
                  <h3>
                    {gameType.game_name}
                  </h3>
                  <p>{gameType.description}</p>
                </div>
                <div></div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p>No game types available.</p>
      )}
    </div>
  );
}

export default InfoGameTypes;
