<?php

declare(strict_types=1);

use CmsOrbit\Core\Crud\Action;
use CmsOrbit\Core\Crud\Screens\ListScreen;
use CmsOrbit\Core\Foundation\Entity\EntityRegistry;
use CmsOrbit\Core\Foundation\Models\User;
use CmsOrbit\Core\Screen\Actions\Button;
use CmsOrbit\Core\Support\Testing\ExampleEntity;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Route;

class RenameAction extends Action
{
    public function button(): Button
    {
        return Button::make('Rename');
    }

    public function handle(Collection $models)
    {
        $models->each(fn (User $user) => $user->update(['name' => 'Renamed']));

        return back();
    }
}

class PurgeAction extends RenameAction
{
    public function ability(): ?string
    {
        return 'delete';
    }

    public function button(): Button
    {
        return Button::make('Purge');
    }
}

class ActionableEntity extends ExampleEntity
{
    public function actions(): array
    {
        return [RenameAction::class, PurgeAction::class];
    }
}

class ReadOnlyActionableEntity extends ActionableEntity
{
    public function crud(): array
    {
        return ['list'];
    }
}

beforeEach(function (): void {
    $this->app['config']->set('auth.providers.users.model', User::class);
    $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
    $this->target = User::query()->create(['name' => 'Target', 'email' => 'target@example.test', 'password' => 'secret']);

    foreach ([ActionableEntity::class, ReadOnlyActionableEntity::class] as $entity) {
        $key = $entity::uriKey();
        app(EntityRegistry::class)->registerClass($entity);
        Route::middleware('web')->group(function () use ($key): void {
            Route::screen("/entity-probe/$key", ListScreen::class)
                ->name("orbit.entities.$key.index")
                ->defaults('entity', $key);

            foreach (['create' => 'create', 'edit' => '{id}/edit', 'view' => '{id}'] as $name => $path) {
                Route::get("/entity-probe-links/$key/$path", fn () => null)->name("orbit.entities.$key.$name");
            }
        });
    }

    Route::getRoutes()->refreshNameLookups();
});

function actionOperator(string $entity, string ...$abilities): User
{
    $base = 'orbit.entities.'.$entity::uriKey();

    return User::query()->create([
        'name'        => 'Operator',
        'email'       => 'operator@example.test',
        'password'    => 'secret',
        'permissions' => collect($abilities)
            ->mapWithKeys(fn (string $ability) => [$base.$ability => true])
            ->put('orbit.index', true)
            ->all(),
    ]);
}

function actionUrl(string $entity, string $action): string
{
    return route('orbit.entities.'.$entity::uriKey().'.index', ['method' => 'action', '_action' => $action::name()]);
}

it('refuses bulk actions to operators who can only list records', function (): void {
    $this->actingAs(actionOperator(ActionableEntity::class, ''));

    $this->post(actionUrl(ActionableEntity::class, RenameAction::class), ['_models' => [$this->target->id]])->assertForbidden();
    expect($this->target->fresh()->name)->toBe('Target');

    $page = $this->withoutVite()->get(route('orbit.entities.'.ActionableEntity::uriKey().'.index'), ['X-Inertia' => 'true'])->assertOk();
    expect($page->getContent())->not->toContain('Rename')->not->toContain('_models[]');
});

it('requires edit permission unless the action declares another ability', function (): void {
    $this->actingAs(actionOperator(ActionableEntity::class, '', '.edit'));

    $page = $this->withoutVite()->get(route('orbit.entities.'.ActionableEntity::uriKey().'.index'), ['X-Inertia' => 'true'])->assertOk();
    expect($page->getContent())->toContain('Rename')->toContain('_models[]')->not->toContain('Purge');

    $this->post(actionUrl(ActionableEntity::class, PurgeAction::class), ['_models' => [$this->target->id]])->assertForbidden();
    $this->post(actionUrl(ActionableEntity::class, RenameAction::class), ['_models' => [$this->target->id]])->assertRedirect();
    expect($this->target->fresh()->name)->toBe('Renamed');
});

it('falls back to list permission when the entity registers no edit permission', function (): void {
    $this->actingAs(actionOperator(ReadOnlyActionableEntity::class, ''));

    $this->post(actionUrl(ReadOnlyActionableEntity::class, PurgeAction::class), ['_models' => [$this->target->id]])->assertForbidden();
    $this->post(actionUrl(ReadOnlyActionableEntity::class, RenameAction::class), ['_models' => [$this->target->id]])->assertRedirect();
    expect($this->target->fresh()->name)->toBe('Renamed');
});
