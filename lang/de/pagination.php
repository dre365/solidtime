<?php

declare(strict_types=1);

// solidtime-de: German overrides, merged over lang/en so new upstream keys fall back to English.

return array_replace_recursive(require __DIR__.'/../en/pagination.php', [
        'previous' => '&laquo; Zurück',
        'next' => 'Weiter &raquo;',
    ]);
