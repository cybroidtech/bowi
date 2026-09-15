<script lang="ts">
  import {
    Breadcrumb,
    BreadcrumbItem,
    Button,
    Checkbox,
    Heading,
    Input,
    Table,
    TableBody,
    TableBodyCell,
    TableBodyRow,
    TableHead,
    TableHeadCell,
    Toolbar,
    ToolbarButton,
    Alert,
    Spinner
  } from 'flowbite-svelte';
  import { CogSolid, DotsVerticalOutline, EditOutline, ExclamationCircleSolid, TrashBinSolid, PlusOutline } from 'flowbite-svelte-icons';
  import { onMount } from 'svelte';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import { DeleteModal, getImageUrl } from '$lib';
  import { destinationsService } from '$lib/services/destinations';
  import type { Destination } from '$lib/tour-types';
  import DestinationModal from './DestinationModal.svelte';

  let modalOpen: boolean = $state(false);
  let deleteModalOpen: boolean = $state(false);
  let destinations: Destination[] = $state([]);
  let loading: boolean = $state(true);
  let error: string = $state('');
  let searchQuery: string = $state('');
  let selectedDestination: Destination | null = $state(null);
  let currentPage: number = $state(1);
  let totalPages: number = $state(1);
  let totalItems: number = $state(0);
  let selectedCountry: string = $state('');

  const countries = ['Uganda', 'Kenya', 'Tanzania', 'Rwanda', 'Democratic Republic of Congo'];

  const toggle = (destination?: Destination) => {
    if (destination) {
      selectedDestination = destination;
    } else {
      selectedDestination = null;
    }
    modalOpen = true;
  };

  const toggleDelete = (destination: Destination) => {
    selectedDestination = destination;
    deleteModalOpen = true;
  };

  const loadDestinations = async (page: number = 1, search?: string, country?: string) => {
    loading = true;
    error = '';

    try {
      let response = await destinationsService.getAll(page, 10);
      let filteredDestinations: Destination[] = [];

      if (response.success && response.data) {
        if ('data' in response.data) {
          filteredDestinations = response.data.data;
          currentPage = response.data.pagination.page;
          totalPages = response.data.pagination.totalPages;
          totalItems = response.data.pagination.total;
        } else {
          const dataArray = response.data as Destination[] | [];
          filteredDestinations = Array.isArray(dataArray) ? dataArray : [];
          currentPage = 1;
          totalPages = 1;
          totalItems = filteredDestinations.length;
        }

        // Apply search filter
        if (search && search.trim()) {
          const searchTerm = search.toLowerCase();
          filteredDestinations = filteredDestinations.filter(
            (destination) =>
              destination.name.toLowerCase().includes(searchTerm) ||
              destination.description.toLowerCase().includes(searchTerm) ||
              (destination.country && destination.country.toLowerCase().includes(searchTerm)) ||
              (destination.region && destination.region.toLowerCase().includes(searchTerm))
          );
        }

        // Apply country filter
        if (country && country !== '') {
          filteredDestinations = filteredDestinations.filter((destination) => destination.country === country);
        }

        destinations = filteredDestinations;
        if (search || country) {
          totalItems = filteredDestinations.length;
          totalPages = Math.ceil(filteredDestinations.length / 10);
          currentPage = Math.min(page, totalPages);
        }
      } else {
        error = response.error || 'Failed to load destinations';
      }
    } catch {
      error = 'An error occurred while loading destinations';
    } finally {
      loading = false;
    }
  };

  const handleSearch = () => {
    loadDestinations(1, searchQuery, selectedCountry);
  };

  const handleCountryFilter = (country: string) => {
    selectedCountry = country;
    loadDestinations(1, searchQuery, country);
  };

  const clearFilters = () => {
    selectedCountry = '';
    searchQuery = '';
    loadDestinations(1);
  };

  const handleDelete = async () => {
    if (!selectedDestination) return;

    try {
      const response = await destinationsService.delete(selectedDestination.$id);
      if (response.success) {
        await loadDestinations(currentPage, searchQuery, selectedCountry);
        deleteModalOpen = false;
      } else {
        error = response.error || 'Failed to delete destination';
      }
    } catch {
      error = 'An error occurred while deleting the destination';
    }
  };

  const handleDestinationSaved = () => {
    loadDestinations(currentPage, searchQuery, selectedCountry);
    modalOpen = false;
  };

  const handlePageChange = (page: number) => {
    loadDestinations(page, searchQuery, selectedCountry);
  };

  onMount(() => {
    loadDestinations();
  });

  const path: string = '/crud/destinations';
  const description: string = 'Manage destinations - Bowi Tours Admin Dashboard';
  const title: string = 'Bowi Tours Admin Dashboard - Destinations';
  const subtitle: string = 'Destinations Management';
</script>

<MetaTag {path} {description} {title} {subtitle} />

<main class="relative h-full w-full overflow-y-auto bg-white dark:bg-gray-800">
  <h1 class="hidden">CRUD: Destinations</h1>
  <div class="p-4">
    <Breadcrumb class="mb-5">
      <BreadcrumbItem home>Home</BreadcrumbItem>
      <BreadcrumbItem>Destinations</BreadcrumbItem>
    </Breadcrumb>
    <Heading tag="h1" class="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">All Destinations</Heading>

    {#if error}
      <Alert color="red" class="mt-4">
        {error}
      </Alert>
    {/if}

    <Toolbar embedded class="w-full py-4 text-gray-500 dark:text-gray-300">
      <Input placeholder="Search destinations..." class="me-6 w-80 border xl:w-96" bind:value={searchQuery} onkeydown={(e) => e.key === 'Enter' && handleSearch()} />
      <Button color="dark" class="me-2" onclick={handleSearch}>Search</Button>
      <Button color="gray" class="me-2" onclick={clearFilters}>Clear Filters</Button>
      <ToolbarButton color="dark" class="m-0 rounded p-1 hover:bg-gray-100 focus:ring-0 dark:hover:bg-gray-700">
        <CogSolid size="lg" />
      </ToolbarButton>
      <ToolbarButton color="dark" class="m-0 rounded p-1 hover:bg-gray-100 focus:ring-0 dark:hover:bg-gray-700">
        <TrashBinSolid size="lg" />
      </ToolbarButton>
      <ToolbarButton color="dark" class="m-0 rounded p-1 hover:bg-gray-100 focus:ring-0 dark:hover:bg-gray-700">
        <ExclamationCircleSolid size="lg" />
      </ToolbarButton>
      <ToolbarButton color="dark" class="m-0 rounded p-1 hover:bg-gray-100 focus:ring-0 dark:hover:bg-gray-700">
        <DotsVerticalOutline size="lg" />
      </ToolbarButton>
      {#snippet end()}
        <div class="space-x-2">
          <Button class="whitespace-nowrap" onclick={() => toggle()}>
            <PlusOutline size="sm" class="me-2" />
            Add new destination
          </Button>
        </div>
      {/snippet}
    </Toolbar>

    <!-- Country Filter -->
    <div class="mb-4 flex flex-wrap gap-2">
      <Button size="sm" color={selectedCountry === '' ? 'dark' : 'gray'} onclick={() => handleCountryFilter('')}>All Countries</Button>
      {#each countries as country (country)}
        <Button size="sm" color={selectedCountry === country ? 'dark' : 'gray'} onclick={() => handleCountryFilter(country)}>
          {country}
        </Button>
      {/each}
    </div>
  </div>

  {#if loading}
    <div class="flex items-center justify-center p-8">
      <Spinner size="12" />
    </div>
  {:else}
    <Table>
      <TableHead class="border-y border-gray-200 bg-gray-100 dark:border-gray-700">
        <TableHeadCell class="w-4 p-4"><Checkbox /></TableHeadCell>
        {#each ['Destination', 'Country', 'Region', 'Actions'] as title (title)}
          <TableHeadCell class="ps-4 font-normal">{title}</TableHeadCell>
        {/each}
      </TableHead>
      <TableBody>
        {#each destinations as destination (destination.id)}
          <TableBodyRow class="text-base">
            <TableBodyCell class="w-4 p-4"><Checkbox /></TableBodyCell>
            <TableBodyCell class="flex items-center space-x-6 p-4 whitespace-nowrap">
              {#if destination.image}
                <img src={getImageUrl(destination.image)} alt={destination.name} class="h-12 w-16 rounded object-cover" />
              {:else}
                <div class="flex h-12 w-16 items-center justify-center rounded bg-gray-200">
                  <span class="text-xs text-gray-500">No Image</span>
                </div>
              {/if}
              <div class="text-sm font-normal text-gray-500 dark:text-gray-300">
                <div class="text-base font-semibold text-gray-900 dark:text-white">
                  {destination.name}
                </div>
                <div class="text-sm text-gray-500 dark:text-gray-400">
                  {destination.attractions?.length || 0} attractions
                </div>
              </div>
            </TableBodyCell>
            <TableBodyCell class="p-4">{destination.country || 'Uganda'}</TableBodyCell>
            <TableBodyCell class="p-4">{destination.region || 'N/A'}</TableBodyCell>
            <TableBodyCell class="space-x-2">
              <Button size="sm" class="gap-2 px-3" onclick={() => toggle(destination)}>
                <EditOutline size="sm" /> Edit
              </Button>
              <Button color="red" size="sm" class="gap-2 px-3" onclick={() => toggleDelete(destination)}>
                <TrashBinSolid size="sm" /> Delete
              </Button>
            </TableBodyCell>
          </TableBodyRow>
        {/each}
      </TableBody>
    </Table>

    {#if destinations.length === 0 && !loading}
      <div class="p-8 text-center text-gray-500 dark:text-gray-400">No destinations found.</div>
    {/if}

    {#if totalPages > 1}
      <div class="flex items-center justify-center space-x-2 p-4">
        <Button size="sm" disabled={currentPage === 1} onclick={() => handlePageChange(currentPage - 1)}>Previous</Button>
        <span class="text-sm text-gray-600 dark:text-gray-400">
          Page {currentPage} of {totalPages} ({totalItems} total)
        </span>
        <Button size="sm" disabled={currentPage === totalPages} onclick={() => handlePageChange(currentPage + 1)}>Next</Button>
      </div>
    {/if}
  {/if}
</main>

<DestinationModal bind:open={modalOpen} bind:selectedDestination on:destinationSaved={handleDestinationSaved} />

<DeleteModal
  bind:open={deleteModalOpen}
  title="Are you sure you want to delete this destination? This action cannot be undone."
  on:confirm={handleDelete}
  on:cancel={() => (deleteModalOpen = false)}
/>
