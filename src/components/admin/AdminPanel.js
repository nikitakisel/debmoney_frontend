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
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import AddGameType from "./training_type/AddGameType";
import EditGameType from "./training_type/EditGameType";
import InfoGameTypes from "./training_type/InfoGameTypes";

import AddPost from "./posts/AddPost";
import EditPost from "./posts/EditPost";
import InfoPosts from "./posts/InfoPosts";

import ReportPage from "./ReportPage";

const API_BASE_URL = "http://localhost:8000";

function AdminPanel({ token }) {
  const [activeTab, setActiveTab] = useState("infoPosts");
  const [editSthId, setEditSthId] = useState(0);

  const [isGameTypesDropdownOpen, setIsGameTypesDropdownOpen] = useState(false);
  const [isNewsDropdownOpen, setIsNewsDropdownOpen] = useState(false);

  const toggleGameTypesDropdown = () => { setIsGameTypesDropdownOpen(true); };
  const toggleNewsDropdown = () => { setIsNewsDropdownOpen(true); };

  const closeGameTypesDropdown = () => { setIsGameTypesDropdownOpen(false); };
  const closeNewsDropdown = () => { setIsNewsDropdownOpen(false); };

  // Логика для изменения записей
  const handleEditGameType = (gameTypeId) => {
    setEditSthId(gameTypeId);
    setActiveTab("editGameType");
  }

  const handleEditPost = (postId) => {
    setEditSthId(postId);
    setActiveTab("editPost");
  }

  return (
    <div className="Dashboard">
      <nav className="Dashboard-nav">
        <ul className="Dashboard-nav-list">

          <li
            className={activeTab === "GameTypes" ? "active" : ""}
            onMouseEnter={toggleGameTypesDropdown}
            onMouseLeave={closeGameTypesDropdown}
          >
            <button>Виды игр</button>
            {isGameTypesDropdownOpen && (
              <ul className="dropdown-menu">
                <li className={activeTab === "addGameType" ? "active" : ""}>
                  <button onClick={() => setActiveTab("addGameType")}>
                    Добавить вид игры
                  </button>
                </li>
                <li className={activeTab === "infoGameTypes" ? "active" : ""}>
                  <button onClick={() => setActiveTab("infoGameTypes")}>
                    Изменить вид игры
                  </button>
                </li>
              </ul>
            )}
          </li>

          <li
            className={activeTab === "GameTypes" ? "active" : ""}
            onMouseEnter={toggleNewsDropdown}
            onMouseLeave={closeNewsDropdown}
          >
            <button>Новости</button>
            {isNewsDropdownOpen && (
              <ul className="dropdown-menu">
                <li className={activeTab === "addPost" ? "active" : ""}>
                  <button onClick={() => setActiveTab("addPost")}>
                    Добавить новость
                  </button>
                </li>
                <li className={activeTab === "infoPosts" ? "active" : ""}>
                  <button onClick={() => setActiveTab("infoPosts")}>
                    Изменить новость
                  </button>
                </li>
              </ul>
            )}
          </li>

          <li className={activeTab === "reportPage" ? "active" : ""}>
            <button onClick={() => setActiveTab("reportPage")}>
              Создать отчёт
            </button>
          </li>
        </ul>
      </nav>
      <div className="Dashboard-content">      

        {activeTab === "addGameType" && <AddGameType token={token} />}
        {activeTab === "editGameType" && <EditGameType token={token} gameTypeID={editSthId} setActiveTab={setActiveTab} />}
        {activeTab === "infoGameTypes" && <InfoGameTypes token={token} handleEditGameType={handleEditGameType} />}

        {activeTab === "addPost" && <AddPost token={token} />}
        {activeTab === "editPost" && <EditPost token={token} postID={editSthId} setActiveTab={setActiveTab} />}
        {activeTab === "infoPosts" && <InfoPosts token={token} handleEditPost={handleEditPost} />}

        {activeTab === "reportPage" && <ReportPage token={token} />}

      </div>
    </div>
  );
}

export default AdminPanel;
