import { trans } from 'laravel-vue-i18n';
import type { Weekday } from '@/packages/api/src';

export const weekdayOptions: { value: Weekday; label: string }[] = [
    { value: 'monday', label: trans('Monday') },
    { value: 'tuesday', label: trans('Tuesday') },
    { value: 'wednesday', label: trans('Wednesday') },
    { value: 'thursday', label: trans('Thursday') },
    { value: 'friday', label: trans('Friday') },
    { value: 'saturday', label: trans('Saturday') },
    { value: 'sunday', label: trans('Sunday') },
];
