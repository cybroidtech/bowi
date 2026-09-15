<script lang="ts">
  import { Dropdown, DropdownHeader, DropdownDivider } from 'flowbite-svelte';
  import { ArrowRightToBracketOutline } from 'flowbite-svelte-icons';
  import { getInitials, getAvatarColor, getImageUrl } from './utils/image';
  import { authStore } from './stores/auth';
  import { goto } from '$app/navigation';
  import type { UserMenuProps } from './types';

  let { name, avatar, email, children, placement = 'bottom-end' }: UserMenuProps = $props();

  // Subscribe to auth store for reactive user data
  const authState = $derived($authStore);

  // Use current user data or fallback to props
  const displayName = $derived(authState.user?.name || name || 'User');
  const displayEmail = $derived(authState.user?.email || email || 'user@example.com');
  const displayAvatar = $derived(avatar);

  const userInitials = $derived(getInitials(displayName));
  const avatarColor = $derived(getAvatarColor(displayName));
  const avatarUrl = $derived(displayAvatar ? getImageUrl(displayAvatar) : null);

  const handleSignOut = async () => {
    await authStore.signOut();
    goto('/auth/signin');
  };

  const handleSettings = () => {
    goto('/settings');
  };
</script>

<button class="ms-3 rounded-full ring-2 ring-transparent transition-all hover:ring-gray-300 focus:ring-4 focus:ring-blue-300 dark:hover:ring-gray-600 dark:focus:ring-blue-800">
  {#if avatarUrl}
    <img src={avatarUrl} alt={displayName} class="h-8 w-8 rounded-full object-cover" />
  {:else}
    <div class="h-8 w-8 rounded-full {avatarColor} flex items-center justify-center text-sm font-medium text-white">
      {userInitials}
    </div>
  {/if}
</button>

<Dropdown {placement} class="w-60">
  <DropdownHeader class="px-4 py-3">
    <div class="flex items-center space-x-3">
      {#if avatarUrl}
        <img src={avatarUrl} alt={displayName} class="h-10 w-10 rounded-full object-cover" />
      {:else}
        <div class="h-10 w-10 rounded-full {avatarColor} flex items-center justify-center font-medium text-white">
          {userInitials}
        </div>
      {/if}
      <div class="min-w-0 flex-1">
        <span class="block truncate text-sm font-medium text-gray-900 dark:text-white">
          {displayName}
        </span>
        <span class="block truncate text-sm text-gray-500 dark:text-gray-400">
          {displayEmail}
        </span>
      </div>
    </div>
  </DropdownHeader>
  
  <div class="px-2 py-2">
    <button
      class="group flex w-full items-center rounded-lg px-2 py-2 text-sm text-gray-700 transition duration-75 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
      onclick={handleSettings}
    >
      <svg
        class="mr-3 h-4 w-4 flex-shrink-0 text-gray-500 transition duration-75 group-hover:text-gray-900 dark:text-gray-300 dark:group-hover:text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        ></path>
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
      </svg>
      Settings
    </button>

    <button
      class="group flex w-full items-center rounded-lg px-2 py-2 text-sm text-red-600 transition duration-75 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300"
      onclick={handleSignOut}
    >
      <ArrowRightToBracketOutline class="mr-3 h-4 w-4 flex-shrink-0 transition duration-75 group-hover:text-red-700 dark:group-hover:text-red-300" />
      Sign Out
    </button>
  </div>

  {#if children}
    <DropdownDivider />
    {@render children()}
  {/if}
</Dropdown>

<!--
@component
[Go to docs](https://flowbite-svelte-admin-dashboard.vercel.app/)
## Type
[UserMenuProps](https://github.com/themesberg/flowbite-svelte-admin-dashboard/blob/main/src/lib/types.ts#L125)
## Props
@prop name
@prop avatar
@prop email
@prop children
@prop placement = 'bottom-end'
-->
