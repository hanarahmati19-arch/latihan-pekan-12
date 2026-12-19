<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PostFileTest extends TestCase
{
    use RefreshDatabase;

    public function test_image_file_is_returned_with_image_mime_type(): void
    {
        Storage::fake('local');
        Storage::disk('local')->put('posts/photo.png', "\x89PNG\r\n\x1a\n");

        $user = User::factory()->create();
        $post = Post::create([
            'user_id' => $user->id,
            'title' => 'Artikel foto',
            'content' => 'Konten',
            'file_path' => 'posts/photo.png',
            'file_name' => 'photo.png',
        ]);

        $response = $this->get("/api/posts/{$post->id}/file");

        $response->assertOk();
        $response->assertHeader('Content-Type', 'image/png');
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
    }
}
