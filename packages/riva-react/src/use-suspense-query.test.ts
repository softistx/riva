import { expect, expectTypeOf, test } from 'bun:test';
import { query } from '@softistx/riva';
import { Component, type ReactNode, Suspense } from 'react';
import { deferred, flush, h, mount, newRiva } from '../test/render';
import { useSuspenseQuery } from './use-suspense-query';

const users = (
	id: string,
	fetch: (vars: { school: string }) => Promise<string>,
) => query<{ school: string }, string>({ id, retry: 0, fetch });

class Boundary extends Component<{ children: ReactNode }, { error: unknown }> {
	override state = { error: undefined as unknown };
	static getDerivedStateFromError(error: unknown) {
		return { error };
	}
	override render() {
		return this.state.error ? h('p', null, 'caught') : this.props.children;
	}
}

test('suspends, then returns the success state with one fetch', async () => {
	const gate = deferred<string>();
	let calls = 0;
	const def = users('usq/ok', () => {
		calls++;
		return gate.promise;
	});
	function C() {
		const q = useSuspenseQuery(def, { school: 's' });
		expectTypeOf(q.status).toEqualTypeOf<'success'>();
		expectTypeOf(q.data).toEqualTypeOf<string>();
		return h('p', null, `got:${q.data.toUpperCase()}`);
	}
	const m = await mount(
		h(Suspense, { fallback: h('p', null, 'loading') }, h(C)),
		newRiva(),
	);
	expect(m.text()).toBe('loading');
	await flush(() => gate.resolve('abc'));
	expect(m.text()).toBe('got:ABC');
	expect(calls).toBe(1);
	await m.unmount();
});

test('an error goes to the nearest error boundary', async () => {
	const def = users('usq/err', () => Promise.reject(new Error('no')));
	function C() {
		useSuspenseQuery(def, { school: 's' });
		return null;
	}
	const spy = console.error;
	console.error = () => {};
	try {
		const m = await mount(
			h(Boundary, null, h(Suspense, { fallback: 'wait' }, h(C))),
			newRiva(),
		);
		await flush();
		expect(m.text()).toBe('caught');
		await m.unmount();
	} finally {
		console.error = spy;
	}
});

test('types: `enabled` and `suspense` are refused', () => {
	const def = users('usq/types', async () => 'x');
	const never = () => {
		// @ts-expect-error `enabled` is not available on useSuspenseQuery
		useSuspenseQuery(def, { school: 's' }, { enabled: false });
		// @ts-expect-error `suspense` is implied
		useSuspenseQuery(def, { school: 's' }, { suspense: true });
		// @ts-expect-error variables are required
		useSuspenseQuery(def);
	};
	expect(typeof never).toBe('function');
});

test('a failed refetch with data from before goes to the boundary; a reset refetches', async () => {
	let calls = 0;
	const def = users('usq/refetch', async () => {
		calls++;
		if (calls === 2) throw new Error('boom');
		return `v${calls}`;
	});
	let refetch: () => Promise<void> = async () => {};
	function C() {
		const q = useSuspenseQuery(def, { school: 's' });
		refetch = q.refetch;
		return h('p', null, q.data);
	}
	const riva = newRiva();
	let resets = 0;
	class Reset extends Component<{ children: ReactNode }, { error: unknown }> {
		override state = { error: undefined as unknown };
		static getDerivedStateFromError(error: unknown) {
			return { error };
		}
		override render() {
			return this.state.error
				? h(
						'button',
						{
							id: 'reset',
							onClick: () => {
								resets++;
								this.setState({ error: undefined });
							},
						},
						'caught',
					)
				: this.props.children;
		}
	}
	const spy = console.error;
	console.error = () => {};
	try {
		const m = await mount(
			h(Reset, null, h(Suspense, { fallback: 'wait' }, h(C))),
			riva,
		);
		await flush();
		expect(m.text()).toBe('v1');
		await flush(() => void refetch());
		expect(m.text()).toBe('caught');
		await flush(() =>
			(m.container.querySelector('#reset') as HTMLElement).click(),
		);
		await flush();
		expect(resets).toBe(1);
		expect(m.text()).toBe('v3');
		await m.unmount();
	} finally {
		console.error = spy;
	}
});
