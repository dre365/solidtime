<?php

declare(strict_types=1);

// solidtime-de: German overrides, merged over lang/en so new upstream keys fall back to English.

use App\Enums\IntervalFormat;
use App\Enums\TimeFormat;
use App\Enums\Weekday;

return array_replace_recursive(require __DIR__.'/../en/enum.php', [
    'weekday' => [
        Weekday::Monday->value => 'Montag',
        Weekday::Tuesday->value => 'Dienstag',
        Weekday::Wednesday->value => 'Mittwoch',
        Weekday::Thursday->value => 'Donnerstag',
        Weekday::Friday->value => 'Freitag',
        Weekday::Saturday->value => 'Samstag',
        Weekday::Sunday->value => 'Sonntag',
    ],
    'time_format' => [
        TimeFormat::TwelveHours->value => '12-Stunden-Format',
        TimeFormat::TwentyFourHours->value => '24-Stunden-Format',
    ],
    'interval_format' => [
        IntervalFormat::Decimal->value => 'Dezimal',
    ],
]);
