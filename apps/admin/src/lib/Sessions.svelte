<script lang="ts">
  import { Button } from 'flowbite-svelte';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { CardWidget } from '$lib';
  import { account } from '$lib/appwrite';
  import type { Models } from 'appwrite';

  let sessions: Models.Session[] = $state([]);
  let busy = $state(false);
  let error = $state('');

  const load = async () => {
    try {
      sessions = (await account.listSessions()).sessions;
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load sessions';
    }
  };

  const run = async (action: () => Promise<unknown>) => {
    busy = true;
    error = '';
    try {
      await action();
    } catch (err) {
      error = err instanceof Error ? err.message : 'That did not work';
    } finally {
      busy = false;
    }
  };

  const signOutOne = (session: Models.Session) =>
    run(async () => {
      await account.deleteSession(session.$id);
      await load();
    });

  const signOutOthers = () =>
    run(async () => {
      for (const session of sessions.filter((item) => !item.current)) await account.deleteSession(session.$id);
      await load();
    });

  const signOutEverywhere = () =>
    run(async () => {
      await account.deleteSessions();
      goto('/auth/signin');
    });

  onMount(load);
</script>

<CardWidget title="Active Sessions" class="max-w-none p-4 sm:p-6">
  {#if error}<div class="mb-4 text-sm text-red-600">{error}</div>{/if}

  <ul class="divide-y divide-gray-200 dark:divide-gray-700">
    {#each sessions as session (session.$id)}
      <li class="flex items-center gap-4 py-4">
        <div class="min-w-0 flex-1">
          <p class="truncate font-semibold text-gray-900 dark:text-white">{session.clientName || 'Unknown browser'} on {session.osName || 'unknown system'}</p>
          <p class="truncate text-sm text-gray-500 dark:text-gray-300">{session.ip} · {session.countryName} · signed in {new Date(session.$createdAt).toLocaleString()}</p>
        </div>
        {#if session.current}
          <span class="rounded-lg bg-green-100 px-3 py-2 text-sm text-green-700">This device</span>
        {:else}
          <Button size="sm" color="red" disabled={busy} onclick={() => signOutOne(session)}>Sign out</Button>
        {/if}
      </li>
    {/each}
  </ul>

  <div class="mt-4 flex gap-2">
    <Button color="alternative" disabled={busy || sessions.length < 2} onclick={signOutOthers}>Sign out other devices</Button>
    <Button color="red" disabled={busy} onclick={signOutEverywhere}>Sign out everywhere</Button>
  </div>
</CardWidget>
