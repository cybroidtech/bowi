<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { authStore } from '$lib/stores/auth';
  import { Spinner } from 'flowbite-svelte';
  import '../../app.css';
  import "@friendofsvelte/tipex/styles/index.css";
  import Navbar from './Navbar.svelte';
  import Sidebar from './Sidebar.svelte';
  import type { LayoutProps } from './$types';

  interface Route {
    path: string;
  }

  let { children, data }: LayoutProps = $props();
  let loading = $state(true);
  let isAuthenticated = $state(false);

  // Initialize routes
  let drawerHidden = $state(false);

  onMount(() => {
    // Ensure auth store is initialized
    authStore.init();
    
    const unsubscribe = authStore.subscribe((state) => {
      loading = state.loading;
      isAuthenticated = !!state.user;
      
      // If auth has finished loading and user is not authenticated, redirect to signin
      if (!state.loading && !state.user) {
        goto('/auth/signin', { replaceState: true });
      }
    });

    return unsubscribe;
  });
</script>

{#if loading}
  <div class="flex items-center justify-center min-h-screen">
    <Spinner size="12" />
    <span class="ml-3 text-gray-600 dark:text-gray-400">Loading...</span>
  </div>
{:else if !isAuthenticated}
  <!-- Show loading while redirecting -->
  <div class="flex items-center justify-center min-h-screen">
    <Spinner size="12" />
    <span class="ml-3 text-gray-600 dark:text-gray-400">Redirecting...</span>
  </div>
{:else}
  <!-- Authenticated content -->
  <header class="fixed top-0 z-40 mx-auto w-full flex-none border-b border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800">
    <Navbar bind:drawerHidden />
  </header>
  <div class="overflow-hidden lg:flex">
    <Sidebar bind:drawerHidden />
    <div class="relative h-full w-full overflow-y-auto pt-[70px] lg:ml-64">
      {@render children()}
    </div>
  </div>
{/if}