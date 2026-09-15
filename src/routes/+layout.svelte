<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { authStore } from '$lib/stores/auth';
  import { Spinner } from 'flowbite-svelte';
  import '../app.css';

  let loading = true;

  onMount(() => {
    authStore.init();
    
    const unsubscribe = authStore.subscribe((state) => {
      if (!state.loading) {
        loading = false;
      }
    });

    return unsubscribe;
  });

  // Check if current route is public (doesn't require auth)
  $: isPublicRoute = $page.url.pathname.startsWith('/auth/') || 
                     $page.url.pathname === '/' ||
                     $page.url.pathname === '/about' ||
                     $page.url.pathname === '/contact';
</script>

{#if loading}
  <div class="flex items-center justify-center min-h-screen">
    <Spinner size="12" />
  </div>
{:else}
  <slot />
{/if}