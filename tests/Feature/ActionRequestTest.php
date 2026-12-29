<?php

declare(strict_types=1);

use CmsOrbit\Core\Crud\Requests\ActionRequest;
use CmsOrbit\Core\Foundation\Entity\EntityRegistry;
use CmsOrbit\Core\Foundation\Models\User;
use CmsOrbit\Core\Support\Testing\ExampleEntity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Route;

beforeEach(function (): void {
    $this->app['config']->set('auth.providers.users.model', User::class);
    $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
    app(EntityRegistry::class)->registerClass(ExampleEntity::class);
    [$this->first, $this->second, $this->third] = collect(['a', 'b', 'c'])
        ->map(fn (string $name) => User::query()->create(['name' => $name, 'email' => "$name@example.com", 'password' => 'secret']))
        ->all();
});

it('resolves only the selected models', function (): void {
    Route::post('/action-request-probe', fn (ActionRequest $request): array => $request->models()->pluck('id')->all())
        ->defaults('entity', ExampleEntity::uriKey());

    $this->postJson('/action-request-probe', ['_action' => 'x', '_models' => [$this->first->id, $this->third->id]])
        ->assertExactJson([$this->first->id, $this->third->id]);
    $this->postJson('/action-request-probe', ['_action' => 'x'])->assertExactJson([]);
    $this->postJson('/action-request-probe', ['_action' => 'x', '_models' => 'all'])->assertJsonValidationErrors('_models');
});

it('resolves the current model on record screens', function (): void {
    Route::post('/action-request-probe/{id}', fn (ActionRequest $request): array => $request->models()->pluck('id')->all())
        ->defaults('entity', ExampleEntity::uriKey());

    $this->postJson("/action-request-probe/{$this->second->id}", ['_action' => 'x'])->assertExactJson([$this->second->id]);
});

it('delegates keyed lookups to Laravel when available', function (): void {
    Route::post('/action-request-probe', fn (ActionRequest $request): array => $request->models('user_ids', User::class)->pluck('id')->all())
        ->defaults('entity', ExampleEntity::uriKey());

    $this->postJson('/action-request-probe', ['_action' => 'x', 'user_ids' => [$this->second->id]])->assertExactJson([$this->second->id]);
})->skip(! method_exists(FormRequest::class, 'models'), 'Requires Laravel keyed model lookups');
