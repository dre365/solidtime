<?php

declare(strict_types=1);

namespace Tests\Unit\Middleware;

use App\Http\Middleware\SetLocale;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Route;
use Laravel\Passport\Passport;
use PHPUnit\Framework\Attributes\CoversClass;

#[CoversClass(SetLocale::class)]
class SetLocaleMiddlewareTest extends MiddlewareTestAbstract
{
    private function createTestRoute(): string
    {
        $route = Route::get('/test-route-locale', function () {
            return response()->json(['locale' => App::getLocale()]);
        })->middleware(['auth:api', SetLocale::class]);

        return $route->uri;
    }

    private function createGuestTestRoute(): string
    {
        $route = Route::get('/test-route-locale-guest', function () {
            return response()->json(['locale' => App::getLocale()]);
        })->middleware([SetLocale::class]);

        return $route->uri;
    }

    public function test_uses_the_locale_of_the_user(): void
    {
        // Arrange
        $data = $this->createUserWithPermission();
        $data->user->locale = 'de';
        $data->user->save();
        $uri = $this->createTestRoute();
        Passport::actingAs($data->user);

        // Act
        $response = $this->getJson($uri, ['Accept-Language' => 'pt-BR,pt;q=0.9']);

        // Assert
        $response->assertJson(['locale' => 'de']);
    }

    public function test_uses_the_browser_language_if_the_user_has_no_locale(): void
    {
        // Arrange
        $data = $this->createUserWithPermission();
        $uri = $this->createTestRoute();
        Passport::actingAs($data->user);

        // Act
        $response = $this->getJson($uri, ['Accept-Language' => 'de-DE,de;q=0.9,en;q=0.8']);

        // Assert
        $response->assertJson(['locale' => 'de']);
    }

    public function test_uses_the_browser_language_for_guests(): void
    {
        // Arrange
        $uri = $this->createGuestTestRoute();

        // Act
        $response = $this->getJson($uri, ['Accept-Language' => 'pt-BR,pt;q=0.9']);

        // Assert
        $response->assertJson(['locale' => 'pt_BR']);
    }

    public function test_falls_back_to_the_app_locale_if_no_language_matches(): void
    {
        // Arrange
        config(['app.locale' => 'en']);
        $uri = $this->createGuestTestRoute();

        // Act
        $response = $this->getJson($uri, ['Accept-Language' => 'fr-FR,fr;q=0.9']);

        // Assert
        $response->assertJson(['locale' => 'en']);
    }

    public function test_ignores_a_stored_locale_that_is_no_longer_available(): void
    {
        // Arrange
        $data = $this->createUserWithPermission();
        $data->user->locale = 'xx';
        $data->user->save();
        $uri = $this->createTestRoute();
        Passport::actingAs($data->user);

        // Act
        $response = $this->getJson($uri, ['Accept-Language' => 'de']);

        // Assert
        $response->assertJson(['locale' => 'de']);
    }
}
