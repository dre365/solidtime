<?php

declare(strict_types=1);

// Labels of App\Enums\TimeEntryAggregationType::description() (used in PDF and spreadsheet reports).
// datomatic/laravel-enum-helper looks up 'enums.<class>.<value>'.
return [
    'App\Enums\TimeEntryAggregationType' => [
        'day' => 'Tag',
        'week' => 'Woche',
        'month' => 'Monat',
        'year' => 'Jahr',
        'user' => 'Mitglied',
        'project' => 'Projekt',
        'task' => 'Aufgabe',
        'client' => 'Kunde',
        'billable' => 'Abrechenbar',
        'description' => 'Beschreibung',
        'tag' => 'Tag',
        'type' => 'Typ',
    ],
];
