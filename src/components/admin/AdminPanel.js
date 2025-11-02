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
  const [isReportsDropdownOpen, setIsReportsDropdownOpen] = useState(false);

  const toggleGameTypesDropdown = () => { setIsGameTypesDropdownOpen(true); };
  const toggleNewsDropdown = () => { setIsNewsDropdownOpen(true); };
  const toggleReportsDropdown = () => { setIsReportsDropdownOpen(true); };

  const closeGameTypesDropdown = () => { setIsGameTypesDropdownOpen(false); };
  const closeNewsDropdown = () => { setIsNewsDropdownOpen(false); };
  const closeReportsDropdown = () => { setIsReportsDropdownOpen(false); };

  // Логика для изменения записей
  const handleEditGameType = (gameTypeId) => {
    setEditSthId(gameTypeId);
    setActiveTab("editGameType");
  }

  const handleEditPost = (postId) => {
    setEditSthId(postId);
    setActiveTab("editPost");
  }

  const saveTrainings = async (upcomingTrainingsFilter) => {
    setIsReportsDropdownOpen(false);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/training_sessions/residents/0/0/0`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const trainingsData = 
            upcomingTrainingsFilter == 1
          ? response.data.filter(
              (training) => new Date(training.start_time) > new Date()
            )
          : upcomingTrainingsFilter == 2
            ? response.data.filter(
                (training) => new Date(training.start_time) <= new Date()
              )
            : response.data;

      if (!trainingsData || trainingsData.length === 0) {
        alert("Нет данных для сохранения.");
        return;
      }
      const formattedData = [];

      trainingsData.forEach((training) => {
        if (training.residents && training.residents.length > 0) {
          training.residents.forEach((resident) => {
            formattedData.push({
              "ID тренировки": training.id,
              "Тип тренировки": training.training_type,
              "Фамилия тренера": training.coach_surname,
              "Имя тренера": training.coach_name,
              "Начало тренировки": new Date(
                training.start_time
              ).toLocaleString(),
              "Длительность (мин)": training.duration,
              "Свободные места": training.remaining_places,
              "Макс. вместимость": training.max_capacity,
              "ID резидента": resident.id,
              "Фамилия резидента": resident.surname,
              "Имя резидента": resident.name,
              "Email резидента": resident.email,
              "Телефон резидента": resident.phone,
              "Дата рождения резидента": new Date(
                resident.birthdate
              ).toLocaleDateString(),
            });
          });
        } else {
          formattedData.push({
            "ID тренировки": training.id,
            "Тип тренировки": training.training_type,
            "Фамилия тренера": training.coach_surname,
            "Имя тренера": training.coach_name,
            "Начало тренировки": new Date(training.start_time).toLocaleString(),
            "Длительность (мин)": training.duration,
            "Свободные места": training.remaining_places,
            "Макс. вместимость": training.max_capacity,
            "ID резидента": "",
            "Фамилия резидента": "",
            "Имя резидента": "",
            "Email резидента": "",
            "Телефон резидента": "",
            "Дата рождения резидента": "",
          });
        }
      });

      // 2. Создаем рабочий лист из данных
      const ws = XLSX.utils.json_to_sheet(formattedData);

      // 3. Создаем рабочую книгу (workbook) и добавляем лист
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Тренировки"); // "Тренировки" - название листа

      // 4. Генерируем XLSX файл в виде Blob
      const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const blob = new Blob([wbout], { type: "application/octet-stream" });

      // 5. Сохраняем файл
      const filename = `Отчет_Тренировки_${new Date().toISOString().slice(0, 10)}.xlsx`;
      saveAs(blob, filename);

      alert("Отчет успешно сохранен в формате XLSX!");
    } catch (error) {
      console.error("Error fetching or saving trainings:", error);
      alert(
        "Не удалось загрузить или сохранить отчет. Проверьте консоль для деталей."
      );
    }
  };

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
          <li
            className={activeTab === "reports" ? "active" : ""}
            onMouseEnter={toggleReportsDropdown}
            onMouseLeave={closeReportsDropdown}
          >
            <button>Отчёты</button>
            {isReportsDropdownOpen && (
              <ul className="dropdown-menu">
                <li>
                  <button onClick={() => saveTrainings(0)}>
                    Все тренировки
                  </button>
                </li>
                <li>
                  <button onClick={() => saveTrainings(1)}>
                    Предстоящие тренировки
                  </button>
                </li>
                <li>
                  <button onClick={() => saveTrainings(2)}>
                    История тренировок
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveTab("reportPage")}>
                    Прочий отчёт
                  </button>
                </li>
              </ul>
            )}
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
