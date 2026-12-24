<?php

declare(strict_types=1);

use CmsOrbit\Core\Auth\LoginMethodRegistry;
use CmsOrbit\Core\Auth\Models\UserAccount;
use CmsOrbit\Core\Auth\UserAccountManager;
use CmsOrbit\Core\Entities\UserEntity;
use CmsOrbit\Core\Foundation\Models\Role;
use CmsOrbit\Core\Foundation\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

beforeEach(function (): void {
    $this->app['config']->set('auth.providers.users.model', User::class);
    $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
});

it('rejects another user’s normalized identifiers before mutating any managed accounts', function (string $field, array $conflict): void {
    $manager = app(UserAccountManager::class);
    $owner = User::query()->create(['name' => 'Owner', 'email' => 'owner@example.test', 'password' => Hash::make('test-password')]);
    $user = User::query()->create(['name' => 'Editor', 'email' => 'editor@example.test', 'password' => Hash::make('test-password')]);

    $manager->syncManagedAccounts($owner, [
        'emails'   => [['address' => 'owner@example.test', 'is_primary' => true]],
        'login_id' => 'owner-login',
        'phone'    => '+82 10-1234-5678',
    ]);
    $manager->syncManagedAccounts($user, [
        'emails'   => [['address' => 'editor@example.test', 'is_primary' => true]],
        'login_id' => 'editor-login',
        'phone'    => '+82 10-9876-5432',
    ]);

    $before = $user->userAccounts()->get()->toArray();
    $ownerBefore = $owner->userAccounts()->get()->toArray();

    try {
        $manager->syncManagedAccounts($user, array_replace([
            'emails'   => [['address' => 'changed@example.test', 'is_primary' => true]],
            'login_id' => 'changed-login',
            'phone'    => '+82 10-1111-2222',
        ], $conflict));
        $this->fail('Expected identifier validation to reject the conflicting account.');
    } catch (ValidationException $exception) {
        expect($exception->errors())->toHaveKey($field);
    }

    expect($user->fresh()->email)->toBe('editor@example.test')
        ->and($user->userAccounts()->get()->toArray())->toBe($before)
        ->and($owner->userAccounts()->get()->toArray())->toBe($ownerBefore);
})->with([
    'email'    => ['emails', ['emails' => [['address' => 'OWNER@example.test', 'is_primary' => true]]]],
    'login ID' => ['login_id', ['login_id' => 'OWNER-LOGIN']],
    'phone'    => ['phone', ['phone' => '821012345678']],
]);

it('allows users to keep their own normalized identifiers', function (): void {
    $manager = app(UserAccountManager::class);
    $user = User::query()->create(['name' => 'Editor', 'email' => 'editor@example.test', 'password' => Hash::make('test-password')]);
    $manager->syncManagedAccounts($user, [
        'emails'   => [['address' => 'EDITOR@example.test', 'is_primary' => true]],
        'login_id' => 'editor-login',
        'phone'    => '+82 10-9876-5432',
    ]);
    $manager->syncManagedAccounts($user, [
        'emails'   => [['address' => 'editor@example.test', 'is_primary' => true]],
        'login_id' => 'EDITOR-LOGIN',
        'phone'    => '821098765432',
    ]);

    expect($user->fresh()->email)->toBe('editor@example.test')
        ->and($user->userAccounts()->count())->toBe(3);
});

it('rolls back profile attributes and permissions when account validation fails', function (): void {
    User::query()->create(['name' => 'Owner', 'email' => 'owner@example.test', 'password' => Hash::make('test-password')]);
    $user = User::query()->create(['name' => 'Editor', 'email' => 'editor@example.test', 'password' => Hash::make('test-password'), 'permissions' => ['orbit.index' => true]]);
    $role = Role::query()->create(['name' => 'Editor', 'slug' => 'editor', 'permissions' => []]);
    $user->roles()->attach($role);

    $before = $user->fresh()->getRawOriginal();

    expect(fn () => (new UserEntity)->onSave(Request::create('/', 'POST', [
        'name'                 => 'Changed',
        'emails'               => [['address' => 'owner@example.test', 'is_primary' => true]],
        'password'             => 'different-password',
        'roles'                => [],
        'permissions'          => [],
        'must_change_password' => true,
    ]), $user))->toThrow(ValidationException::class);

    expect($user->fresh()->getRawOriginal())->toBe($before)
        ->and($user->roles()->pluck('roles.id')->all())->toBe([$role->getKey()])
        ->and($user->userAccounts()->where('provider', 'email')->pluck('identifier')->all())->toBe(['editor@example.test']);
});

it('returns an inline validation error through the HTTP edit action instead of a 500', function (): void {
    User::query()->create(['name' => 'Owner', 'email' => 'owner@example.test', 'password' => Hash::make('test-password')]);
    $user = User::query()->create(['name' => 'Editor', 'email' => 'editor@example.test', 'password' => Hash::make('test-password'), 'permissions' => ['orbit.index' => true, 'orbit.entities.users' => true, 'orbit.entities.users.edit' => true]]);

    $this->actingAs($user)->postJson(route('orbit.entities.users.edit', ['id' => $user->getKey(), 'method' => 'update']), [
        'model' => [
            'name'        => 'Changed',
            'emails'      => [['address' => 'owner@example.test', 'is_primary' => true]],
            'permissions' => $user->permissions,
            'roles'       => [],
        ],
    ])->assertUnprocessable()->assertJsonValidationErrors('model.emails');

    expect($user->fresh()->name)->toBe('Editor')
        ->and($user->fresh()->email)->toBe('editor@example.test');
});

it('converts a managed-account unique violation occurring after the availability check', function (): void {
    $owner = User::query()->create(['name' => 'Owner', 'email' => 'owner@example.test', 'password' => Hash::make('test-password')]);
    $user = User::query()->create(['name' => 'Editor', 'email' => 'editor@example.test', 'password' => Hash::make('test-password')]);
    $manager = new class(app(LoginMethodRegistry::class), $owner) extends UserAccountManager
    {
        public function __construct(LoginMethodRegistry $registry, private User $owner)
        {
            parent::__construct($registry);
        }

        protected function assertIdentifiersAvailable(Model $user, array $emails, ?string $loginId, ?string $phone): void
        {
            parent::assertIdentifiersAvailable($user, $emails, $loginId, $phone);

            // Deterministically introduce a conflicting identifier after the check
            // so the database's actual unique constraint fires during the sync.
            UserAccount::query()->create([
                'user_id'    => $this->owner->getKey(),
                'provider'   => 'id',
                'identifier' => $loginId,
            ]);
        }
    };

    try {
        $manager->syncManagedAccounts($user, [
            'emails'   => [['address' => 'changed@example.test', 'is_primary' => true]],
            'login_id' => 'claimed-login',
        ]);
        $this->fail('Expected the unique constraint to be converted after rollback.');
    } catch (ValidationException $exception) {
        expect($exception->errors())->toHaveKey('login_id');
    }

    expect($user->fresh()->email)->toBe('editor@example.test')
        ->and($user->userAccounts()->pluck('identifier')->all())->toBe(['editor@example.test'])
        ->and($owner->userAccounts()->pluck('identifier')->all())->toBe(['owner@example.test']);
});
