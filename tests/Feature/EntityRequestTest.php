<?php

declare(strict_types=1);

use CmsOrbit\Core\Crud\Requests\EntityRequest;
use CmsOrbit\Core\Foundation\Entity\EntityRegistry;
use CmsOrbit\Core\Foundation\Models\User;
use CmsOrbit\Core\Support\Testing\ExampleEntity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Route;

it('returns a fresh entity model when no input key is supplied', function (): void {
    app(EntityRegistry::class)->registerClass(ExampleEntity::class);
    Route::get('/entity-request-probe', function (EntityRequest $request): array {
        $model = $request->model();

        return ['class' => $model::class, 'exists' => $model->exists];
    })->defaults('entity', ExampleEntity::uriKey());

    $this->getJson('/entity-request-probe')
        ->assertExactJson(['class' => User::class, 'exists' => false]);
});

it('delegates keyed model lookups to Laravel when available', function (): void {
    app(EntityRegistry::class)->registerClass(ExampleEntity::class);
    Route::get('/entity-request-probe', fn (EntityRequest $request): array => [
        'model' => $request->model('user_id', User::class),
    ])->defaults('entity', ExampleEntity::uriKey());

    $this->getJson('/entity-request-probe')
        ->assertExactJson(['model' => null]);
})->skip(! method_exists(FormRequest::class, 'model'), 'Requires Laravel keyed model lookups');
