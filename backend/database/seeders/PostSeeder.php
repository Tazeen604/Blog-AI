<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Post;
use App\Models\User;

class PostSeeder extends Seeder
{
    public function run(): void
    {
        // ensure a user exists
        $user = User::first();
        if (!$user) {
            $user = User::factory()->create([
                'name' => 'Admin',
                'email' => 'admin@example.com',
                'password' => bcrypt('password'),
            ]);
        }

        // create 10 sample posts using picsum (random images)
        for ($i = 1; $i <= 10; $i++) {
            Post::create([
                'user_id' => $user->id,
                'title' => "Sample Post #{$i}",
                'content' => "This is sample content for post #{$i}. Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
                'image' => "https://picsum.photos/seed/post{$i}/1200/675", // remote URL
            ]);
        }
    }
}


