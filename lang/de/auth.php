<?php

declare(strict_types=1);

// solidtime-de: German overrides, merged over lang/en so new upstream keys fall back to English.

return array_replace_recursive(require __DIR__.'/../en/auth.php', [
        'failed' => 'Diese Zugangsdaten stimmen nicht mit unseren Daten überein.',
        'password' => 'Das eingegebene Passwort ist falsch.',
        'throttle' => 'Zu viele Anmeldeversuche. Bitte versuche es in :seconds Sekunden erneut.',
    ]);
