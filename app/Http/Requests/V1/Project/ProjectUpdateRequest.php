<?php

declare(strict_types=1);

namespace App\Http\Requests\V1\Project;

use App\Http\Requests\V1\BaseFormRequest;
use App\Models\Client;
use App\Models\Organization;
use App\Models\Project;
use App\Rules\ColorRule;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;
use Korridor\LaravelModelValidationRules\Rules\ExistsEloquent;
use Korridor\LaravelModelValidationRules\Rules\UniqueEloquent;

/**
 * @property Organization $organization Organization from model binding
 * @property Project|null $project Project from model binding
 */
class ProjectUpdateRequest extends BaseFormRequest
{
    protected function prepareForValidation(): void
    {
        // Surrounding whitespace is not part of the number, an empty number means "no number"
        if (is_string($this->input('number'))) {
            $number = trim((string) $this->input('number'));
            $this->merge(['number' => $number === '' ? null : $number]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<string|ValidationRule>>
     */
    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                UniqueEloquent::make(Project::class, 'name', function (Builder $builder): Builder {
                    /** @var Builder<Project> $builder */
                    $clientId = $this->input('client_id');
                    if (! is_string($clientId) || ! Str::isUuid($clientId)) {
                        $clientId = null;
                    }

                    return $builder->whereBelongsTo($this->organization, 'organization')
                        ->where('client_id', $clientId);
                })->ignore($this->project?->getKey())->withCustomTranslation('validation.project_name_already_exists'),
            ],
            // Optional project number (e.g. from an ERP or order system), unique per organization
            'number' => [
                'nullable',
                'string',
                'max:64',
                UniqueEloquent::make(Project::class, 'number', function (Builder $builder): Builder {
                    /** @var Builder<Project> $builder */
                    return $builder->whereBelongsTo($this->organization, 'organization');
                })->ignore($this->project?->getKey())->withCustomTranslation('validation.project_number_already_exists'),
            ],
            'color' => [
                'required',
                'string',
                'max:255',
                new ColorRule,
            ],
            'is_billable' => [
                'required',
                'boolean',
            ],
            'is_archived' => [
                'boolean',
            ],
            'is_public' => [
                'boolean',
            ],
            'client_id' => [
                'present',
                'nullable',
                ExistsEloquent::make(Client::class, null, function (Builder $builder): Builder {
                    /** @var Builder<Client> $builder */
                    return $builder->whereBelongsTo($this->organization, 'organization');
                })->uuid(),
            ],
            // Billable rate in cents per hour (example: 8000 means 80.00 in the organization's currency), the current rate is kept if the field is omitted
            'billable_rate' => array_merge([
                'nullable',
            ],
                $this->moneyRules()
            ),
            // Estimated time in seconds
            'estimated_time' => [
                'nullable',
                'integer',
                'min:0',
                'max:2147483647',
            ],
        ];
    }

    public function getIsArchived(): bool
    {
        assert($this->has('is_archived'));

        return (bool) $this->input('is_archived');
    }

    public function getBillableRate(): ?int
    {
        $input = $this->input('billable_rate');

        return $input !== null && $input !== 0 ? (int) $this->input('billable_rate') : null;
    }

    public function getEstimatedTime(): ?int
    {
        $input = $this->input('estimated_time');

        return $input !== null && $input !== 0 ? (int) $this->input('estimated_time') : null;
    }

    public function getNumber(): ?string
    {
        $number = $this->input('number');
        if (! is_string($number)) {
            return null;
        }
        $number = trim($number);

        return $number === '' ? null : $number;
    }
}
