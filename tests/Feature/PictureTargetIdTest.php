<?php

declare(strict_types=1);

use CmsOrbit\Core\Screen\Fields\Cropper;
use CmsOrbit\Core\Screen\Fields\Picture;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

it('previews static branding defaults without querying UUID columns', function () {
    foreach ([
        '/vendor/orbit/SVG/logo.svg',
        '/vendor/orbit/SVG/symbol.svg',
        '/vendor/orbit/favicon/favicon.ico',
        'https://example.org/brand.png',
    ] as $path) {
        $field = Cropper::make('logo')->targetId()->set('value', $path);
        $queries = DB::pretend(fn () => $field->runBeforeRender());

        expect($queries)->toBe([]);
        expect($field->get('url'))->toBe($path);
        expect($field->get('value'))->toBe($path);
        expect($field->get('target'))->toBe('id');
    }
});

it('does not send malformed or structured picture values to a UUID lookup', function () {
    foreach ([null, '', 'invalid-id', 42, ['url' => '/logo.png']] as $value) {
        $field = Picture::make('logo')->targetId()->set('value', $value);

        expect(DB::pretend(fn () => $field->runBeforeRender()))->toBe([]);
    }
});

it('still looks up uploaded pictures by UUID', function () {
    $id = (string) Str::uuid();
    $field = Cropper::make('logo')->targetId()->set('value', $id);
    $queries = DB::pretend(fn () => $field->runBeforeRender());

    expect(count($queries))->toBe(1);
    expect($queries[0]['bindings'])->toBe([$id]);
});
