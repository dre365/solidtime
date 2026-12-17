import { describe, expect, it } from 'vitest';
import { projectLabel, projectMatchesSearch } from './project';

describe('projectLabel', () => {
    it('prefixes the project number', () => {
        expect(projectLabel({ name: 'Website', number: 'P-0042' })).toBe('P-0042 · Website');
    });

    it('uses the name without a number', () => {
        expect(projectLabel({ name: 'Website', number: null })).toBe('Website');
        expect(projectLabel({ name: 'Website' })).toBe('Website');
    });
});

describe('projectMatchesSearch', () => {
    const project = { name: 'Website Relaunch', number: 'NI.000011.10' };

    it('matches the name and the number case-insensitively', () => {
        expect(projectMatchesSearch(project, 'relaunch')).toBe(true);
        expect(projectMatchesSearch(project, 'ni.0000')).toBe(true);
        expect(projectMatchesSearch(project, '  ')).toBe(true);
    });

    it('does not match other terms', () => {
        expect(projectMatchesSearch(project, 'mobile')).toBe(false);
        expect(projectMatchesSearch({ name: 'Website', number: null }, 'P-1')).toBe(false);
    });
});
