<script lang="ts">
  import { Button, Modal } from 'flowbite-svelte';
  import { ExclamationCircleOutline } from 'flowbite-svelte-icons';
  import { createEventDispatcher } from 'svelte';
  import type { DeleteModalProps } from './types';

  const dispatch = createEventDispatcher();

  let { open = $bindable(true), title = 'Are you sure you want to delete this?', yes = "Yes, I'm sure", no = 'No, cancel' }: DeleteModalProps = $props();

  const handleConfirm = () => {
    dispatch('confirm');
    open = false;
  };

  const handleCancel = () => {
    dispatch('cancel');
    open = false;
  };
</script>

<Modal bind:open size="sm">
  <div class="p-6 text-center">
    <ExclamationCircleOutline class="mx-auto mb-4 h-12 w-12 text-red-600" />

    <h3 class="mb-6 text-lg font-medium text-gray-900 dark:text-white">{title}</h3>

    <div class="flex items-center justify-center space-x-3">
      <Button color="red" onclick={handleConfirm} class="min-w-20">{yes}</Button>
      <Button color="gray" onclick={handleCancel} class="min-w-20">{no}</Button>
    </div>
  </div>
</Modal>

<!--
@component
[Go to docs](https://flowbite-svelte-admin-dashboard.vercel.app/)
## Type
[DeleteModalProps](https://github.com/themesberg/flowbite-svelte-admin-dashboard/blob/main/src/lib/types.ts#L237)
## Props
@prop open = $bindable(true)
@prop title = 'Are you sure you want to delete this?'
@prop yes = "Yes, I'm sure"
@prop no = 'No, cancel'
-->
