<script setup lang="ts">
import { computed } from 'vue';
import { usePage } from '@inertiajs/vue3';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/packages/ui/src';

// 'auto' follows the browser language (stored as null on the user)
const model = defineModel<string>({ required: true });

defineProps<{
    id?: string;
    disabled?: boolean;
}>();

const page = usePage<{ available_locales?: Record<string, string> }>();
const languages = computed(() =>
    Object.entries(page.props.available_locales ?? {}).map(([value, label]) => ({ value, label }))
);
</script>

<template>
    <Select v-model="model" :disabled="disabled">
        <SelectTrigger :id="id" class="w-full font-normal">
            <SelectValue :placeholder="$t('Select a language')" />
        </SelectTrigger>
        <SelectContent>
            <SelectItem value="auto">{{ $t('Automatic (browser language)') }}</SelectItem>
            <SelectItem v-for="language in languages" :key="language.value" :value="language.value">
                {{ language.label }}
            </SelectItem>
        </SelectContent>
    </Select>
</template>
