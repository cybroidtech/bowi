<script lang="ts">
  import { Button, Input, Label } from 'flowbite-svelte';
  import { CardWidget } from '$lib';
  import { account } from '$lib/appwrite';
  import { goto } from '$app/navigation';

  let currentPassword = $state('');
  let newPassword = $state('');
  let confirmPassword = $state('');
  let loading = $state(false);
  let error = $state('');
  let success = $state('');

  async function updatePassword() {
    if (newPassword !== confirmPassword) {
      error = 'New passwords do not match';
      return;
    }

    if (newPassword.length < 8) {
      error = 'New password must be at least 8 characters long';
      return;
    }

    loading = true;
    error = '';
    success = '';

    try {
      // Update password using Appwrite
      await account.updatePassword(newPassword, currentPassword);
      success = 'Password updated successfully!';
      
      // Clear form
      currentPassword = '';
      newPassword = '';
      confirmPassword = '';

      // Signout the user after successful password change
      await account.deleteSession('current');
      
      // Redirect to signin after successful password change
      setTimeout(() => {
        goto('/auth/signin');
      }, 2000);
      
    } catch (err: any) {
      error = err.message || 'Failed to update password';
    } finally {
      loading = false;
    }
  }
</script>

<CardWidget title="Password Information" class="max-w-none p-4 sm:p-6">
  <div class="grid grid-cols-6 gap-6">
    <Label class="col-span-6 space-y-2 sm:col-span-3">
      <span>Current password</span>
      <Input 
        type="password"
        placeholder="••••••••" 
        class="border font-normal outline-none"
        bind:value={currentPassword}
      />
    </Label>
    <Label class="col-span-6 space-y-2 sm:col-span-3">
      <span>New password</span>
      <Input 
        type="password"
        placeholder="••••••••" 
        class="border font-normal outline-none"
        bind:value={newPassword}
      />
    </Label>
    <Label class="col-span-6 space-y-2 sm:col-span-3">
      <span>Confirm password</span>
      <Input 
        type="password"
        placeholder="••••••••" 
        class="border font-normal outline-none"
        bind:value={confirmPassword}
      />
    </Label>
    
    {#if error}
      <div class="col-span-6 text-red-600 text-sm">{error}</div>
    {/if}
    
    {#if success}
      <div class="col-span-6 text-green-600 text-sm">{success}</div>
    {/if}
    
    <Button 
      class="sm:col-full col-span-6 w-fit" 
      on:click={updatePassword}
      disabled={loading}
    >
      {loading ? 'Updating...' : 'Update Password'}
    </Button>
  </div>
</CardWidget>
