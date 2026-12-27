<?php

declare(strict_types=1);

use CmsOrbit\Core\Foundation\Http\Middleware\ShareOrbitInertia;
use Illuminate\Http\Request;
use Illuminate\Support\MessageBag;
use Illuminate\Support\ViewErrorBag;
use Inertia\AlwaysProp;
use Inertia\Inertia;

it('shares the flashed login lockout message on standalone Orbit hosts', function () {
    $request = Request::create('/login');
    $request->setLaravelSession(app('session')->driver());
    $message = 'Too many login attempts. Please try again in 120 seconds.';
    $errors = (new ViewErrorBag)->put('default', new MessageBag([
        'identifier' => [$message, 'Another error'],
    ]));
    $request->session()->flash('errors', $errors);

    app(ShareOrbitInertia::class)->handle($request, fn () => response('OK'));

    $prop = Inertia::getShared('errors');
    expect($prop)->toBeInstanceOf(AlwaysProp::class);
    expect($prop()->identifier)->toBe($message);
});

it('respects the Inertia error bag requested by the login form', function () {
    $request = Request::create('/login');
    $request->headers->set('X-Inertia-Error-Bag', 'login');
    $request->setLaravelSession(app('session')->driver());
    $request->session()->flash('errors', (new ViewErrorBag)->put('default', new MessageBag([
        'identifier' => ['Invalid credentials'],
    ])));

    app(ShareOrbitInertia::class)->handle($request, fn () => response('OK'));

    $prop = Inertia::getShared('errors');
    expect($prop()->login->identifier)->toBe('Invalid credentials');
});

it('leaves host-defined error props intact', function () {
    $custom = Inertia::always(['custom' => 'Host validation']);
    Inertia::share('errors', $custom);

    app(ShareOrbitInertia::class)->handle(Request::create('/login'), fn () => response('OK'));

    expect(Inertia::getShared('errors'))->toBe($custom);
});
