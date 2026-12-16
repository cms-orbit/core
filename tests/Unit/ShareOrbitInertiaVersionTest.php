<?php

declare(strict_types=1);

use CmsOrbit\Core\Foundation\Http\Middleware\ShareOrbitInertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * 관리자 셸은 자체 루트 뷰와 스타일시트로 부팅하므로, 호스트 앱과 관리자 사이의
 * Inertia 클라이언트 이동은 전체 새로고침이어야 한다. 서로 다른 에셋 버전이 409
 * 응답을 끌어내 이를 보장한다.
 */
it('호스트와 다른 에셋 버전을 써서 셸 간 이동을 전체 새로고침으로 만든다', function () {
    Inertia::version('host-build');

    (new ShareOrbitInertia)->handle(Request::create('/admin'), fn () => new Response);

    expect(Inertia::getVersion())->toBe('orbit:host-build');
});

it('홈 링크는 설정된 orbit.index 라우트를 따른다', function () {
    Route::get('/admin/platform', fn () => 'ok')->name('orbit.custom-home');
    Route::getRoutes()->refreshNameLookups();
    config(['orbit.index' => 'orbit.custom-home']);

    $method = new ReflectionMethod(ShareOrbitInertia::class, 'homeUrl');

    expect($method->invoke(new ShareOrbitInertia))->toEndWith('/admin/platform');
});
