<script lang="ts">
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  // Redirect to bookings page since we removed the dashboard
  onMount(() => {
    goto('/crud/bookings', { replaceState: true });
  });
</script>

<!-- This page redirects to bookings -->
