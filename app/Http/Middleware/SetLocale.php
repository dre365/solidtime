<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sets the application locale for the request: the user's choice, otherwise the best match for the
 * browser language (Accept-Language), otherwise APP_LOCALE.
 */
class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        App::setLocale($this->resolveLocale($request));

        return $next($request);
    }

    private function resolveLocale(Request $request): string
    {
        /** @var array<string, string> $available */
        $available = config('app.available_locales', []);
        $locales = array_keys($available);
        $default = (string) config('app.locale');

        $user = $request->user();
        if ($user instanceof User && $user->locale !== null && in_array($user->locale, $locales, true)) {
            return $user->locale;
        }

        if ($request->headers->has('Accept-Language') && $locales !== []) {
            // Prefer the app locale when it is acceptable, so installations keep their default
            $preferred = $request->getPreferredLanguage(array_values(array_unique([$default, ...$locales])));
            if ($preferred !== null && in_array($preferred, $locales, true)) {
                return $preferred;
            }
        }

        return $default;
    }
}
