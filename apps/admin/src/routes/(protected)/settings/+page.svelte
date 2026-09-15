<script lang="ts">
  import PasswordInfo from '../../utils/settings/PasswordInfo.svelte';
  import { Breadcrumb, BreadcrumbItem, Heading } from 'flowbite-svelte';
  import { Sessions } from '$lib';
  import Footer from '../Footer.svelte';
  import MetaTag from '../../utils/MetaTag.svelte';

  const path: string = '/settings';
  const description: string = 'Bowi Tours Admin Dashboard - Settings';
  const title: string = 'Bowi Tours Admin Dashboard - Settings';
  const subtitle: string = 'Settings';
</script>

<MetaTag {path} {description} {title} {subtitle} />

<main class="p-4">
  <div class="space-y-4">
    <div class="mb-6">
      <Breadcrumb class="mb-6">
        <BreadcrumbItem home>Home</BreadcrumbItem>
        <BreadcrumbItem>Settings</BreadcrumbItem>
      </Breadcrumb>

      <Heading tag="h1" class="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">User Settings</Heading>
    </div>
    
    <!-- Password and Sessions Section -->
    <div class="space-y-4">
      <PasswordInfo />
      <Sessions />
    </div>
  </div>
</main>
<Footer />
