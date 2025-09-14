import { Card, CardActionArea, CardContent, Typography } from '@mui/material'
import { Link } from 'react-router-dom'

export default function PostCard({ post }) {
  return (
    <Card sx={{ mb: 2 }}>
      <CardActionArea component={Link} to={`/post/${post.id}`}>
        <CardContent>
          <Typography variant="h5">{post.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {post.author_name} • {new Date(post.created_at).toLocaleString()}
          </Typography>
          <Typography sx={{ mt: 1 }}>
            {post.content?.slice(0, 140)}{post.content?.length > 140 ? '…' : ''}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
