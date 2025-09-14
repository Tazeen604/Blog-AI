import { useState } from 'react'
import api from '../api/api'
import { TextField, Button, Stack, Typography,Box,Paper ,Grid} from '@mui/material'
import LoginIllustration from "../assets/login.png"; // add any illustration
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' })
  const nav = useNavigate()
  const change = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    try {
      const res = await api.post('/login', form)
      localStorage.setItem('token', res.data.token) // save token
      localStorage.setItem("user", JSON.stringify(res.data.user));
      alert('Logged in!')
      nav('/')
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <Grid
      container
      sx={{
        minHeight: "100vh",
        backgroundColor: "background.default",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Grid item xs={12} sm={10} md={5}>
        <Paper
          elevation={6}
          sx={{
            p: 6,
            borderRadius: 4,
            bgcolor: "background.paper",
            textAlign: "center",
          }}
        >
          {/* Illustration (optional) */}
          {LoginIllustration && (
            <Box sx={{ mb: 3 }}>
              <img
                src={LoginIllustration}
                alt="Login"
                style={{ width: "120px", height: "auto" }}
              />
            </Box>
          )}

          <Typography variant="h4" gutterBottom color="primary">
            Welcome Back 👋
          </Typography>
          <Typography variant="body1" color="text.secondary" mb={3}>
            Please log in to continue
          </Typography>

          {/* ✅ Your submit function used here */}
          <Box component="form" onSubmit={submit}>
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={change}
              margin="normal"
              required
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              sx={{ mt: 3, py: 1.5, fontSize: "1rem" }}
            >
              Log In
            </Button>
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
}
