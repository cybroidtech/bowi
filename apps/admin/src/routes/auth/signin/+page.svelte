<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { Button, Input, Label, Alert, Card } from 'flowbite-svelte';
  import { authStore } from '$lib/stores/auth';

  let email = '';
  let password = '';
  let loading = false;
  let error = '';

  // Get current year dynamically
  const currentYear = new Date().getFullYear();

  onMount(() => {
    // Check if user is already authenticated
    const unsubscribe = authStore.subscribe((state) => {
      if (state.user && !state.loading) {
        goto('/crud/bookings');
      }
    });

    return unsubscribe;
  });

  const handleSignIn = async () => {
    if (!email || !password) {
      error = 'Please enter your admin credentials';
      return;
    }

    loading = true;
    error = '';

    const result = await authStore.signIn(email, password);

    if (result.success) {
      goto('/crud/destinations');
    } else {
      error = result.error || 'Invalid admin credentials';
    }

    loading = false;
  };

  const handleKeyPress = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleSignIn();
    }
  };
</script>

<svelte:head>
  <title>Admin Login - Bowi Tours</title>
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12 sm:px-6 lg:px-8 dark:from-gray-900 dark:to-gray-800">
  <div class="mx-auto w-full max-w-md">
    <!-- Logo and Header -->
    <div class="mb-8 text-center">
      <div class="mb-6 flex justify-center">
        <img src="https://bowitours.com/assets/img/logo.png" alt="Bowi Tours Logo" class="h-16 w-auto" />
      </div>
      <h1 class="mb-2 text-3xl font-bold text-gray-900 dark:text-white">Admin Portal</h1>
      <p class="text-sm text-gray-600 dark:text-gray-400">Access your Bowi Tours management dashboard</p>
    </div>

    <!-- Login Card -->
    <Card class="md:ml-8 border-0 bg-white/80 shadow-xl backdrop-blur-sm dark:bg-gray-800/80">
      <div class="p-6">
        <form class="space-y-5" on:submit|preventDefault={handleSignIn}>
          {#if error}
            <Alert color="red" class="border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/50 dark:text-red-400">
              <svg class="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"
                ></path>
              </svg>
              {error}
            </Alert>
          {/if}

          <div class="space-y-4">
            <div>
              <Label for="email" class="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">Admin Email</Label>
              <Input id="email" type="email" bind:value={email} required placeholder="admin@bowitours.com" class="h-12 text-base" onkeypress={handleKeyPress} autocomplete="email" />
            </div>

            <div>
              <Label for="password" class="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">Password</Label>
              <Input
                id="password"
                type="password"
                bind:value={password}
                required
                placeholder="Enter your password"
                class="h-12 text-base"
                onkeypress={handleKeyPress}
                autocomplete="current-password"
              />
            </div>
          </div>

          <div class="pt-4">
            <Button
              type="submit"
              class="h-12 w-full bg-blue-600 text-base font-semibold hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
              disabled={loading}
            >
              {#if loading}
                <svg class="mr-3 -ml-1 h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing in...
              {:else}
                <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                </svg>
                Sign In to Dashboard
              {/if}
            </Button>
          </div>
        </form>
      </div>
    </Card>

    <!-- Footer -->
    <div class="mt-8 text-center">
      <p class="text-xs text-gray-500 dark:text-gray-400">Authorized administrators only</p>
      <p class="mt-1 text-xs text-gray-400 dark:text-gray-500">© {currentYear} Bowi Tours. All rights reserved.</p>
    </div>
  </div>
</div>

<style>
  :global(body) {
    overflow-x: hidden;
  }
</style>
