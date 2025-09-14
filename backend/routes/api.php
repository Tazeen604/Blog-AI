<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

use App\Models\User;
use App\Http\Controllers\PostController;
use App\Http\Controllers\CommentController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Public routes first (no auth required for reading posts/comments).
| Protected routes (create post, create comment, logout, /user) are
| inside the auth:sanctum middleware group.
|
*/

/**
 * Register (public)
 */
Route::post('/register', function (Request $request) {
    $request->validate([
        'name'     => 'required|string|max:255',
        'email'    => 'required|string|email|max:255|unique:users',
        'password' => 'required|string|min:6',
    ]);

    $user = User::create([
        'name'     => $request->name,
        'email'    => $request->email,
        'password' => Hash::make($request->password),
    ]);

    return response()->json(['message' => 'Registered successfully', 'user' => $user], 201);
});

/**
 * Login (public) - returns token
 */
Route::post('/login', function (Request $request) {
    $request->validate([
        'email'    => 'required|email',
        'password' => 'required|string',
    ]);

    $user = User::where('email', $request->email)->first();

    if (! $user || ! Hash::check($request->password, $user->password)) {
        throw ValidationException::withMessages([
            'email' => ['The provided credentials are incorrect.'],
        ]);
    }

    $token = $user->createToken('auth_token')->plainTextToken;

    return response()->json([
        'message' => 'Login successful',
        'token'   => $token,
        'user'    => $user,
    ]);
});

/**
 * Public post routes (no auth required)
 */
Route::get('/posts', [PostController::class, 'index']);
Route::get('/posts/{id}', [PostController::class, 'show']);
// Public: see featured posts
Route::get('/posts/featured', [PostController::class, 'featuredPosts']);

/**
 * Public comments listing for a post
 */
Route::get('/posts/{id}/comments', [CommentController::class, 'index']);

/**
 * Protected routes - require auth:sanctum
 */
Route::middleware('auth:sanctum')->group(function () {
    // create a post
    Route::post('/posts', [PostController::class, 'store']);
      Route::put('/posts/{id}', [PostController::class, 'update']); // edit
    Route::delete('/posts/{id}', [PostController::class, 'destroy']); // delete
    Route::post('/generate-blog', [PostController::class, 'generateBlog']);

    // get current authenticated user
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // logout (delete current token)
    Route::post('/logout', function (Request $request) {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out']);
    });

// Protected: create + delete
    Route::post('/posts/{id}/comments', [CommentController::class, 'store']);
    Route::delete('/comments/{id}', [CommentController::class, 'destroy']);

    Route::post('/posts/{id}/feature', [PostController::class, 'feature']);

});
