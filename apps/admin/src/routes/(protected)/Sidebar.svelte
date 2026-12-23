<script lang="ts">
  import { afterNavigate } from '$app/navigation';

  import { Sidebar, SidebarGroup, SidebarItem, SidebarWrapper, SidebarButton, uiHelpers } from 'flowbite-svelte';
  import { CogOutline, MapPinOutline, TruckOutline, BookOpenOutline, StarOutline, EnvelopeOutline, UsersOutline, ArrowRightToBracketOutline } from 'flowbite-svelte-icons';
  import { authStore } from '$lib/stores/auth';
  import { goto } from '$app/navigation';

  interface Props {
    drawerHidden: boolean;
  }
  let { drawerHidden = $bindable(false) }: Props = $props();
  const closeDrawer = () => {
    drawerHidden = true;
  };

  let iconClass = 'flex-shrink-0 w-6 h-6 text-gray-500 transition duration-75 group-hover:text-gray-900 dark:text-gray-300 dark:group-hover:text-white';
  let itemClass = 'flex items-center p-2 text-base text-gray-900 transition duration-75 rounded-lg hover:bg-gray-100 group dark:text-gray-200 dark:hover:bg-gray-700 w-full';
  let groupClass = 'pt-2 space-y-2 mb-3';

  const sidebarUi = uiHelpers();
  const isOpen = $derived(sidebarUi.isOpen);
  const closeSidebar = sidebarUi.close;

  afterNavigate(() => {
    // this fixes https://github.com/themesberg/flowbite-svelte/issues/364
    document.getElementById('svelte')?.scrollTo({ top: 0 });
    closeDrawer();
  });

  let posts = [
    { name: 'Destinations', Icon: MapPinOutline, href: '/crud/destinations' },
    { name: 'Tours', Icon: TruckOutline, href: '/crud/tours' },
    { name: 'Bookings', Icon: BookOpenOutline, href: '/crud/bookings' },
    { name: 'Testimonials', Icon: StarOutline, href: '/crud/testimonials' },
    { name: 'Messages', Icon: EnvelopeOutline, href: '/crud/messages' },
    { name: 'Subscribers', Icon: UsersOutline, href: '/crud/subscribers' },
    { name: 'Settings', Icon: CogOutline, href: '/settings' }
  ];

  let links = [
    {
      label: 'Sign Out',
      href: '#',
      Icon: ArrowRightToBracketOutline,
      onclick: async () => {
        await authStore.signOut();
        goto('/auth/signin');
      }
    }
  ];
</script>

<SidebarButton breakpoint="lg" onclick={sidebarUi.toggle} class="fixed top-[22px] z-40 mb-2" />
<Sidebar
  breakpoint="lg"
  backdrop={false}
  {isOpen}
  {closeSidebar}
  params={{ x: -50, duration: 50 }}
  class="top-0 left-0 mt-[69px] h-screen w-64 bg-gray-50 transition-transform lg:block dark:bg-gray-800"
  divClass="h-full px-3 py-4 overflow-y-auto bg-gray-50 dark:bg-gray-800"
  activeClass="p-2"
  nonActiveClass="p-2"
>
  <h4 class="sr-only">Main menu</h4>
  <SidebarWrapper divClass="overflow-y-auto px-3 pt-20 lg:pt-5 h-full bg-white scrolling-touch max-w-2xs lg:h-[calc(100vh-4rem)] lg:block dark:bg-gray-800 lg:me-0 lg:sticky top-2">
    <SidebarGroup class={groupClass}>
      {#each posts as { name, Icon, href } (name)}
        <SidebarItem label={name} {href} spanClass="ml-3" class={itemClass} aClass="w-full p-0 py-2">
          {#snippet icon()}
            <Icon class={iconClass} />
          {/snippet}
        </SidebarItem>
      {/each}
    </SidebarGroup>

    <SidebarGroup class={groupClass}>
      {#each links as { label, Icon, onclick } (label)}
        <button class={itemClass} {onclick}>
          <Icon class={iconClass} />
          <span class="ml-3">{label}</span>
        </button>
      {/each}
    </SidebarGroup>
  </SidebarWrapper>
</Sidebar>
