import React from "react";
import { Routes, Route } from "react-router-dom";
import Container from "@mui/material/Container";

import Home from "./pages/Home.jsx";
import PostDetail from "./pages/PostDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import CreatePost from "./pages/CreatePost.jsx";
import Posts from "./pages/Posts.jsx";
import EditPost from "./pages/EditPost.jsx";
import AppAppBar from "./mui-blog/components/AppAppBar.jsx"; // ✅ Navbar

export default function App() {
  return (
    <>
      {/* ✅ Navbar visible on all pages */}
      <AppAppBar />

      {/* ✅ Page content below navbar */}
      <Container sx={{ mt: 12 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/posts" element={<Posts />} />
          <Route path="/posts/:id" element={<PostDetail />} />
          <Route path="/create" element={<CreatePost />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/posts/update/:id" element={<EditPost />} />
        </Routes>
      </Container>
    </>
  );
}
