<script lang="ts">
  import { Button, List, Li } from 'flowbite-svelte';
  import { CardWidget } from '$lib';
  import { account } from '$lib/appwrite';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let sessions = $state<any[]>([]);
  let loading = $state(false);
  let error = $state('');

  onMount(async () => {
    try {
      // Get current session info
      const currentSession = await account.get();
      sessions = [
        {
          id: currentSession.$id,
          ipaddress: 'Current Session',
          device: 'Current Device',
          btnName: 'Current'
        }
      ];
    } catch (err: any) {
      error = 'Failed to load session information';
    }
  });

  async function revokeAllSessions() {
    loading = true;
    error = '';

    try {
      // Revoke all sessions except current
      await account.deleteSessions();
      
      // Redirect to signin
      goto('/auth/signin');
      
    } catch (err: any) {
      error = err.message || 'Failed to revoke all sessions';
    } finally {
      loading = false;
    }
  }
</script>

<CardWidget title="Active Sessions" class="max-w-none p-4 sm:p-6">
  {#if error}
    <div class="mb-4 text-red-600 text-sm">{error}</div>
  {/if}
  
  <List tag="dl" class="divide-y divide-gray-200 dark:divide-gray-700">
    {#each sessions as session}
      <Li class="py-4">
        <div class="flex items-center space-x-4">
          <div class="min-w-0 flex-1">
            <p class="truncate text-base font-semibold text-gray-900 dark:text-white">{session.ipaddress}</p>
            <p class="truncate text-sm font-normal text-gray-500 dark:text-gray-300">{session.device}</p>
          </div>
          {#if session.btnName === 'Current'}
            <span class="px-3 py-2 text-sm text-green-600 bg-green-100 rounded-lg dark:bg-green-900 dark:text-green-300">
              {session.btnName}
            </span>
          {/if}
        </div>
      </Li>
    {/each}
  </List>
  
  <div class="mt-4">
    <Button 
      class="w-fit" 
      color="red"
      on:click={revokeAllSessions}
      disabled={loading}
    >
      {loading ? 'Revoking All...' : 'Revoke All Other Sessions'}
    </Button>
  </div>
</CardWidget>
