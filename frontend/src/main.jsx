import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Editor from "./pages/Editor.jsx";
import PublicProfile from "./pages/PublicProfile.jsx";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/edit/:slug" element={<Editor />} />
        <Route path="/p/:slug" element={<PublicProfile />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
