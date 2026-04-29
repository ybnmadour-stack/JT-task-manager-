import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar/Navbar";
import Home from "./pages/Home/Home";
import TaskList from "./pages/TaskList";
import TaskDetails from "./pages/TaskDetails";
import AddTask from "./pages/AddTask";
import Calendar from "./pages/Calendar";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

function App() {
  return (
    <div className="app-shell no-sidebar">
      <div className="main-area">
        <Navbar />

        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />

          <Route path="/home" element={<Home />} />

          <Route path="/list" element={<TaskList />} />

          <Route path="/calendar" element={<Calendar />} />

          <Route
            path="/details/:id"
            element={<TaskDetails />}
          />

          <Route path="/add" element={<AddTask />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route
            path="*"
            element={<Navigate to="/home" replace />}
          />
        </Routes>
      </div>
    </div>
  );
}

export default App;