import { expect, test } from 'bun:test';
import * as react from './index';

test('the subpath exports the Apollo-style hooks and the deprecated aliases', () => {
	expect(Object.keys(react).sort()).toEqual([
		'useGraphQL',
		'useGraphQLMutation',
		'useGraphQLSubscription',
		'useMutation',
		'useQuery',
		'useSubscription',
		'useSuspenseQuery',
	]);
});

test('the old names are the new hooks', () => {
	expect(react.useGraphQL).toBe(react.useQuery);
	expect(react.useGraphQLMutation).toBe(react.useMutation);
	expect(react.useGraphQLSubscription).toBe(react.useSubscription);
});
