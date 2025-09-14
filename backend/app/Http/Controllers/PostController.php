<?php
namespace App\Http\Controllers;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Http;

class PostController extends Controller
{
    // public: list all posts
    public function index()
    {
        $posts = Post::with('user')->latest()->get()->map(function ($p) {
            return [
                'id' => $p->id,
                'title' => $p->title,
                'content' => $p->content,
                'image_url' => $p->image
                    ? (Str::startsWith($p->image, 'http') ? $p->image : url('storage/' . $p->image))
                    : null,
                'author' => $p->user?->name,
                'created_at' => $p->created_at->toDateTimeString(),
                'user_id' => $p->user_id,
            ];
        });

        return response()->json($posts);
    }

    // public: show single post
    public function show($id)
    {
        $p = Post::with('user')->findOrFail($id);
        $p_arr = [
            'id' => $p->id,
            'title' => $p->title,
            'content' => $p->content,
            'image_url' => $p->image
                ? (Str::startsWith($p->image, 'http') ? $p->image : url('storage/' . $p->image))
                : null,
            'author' => $p->user?->name,
            'created_at' => $p->created_at->toDateTimeString(),
            'user_id' => $p->user_id,
        ];
        return response()->json($p_arr);
    }

    // protected: create a post (requires auth if your route is inside auth:sanctum)
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'image' => 'nullable|image|max:5120', // max 5MB
        ]);

        $path = null;
        if ($request->hasFile('image')) {
            // store in storage/app/public/posts
            $path = $request->file('image')->store('posts', 'public');
        }

        // If your routes require auth, uncomment the next line to use logged-in user
        // $userId = $request->user()->id;

        // For testing without auth, you can set user_id to 1 (ensure user exists)
        $userId = $request->user()?->id ?? 1;

        $post = Post::create([
            'user_id' => $userId,
            'title' => $request->title,
            'content' => $request->content,
            'image' => $path, // path relative to storage/app/public OR remote URL
        ]);

        // return created post (same shape as index)
        return response()->json([
            'id' => $post->id,
            'title' => $post->title,
            'content' => $post->content,
            'image_url' => $post->image ? url('storage/' . $post->image) : null,
            'author' => $post->user?->name,
            'created_at' => $post->created_at->toDateTimeString(),
            'user_id' => $post->user_id,
        ], 201);
    }

    public function feature($id) {
    $post = Post::findOrFail($id);

    if (!auth()->user() || auth()->user()->role !== 'admin') {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    $post->update(['featured' => true]);

    return response()->json(['message' => 'Post marked as featured']);
}

public function featuredPosts() {
    return Post::where('featured', true)->latest()->get();
}

//Update or Edit the posts
public function update(Request $request, $id)
{
    $post = Post::findOrFail($id);

    // allow only owner or admin
    if ($request->user()->id !== $post->user_id && $request->user()->role !== 'admin') {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    $request->validate([
        'title' => 'required|string|max:255',
        'content' => 'required|string',
        'image' => 'nullable|image|max:5120',
    ]);

    if ($request->hasFile('image')) {
        $path = $request->file('image')->store('posts', 'public');
        $post->image = $path;
    }

    $post->title = $request->title;
    $post->content = $request->content;
    $post->save();

    return response()->json([
        'id' => $post->id,
        'title' => $post->title,
        'content' => $post->content,
        'image_url' => $post->image ? url('storage/' . $post->image) : null,
        'author' => $post->user?->name,
        'created_at' => $post->created_at->toDateTimeString(),
        'user_id' => $post->user_id,
    ]);
}

 //Delete the post (admin only)

 public function destroy($id)
{
    $post = Post::findOrFail($id);

    // ✅ Only admin can delete
    if (!auth()->user()->is_admin) {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    $post->delete();

    return response()->json(['message' => 'Post deleted successfully']);
}


  public function generateBlog(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'extras' => 'nullable|string|max:1000' // optional user hints
        ]);

        $title = $request->input('title');
        $extras = $request->input('extras', '');

        // Build a robust prompt. Customize as you like.
        $prompt = "Write a professional, SEO-friendly blog post from the title: \"{$title}\".\n\n"
            . "Requirements:\n"
            . "- Include an engaging introduction.\n"
            . "- Provide at least 3 sections with headings.\n"
            . "- Use bullets where appropriate.\n"
            . "- Conclude with a short summary and a call-to-action.\n"
            . "- Provide a suggested meta description (1 sentence) and 3 SEO slug suggestions.\n\n"
            . ($extras ? "User notes: {$extras}\n\n" : "");

        // Call OpenAI (Chat Completions)
        $openaiKey = env('OPEN_AI_KEY');
        if (! $openaiKey) {
            return response()->json(['message' => 'OpenAI API key not configured'], 500);
        }

        $payload = [
            'model' => 'gpt-4o-mini', // or a model you prefer
            'messages' => [
                ['role' => 'system', 'content' => 'You are a professional blog writing assistant. Keep language clear and useful.'],
                ['role' => 'user', 'content' => $prompt],
            ],
            'temperature' => 0.2,
            'max_tokens' => 1200,
        ];

        $resp = Http::withToken($openaiKey)
            ->post('https://api.openai.com/v1/chat/completions', $payload);

        if ($resp->failed()) {
            // return debugging information (trim in production)
            return response()->json([
                'message' => 'AI generation failed',
                'details' => $resp->body(),
            ], 500);
        }

        $json = $resp->json();
        // chat response path
        $content = $json['choices'][0]['message']['content'] ?? ($json['choices'][0]['text'] ?? '');

        return response()->json(['content' => $content]);
    }
}


