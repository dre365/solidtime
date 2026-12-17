<?php

declare(strict_types=1);

// solidtime-de: German overrides, merged over lang/en so new upstream keys fall back to English.

return array_replace_recursive(require __DIR__.'/../en/passwords.php', [
        'reset' => 'Dein Passwort wurde zurückgesetzt.',
        'sent' => 'Wir haben dir einen Link zum Zurücksetzen des Passworts per E-Mail gesendet.',
        'throttled' => 'Bitte warte, bevor du es erneut versuchst.',
        'token' => 'Dieser Link zum Zurücksetzen des Passworts ist ungültig.',
        'user' => 'Wir finden keinen Benutzer mit dieser E-Mail-Adresse.',
    ]);
