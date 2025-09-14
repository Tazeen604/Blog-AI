// src/pages/EditPost.jsx
import { useEffect, useState } from "react";
import {
  Container,
  Card,
  CardHeader,
  CardContent,
  TextField,
  Button,
  CircularProgress,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/api";

export default function EditPost() {
  const { id } = useParams(); // get post id from URL
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [post, setPost] = useState(null);

  // redirect if not logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  // fetch existing post
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        setPost(res.data);
        setTitle(res.data.title);
        setContent(res.data.content);
      } catch (err) {
        console.error("Failed to fetch post:", err);
        alert("Post not found or you are not authorized.");
        navigate("/");
      }
    };
    fetchPost();
  }, [id, navigate]);

  // handle file input
  const handleFileChange = (e) => {
    const f = e.target.files && e.target.files[0];
    setImageFile(f || null);
  };

  // submit edited post
  const submit = async (e) => {
    e.preventDefault();
    if (!title || !content) {
      alert("Title and content required");
      return;
    }

    const fd = new FormData();
    fd.append("title", title);
    fd.append("content", content);
    if (imageFile) fd.append("image", imageFile);

    try {
      setLoading(true);
      const res = await api.post(`/posts/${id}?_method=PUT`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Post updated!");
      navigate(`/posts/${id}`);
    } catch (err) {
      console.error("Update failed:", err);
      alert(err.response?.data?.message || "Failed to update post");
    } finally {
      setLoading(false);
    }
  };

  if (!post) return <p>Loading...</p>;

  return (
    <Container
      maxWidth="sm"
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mt: 8, // keep it below navbar
      }}
    >
      <Card sx={{ width: "100%", p: 2, boxShadow: 4 }}>
        <CardHeader
          title="Edit Post"
          sx={{ textAlign: "center", color: "primary.main" }}
        />
        <CardContent>
          <form onSubmit={submit}>
            <TextField
              label="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              fullWidth
              margin="normal"
              required
            />
            <TextField
              label="Content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              fullWidth
              multiline
              rows={5}
              margin="normal"
              required
            />
            <Button
              variant="outlined"
              component="label"
              fullWidth
              sx={{ mt: 2 }}
            >
              {imageFile ? imageFile.name : "Change Image"}
              <input type="file" hidden onChange={handleFileChange} />
            </Button>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              sx={{ mt: 3 }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : "Update Post"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
}
