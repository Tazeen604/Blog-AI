// src/pages/CreatePost.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api"; // adjust path if your axios instance lives elsewhere
import {
  Container,
  Card,
  CardHeader,
  CardContent,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Box,
} from "@mui/material";

export default function CreatePost() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false); // for AI generation
  const [aiExtras, setAiExtras] = useState("");      // optional extra hints
  const [error, setError] = useState("");

  // If creating posts requires login, redirect if no token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
  }, [navigate]);

  // Create preview URL when a file is selected; revoke on cleanup
  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleFileChange = (e) => {
    const f = e.target.files && e.target.files[0];
    setImageFile(f || null);
  };

 // AI generate handler
  const handleGenerateAI = async () => {
    if (!title.trim()) {
      alert("Please provide a title first — AI uses the title as the prompt.");
      return;
    }
    setAiLoading(true);
    setError("");
    try {
      const res = await api.post("/generate-blog", {
        title,
        extras: aiExtras,
      });

      if (res.data?.content) {
        setContent(res.data.content);
      } else {
        setError("AI returned no content.");
      }
    } catch (err) {
      console.error("AI generation error:", err);
      setError(err.response?.data?.message || "AI generation failed");
    } finally {
      setAiLoading(false);
    }
  };



  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }

    const fd = new FormData();            // <- local FormData variable (fd)
    fd.append("title", title);
    fd.append("content", content);
    if (imageFile) fd.append("image", imageFile);

    try {
      setLoading(true);

      // Let axios/browser set Content-Type (boundary) for multipart/form-data.
      const res = await api.post("/posts", fd);

      // backend might return created post as res.data or res.data.post — handle common cases:
      const created = res.data?.post ?? res.data;
      const id = created?.id ?? created?.post?.id ?? created?.post_id;

      if (id) navigate(`/posts/${id}`);
      else navigate("/"); // fallback
    } catch (err) {
      console.error("Create post error:", err);
      setError(err?.response?.data?.message || err.message || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      maxWidth="sm" disableGutters
      sx={{
        minHeight: "100vh", // centers below a fixed AppBar (64px default)
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 3,
      }}
    >
      <Card sx={{ width: "100%", p: 2, boxShadow: 4 }}>
        <CardHeader title="Create New Post" sx={{ textAlign: "center", color: "primary.main" }} />
        <CardContent>
          <Box component="form" onSubmit={submit} noValidate>
            <TextField
              label="Title"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}   // <- correct onChange usage
              fullWidth
              margin="normal"
              required
            />
   {/* AI extras: optional hints for the generator */}
            <TextField
              label="AI prompt extras (optional)"
              name="aiExtras"
              value={aiExtras}
              onChange={(e) => setAiExtras(e.target.value)}
              fullWidth
              margin="normal"
              helperText="e.g. target audience, tone, keywords"
            />

            <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
              <Button
                variant="outlined"
                onClick={handleGenerateAI}
                disabled={aiLoading}
                sx={{ flex: 1 }}
              >
                {aiLoading ? <CircularProgress size={18} /> : "Generate with AI"}
              </Button>

              <Button
                variant="text"
                onClick={() => {
                  // quick helper: make content brief if empty
                  if (!content.trim()) setContent("Generating a short intro — click Generate with AI to replace...");
                }}
                sx={{ flex: 1 }}
              >
                Quick helper
              </Button>
            </Box>

            <TextField
              label="Content"
              name="content"
              value={content}
              onChange={(e) => setContent(e.target.value)} // <- correct onChange usage
              fullWidth
              multiline
              rows={6}
              margin="normal"
              required
            />

            <Box sx={{ mt: 1 }}>
              <Button variant="outlined" component="label">
                Upload Image
                <input type="file" accept="image/*" hidden onChange={handleFileChange} />
              </Button>
              {imagePreview && (
                <Box sx={{ mt: 2 }}>
                  <img src={imagePreview} alt="preview" style={{ maxWidth: "100%", borderRadius: 8 }} />
                </Box>
              )}
            </Box>

            {error && (
              <Typography color="error" sx={{ mt: 2 }}>
                {error}
              </Typography>
            )}

            <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 3, py: 1.5 }} disabled={loading}>
              {loading ? <CircularProgress size={24} /> : "Publish Post"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}
