<?php

declare(strict_types=1);

use CmsOrbit\Core\Foundation\Models\User;
use Illuminate\Support\Facades\Hash;

beforeEach(function (): void {
    $this->app['config']->set('auth.providers.users.model', User::class);
    $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
});

it('never stores a mass-assigned password in plain text', function (): void {
    $user = User::query()->create(['name' => 'Editor', 'email' => 'editor@example.test', 'password' => 'plain-secret']);
    $stored = $user->fresh()->getRawOriginal('password');

    expect($stored)->not->toBe('plain-secret')->and(Hash::check('plain-secret', $stored))->toBeTrue();
});

it('keeps passwords that are already hashed', function (): void {
    $hash = Hash::make('plain-secret');
    $user = User::query()->create(['name' => 'Editor', 'email' => 'editor@example.test', 'password' => $hash]);

    expect($user->fresh()->getRawOriginal('password'))->toBe($hash);
});

it('allows accounts without a password', function (): void {
    expect((new User(['password' => null]))->password)->toBeNull();
});
