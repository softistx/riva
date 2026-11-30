/* biome-ignore-all lint/style/useNamingConvention: GraphQL's field names */
import '../../test/happydom';
import { expect, expectTypeOf, test } from 'bun:test';
import { ApiError } from '@softistx/graphql-client';
import { createRiva } from '@softistx/riva';
import type { SuspendedState } from '@softistx/riva-react/resource';
import { Component, type ReactNode, Suspense } from 'react';
import {
	fakeTransport,
	PATIENTS_QUERY,
	VIEWER_QUERY,
} from '../../test/fixtures';
import { deferred, flush, h, mount } from '../../test/render';
import { toRivaError } from '../errors';
import { query } from '../query';
import { withGraphQL } from '../simple';
import type { UseQueryOptions } from './use-query';
import { useSuspenseQuery } from './use-suspense-query';

class Boundary extends Component<{ children: ReactNode }, { error: unknown }> {
	override state = { error: undefined as unknown };
	static getDerivedStateFromError(error: unknown) {
		return { error };
	}
	override render() {
		return this.state.error
			? h('p', null, `caught:${(this.state.error as Error).message}`)
			: this.props.children;
	}
}

test('useSuspenseQuery waits for the data and returns the success state', async () => {
	const gate = deferred<void>();
	const t = fakeTransport(async () => {
		await gate.promise;
		return { viewer: { id: '1' } };
	});
	const riva = createRiva({ graphql: withGraphQL(t) });
	function C() {
		const s = useSuspenseQuery(VIEWER_QUERY);
		expectTypeOf(s.status).toEqualTypeOf<'success'>();
		expectTypeOf(s.data).toEqualTypeOf<{ viewer: { id: string } }>();
		return h('p', null, s.data.viewer.id);
	}
	const m = await mount(
		h(Suspense, { fallback: h('p', null, 'wait') }, h(C)),
		riva,
	);
	expect(m.text()).toBe('wait');
	await flush(() => gate.resolve());
	expect(m.text()).toBe('1');
	expect(t.calls).toHaveLength(1);
	await m.unmount();
});

test('useSuspenseQuery throws a failure to the error boundary', async () => {
	const riva = createRiva({
		graphql: withGraphQL(
			fakeTransport(() => {
				throw toRivaError(new ApiError([{ message: 'No' }], undefined, 400));
			}),
		),
	});
	function C() {
		useSuspenseQuery(VIEWER_QUERY);
		return null;
	}
	const spy = console.error;
	console.error = () => {};
	try {
		const m = await mount(
			h(Boundary, null, h(Suspense, { fallback: 'wait' }, h(C))),
			riva,
		);
		await flush();
		expect(m.text()).toStartWith('caught:');
		await m.unmount();
	} finally {
		console.error = spy;
	}
});

test('types: variables are checked and `enabled` is refused', () => {
	const never = () => {
		// @ts-expect-error `schol` is not a variable of the document
		useSuspenseQuery(PATIENTS_QUERY, { schol: 'x' });
		// @ts-expect-error `enabled` is not available on useSuspenseQuery
		useSuspenseQuery(VIEWER_QUERY, undefined, { enabled: false });
		// @ts-expect-error `suspense` is implied
		useSuspenseQuery(VIEWER_QUERY, undefined, { suspense: false });
		const typed: UseQueryOptions = { enabled: false };
		// @ts-expect-error `enabled` from a typed variable is refused too
		useSuspenseQuery(VIEWER_QUERY, undefined, typed);
		expectTypeOf(useSuspenseQuery(VIEWER_QUERY)).toEqualTypeOf<
			SuspendedState<{ viewer: { id: string } }>
		>();
		expectTypeOf(useSuspenseQuery(query(VIEWER_QUERY))).toEqualTypeOf<
			SuspendedState<{ viewer: { id: string } }>
		>();
	};
	expect(typeof never).toBe('function');
});

test('useSuspenseQuery takes a query() definition and shares its entry', async () => {
	const t = fakeTransport(async () => ({ viewer: { id: '7' } }));
	const riva = createRiva({
		defaults: { staleTime: '1m' },
		graphql: withGraphQL(t),
	});
	const def = query(VIEWER_QUERY);
	await def.ensure(riva);
	function C() {
		const s = useSuspenseQuery(def);
		expectTypeOf(s.data).toEqualTypeOf<{ viewer: { id: string } }>();
		return h('p', null, s.data.viewer.id);
	}
	const m = await mount(
		h(Suspense, { fallback: h('p', null, 'wait') }, h(C)),
		riva,
	);
	await flush();
	expect(m.text()).toBe('7');
	expect(t.calls).toHaveLength(1);
	await m.unmount();
});
