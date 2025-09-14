<?php

// app/Http/Controllers/CommentController.php
namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Post;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function index($postId) {
        return Comment::with('user')->where('post_id', $postId)->latest()->get();
    }

    public function store(Request $request, $postId) {
        $request->validate([
            'body' => 'required|string|max:1000',
        ]);

        $comment = Comment::create([
            'user_id' => $request->user()->id,
            'post_id' => $postId,
            'body'    => $request->body,
        ]);

        return response()->json(['message' => 'Comment added', 'comment' => $comment], 201);
    }

    public function destroy($id) {
        $comment = Comment::findOrFail($id);

        // only admin can delete
        if (!auth()->user() || auth()->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $comment->delete();
        return response()->json(['message' => 'Comment deleted']);
    }
}
