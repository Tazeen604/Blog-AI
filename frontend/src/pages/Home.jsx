import React, { useEffect, useState } from "react";
import { Container, Grid, Card, CardMedia, CardContent, Typography, CardActions, Button,Box } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import api from "../api/api";

export default function Home() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api.get("/posts")
      .then(res => setPosts(res.data))
      .catch(err => console.error("Failed to fetch posts:", err));
  }, []);

  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #f8ede3 0%, #e9dac1 100%)",
        minHeight: "100vh",
        py: 6,
      }}
    >
      <Container maxWidth="xl">
        {/* Hero Section */}
        <Typography
          variant="h3"
          align="center"
          gutterBottom
          sx={{ fontWeight: "bold", mb: 5, color: "#5c4033" }}
        >
          Welcome to Tazeen's World
        </Typography>
        <Typography
          align="center"
          sx={{ mb: 6, maxWidth: "700px", mx: "auto", color: "#7b5e57" }}
        >
          Discover the latest posts, share your thoughts, and join the community.  
        </Typography>

        {/* Posts Grid */}
        <Grid container spacing={4}>
          {posts.map(post => (
            <Grid item key={post.id} xs={12} sm={6}>
              <Card
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  transition: "0.3s",
                  "&:hover": { transform: "translateY(-5px)", boxShadow: 6 },
                }}
              >
                {post.image_url && (
                  <CardMedia
                    component="img"
                    height="220"
                    image={post.image_url}
                    alt={post.title}
                    sx={{ transition: "0.3s", "&:hover": { transform: "scale(1.05)" } }}
                  />
                )}
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" sx={{ color: "#5c4033", fontWeight: "bold" }}>
                    {post.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {post.content?.length > 150 ? post.content.slice(0, 150) + "..." : post.content}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2 }}>
                    {post.author} • {new Date(post.created_at).toLocaleString()}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    component={RouterLink}
                    to={`/posts/${post.id}`}
                    variant="outlined"
                    sx={{
                      borderColor: "#5c4033",
                      color: "#5c4033",
                      "&:hover": { backgroundColor: "#e9dac1" },
                    }}
                  >
                    Read More
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
