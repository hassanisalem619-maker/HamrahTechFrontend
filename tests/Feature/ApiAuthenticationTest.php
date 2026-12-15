<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_api_login_creates_a_stateful_session(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@example.com',
            'password' => 'password',
            'is_active' => true,
        ]);

        $login = $this->postJson('/api/login', [
            'email' => 'admin@example.com',
            'password' => 'password',
        ]);

        $login->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', 'admin@example.com');
        $this->assertAuthenticatedAs($user);

        $currentUser = $this->getJson('/api/user');

        $currentUser->assertOk()
            ->assertJsonPath('user.email', 'admin@example.com');
    }

    public function test_api_login_rejects_an_inactive_user(): void
    {
        User::factory()->create([
            'email' => 'inactive@example.com',
            'password' => 'password',
            'is_active' => false,
        ]);

        $login = $this->postJson('/api/login', [
            'email' => 'inactive@example.com',
            'password' => 'password',
        ]);

        $login->assertUnauthorized()
            ->assertJsonPath('success', false);
        $this->assertGuest();
    }

    public function test_api_logout_ends_the_stateful_session(): void
    {
        $user = User::factory()->create([
            'is_active' => true,
        ]);
        $this->actingAs($user);

        $logout = $this->postJson('/api/logout');

        $logout->assertOk()
            ->assertJsonPath('success', true);
        $this->assertGuest();
    }
}
