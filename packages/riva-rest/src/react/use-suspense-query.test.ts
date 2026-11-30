import '../../test/happydom';
import { expect, expectTypeOf, test } from 'bun:test';
import { createRiva } from '@softistx/riva';
import { Component, type ReactNode, Suspense } from 'react';
import {
	apiOver,
	type Handler,
	httpWith,
	type Invoice,
	json,
} from '../../test/fixtures';
import { flush, h, mount } from '../../test/render';
import { query } from '../query';
import { withRest } from '../simple';
import type { UseQueryOptions, UseSuspenseQuery } from './types';
import { useSuspenseQuery } from './use-suspense-query';

class Boundary extends Component<{ children: ReactNode }, { error: unknown }> {
	override state = { error: undefined as unknown };
	static getDerivedStateFromError(error: unknown) {
		return { error };
	}
	override render() {
		return this.state.error ? h('p', null, 'caught') : this.props.children;
	}
}

function setup() {
	const gates = new Map<string, () => void>();
	const seen: string[] = [];
	const handle: Handler = async (req) => {
		const id = new URL(req.url).pathname.split('/')[2] ?? '';
		seen.push(id);
		await new Promise<void>((r) => gates.set(id, r));
		return id === 'missing'
			? json({ title: 'gone' }, 404)
			: json({ id, number: `N${id}`, total: 10 } satisfies Invoice);
	};
	const riva = createRiva({ rest: withRest(apiOver(httpWith(handle))) });
	return { gates, seen, riva };
}

test('useSuspenseQuery waits, returns the success state and sends errors to the boundary', async () => {
	const { gates, seen, riva } = setup();
	function C({ id }: { id: string }) {
		const s = useSuspenseQuery('/invoices/{id}', { param: { id } });
		expectTypeOf(s.status).toEqualTypeOf<'success'>();
		expectTypeOf(s.data).toEqualTypeOf<Invoice>();
		return h('p', null, s.data.id);
	}
	const m = await mount(
		h(Suspense, { fallback: 'wait' }, h(C, { id: '1' })),
		riva,
	);
	expect(m.text()).toBe('wait');
	await flush(() => gates.get('1')?.());
	expect(m.text()).toBe('1');
	expect(seen).toHaveLength(1);
	await m.unmount();
	const spy = console.error;
	console.error = () => {};
	try {
		const bad = await mount(
			h(
				Boundary,
				null,
				h(Suspense, { fallback: 'wait' }, h(C, { id: 'missing' })),
			),
			riva,
		);
		await flush(() => gates.get('missing')?.());
		expect(bad.text()).toBe('caught');
		await bad.unmount();
	} finally {
		console.error = spy;
	}
});

test('types: useSuspenseQuery refuses `enabled` and `suspense`', () => {
	const hook = {} as UseSuspenseQuery;
	const never = () => {
		// @ts-expect-error `enabled` is not available on useSuspenseQuery
		hook('/health', undefined, { enabled: false });
		// @ts-expect-error `suspense` is implied
		hook('/health', undefined, { suspense: true });
		// @ts-expect-error not a path of the spec
		hook('/nope');
		const typed: UseQueryOptions = { enabled: false };
		// @ts-expect-error `enabled` from a typed variable is refused too
		hook('/health', undefined, typed);
		expectTypeOf(hook('/health').status).toEqualTypeOf<'success'>();
		expectTypeOf(hook('/health').data).toEqualTypeOf<{ ok: boolean }>();
	};
	expect(typeof never).toBe('function');
});

test('useSuspenseQuery takes a query() definition and shares its entry', async () => {
	const seen: string[] = [];
	const api = apiOver(
		httpWith(async (req) => {
			const id = new URL(req.url).pathname.split('/')[2] ?? '';
			seen.push(id);
			return json({ id, number: `N${id}`, total: 10 } satisfies Invoice);
		}),
	);
	const own = createRiva({ rest: withRest(api) });
	const def = query(api, 'get /invoices/{id}');
	function C() {
		const s = useSuspenseQuery(def, { param: { id: '2' } });
		expectTypeOf(s.status).toEqualTypeOf<'success'>();
		expectTypeOf(s.data).toEqualTypeOf<Invoice>();
		return h('p', null, s.data.id);
	}
	const m = await mount(h(Suspense, { fallback: 'wait' }, h(C)), own);
	await flush();
	expect(m.text()).toBe('2');
	expect(seen).toEqual(['2']);
	await m.unmount();
});
