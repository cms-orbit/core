<?php

declare(strict_types=1);

use CmsOrbit\Core\Auth\UserAccountManager;
use CmsOrbit\Core\Foundation\Models\Role;
use CmsOrbit\Core\Foundation\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

beforeEach(function (): void {
    $this->app['config']->set('auth.providers.users.model', User::class);
    $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
});

function roundTripAdmin(): User
{
    return User::query()->create([
        'name'        => 'Editor',
        'email'       => 'editor@example.test',
        'password'    => Hash::make('test-password'),
        'permissions' => ['orbit.index' => true, 'orbit.entities.users' => true, 'orbit.entities.users.edit' => true],
    ]);
}

function roundTripRole(string $slug = 'editor'): Role
{
    return Role::query()->create(['name' => $slug, 'slug' => $slug, 'permissions' => []]);
}

it('round-trips a user edit GET seed with unchanged roles and credentials', function (): void {
    $user = roundTripAdmin();
    $role = roundTripRole();
    $user->roles()->attach($role);
    app(UserAccountManager::class)->syncManagedAccounts($user, [
        'emails'         => [['address' => 'editor@example.test', 'is_primary' => true]],
        'login_id'       => 'editor-login',
        'phone'          => '+82 10-9876-5432',
        'email_verified' => true,
    ]);
    $user->refresh();
    $before = $user->userAccounts()->get()->toArray();
    $edit = route('orbit.entities.users.edit', ['id' => $user->getKey()]);
    $model = $this->withoutVite()->actingAs($user)->get($edit, ['X-Inertia' => 'true'])->assertOk()->json('props.data.model');

    expect($model['roles'])->toBe([(string) $role->getKey()])
        ->and($model['emails'])->toBe([['address' => 'editor@example.test', 'is_primary' => true]])
        ->and($model['phone'])->toBe('821098765432')
        ->and($model['login_id'])->toBe('editor-login')
        ->and($model['password'])->toBe('')
        ->and($model['must_change_password'])->toBeFalse()
        ->and($model['email_verified'])->toBeTrue();

    $model['name'] = 'Updated Editor';
    $this->post(route('orbit.entities.users.edit', ['id' => $user->getKey(), 'method' => 'update']), ['model' => $model])
        ->assertRedirect(route('orbit.entities.users.index'));

    expect($user->fresh()->name)->toBe('Updated Editor')
        ->and($user->fresh()->email)->toBe('editor@example.test')
        ->and($user->roles()->pluck('roles.id')->all())->toBe([$role->getKey()])
        ->and($user->userAccounts()->get()->toArray())->toBe($before);
});

it('preserves credentials and roles for both legacy serialized and omitted role inputs', function (bool $sendRawRoles): void {
    $user = roundTripAdmin();
    $role = roundTripRole();
    $user->roles()->attach($role);
    app(UserAccountManager::class)->syncManagedAccounts($user, [
        'emails'         => [['address' => 'editor@example.test', 'is_primary' => true]],
        'login_id'       => 'editor-login',
        'phone'          => '+82 10-9876-5432',
        'email_verified' => true,
    ]);
    $user->refresh();
    $before = $user->userAccounts()->get()->toArray();
    $payload = ['name' => 'Legacy Updated', 'email' => 'editor@example.test'];

    if ($sendRawRoles) {
        $payload['roles'] = $user->roles()->get()->toArray();
    }

    $this->actingAs($user)->post(route('orbit.entities.users.edit', ['id' => $user->getKey(), 'method' => 'update']), ['model' => $payload])
        ->assertRedirect(route('orbit.entities.users.index'));

    expect($user->fresh()->name)->toBe('Legacy Updated')
        ->and($user->fresh()->email)->toBe('editor@example.test')
        ->and($user->roles()->pluck('roles.id')->all())->toBe([$role->getKey()])
        ->and($user->userAccounts()->get()->toArray())->toBe($before);
})->with([true, false]);

it('rejects malformed or unknown role IDs without changing user attributes or credentials', function (string $id): void {
    $user = roundTripAdmin();
    $role = roundTripRole();
    $user->roles()->attach($role);
    $before = $user->userAccounts()->get()->toArray();

    $this->actingAs($user)->postJson(route('orbit.entities.users.edit', ['id' => $user->getKey(), 'method' => 'update']), [
        'model' => ['name' => 'Invalid update', 'roles' => [$id], 'emails' => [['address' => 'new@example.test', 'is_primary' => true]]],
    ])->assertUnprocessable()->assertJsonValidationErrors('model.roles');

    expect($user->fresh()->name)->toBe('Editor')
        ->and($user->fresh()->email)->toBe('editor@example.test')
        ->and($user->roles()->pluck('roles.id')->all())->toBe([$role->getKey()])
        ->and($user->userAccounts()->get()->toArray())->toBe($before);
})->with(['not-a-role-uuid', fn () => (string) Str::uuid()]);

it('allows explicit role replacement and clearing through authorized edits', function (): void {
    $user = roundTripAdmin();
    $first = roundTripRole();
    $second = roundTripRole('reviewer');
    $user->roles()->attach($first);
    $path = route('orbit.entities.users.edit', ['id' => $user->getKey(), 'method' => 'update']);

    $this->actingAs($user)->post($path, ['model' => ['name' => 'Editor', 'roles' => [$second->getKey()]]])->assertRedirect();
    expect($user->roles()->pluck('roles.id')->all())->toBe([$second->getKey()]);

    $this->post($path, ['model' => ['name' => 'Editor', 'roles' => []]])->assertRedirect();
    expect($user->roles()->count())->toBe(0)
        ->and($user->fresh()->email)->toBe('editor@example.test');
});
