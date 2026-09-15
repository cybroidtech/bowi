<script lang="ts">
  import { UserMenu } from '$lib';
  import { DarkMode, NavBrand, Navbar } from 'flowbite-svelte';
  import '../../app.css';

  interface Props {
    fluid?: boolean;
    drawerHidden?: boolean;
    list?: boolean;
  }

  let { fluid = true, drawerHidden = $bindable(false), list = false }: Props = $props();
</script>

<Navbar class="mx-10 sm:mx-0">
  <NavBrand href="/crud/bookings" class="mx-10">
    <img src="https://bowitours.com/assets/img/logo.png" class="me-2.5 h-6 sm:h-8" alt="Bowi Tours Logo" />
    <span class="ml-px self-center text-xl font-semibold whitespace-nowrap sm:text-2xl dark:text-white"> Bowi Tours Admin </span>
  </NavBrand>
  <div class="ms-auto flex items-center text-gray-500 sm:order-2 dark:text-gray-300">
    <DarkMode />
    <UserMenu />
  </div>
</Navbar>
