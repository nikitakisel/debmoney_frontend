import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";
import "../../App.css";

import News from "./News";
import Dice from "./Dice";
import Roulette from "./Roulette";
import Bombs from "./Bombs";
import GamesHistory from "./GamesHistory";
import Payment from "./Payment";
import MyProfile from "./MyProfile";

function Dashboard({ token }) {
  const [activeTab, setActiveTab] = useState("news");

  return (
    <div className="Dashboard">
      <nav className="Dashboard-nav">
        <ul className="Dashboard-nav-list">
          <li className={activeTab === "news" ? "active" : "Dashboard-nav-list-item"}>
            <button onClick={() => setActiveTab("news")}>
              Новости
            </button>
          </li>
          <li className={activeTab === "bombs" ? "active" : "Dashboard-nav-list-item"}>
            <button onClick={() => setActiveTab("bombs")}>
              "Сапёр"
            </button>
          </li>
          <li className={activeTab === "dice" ? "active" : ""}>
            <button onClick={() => setActiveTab("dice")}>
              "50 на 50"
            </button>
          </li>
          <li className={activeTab === "roulette" ? "active" : ""}>
            <button onClick={() => setActiveTab("roulette")}>
              "Рулетка"
            </button>
          </li>
          <li className={activeTab === "gamesHistory" ? "active" : ""}>
            <button onClick={() => setActiveTab("gamesHistory")}>
              История игр
            </button>
          </li>
          <li className={activeTab === "payment" ? "active" : ""}>
            <button onClick={() => setActiveTab("payment")}>
              Оплата
            </button>
          </li>
          <li className={activeTab === "myProfile" ? "active" : ""}>
            <button onClick={() => setActiveTab("myProfile")}>
              Мой профиль
            </button>
          </li>
        </ul>
      </nav>
      <div className="Dashboard-content">
        {activeTab === "news" && <News token={token} />}
        {activeTab === "bombs" && <Bombs token={token} />}
        {activeTab === "dice" && <Dice token={token} />}
        {activeTab === "roulette" && <Roulette token={token} />}
        {activeTab === "gamesHistory" && <GamesHistory token={token} />}
        {activeTab === "payment" && <Payment token={token} />}
        {activeTab === "myProfile" && <MyProfile token={token} />}
      </div>
    </div>
  );
}

export default Dashboard;
