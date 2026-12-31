# Changelog

이 문서는 `cms-orbit/core`의 릴리스 노트를 기록합니다.

## 4.7.16 - 2026-12-31

### Fixed

- `Layout::metrics()` cards fill each row by the available width (`auto-fit`, 10rem minimum) instead of jumping from two to four columns only at the `xl` breakpoint. A half-width admin window now shows four or five cards per row instead of two wide cards with empty space, and a phone shows two.

### Validation

- Core frontend: `types:check` passed, 4 frontend tests passed.
- Host check (AI Market, 960px and 375px): the platform dashboard's 4- and 5-card metric rows each sit on one row at 960px.

## 4.7.15 - 2026-12-28

### Fixed

- Type the `HasOrbitUserAccounts` relations as `HasMany<UserAccount, $this>` and `HasOne<UserAccount, $this>`, so static analysis on host apps sees `UserAccount` scopes such as `provider()` and `identifier()` through `userAccounts()`. PHPDoc only; runtime behaviour is unchanged.

### Validation

- Core PHP: 56 passed, 1 skipped / 216 assertions; Pint and Composer validation passed.
- Host check (Larastan level 7): the `HasMany::provider()` "undefined method" error on a host `User` using the trait is gone, and no other result changes.

## 4.7.14 - 2026-12-27

### Fixed

- Restore Inertia validation feedback on standalone hosts, including the localized login lockout retry delay. Respect named error bags and existing host-defined error props.
- Preview static branding assets and HTTP(S) image URLs without querying UUID attachment columns. Skip malformed or structured ID inputs while preserving valid attachment ID lookups and upload targets.

### Validation

- Core PHP: 57 tests / 217 assertions, Pint and Composer validation passed.
- Isolated PostgreSQL 18: 2 HTTP regression tests / 14 assertions, covering Branding settings and the login lockout POST/redirect/Inertia GET flow.

## 4.7.13 - 2026-12-24

### Fixed

- Synchronize browser preferences safely with React 19 and SSR hydration, including storage, cookies, and theme.
- Preserve optimistic URL-filter state and render registered UI components with stable identities.
- Correct permission and color fields, and isolate frontend fixture caches.

### Validation

- Core PHP: 51 tests / 190 assertions; GitHub CI PHP 8.4, 8.5, 8.6 and TypeScript passed.
- All four Playwright frontend integration tests passed, including browser preference hydration.

## 4.7.12 - 2026-12-24

### Fixed

- Preserve the current login accounts and role assignments when an administrator edits unrelated profile information, including legacy browser payloads. User edit screens now submit canonical managed-account values and role IDs instead of raw relationship objects.
- Reject malformed or unavailable role IDs and normalized login identifiers as form validation errors. Explicit, authorized role replacement and clearing remain supported.
- Roll back profile attributes, account changes, permissions, role assignments and audit records together if saving fails. Convert managed-account uniqueness conflicts into validation errors instead of HTTP 500 responses.
- Avoid converting an unchanged host contact phone number into a new login identity.

### Validation

- Core: 51 tests and 190 assertions passed, with GitHub CI passing on PHP 8.4, PHP 8.5, PHP 8.6 and TypeScript/frontend regression tests.
- Isolated Laravel 13.36 / PostgreSQL 18 host integration: 13 tests and 58 assertions passed, including the exact raw admin-edit round trip that previously removed email and roles.
- Composer audit and production npm audit: no reported security advisories.

## 4.7.11 - 2026-12-16

### Fixed

- The icon rail and sidebar panel no longer break on phones: every layout mode (`sidebar-split`, palette split, `sidebar-single`, `topbar`, `hybrid`) now opens navigation in a shared `MobileDrawer` with dynamic-viewport sizing, body scroll lock, Escape/backdrop close and `aria-modal`.
- Long breadcrumbs truncate instead of pushing header actions off screen, and header actions shrink on narrow viewports.
- Table header cells no longer wrap mid-word.
- `ShareOrbitInertia` versions Orbit pages separately from the host app (`orbit:` prefix), so moving between a host Inertia app and the Orbit shell triggers a full reload instead of mixing assets.
- The shell home link follows `orbit.index` instead of assuming the default dashboard route.

### Validation

- New unit test for the Orbit Inertia asset version and a Chromium regression test for the mobile drawer; existing frontend regressions and TypeScript checks pass.
- Laravel 13 host (AI Market): 358 host tests, production build, and mobile/desktop smoke checks of the admin shell passed.

## 4.7.10 - 2026-12-15

### Fixed

- `EntityRequest::model()` now accepts the same arguments as Laravel's `FormRequest::model()` (added in Laravel 13.46), so Orbit CRUD requests no longer fatal on current Laravel 13 releases.

### Validation

- Laravel 13.46 host with Orbit Core installed through `orbit:install`: 321 host tests, PostgreSQL 18 fresh migration, Orbit admin and entity screens, and production builds passed.

## 4.7.9 - 2026-10-16

### Changed

- Upgrade BlockNote Core, React, and Mantine to ^0.56.0 in both the package development dependencies and the frontend installation manifest.
- Refresh the frontend lockfile, including React/React DOM 19.3.1 and Playwright 1.64.1.
- Add a browser regression test for loading saved rich-text HTML, preserving formatting during edits, and copying Markdown with BlockNote 0.56.

### Validation

- Laravel 13.36: 381 host tests, 34 Core tests, 9 SaaS tests, both Chromium regressions, TypeScript checks, PHPStan, and production builds passed.
- Fresh Laravel host with all seven packages and BlockNote 0.56: installation, migrations, frontend sync, SaaS route cache build/clear, starter tests, platform requirements, and Composer/npm audits passed.
- Stable Composer dependencies only; no dependency constraint bypasses or ignored security advisories.

## 4.7.8 - 2026-10-13

### Changed

- Refresh the frontend lockfile to Marked 18.1.1.

### Validation

- Laravel 13.35: 381 host tests, 34 Core tests, 9 SaaS tests, Chromium crop/export regression, TypeScript checks, PHPStan, and production builds passed.
- Fresh Laravel host with all seven published packages and Boost 2.10.3: installation, migrations, frontend sync, SaaS route cache build/clear, starter tests, platform requirements, and Composer/npm audits passed.
- Verified current stable Composer dependencies, including Pest 5.3.2 and PHPUnit 13.4.2, without development versions or dependency constraint bypasses.

## 4.7.7 - 2026-10-12

### Changed

- Refresh the frontend lockfile to Mantine Core and Hooks 9.7.2.

### Validation

- Laravel 13.35: 381 host tests, 34 Core tests, 9 SaaS tests, Chromium crop/export regression, TypeScript checks, PHPStan, and production builds passed.
- Fresh Laravel host with all seven published packages and Boost 2.10.3: installation, migrations, frontend sync, SaaS route cache build/clear, starter tests, platform requirements, and Composer/npm audits passed.
- Verified current stable Composer dependencies, including ParaTest 7.26.1, without development versions or dependency constraint bypasses.

## 4.7.6 - 2026-10-11

### Changed

- Refresh the frontend lockfile to Inertia Core and React 3.9.1.

### Validation

- Laravel 13.35: 381 host tests, 34 Core tests, 9 SaaS tests, Chromium crop/export regression, TypeScript checks, PHPStan, and production builds passed.
- Fresh Laravel host with all seven published packages and Boost 2.10.3: installation, migrations, frontend sync, SaaS route cache build/clear, starter tests, platform requirements, and Composer/npm audits passed.
- Verified current stable Composer dependencies, including Intervention Image 4.3.5, HTML-to-Markdown 5.1.4, and JWT 5.6.1, without development versions or dependency constraint bypasses.

## 4.7.5 - 2026-10-10

### Changed

- Refresh the frontend lockfile to Inertia Core and React 3.9.0.

### Validation

- Laravel 13.35: 381 host tests, 34 Core tests, 9 SaaS tests, Chromium crop/export regression, TypeScript checks, PHPStan, and production builds passed.
- Fresh Laravel host with all seven published packages and Boost 2.10.3: installation, migrations, frontend sync, SaaS route cache build/clear, starter tests, platform requirements, and Composer/npm audits passed.
- Stable Testbench Core 11.6.0 now supports PHPUnit 13.4.1, Pest 5.3.1, and ParaTest 7.26.0 together; standalone verification no longer needs the previous stable-version holdback. No development dependencies or constraint bypasses were required.

## 4.7.4 - 2026-10-09

### Changed

- Refresh the frontend lockfile to Vite 8.3.4, Playwright 1.64.0, and fast-equals 5.4.4.

### Validation

- Laravel 13.35: 381 host tests, 34 Core tests, 9 SaaS tests, Chromium crop/export regression, TypeScript checks, PHPStan, and production builds passed.
- Fresh Laravel host with all seven published packages and Boost 2.10.3: installation, migrations, frontend sync, SaaS route cache build/clear, starter tests, platform requirements, and Composer/npm audits passed.
- The fresh Laravel skeleton now resolves concurrently 10.0.6 with shell-quote 1.12.0; its previous security advisory is cleared without removing dependencies or applying overrides.
- Standalone Composer verification uses stable Testbench Core 11.5.0 and its compatible Pest/PHPUnit versions; newer PHPUnit requires an unreleased Testbench Core branch. No upstream constraints were bypassed.

## 4.7.3 - 2026-10-08

### Fixed

- Discover Orbit Boost guidance through Composer's installed package metadata instead of removed Boost internal APIs. This restores `orbit:install` on fresh hosts with Boost 2.10.2 and retains guideline-only and skill-only packages while excluding unrelated or virtual packages.

### Changed

- Refresh the frontend lockfile to Cropper.js 2.3.0 and current compatible CodeMirror, Babel runtime, and transitive dependencies.

### Validation

- Laravel 13.35: 381 host tests, 34 Core tests, 9 SaaS tests, Chromium crop/export regression, TypeScript checks, and PHPStan passed.
- Fresh Laravel host with all seven packages and Boost: installation, migrations, frontend sync, SaaS route cache build/clear, starter tests, production build, and Composer/npm audits passed.
- The previously documented Laravel skeleton concurrently advisory remains upstream; the macOS fixture excludes that unused Windows dependency. No security exceptions or dependency constraint bypasses were applied.

## 4.7.2 - 2026-10-07

### Changed

- Refresh the frontend lockfile to Vite 8.3.3 and Mantine 9.7.1.

### Validation

- Verified Laravel 13.35, Scout 11.9, and current compatible Composer dependencies: 381 host tests, 32 Core tests, TypeScript checks, PHPStan, and Chromium crop/export regression passed.
- Fresh Laravel installation, migrations, production build, and starter tests passed with all seven packages.
- Core Composer/npm audits passed. The Laravel skeleton's Windows-only concurrently dependency pins vulnerable shell-quote (GHSA-pqg4-j6r4-53mv); removing that unused dependency on the macOS verification hosts clears their npm audits. Upstream Windows tooling remains affected; no dependency override was applied.

## 4.7.1 - 2026-10-06

### Changed

- Raise the generated host and package dependency floors to Marked 18.1 and the React Vite plugin 6.1.2.
- Refresh the frontend lockfile, including Mantine 9.7 and current compatible transitive dependencies.

### Validation

- Laravel 13.34: development host 381 tests, Core 32 tests, SaaS 6 tests, and the Chromium crop/export regression passed.
- Core TypeScript 7, host TypeScript 6, PHPStan (1 GiB memory limit), and production builds passed.
- A fresh Laravel host installed all seven published packages, migrated, built, and passed its two starter tests. Private SaaS was installed through authenticated SSH source access.
- Composer and npm audits reported no known vulnerabilities.
- Host ESLint 10 and TypeScript 7 remain blocked by upstream plugin peer constraints; Pest 5.3 constrains PHPUnit to 13.3.6, which also holds ParaTest at 7.25. No constraints were bypassed.

## 4.7.0 - 2026-10-05

### Added

- Bootstrap the React entry, React plugin, and Wayfinder on a plain Laravel host while preserving existing host entries.
- Declare required Wayfinder dependencies and ship disposable-host and complete-release guidance.
- Add Apple nonce/callback, migration rollback, and real-browser cropper regression coverage.

### Changed

- Upgrade BlockNote to 0.55, Cropper to 2.2, the React Vite plugin to 6.1, and package type checking to TypeScript 7.
- Support Apple provider 6.1 POST callbacks with encrypted browser-bound nonce cookies. Apple requires HTTPS and `socialiteproviders/apple:^6.1`; invalid nonce callbacks are rejected.
- Verify Laravel 13.34, Inertia 3, and Socialite 5.31 with Guzzle 8. Socialite remains optional at runtime.

### Validation

- Fresh Laravel 13.34 host: all seven packages installed, migrated, and built with Cropper 2.2, BlockNote 0.55, and React Vite plugin 6.1.
- Host: 377 tests passed; package: 32 tests passed; type checks, production build, and Chromium crop/export lifecycle passed.
- ESLint 10 and TypeScript 7 in the development host remain gated by upstream ESLint plugin peer requirements; no peer checks are bypassed.

## 4.6.2 - 2026-09-22

### 수정

- `orbit:frontend-sync`가 `index.ts`, `index.tsx`, `index.js`를 제공하는 패키지의 bare alias도 `tsconfig.json`에 기록합니다. `@cms-orbit/core`에서 직접 가져오는 커스텀 컴포넌트 등록 코드의 TypeScript 모듈 해석 오류를 수정했습니다 (#9).
- 자동 동기화와 수동 안내 블록이 같은 경로 생성 함수를 사용합니다. 4.6.1에서 수동 안내에만 반영되었던 alias를 자동 동기화에도 적용했습니다.
- 4.6.1 릴리스 노트에만 기재되고 누락되었던 `laravel/octane` 선택 의존성을 실제 `suggest`에 추가했습니다.
- 별도 브랜치에 남아 있던 4.6.1 릴리스 이력을 `main`에 통합했습니다. 기존 태그는 유지합니다.

## 4.6.1 - 2026-09-08

### 변경

- **`laravel/octane` 을 `suggest` 에 추가했습니다**: `FoundationServiceProvider` 가 `Laravel\Octane\Events\RequestReceived` 를 참조하지만 `Event::listen` 의 클로저 타입으로만 쓰이므로 리플렉션이 문자열만 읽고, octane 미설치에서도 정상 동작합니다(core 테스트가 octane 없이 통과). 하드 의존이 아니므로 require 가 아니라 suggest 가 맞고, 선언이 없어 관계 자체가 문서화되지 않았던 것을 채웠습니다.

## 4.6.0 - 2026-09-08

### 추가

- **`OrbitAccess` 라우팅 리졸버** (#1): 관리자 패널의 도메인·URL 접두사·미들웨어를 요청마다 해석하는 클래스를 도입하고 컨테이너에 싱글턴으로 바인딩했습니다. 위성 패키지가 이 바인딩을 서브클래스로 갈아끼워 패널의 마운트 지점을 바꿀 수 있습니다 — `cms-orbit/saas` 가 인스턴스 엔드포인트 아래 `{endpoint}/settings` 로 패널을 올리는 것이 그 용례입니다. `Orbit::prefix()` 도 이 리졸버를 타므로 URL 생성이 함께 따라갑니다.
- **패키지 자체 타입 게이트** (#3): `package.json` + `tsconfig.json` + `types/` 를 추가해 `npm run types:check`(`tsc --noEmit`)가 패키지 안에서 돕니다. 패키지가 `.tsx` 원본을 그대로 배포하는 구조라 여기서 잡지 않으면 타입 오류가 릴리스를 타고 호스트마다 각자 발견하게 됩니다. 도입하자마자 실제 결함 4건을 잡았습니다(아래 수정 항목).
- **GitHub Actions 워크플로**: php 8.4·8.5 로 `composer validate`·`pint --test`·`pest` 를 돌리는 `ci.yml`, 그리고 태그의 `composer.json` version 이 태그명과 일치하는지 확인하는 `release-guard.yml`. Packagist 는 불일치 태그를 조용히 무시합니다(4.0.8 이 그렇게 게시되지 않았습니다). `.githooks/pre-push` 가 로컬에서 막지만 `--no-verify` 나 GitHub UI 태깅은 통과하므로 CI 에서도 봅니다.
- **`orbit:frontend-sync` 가 tsconfig paths 를 동기화합니다** (#3): Vite 는 페이지 브리지를 `resolve.alias` 로 찾지만 tsc 는 그 매핑을 몰라 **빌드는 통과하는데 `types:check` 만** 브리지마다 TS2307 로 깨졌습니다. 스타터 킷의 `composer ci:check` 가 `types:check` 를 포함하므로 새 프로젝트가 처음부터 빨간 상태였습니다. `@cms-orbit/` 접두사 키만 관리하므로 호스트가 직접 선언한 `@/*` 같은 항목은 보존되고, 제거된 패키지의 항목은 걷어냅니다. 주석이나 트레일링 콤마가 있어 다시 쓰면 내용이 사라지는 tsconfig 는 건드리지 않고 붙여 넣을 블록을 출력합니다.
- **`orbit.host_routes.name_prefix` 설정** (#8): 호스트 `routes/orbit.php` 도 패키지 파일과 같은 `orbit.` 이름 접두사를 받게 하는 opt-in 입니다. 기본값은 `false` — 무조건 붙이면 이미 `->name('orbit.dashboard')` 라고 직접 적어둔 호스트의 이름이 `orbit.orbit.dashboard` 가 됩니다.

### 수정

- **PostgreSQL 호스트에서 관리자 화면이 전부 500** (#4): 브랜드 자산 경로를 첨부 ID 로 조회해 트랜잭션이 깨졌고, 그 뒤의 모든 질의가 `25P02`(current transaction is aborted)로 죽었습니다.
- **`Model::shouldBeStrict()` 를 켠 호스트에서 관리자 화면이 죽는 문제** (#5): 속성 탐색이 예외를 던졌습니다. `ReadsOptionalAttributes` 로 정리했습니다.
- **`orbit:install` 이 OrbitProvider 를 등록하지 않아 호스트 엔티티가 조용히 사라지는 문제** (#6).
- **`ShareOrbitInertia::safe()` 가 삼킨 예외를 보고합니다** (#7): 기본값 폴백은 마이그레이션 전 부팅을 위해 유지하되 `report()` 를 붙였습니다. 삼키기만 하면 원인과 증상이 분리됩니다 — PostgreSQL 에서는 삼켜진 질의 오류 하나가 트랜잭션을 중단시켜 이후 모든 질의가 `25P02` 로 죽고 스택 트레이스는 엉뚱한 곳을 가리킵니다. 위 #4·#5 두 버그가 실제로 이것 때문에 벤더 파일을 뚫어야 원인이 드러났습니다. `report()` 는 앱 예외 핸들러를 타므로 호스트의 무시 규칙도 그대로 적용됩니다.
- **호스트 `tsc` 를 막는 타입 오류 2건** (#2): `layouts.tsx` 의 `LayoutNode` 미정의(TS2304), `login.tsx` 의 폼 오류 속성 접근(TS2339).
- **타입 게이트가 새로 잡은 결함 3건** (#3): `inline-filter-query.mjs` 에 선언 파일이 없어 호출부가 조용히 `any` 로 떨어진 것(TS7016 — `.d.mts` 선언을 추가했고 이 선언은 호스트 타입 체크에도 쓰이므로 함께 배포합니다), `import.meta.env` 가 타입 없이 쓰인 것(TS2339 ×2), 그리고 `entity-table-toolbar` 의 `apply()` 가 nullable 인 `paramName` 을 `string` 파라미터에 넘긴 것(TS2345 — `fieldName` 을 검사했지만 실제로 넘기는 값은 `paramName` 이라 좁혀지지 않았습니다).

### 변경

- **pint 포맷 정규화**: `pint --test` 를 CI 게이트로 걸려면 기존 코드가 설정에 맞아야 해서 143개 파일을 정규화했습니다. 순수 포맷 변경이며 동작은 바뀌지 않습니다.

### 안내

- 테스트가 3개에서 **20개**로 늘었습니다 (`MediaLibrary` 3, `OrbitAccess` 6, `safe()` 3, 호스트 라우트 접두사 2, tsconfig 동기화 6).
- `package.json`·`tsconfig.json`·`types/`·`.github/` 는 dist 아카이브에서 제외됩니다. `types/host.d.ts` 의 `@/routes/orbit` 선언이 호스트의 실제 wayfinder 타입과 충돌할 수 있습니다.

## 4.5.0 - 2026-08-31

### 변경

- **`laravel/framework` `^11.0 || ^12.0 || ^13.0` → `^13.0`**: Laravel 13 전용으로 좁혔습니다.

### 안내

- **왜 좁혔나**: Pest 5 를 채택한 4.4.0(패키지별 4.1.0)부터 `pest-plugin-laravel` 5 가 `laravel/framework ^13.23` 을 요구해, 이 저장소의 테스트가 Laravel 13 으로만 해석됩니다. 즉 Laravel 11·12 호환성을 더 이상 검증할 수 없는 상태로 그 범위를 광고하고 있었습니다. 검증되지 않는 지원 범위를 제약에 남겨두지 않기로 했습니다.
- **Laravel 11·12 사용자는 업그레이드가 필요합니다.** 이번 변경은 실제로 지원 구성을 제거하므로, php 하한 상향과 달리 소비자에게 직접 영향이 있습니다. Laravel 13 으로 올리거나 이전 버전에 머물러야 합니다.
- 함께 검토했으나 좁히지 않은 것: `laravel/scout ^10.0 || ^11.0`(scout 10.25.0 이 Laravel 13 을 지원하는 것을 실측 확인), `inertiajs/inertia-laravel ^3.0`, `tabuna/breadcrumbs ^5.0`, `watson/active ^7.0` — 모두 L13 에서 정상 해석됩니다.

## 4.4.0 - 2026-08-31

### 변경

- **php 제약 `^8.3` → `^8.4`**: php 8.3 환경에서는 더 이상 설치되지 않습니다.
- **`pestphp/pest` `^4.0` → `^5.0`**, **`pestphp/pest-plugin-laravel` `^4.0` → `^5.0`** (둘 다 `require-dev`). Pest 5 가 php `^8.4` 를 요구하는 것이 php 하한을 올린 이유입니다. PHPUnit 도 13.3 으로 함께 올라갑니다.
- **`orchestra/testbench` `^9.0 || ^10.0 || ^11.0` → `^11.0`** (`require-dev`): `pest-plugin-laravel` 5 가 `laravel/framework ^13.23` 을 요구하므로 testbench 9(L11)·10(L12)은 Pest 5 와 함께 설치될 수 없습니다. 해석되지 않는 범위를 남겨두지 않고 사실에 맞게 좁혔습니다.

### 안내

- **생산 의존은 하나도 바뀌지 않았습니다.** php 하한을 올려 새로 받게 된 패키지는 Pest 5 와 pest-plugin-laravel 5 뿐이고 둘 다 `require-dev` 입니다. 직접 의존 20개를 최신판과 전수 대조한 결과, 나머지 18개는 이미 php `^8.3` 에서 최신을 받고 있었습니다. 이번 상향은 기능 확보가 아니라 장기 정리 목적입니다.
- **패키지 테스트는 이제 Laravel 13 에서만 돌 수 있습니다.** `require` 의 `laravel/framework ^11.0 || ^12.0 || ^13.0` 은 그대로이며 소비자의 Laravel 11·12 사용에는 영향이 없습니다. 다만 이 저장소의 `vendor/bin/pest` 는 L13 으로만 해석되므로, L11·L12 호환성은 로컬 테스트로 검증되지 않습니다.

## 4.3.0 - 2026-08-28

### 변경

- **`intervention/image` `^3.0` → `^4.0`**: v4에서 이미지 API 이름이 바뀌어 `MediaLibrary`의 호출 4곳을 마이그레이션했습니다 — `ImageManager::read()` → `decodeBinary()`, `encodeByPath()` → `encodeUsingPath()`, `encodeByMediaType()` → `encodeUsingMediaType()`(2곳). v4는 `intervention/gif ^5`를 함께 요구합니다.
- **호스트 영향**: 자기 코드에서 `Intervention\Image` v3 API를 직접 쓰는 호스트는 함께 마이그레이션해야 합니다. intervention/image를 직접 선언하지 않은 호스트는 영향받지 않습니다(전이 의존으로 자동 상향).

### 추가

- **테스트 기반 도입**: core 최초의 자동 테스트입니다. `phpunit.xml`, testbench 하네스(`tests/TestCase.php`, `tests/Pest.php`), 그리고 `MediaLibrary` 이미지 파이프라인 테스트 3개를 추가했습니다 — 최대 폭 초과 이미지의 축소, 한계 이하 이미지의 원본 유지, `branding`/`favicon` 업로드의 파비콘 변형 5종 + webmanifest 생성. 기록된 치수만 보지 않고 **디스크에 저장된 실제 바이트를 다시 디코딩해** 크기를 확인합니다. `processImage()`가 예외를 `report()`로 삼키기 때문에, 저장본을 검증하지 않으면 인코딩 실패가 조용히 지나갑니다.
- `require-dev`에 `orchestra/testbench ^9.0 || ^10.0 || ^11.0`, `pestphp/pest ^4.0`, `pestphp/pest-plugin-laravel ^4.0`을 추가했습니다.

## 4.2.0 - 2026-08-28

### 변경

- **socialite를 선택 의존으로 전환**: `laravel/socialite`와 `socialiteproviders/*`를 `require`에서 `suggest`로 옮겼습니다.

  새 Laravel 13 프로젝트는 guzzle 8.1을 lock에 고정합니다. 그런데 `laravel/socialite`는 어느 버전도(dev-master 포함) guzzle `^6.0|^7.0`만 허용합니다. 그래서 core가 socialite를 하드 require하는 동안에는 `composer require cms-orbit/core`가 **항상** 실패했고, `-W`로 guzzle을 7로 강제 다운그레이드해야만 설치됐습니다.

  코드는 이미 socialite를 선택적으로 다루고 있었습니다. `AuthServiceProvider::registerSocialiteProviders()`는 `SocialiteWasCalled`가 없으면 조기 반환하고, `SocialLoginController`는 `abort_unless(class_exists(Socialite::class), 500)`으로 런타임에만 막습니다. Socialite 타입을 시그니처에 쓴 곳은 없습니다. 즉 매니페스트만 코드보다 강한 제약을 걸고 있었습니다.

  이제 `-W` 없이 설치되고 guzzle 8.1이 유지됩니다.

### 안내

- **소셜 로그인을 쓰는 호스트는 직접 선언해야 합니다**: `composer require laravel/socialite socialiteproviders/manager socialiteproviders/kakao socialiteproviders/apple -W`. 선언하지 않으면 소셜 로그인 라우트만 500을 반환하고 나머지 기능은 영향받지 않습니다. 여기서 `-W`가 필요한 이유는 그대로입니다 — socialite를 실제로 설치하면 guzzle이 7로 내려갑니다. 상류가 guzzle 8을 지원할 때까지는 피할 수 없고, 다만 그 비용을 소셜 로그인을 쓰는 프로젝트만 부담하게 됐습니다.

## 4.1.0 - 2026-08-28

### 수정

- **php 제약 `^8.2` → `^8.3` 복구**: 게시된 태그는 모두 `^8.3`이었으나 main에서 `^8.2`로 내려가 있었습니다. Laravel 13은 php `^8.3`을 요구하므로 `php ^8.2` + `laravel/framework ^13` 조합은 php 8.2 환경에서 조용히 Laravel 11을 설치합니다.
- **`tabuna/breadcrumbs` `^4.0 || ^5.0 || ^6.0` → `^5.0`**: `^6.0`은 존재하지 않는 버전이었습니다. 최신 5.0.0이 Laravel 10~13을 지원합니다.
- **`laravel/pint` `^1.14` → `^1.30`** (1.30이 php `^8.3`을 요구).

### 추가

- **릴리스 파이프라인 도입**: `.githooks/pre-push`가 composer.json의 `version` 필드와 태그명이 어긋난 태그의 푸시를 차단합니다. `cms-orbit/core`의 `4.0.8` 태그가 `version: 4.0.7`로 만들어져 Packagist가 아무 오류 없이 그 태그를 무시했고, 4.0.8이 게시되지 않은 사실을 아무도 알지 못한 사고가 있었습니다. `bin/release <버전>`이 version 갱신·검증·커밋·태그·푸시를 한 동작으로 묶어 드리프트를 원천 차단하고, `cms-orbit/*` 의존이 실제로 Packagist에 게시되어 있는지 Composer 리졸버로 확인합니다. 클론 후 `composer install` 시 `core.hooksPath`가 자동 설정됩니다.

### 안내

- **`intervention/image`는 이 버전에서 `^3.0` 유지**: 4.3.0에서 `^4.0`으로 올렸습니다.

## 4.0.12 - 2026-07-24

### 추가

- **패키지 커스텀 관리자 컴포넌트 등록**: `frontend.json`에 `registrations`(alias 상대 모듈 경로 목록)를 선언하면, `orbit:frontend-sync`가 호스트 `resources/js/orbit/registrations.ts` 애그리게이터를 생성하고 `orbit/screen` 브리지가 이를 import 하도록 연결합니다. 패키지는 호스트 파일 수정 없이 `registerComponents(...)`로 관리자 화면용 커스텀 필드/스크린을 기여할 수 있습니다. (`FrontendManifest::registrations()`, `FrontendSync::syncRegistrations()`)

## 4.0.11 - 2026-07-23

### 수정

- 로그인 화면(`orbit/auth/login`)을 공용 `ToastProvider`로 감쌌습니다. 이제 게스트 인증 흐름에서 서버가 남긴 `orbit.flash`(Toast/Alert) 메시지가 관리자 셸과 동일한 토스트 UX로 표시됩니다. 기존에는 로그인 페이지가 인증된 셸(`OrbitProviders`) 바깥이라 `FlashBridge`가 마운트되지 않아, 세션에 플래시된 안내 메시지가 로그인 화면에서 조용히 사라졌습니다. (필드 단위 유효성 오류는 종전대로 입력칸 아래 인라인으로 표시됩니다.)

## 4.0.10 - 2026-07-13

### 추가

- 호스트 `entities/` 런타임 PSR-4 등록 — 호스트 `composer.json`에 `"Entities\\": "entities/"`가 없어도 스캔됩니다.
- `SuperAdminPermissionSync` — 등록 권한 fingerprint가 바뀌면 시스템 super-admin 역할을 자동 갱신합니다(`orbit.permissions.auto_sync_super_admin`, `ORBIT_AUTO_SYNC_SUPER_ADMIN`).
- `orbit:install` 위성 패키지 선택 — 대화형 multiselect 또는 `--with=announcement,popup,sendgo` (saas/blog 제외). 설치 후 migrate/frontend-sync는 새 artisan 서브프로세스로 실행합니다.
- `orbit.analytics.queue` / `ORBIT_ANALYTICS_QUEUE` — 페이지뷰 INSERT를 `RecordPageview` 잡으로 오프로드(기본 동기).

### 개선

- README·Boost 가이드에 Entity 등록 위치, Entity vs DocumentEntity 선택표, install/CI 체크리스트, `visitor_hash`=APP_KEY HMAC·키 로테이션 영향을 보강했습니다.
- `composer.json` `suggest`에 announcement / popup을 추가했습니다.

## 4.0.9 - 2026-07-13

### 수정

- `4.0.8` 태그 커밋의 `composer.json` `version`이 `4.0.7`로 남아 Packagist가 해당 태그를 건너뛰던 문제를 수정했습니다. npm 의존성 자동 병합(`frontend.json` → `orbit:frontend-sync`)과 `orbit:install`의 `npm install`/`npm run build`는 이 버전부터 Packagist로 제공됩니다.

## 4.0.8 - 2026-07-13

> Packagist에 게시되지 않음 (`composer.json` version 불일치). 기능은 `4.0.9`를 사용하세요.

### 추가

- 각 `cms-orbit/*` 패키지의 `resources/orbit/frontend.json`에 `dependencies`·`devDependencies`를 선언할 수 있습니다. `orbit:frontend-sync`가 이를 호스트 `package.json`에 **누락된 항목만** 병합합니다(기존 버전은 절대 덮어쓰지 않음). core는 관리자 프런트엔드가 사용하는 모든 npm 패키지(`react-bootstrap-icons`, `@blocknote/*`, `@codemirror/*`, `@uiw/react-codemirror`, `recharts`, `cropperjs`, `leaflet`, `react-leaflet`, `marked`, `clsx`, `tailwind-merge` 등)를 선언합니다.
- `orbit:install`이 프런트 스캐폴딩 동기화 직후 `npm install` → `npm run build`를 실행해 Vite manifest까지 생성합니다. `--skip-npm` 옵션으로 건너뛸 수 있으며, npm이 없으면 수동 실행 안내를 출력합니다.

### 수정

- 순정 라라벨 호스트에서 `npm run build`가 `Rolldown failed to resolve import "react-bootstrap-icons"`로 실패하고, 이로 인해 Vite manifest가 생성되지 않아 관리자 페이지가 `ViteException`으로 500이 나던 문제를 해결했습니다. 이제 core 설치만으로 빌드가 통과합니다.

## 4.0.7 - 2026-07-13

### 개선

- `orbit:admin`이 계정 생성 후 로그인 식별자와 비밀번호(기본값 사용 시)를 명시적으로 출력합니다. 기본 비밀번호(`orbit1234`)를 몰라 로그인에 실패하던 혼선을 줄였습니다.

## 4.0.6 - 2026-07-13

### 수정

- `orbit:frontend-sync`가 Vite alias를 주입할 때 `import { fileURLToPath } from 'node:url';`를 `vite.config.ts` 상단에 보장합니다. 순정 스타터킷에서 `npm run dev` 시 `ReferenceError: fileURLToPath is not defined`가 발생하던 문제를 해결했습니다.

## 4.0.5 - 2026-07-12

### 추가

- `CmsOrbit\Core\Foundation\Http\Middleware\ShareOrbitInertia` — 메뉴·섹션·권한·브랜딩·알림·미디어·i18n 등 관리자 Inertia 공유 props와 루트 뷰(`orbit::orbit.app`)를 패키지 안에서 제공합니다. 호스트 `HandleInertiaRequests` 수정 없이 관리자 패널이 동작합니다.
- `CmsOrbit\Core\Foundation\Presenters\UserPresenter` — 기본 User 모델의 글로벌 검색 presenter를 패키지에 내장했습니다.
- 강제 비밀번호 변경 스택(`RequirePasswordChange` 미들웨어, `ForcePasswordController`, 폼 요청, `force-password` 페이지)을 core 패키지로 이관했습니다.

### 수정

- `config/orbit.php`·`routes/auth.php`가 호스트 클래스(`App\Http\Middleware\RequirePasswordChange` 등) 대신 패키지 클래스를 참조합니다. 순정 호스트에서 `Target class [App\Http\Middleware\RequirePasswordChange] does not exist` 500 오류를 해결했습니다.
- `orbit:frontend-sync`가 `resolve.alias` 블록이 없는 `vite.config.*`에도 alias 블록을 안전하게 주입하도록 개선했습니다.
- 관리자 CSS를 패키지가 자체 생성(`resources/css/orbit.css`)하도록 전환해, 호스트 `app.css` 수정 없이 Tailwind 소스 스캔·디자인 토큰이 적용됩니다.

## 4.0.4 - 2026-07-06

### 추가

- `CmsOrbit\Core\Analytics\Support\AnalyticsSchemaConnection` — analytics 추적기가 읽고 쓸 DB 연결을 결정하는 확장 지점. 기본값은 앱 기본 연결이며, 선택적 패키지가 `resolveUsing()`으로 호스트 애플리케이션 요청의 연결을 재지정할 수 있습니다.

### 수정

- `AnalyticsTracker`가 `cms-orbit/saas`의 `HostApplicationDomains`·`HostConnection`을 직접 참조하던 결합을 제거했습니다. 이제 core는 saas를 몰라도 동작하므로, saas 미설치 호스트에서 호환용 shim(`app/CmsOrbit/Saas/...`)과 수동 `CmsOrbit\Saas\` autoload 등록이 더 이상 필요하지 않습니다.

## 4.0.2 - 2026-07-06

### 변경

- 브랜딩 설정에서 컬러 프리셋·Primary/Secondary/Accent 필드를 제거하고 **관리자 디자인설정**으로 일원화했습니다.
- 브랜딩설정 UI를 이름·로고·심볼·기본 테마 모드 중심으로 정리했습니다.
- `LayoutThemeRegistry`·`ConfigServiceProvider`의 레이아웃/테마 라벨과 프리셋 옵션에 `__()` 번역을 적용했습니다.

### 개선

- 관리자 디자인설정 레이아웃 미리보기 카드를 sticky로 고정했습니다.
- Boost 가이드라인에 브랜딩(공통)과 레이아웃별 컬러(Admin Design) 역할 분리 설명을 보강했습니다.
- 한글팩에 Admin Design·색상 프리셋·테마 프리셋 이름 번역을 추가했습니다.

### 수정

- SaaS 호스트 요청에서 `AnalyticsTracker`가 `HostConnection` DB를 사용하도록 보정했습니다.

## 4.0.1 - 2026-07-05

### 추가

- Notion형 블록 에디터 `RichText` 필드(BlockNote): `/` 슬래시 메뉴, `#`/`##` 마크다운 단축키, HTML 저장
- `RichTextConverter::toMarkdown()` — 저장된 HTML을 Markdown으로 변환

### 변경

- **Breaking:** `Quill` 필드 및 `quill` React 컴포넌트 제거 → `RichText::make()` 사용
- `DocumentEntity` 기본 content 필드를 RichText로 전환
- 필드 쇼케이스(DemoEntity, ExampleTextEditorsScreen) RichText 반영
- 설정 허브 **브랜딩설정**과 **관리자 디자인설정** 설정 그룹을 분리했습니다

### 제거

- npm `quill` 의존성

## 4.0.0 - 2026-07-05

### 추가

- 설정 허브를 **기본설정·컨텐츠·사용자·API 연동·SaaS** 아코디언 섹션으로 그룹화하고, 접힘 상태를 쿠키로 유지합니다.
- 설정 그룹에 `hubSection` 속성을 도입해 허브 섹션 배치를 선언할 수 있습니다.
- Google·Kakao·Apple 소셜 로그인을 **소셜로그인** 전용 설정 그룹으로 분리했습니다.
- 메뉴 `active` URL 패턴 매칭을 서버 직렬화와 React 셸 양쪽에서 지원합니다.
- `php artisan orbit:frontend-sync` 명령으로 설치된 `cms-orbit/*` 패키지의 Inertia 페이지 브리지와 Vite alias를 자동 생성합니다. `orbit:install`·`orbit:sync` 흐름에 통합했습니다.
- Laravel Boost v2 자동 감지 형식(`resources/boost/guidelines/`, `resources/boost/skills/`)으로 Orbit 가이드라인·스킬(Entity, i18n, 패키지 기여)을 배포합니다.
- 각 패키지가 선언하는 `resources/orbit/frontend.json` manifest 기반 프런트엔드 연결 규약을 도입했습니다.

### 변경

- 4.0.0 정식 릴리스에 맞춰 패키지 마이그레이션을 테이블당 단일 `create` 파일로 통합했습니다. 증분 alter/backfill 마이그레이션을 제거하고, 신규 설치(`migrate:fresh`) 기준 최종 스키마만 유지합니다.
- 호스트 `database/migrations`는 Laravel 기본(users, cache, jobs)만 두고, Orbit 전용 users/roles 확장은 패키지 auto-load 마이그레이션으로 이전했습니다.
- SendGo API 자격 증명 설정을 `cms-orbit/sendgo` 패키지로 이전했습니다(인증·보안 그룹에서 제거).
- 활성화된 로컬 로그인 수단이 없을 때 이메일 로그인을 강제로 표시하지 않습니다.

### 개선

- 연결 계정·로그인 이력·방문 기록·활동 로그 등 접근 제어/분석 화면의 남은 영문 UI를 한글팩으로 보강했습니다. 로그인 이력 탭 필터, 기기 유형, 유입 경로 등 서버·클라이언트 양쪽 번역을 맞췄습니다.
- 엔티티 `label()`/`singularLabel()` 복수·단수 리소스명(Users, Roles 등)이 메뉴·CRUD 메시지에서 영문으로 남던 문제를 수정했습니다. 기본 Entity와 User/Role 엔티티에 `__()`를 적용했습니다.
- README에 **호스트 설정** 표를 추가해 필수/선택 수동 작업을 구분했습니다. 순정 Laravel + Composer 설치만으로 동작하도록 Vite alias·브리지 수동 편집을 줄였습니다.
- Boost 가이드라인에 **패키지 독립성**·**다국어 필수**·호스트 코드 포함 금지 규칙을 명시했습니다.
- `orbit:install` / `orbit:sync`가 Laravel Boost가 이미 설정된 호스트에서 cms-orbit 패키지를 Boost에 등록하고 `boost:update`를 자동 실행합니다.
- README에 Laravel Boost 흐름, `orbit:admin`, `npm run dev` 안내를 보강했습니다.
- 소셜 로그인만 활성화된 호스트에서 로그인 화면이 소셜 버튼만 표시되도록 정리했습니다.
- 로그인 수단이 전혀 구성되지 않았을 때 안내 메시지를 표시합니다.
- `cms-orbit/sendgo` suggest 설명을 SendGo 관리자 GUI·템플릿 동기화·캠페인 기록 기준으로 갱신했습니다.

## 4.0.0-beta4 - 2026-07-04

### 추가

- 브랜딩 자산에 라이트/다크 전용 로고와 심볼을 각각 연결할 수 있도록 확장하고, 브랜딩 이미지 업로드를 크롭 가능한 전용 필드로 정리했습니다.
- 파비콘 PNG 업로드 시 `apple-touch-icon`, `192/512` 아이콘, 웹 매니페스트까지 함께 생성해 브라우저별 메타 링크를 자동으로 채울 수 있는 기반을 추가했습니다.
- 활동 로그, 로그인 이력, 방문 기록, 대시보드 분석 요약을 Orbit 관리자 안에서 바로 확인할 수 있는 감사/분석 화면 기반을 추가했습니다.

### 개선

- 관리자 레이아웃의 테마 모드 전환을 드롭다운 단일 액션으로 통합하고, 저장 직후 `dark` 클래스와 브랜드 자산이 즉시 반영되도록 반응 흐름을 정리했습니다.
- 공통 버튼, 입력, 섹션, 테이블, 배지, 드롭다운, 빈 상태, 오버레이가 Orbit 디자인 토큰을 직접 사용하도록 맞춰 레이아웃/브랜딩 색상과 폼 UI가 더 일관되게 따라오도록 개선했습니다.
- 디자인 설정 미리보기에서 현재 프리뷰 톤에 맞는 라이트/다크 로고/심볼을 선택해 실제 셸과 더 비슷하게 검증할 수 있게 했습니다.
- 사이드바 섹션 헤더와 메뉴 그룹 헤더를 토큰 수준에서 분리해 네비게이션 정보 계층과 대비를 네 가지 레이아웃 전반에서 더 선명하게 정리했습니다.
- 이제 더 이상 활동/분석/권한 화면을 열었을 때 영어와 한국어가 섞여 보여 운영자가 의미를 추측하지 않아도, 대시보드 요약과 감사 로그, 미디어 라이브러리, 셸 공통 UI 전반에서 한국어 메시지가 더 촘촘하게 이어지도록 한글팩을 보강했습니다.
- 공지/팝업/블로그/SaaS 패키지와 함께 쓰는 공통 컴포넌트의 문구 기준을 맞춰, 패키지별 화면을 오갈 때 번역 톤이 들쭉날쭉하지 않도록 정리했습니다.

### 수정

- 다크/라이트 모드 전환 후 여러 번 페이지를 이동해야 적용되던 문제를 수정했습니다.
- Orbit 화면 기본 문서 제목이 `Laravel`로만 남던 흐름을 정리해 화면 제목이 브라우저 탭에 반영되도록 수정했습니다.
- 업로드/알림/언어 전환/크로퍼 등 새 UI 문구와 디자인 설정 설명 중 남아 있던 한국어 미번역 키를 보강했습니다.
- 미디어 라이브러리, 선택 필드, 차트 빈 상태, 지도/크로퍼 placeholder, 행렬 필드, 색상 선택기처럼 새로 추가된 프런트 컴포넌트들에 하드코딩 영어 문구가 남아 있던 문제를 수정했습니다.

## 4.0.0-beta3 - 2026-07-04

### 안내

- 이제 설치 흐름, Entity 등록 방식, 문서형 콘텐츠 확장 포인트를 README에서 바로 확인할 수 있도록 사용 문서를 전면 보강했습니다.

### 개선

- 이제 더 이상 Orbit 셸 색상을 맞추기 위해 상단바, 사이드바, 카드 컴포넌트를 각각 따로 덮어쓰지 않아도, 공통 디자인 토큰만 맞추면 페이지 배경과 헤더, 내비게이션, 패널 톤이 함께 따라오도록 정리했습니다.
- 싱글 레이아웃과 탑바 레이아웃 모두 `orbit.home` 값을 기준으로 브랜드 홈 링크를 따라가도록 맞춰, 레이아웃마다 홈 이동 경로가 어긋나지 않게 개선했습니다.
- 패키지 버전 메타데이터를 `4.0.0-beta3` 기준으로 정리해 다른 Orbit 패키지와 릴리스 라인을 한눈에 맞추기 쉬워졌습니다.

### 수정

- 상단바/사이드바/카드가 일부 테마에서 고정 색상 클래스에 묶여 보여 커스텀 브랜딩이 부분적으로만 반영되던 문제를 수정했습니다.
- 홈 링크가 `/` 또는 레이아웃 기본값으로 남아 있어 운영자가 의도한 대시보드 시작점으로 돌아가지 못하던 흐름을 정리했습니다.

## 4.0.0-beta2 - 2026-07-04

### 추가

- 설정 그룹, 디자인 설정, SEO 설정을 더 세밀하게 조합할 수 있는 설정 화면 확장 포인트를 추가했습니다.
- 코드, 컬러, 크로퍼, 지도, Quill 기반 입력을 포함한 필드 렌더링을 정리하고 클라이언트 전용 구현을 분리했습니다.
- Demo 섹션에 필드, 레이아웃, 카드, 차트, 액션, 그리드 예제를 대폭 추가해 새 화면을 붙이기 전에 동작 방식을 바로 확인할 수 있도록 했습니다.
- 레이아웃/SEO 프리뷰, 테마 미리보기, 데모 블록 뷰 등 실전 설정 화면을 빠르게 검증할 수 있는 리소스를 보강했습니다.

### 개선

- 이제 더 이상 새 설정 화면을 붙일 때 어디까지가 Core가 담당하는 UI 계약인지 추측하지 않아도, 예제 화면과 설정 레지스트리를 기준으로 화면 구조를 빠르게 복제할 수 있도록 개선되었습니다.
- 패키지들이 관리자 메뉴 섹션을 스스로 등록할 수 있도록 기반을 다듬어, 기능 패키지 추가 시 Core 메뉴 구조를 덜 건드려도 되게 만들었습니다.

### 수정

- 설정/레이아웃 화면에서 필드 계약이 분산되어 있어 동일한 UI를 반복 구현해야 하던 흐름을 정리했습니다.
- 브랜딩, 레이아웃, 다국어 라벨 연결 지점이 흩어져 있어 확장 패키지에서 재사용하기 어렵던 부분을 보완했습니다.
