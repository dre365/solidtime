<?php

declare(strict_types=1);

// solidtime-de: German overrides, merged over lang/en so new upstream keys fall back to English.

use App\Exceptions\Api\CanNotDeleteUserWhoIsOwnerOfOrganizationWithMultipleMembers;
use App\Exceptions\Api\CanNotRemoveOwnerFromOrganization;
use App\Exceptions\Api\ChangingRoleOfPlaceholderIsNotAllowed;
use App\Exceptions\Api\ChangingRoleToPlaceholderIsNotAllowed;
use App\Exceptions\Api\EntityStillInUseApiException;
use App\Exceptions\Api\ExportAlreadyInProgressApiException;
use App\Exceptions\Api\ExportFileNotAvailableApiException;
use App\Exceptions\Api\FeatureIsNotAvailableInFreePlanApiException;
use App\Exceptions\Api\InactiveUserCanNotBeUsedApiException;
use App\Exceptions\Api\InvitationForTheEmailAlreadyExistsApiException;
use App\Exceptions\Api\OnlyOwnerCanChangeOwnership;
use App\Exceptions\Api\OnlyPlaceholdersCanBeMergedIntoAnotherMember;
use App\Exceptions\Api\OrganizationHasNoSubscriptionButMultipleMembersException;
use App\Exceptions\Api\OrganizationNeedsAtLeastOneOwner;
use App\Exceptions\Api\OverlappingTimeEntryApiException;
use App\Exceptions\Api\PdfRendererIsNotConfiguredException;
use App\Exceptions\Api\PersonalAccessClientIsNotConfiguredException;
use App\Exceptions\Api\ThisPlaceholderCanNotBeInvitedUseTheMergeToolInsteadException;
use App\Exceptions\Api\TimeEntryCanNotBeRestartedApiException;
use App\Exceptions\Api\TimeEntryMemberCanNotBeChangedWhileRunningApiException;
use App\Exceptions\Api\TimeEntryStillRunningApiException;
use App\Exceptions\Api\UserIsAlreadyMemberOfOrganizationApiException;
use App\Exceptions\Api\UserIsAlreadyMemberOfProjectApiException;
use App\Exceptions\Api\UserNotPlaceholderApiException;
use App\Exceptions\Api\UserResendEmailVerificationNoPendingEmailApiException;
use App\Service\Export\ExportException;

return array_replace_recursive(require __DIR__.'/../en/exceptions.php', [
    'api' => [
        TimeEntryStillRunningApiException::KEY => 'Der Zeiteintrag läuft noch',
        UserNotPlaceholderApiException::KEY => 'Der angegebene Benutzer ist kein Platzhalter',
        TimeEntryCanNotBeRestartedApiException::KEY => 'Der Zeiteintrag ist bereits gestoppt und kann nicht erneut gestartet werden',
        TimeEntryMemberCanNotBeChangedWhileRunningApiException::KEY => 'Das Mitglied eines laufenden Zeiteintrags kann nicht geändert werden',
        InactiveUserCanNotBeUsedApiException::KEY => 'Inaktive Benutzer können nicht verwendet werden',
        UserIsAlreadyMemberOfOrganizationApiException::KEY => 'Der Benutzer ist bereits Mitglied der Organisation',
        UserIsAlreadyMemberOfProjectApiException::KEY => 'Der Benutzer ist bereits Mitglied des Projekts',
        EntityStillInUseApiException::KEY => ':modelToDelete wird noch von :modelInUse verwendet und kann nicht gelöscht werden.',
        CanNotRemoveOwnerFromOrganization::KEY => 'Der Inhaber kann nicht aus der Organisation entfernt werden',
        CanNotDeleteUserWhoIsOwnerOfOrganizationWithMultipleMembers::KEY => 'Ein Benutzer, der Inhaber einer Organisation mit mehreren Mitgliedern ist, kann nicht gelöscht werden. Bitte lösche zuerst die Organisation.',
        OnlyOwnerCanChangeOwnership::KEY => 'Nur der Inhaber kann die Inhaberschaft ändern',
        OrganizationNeedsAtLeastOneOwner::KEY => 'Die Organisation braucht mindestens einen Inhaber',
        ChangingRoleToPlaceholderIsNotAllowed::KEY => 'Die Rolle kann nicht in Platzhalter geändert werden',
        ExportException::KEY => 'Export fehlgeschlagen, bitte versuche es später erneut oder wende dich an den Support',
        ExportAlreadyInProgressApiException::KEY => 'Für diese Organisation läuft bereits ein Export',
        ExportFileNotAvailableApiException::KEY => 'Die Exportdatei ist nicht verfügbar, bitte erstelle einen neuen Export',
        OrganizationHasNoSubscriptionButMultipleMembersException::KEY => 'Die Organisation hat kein Abonnement, aber mehrere Mitglieder',
        PdfRendererIsNotConfiguredException::KEY => 'Der PDF-Renderer ist nicht konfiguriert',
        FeatureIsNotAvailableInFreePlanApiException::KEY => 'Diese Funktion ist im Free-Plan nicht verfügbar',
        PersonalAccessClientIsNotConfiguredException::KEY => 'Der Personal-Access-Client ist nicht konfiguriert',
        ChangingRoleOfPlaceholderIsNotAllowed::KEY => 'Die Rolle eines Platzhalters kann nicht geändert werden',
        OnlyPlaceholdersCanBeMergedIntoAnotherMember::KEY => 'Nur Platzhalter können mit einem anderen Mitglied zusammengeführt werden',
        ThisPlaceholderCanNotBeInvitedUseTheMergeToolInsteadException::KEY => 'Dieser Platzhalter kann nicht eingeladen werden, verwende stattdessen das Zusammenführen',
        InvitationForTheEmailAlreadyExistsApiException::KEY => 'Diese E-Mail-Adresse wurde bereits in die Organisation eingeladen. Bitte warte, bis die Einladung angenommen wird, oder sende die Einladung erneut.',
        OverlappingTimeEntryApiException::KEY => 'Überlappende Zeiteinträge sind nicht erlaubt.',
        UserResendEmailVerificationNoPendingEmailApiException::KEY => 'Erneutes Senden nicht möglich, es gibt keine ausstehende E-Mail-Änderung.',
    ],
    'unknown_error_in_admin_panel' => 'Ein unbekannter Fehler ist aufgetreten. Bitte prüfe die Logs.',
]);
