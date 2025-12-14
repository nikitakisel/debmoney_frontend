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

function getPaymentSystemName(cardNumber) {
  if (
    !cardNumber ||
    typeof cardNumber !== "string" ||
    cardNumber.length === 0
  ) {
    return "Unknown";
  }

  switch (cardNumber[0]) {
    case "4":
      return "Visa";
    case "5":
      return "MasterCard";
    case "6":
      return "UnionPay";
    case "2":
      return "Mir";
    default:
      return "Swift";
  }
}

function Payment({ token }) {
  const [playerID, setPlayerID] = useState(null);
  const [playerBalance, setPlayerBalance] = useState(0.0);

  const [paymentCards, setPaymentCards] = useState([]);
  const [selectedCardID, setSelectedCardID] = useState(null);
  const [selectedTransactionType, setSelectedTransaction] = useState("topUp");
  const [selectedTransactionAmount, setSelectedTransactionAmount] =
    useState("");

  const [newCardNumber, setNewCardNumber] = useState("");
  const [newCardMM, setNewCardMM] = useState("");
  const [newCardYY, setNewCardYY] = useState("");
  const [newCardCVC, setNewCardCVC] = useState("");

  const [viewCardID, setViewCardID] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);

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
    fetchPaymentCards();
    fetchPaymentHistory();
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
          card_number: newCardNumber.replaceAll("-", ""),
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

  const handleTransaction = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `${API_BASE_URL}/transaction/`,
        {
          card_id: selectedCardID,
          amount:
            selectedTransactionType == "topUp"
              ? parseFloat(selectedTransactionAmount)
              : -parseFloat(selectedTransactionAmount),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Транзакция выполнена успешно!");
      setSelectedCardID(null);
      setSelectedTransactionAmount("");
      fetchPlayerBalance(playerID);
      fetchPaymentHistory();
    } catch (error) {
      console.error("Error execute a transaction:", error);
      alert("Failed to execute transaction. Check the console for details.");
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
      setPaymentHistory(
        paymentHistory.filter(
          (history) => history.payment_card_id !== paymentCardID
        )
      );
      alert("Карта успешно удалена!");
    } catch (error) {
      console.error("Error payment card deleting:", error);
      alert("Failed to delete payment card. Check the console for details.");
    }
  };

  const fetchPaymentHistory = async () => {
    try {
      if (viewCardID) {
        const response = await axios.get(
          `${API_BASE_URL}/payment_history/player/${viewCardID}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const responsePaymentHistory = response.data
        responsePaymentHistory.reverse()
        setPaymentHistory(responsePaymentHistory);
      } else {
        const response = await axios.get(
          `${API_BASE_URL}/payment_history/player/all`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const responsePaymentHistory = response.data
        responsePaymentHistory.reverse()
        setPaymentHistory(responsePaymentHistory);
      }
    } catch (error) {
      console.error("Error fetching payment history:", error);
      alert("Failed to fetch payment history. Check the console for details.");
    }
  };

  const formatCardNumber = (input) => {
    const cleanedInput = input.replace(/\D/g, "");
    const groups = cleanedInput.match(/.{1,4}/g);
    if (groups) {
      return groups.join("-");
    }
    return "";
  };

  const handleCardNumberChange = (e) => {
    const inputValue = e.target.value;
    const formattedValue = formatCardNumber(inputValue);
    setNewCardNumber(formattedValue);
  };

  const handleSelectedCardChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedCardID(selectedValue === "all" ? null : selectedValue);
  };

  const handleSelectedTransactionChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedTransaction(selectedValue);
  };

  const handleSelectedTransactionAmountChange = (event) => {
    const inputValue = event.target.value;
    var cleanedValue = inputValue.replace(/[^0-9.]/g, '');
    const hasMultipleDots = cleanedValue.split('.').length > 2;

    if (hasMultipleDots) {
        return;
    }

    if (cleanedValue.indexOf('.') != -1 && cleanedValue.length > cleanedValue.indexOf('.') + 3) {
        cleanedValue = cleanedValue.substr(0, cleanedValue.indexOf('.') + 3)
    }
    
    const numberValue = parseFloat(cleanedValue);

    if (numberValue >= 0 || cleanedValue === '') {
      setSelectedTransactionAmount(cleanedValue);
    }
  };

  const handleViewCardChange = (event) => {
    const selectedValue = event.target.value;
    setViewCardID(selectedValue === "all" ? null : selectedValue);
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
                  <div
                    className={
                      "Payment-card-icon " +
                      getPaymentSystemName(paymentCard.card_number)
                    }
                  ></div>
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
              <div className="Add-payment-card-strip"></div>
              <div className="Add-payment-card-number">
                <input
                  type="text"
                  className="form-control card-number-form"
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  value={newCardNumber}
                  onChange={handleCardNumberChange}
                  maxLength="19"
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
                    maxLength="2"
                  />
                  <input
                    type="text"
                    className="form-control card-date-form"
                    placeholder="YY"
                    value={newCardYY}
                    onChange={(e) => setNewCardYY(e.target.value)}
                    maxLength="2"
                  />
                </div>
                <input
                  type="text"
                  className="form-control card-cvc-form"
                  placeholder="CVV/CVC"
                  value={newCardCVC}
                  onChange={(e) => setNewCardCVC(e.target.value)}
                  maxLength="3"
                />
              </div>
            </div>
            <button className="Select-button" onClick={handleAddCard}>
              Добавить карту
            </button>
          </div>
        </div>
      </div>

      <h2 className="Chapter-title">Пополнить баланс / Вывести сумму</h2>
      <div className="Auth-form-container">
        <form className="Auth-form" onSubmit={handleTransaction}>
          <div className="Auth-form-content">
            <select
              className="Select-combobox"
              onChange={handleSelectedCardChange}
              value={selectedCardID || "all"}
            >
              <option value="all">Выберите карту для операции</option>
              {paymentCards.map((paymentCard) => (
                <option key={paymentCard.id} value={paymentCard.id}>
                  {getPaymentSystemName(
                    paymentCard.card_number
                  ).toLocaleUpperCase() +
                    " ****" +
                    paymentCard.card_number.substr(12, 4)}
                </option>
              ))}
            </select>

            <select
              className="Select-combobox"
              onChange={handleSelectedTransactionChange}
              value={selectedTransactionType || "topUp"}
            >
              <option value="topUp">Пополнить счёт аккаунта</option>
              <option value="withdraw">Вывести сумму на карту</option>
            </select>

            <div className="form-group mt-3">
              <input
                type="text"
                className="form-control mt-1"
                value={selectedTransactionAmount}
                placeholder="Укажите сумму пополнения"
                onChange={handleSelectedTransactionAmountChange}
              />
            </div>

            <div className="d-grid gap-2 mt-3">
              <button type="submit" className="btn btn-primary">
                Выполнить операцию
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="Cabura-wrapper">
        <h2 className="Chapter-title">История транзакций</h2>
        <h3 className="Chapter-title">
          Ваш баланс: {playerBalance.toFixed(2)}
        </h3>
        <div className="Select-wrapper">
          <select
            className="Select-combobox"
            onChange={handleViewCardChange}
            value={viewCardID || "all"}
          >
            <option value="all">Все карты</option>
            {paymentCards.map((paymentCard) => (
              <option key={paymentCard.id} value={paymentCard.id}>
                {getPaymentSystemName(
                  paymentCard.card_number
                ).toLocaleUpperCase() +
                  " ****" +
                  paymentCard.card_number.substr(12, 4)}
              </option>
            ))}
          </select>
          <button className="Select-button" onClick={fetchPaymentHistory}>
            Применить фильтр
          </button>
        </div>

        <div className="Games-history-wraper">
          <table className="games-history-table">
            <thead>
              <tr>
                <th>Номер карты</th>
                <th>Система платежей</th>
                <th>Срок действия</th>
                <th>Сумма</th>
                <th>Дата</th>
              </tr>
            </thead>
            <tbody>
              {paymentHistory.map((history) => (
                <tr
                  key={history.id}
                  className={history.amount > 0 ? "win-row" : "lose-row"}
                >
                  <td>
                    {history.card_number.substr(0, 4) +
                      "-****-****-" +
                      history.card_number.substr(12, 4)}
                  </td>
                  <td>
                    <div
                      className={
                        "Payment-card-icon " +
                        getPaymentSystemName(history.card_number)
                      }
                    ></div>
                  </td>
                  <td>{history.card_mm + " / " + history.card_yy}</td>
                  <td>{history.amount.toFixed(2)}</td>
                  <td>{new Date(history.date).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {paymentHistory.length === 0 && <p>История пополнений пуста</p>}
        </div>
      </div>
    </div>
  );
}

export default Payment;
