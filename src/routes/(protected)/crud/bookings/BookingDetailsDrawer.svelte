<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import type { Booking } from '$lib/tour-types';

  const dispatch = createEventDispatcher();

  let { hidden = $bindable(true), selectedBooking = $bindable(null) } = $props<{
    hidden?: boolean;
    selectedBooking?: Booking | null;
  }>();
</script>

<div class="p-6">
  <h3 class="text-xl font-semibold mb-4">Booking Details</h3>
  <p class="text-gray-600 mb-4">Booking details will be displayed here.</p>
  <div class="flex space-x-2">
    <button class="px-4 py-2 bg-gray-300 rounded" on:click={() => hidden = true}>
      Close
    </button>
  </div>
</div>


