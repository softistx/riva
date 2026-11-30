import { expect, test } from 'bun:test';
import * as react from './index';

test('the subpath exports the Apollo-style hooks and the deprecated aliases', () => {
	expect(Object.keys(react).sort()).toEqual([
		'useMutation',
		'useQuery',
		'useRest',
		'useRestMutation',
		'useSuspenseQuery',
	]);
});

test('the old names are the new hooks', () => {
	expect(react.useRest).toBe(react.useQuery);
	expect(react.useRestMutation).toBe(react.useMutation);
});
