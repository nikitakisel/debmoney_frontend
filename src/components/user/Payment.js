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

const API_BASE_URL = "http://localhost:8000";

function Payment({ token }) {
  const [playerID, setPlayerID] = useState(null);
  const [paymentCards, setPaymentCards] = useState([]);
  const [selectedCardID, setSelectedCardID] = useState(null);
  const [selectedTopUpAmount, setSelectedTopUpAmount] = useState(null);

  const [newCardNumber, setNewCardNumber] = useState("");
  const [newCardMM, setNewCardMM] = useState("");
  const [newCardYY, setNewCardYY] = useState("");
  const [newCardCVC, setNewCardCVC] = useState("");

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
      } catch (error) {
        console.error("Error fetching resident info:", error);
        alert("Failed to fetch resident info. Check the console for details.");
      }
    };

    fetchPlayer();
    fetchPaymentCards();
  }, [token]);

  const fetchPaymentCards = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/payment_cards/player/all`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setPaymentCards(response.data);
    } catch (error) {
      console.error("Error fetching payment cards:", error);
      alert("Failed to fetch payment cards. Check the console for details.");
    }
  };

  const handleAddCard = async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/payment_cards/`,
        {
          player_id: playerID,
          card_number: newCardNumber,
          card_mm: parseInt(newCardMM),
          card_yy: parseInt(newCardYY),
          card_cvc: parseInt(newCardCVC),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Новая карту успешно добавлена!");
      fetchPaymentCards();
    } catch (error) {
      console.error("Error add payment card:", error);
      alert("Failed to add payment card. Check the console for details.");
    }
    setNewCardNumber("");
    setNewCardMM("");
    setNewCardYY("");
    setNewCardCVC("");
  };

  const handleTopUpBalance = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `${API_BASE_URL}/top_up_balance/`,
        {
          card_id: selectedCardID,
          amount: selectedTopUpAmount,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Баланс успешно пополнен!");
    } catch (error) {
      console.error("Error top up balance:", error);
      alert("Failed to top up balance. Check the console for details.");
    }
  };

  const handleDeletePaymentCard = async (paymentCardID) => {
    try {
      await axios.delete(`${API_BASE_URL}/payment_cards/${paymentCardID}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPaymentCards(
        paymentCards.filter((paymentCard) => paymentCard.id !== paymentCardID)
      );
      alert("Карта успешно удалена!");
    } catch (error) {
      console.error("Error payment card deleting:", error);
      alert("Failed to delete payment card. Check the console for details.");
    }
  };

  const handleSelectedCardChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedCardID(selectedValue === "all" ? null : selectedValue);
  };

  return (
    <div>
      <div className="Cabura-wrapper">
        <h2 className="Chapter-title">Способы оплаты</h2>
        <div className="Payment-card-wrapper">
          <div className="Payment-cards-wrapper">
            {paymentCards.length > 0 ? (
              paymentCards.map((paymentCard) => (
                <div className="Payment-card-info">
                  <button
                    className="Delete-button"
                    onClick={() => handleDeletePaymentCard(paymentCard.id)}
                  >
                    X
                  </button>
                  {paymentCard.card_number.substr(0, 4) == "2200" ? (
                    <div className="Payment-card-icon Mir-icon"></div>
                  ) : (
                    <div className="Payment-card-icon Visa-icon"></div>
                  )}

                  <p>
                    {"****" +
                      paymentCard.card_number.substr(12, 4) +
                      " (действительна до " +
                      paymentCard.card_mm +
                      ".20" +
                      paymentCard.card_yy +
                      ")"}
                  </p>
                </div>
              ))
            ) : (
              <p>Добавьте способ оплаты</p>
            )}
          </div>
          <div className="Add-payment-card-wrapper">
            <div className="Add-payment-card">
              <div className="Add-payment-card-number">
                <input
                  type="text"
                  className="form-control card-number-form"
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  value={newCardNumber}
                  onChange={(e) => setNewCardNumber(e.target.value)}
                />
              </div>
              <div className="Add-payment-card-info">
                <div className="Add-payment-card-date">
                  <input
                    type="text"
                    className="form-control card-date-form"
                    placeholder="MM"
                    value={newCardMM}
                    onChange={(e) => setNewCardMM(e.target.value)}
                  />
                  <input
                    type="text"
                    className="form-control card-date-form"
                    placeholder="YY"
                    value={newCardYY}
                    onChange={(e) => setNewCardYY(e.target.value)}
                  />
                </div>
                <input
                  type="text"
                  className="form-control card-cvc-form"
                  placeholder="CVV/CVC"
                  value={newCardCVC}
                  onChange={(e) => setNewCardCVC(e.target.value)}
                />
              </div>
            </div>
            <button className="Select-button" onClick={handleAddCard}>
              Добавить карту
            </button>
          </div>
        </div>
      </div>

      <h2 className="Chapter-title">Пополнить баланс</h2>
      <div className="Auth-form-container">
        <form className="Auth-form" onSubmit={handleTopUpBalance}>
          <div className="Auth-form-content">
            <select
              className="Select-combobox"
              onChange={handleSelectedCardChange}
              value={selectedCardID || "all"}
            >
              <option value="all">Выберите способ оплаты</option>
              {paymentCards.map((paymentCard) => (
                <option key={paymentCard.id} value={paymentCard.id}>
                  {"MIR ****" + paymentCard.card_number.substr(12, 4)}
                </option>
              ))}
            </select>

            <div className="form-group mt-3">
              <input
                type="text"
                className="form-control mt-1"
                value={selectedTopUpAmount}
                placeholder="Укажите сумму пополнения"
                onChange={(e) => setSelectedTopUpAmount(e.target.value)}
              />
            </div>

            <div className="d-grid gap-2 mt-3">
              <button type="submit" className="btn btn-primary">
                Пополнить баланс
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Payment;
