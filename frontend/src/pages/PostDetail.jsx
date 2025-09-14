import { useEffect, useState } from 'react';
import { useNavigate,useParams, Link as RouterLink } from 'react-router-dom';
import api from '../api/api';
import { Typography, TextField, Button, Stack, Box,CardActions } from '@mui/material';


export default function PostDetail() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [user, setUser] = useState(null); // current logged-in user (or null)
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); 

  const currentUser = JSON.parse(localStorage.getItem("user"));
  const load = async () => {
    try {
      setLoading(true);
      const p = await api.get(`/posts/${id}`);
      setPost(p.data);

      const c = await api.get(`/posts/${id}/comments`);
      setComments(Array.isArray(c.data) ? c.data : c.data.comments || []);

      // try to fetch current user; if no token or unauthorized, it will fail
      try {
        const me = await api.get('/user');
        setUser(me.data);
      } catch (e) {
        setUser(null);
      }
    } catch (err) {
      console.error('Load error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const addComment = async () => {
    if (!text.trim()) return alert('Please type a comment');
    try {
      await api.post(`/posts/${id}/comments`, { body: text });
      setText('');
      await load();
    } catch (err) {
      console.error('Add comment error', err);
      if (err?.response?.status === 401) {
        alert('You must be logged in to post comments');
      } else {
        alert(err.response?.data?.message || 'Failed to post comment');
      }
    }
  };

  const deleteComment = async (commentId) => {
    if (!confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      await load();
    } catch (err) {
      console.error('Delete comment error', err);
      alert(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  if (!post) return <p>Loading…</p>;

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', p: 2 }}>
      <Typography variant="h4">{post.title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {post.author || post.user?.name} • {new Date(post.created_at).toLocaleString()}
      </Typography>
      {post.image_url && <img src={post.image_url} alt={post.title} style={{ maxWidth: '100%', borderRadius: 6 }} />}
      <Typography paragraph sx={{ mt: 2 }}>{post.content}</Typography>

<CardActions>
  {/* Show only if user logged in and is owner */}

  {user && post.user_id === user.id && (
    <Button onClick={() => navigate(`/posts/update/${post.id}`)}>
      Edit
    </Button>
  )}

</CardActions>

      <Typography variant="h6" sx={{ mt: 4 }}>Comments</Typography>

      <Stack spacing={2} sx={{ mb: 2 }}>
        {comments.length === 0 && <Typography color="text.secondary">No comments yet</Typography>}
        {comments.map(c => (
          <Box key={c.id} sx={{ borderRadius: 1, p: 1, border: '1px solid #eee' }}>
            <Typography variant="body2"><strong>{c.user?.name || c.user_name}</strong> — <small style={{color:'#666'}}>{new Date(c.created_at).toLocaleString()}</small></Typography>
            <Typography sx={{ mt: 1 }}>{c.body ?? c.content}</Typography>
            {user && (user.role === 'admin') && (
              <Button size="small" color="error" onClick={() => deleteComment(c.id)} sx={{ mt: 1 }}>Delete</Button>
            )}
          </Box>
        ))}
      </Stack>

      <Stack direction="row" spacing={1}>
        <TextField fullWidth size="small" label={user ? 'Add a comment' : 'Login to comment'} value={text} onChange={e=>setText(e.target.value)} disabled={!user} />
        <Button variant="contained" onClick={addComment} disabled={!user}>Post</Button>
      </Stack>

      {!user && (<Typography sx={{mt:2}}>You must <RouterLink to="/login">login</RouterLink> to comment.</Typography>)}
    </Box>
  );
}
