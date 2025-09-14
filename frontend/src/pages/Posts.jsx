import React, { useEffect, useState } from 'react';
import api from '../api/api.js';

function Posts() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api.get('/posts')
      .then((res) => {
        setPosts(res.data);
      })
      .catch((err) => {
        console.error('Failed to fetch posts:', err);
      });
  }, []);

  return (
    <div>
      <h2>Posts</h2>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </div>
  );
}

export default Posts;