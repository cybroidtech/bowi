<script lang="ts">
  import {
    Breadcrumb,
    BreadcrumbItem,
    Button,
    Checkbox,
    Modal,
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
    Spinner,
    Badge
  } from 'flowbite-svelte';
  import { CogSolid, DotsVerticalOutline, EditOutline, ExclamationCircleSolid, TrashBinSolid, PlusOutline } from 'flowbite-svelte-icons';
  import { onMount } from 'svelte';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import { DeleteModal, getImageUrl } from '$lib';
  import { toursService } from '$lib/services/tours';
  import type { Tour } from '$lib/tour-types';
  import TourModal from './TourModal.svelte';

  let modalOpen: boolean = $state(false);
  let deleteModalOpen: boolean = $state(false);
  let tours: Tour[] = $state([]);
  let loading: boolean = $state(true);
  let error: string = $state('');
  let searchQuery: string = $state('');
  let selectedTour: Tour | null = $state(null);
  let currentPage: number = $state(1);
  let totalPages: number = $state(1);
  let totalItems: number = $state(0);
  let selectedTourType: string = $state('');

  const tourTypes = ['gorilla-trekking', 'wildlife-safari', 'chimpanzee-tracking', 'cultural-tour', 'adventure', 'luxury-safari'];

  const toggle = (tour?: Tour) => {
    if (tour) {
      selectedTour = tour;
    } else {
      selectedTour = null;
    }
    modalOpen = true;
  };

  const toggleDelete = (tour: Tour) => {
    selectedTour = tour;
    deleteModalOpen = true;
  };

  const loadTours = async (page: number = 1, search?: string, tourType?: string) => {
    loading = true;
    error = '';

    try {
      let response = await toursService.getAll(page, 10);
      let filteredTours: Tour[] = [];

      if (response.success && response.data) {
        if ('data' in response.data) {
          filteredTours = response.data.data;
          currentPage = response.data.pagination.page;
          totalPages = response.data.pagination.totalPages;
          totalItems = response.data.pagination.total;
        } else {
          filteredTours = response.data as Tour[];
          currentPage = 1;
          totalPages = 1;
          totalItems = filteredTours.length;
        }

        // Apply search filter
        if (search && search.trim()) {
          const searchTerm = search.toLowerCase();
          filteredTours = filteredTours.filter(
            (tour) => tour.title.toLowerCase().includes(searchTerm) || tour.description.toLowerCase().includes(searchTerm) || tour.tourType.toLowerCase().includes(searchTerm)
          );
        }

        // Apply tour type filter
        if (tourType && tourType !== '') {
          filteredTours = filteredTours.filter((tour) => tour.tourType === tourType);
        }

        tours = filteredTours;
        if (search || tourType) {
          totalItems = filteredTours.length;
          totalPages = Math.ceil(filteredTours.length / 10);
          currentPage = Math.min(page, totalPages);
        }
      } else {
        error = response.error || 'Failed to load tours';
      }
    } catch {
      error = 'An error occurred while loading tours';
    } finally {
      loading = false;
    }
  };

  const handleSearch = () => {
    loadTours(1, searchQuery, selectedTourType);
  };

  const handleTourTypeFilter = (tourType: string) => {
    selectedTourType = tourType;
    loadTours(1, searchQuery, tourType);
  };

  const clearFilters = () => {
    selectedTourType = '';
    searchQuery = '';
    loadTours(1);
  };

  const handleDelete = async () => {
    if (!selectedTour) return;

    try {
      const response = await toursService.delete(selectedTour.$id);
      if (response.success) {
        await loadTours(currentPage, searchQuery, selectedTourType);
        deleteModalOpen = false;
      } else {
        error = response.error || 'Failed to delete tour';
      }
    } catch {
      error = 'An error occurred while deleting the tour';
    }
  };

  const handleTourSaved = () => {
    loadTours(currentPage, searchQuery, selectedTourType);
    modalOpen = false;
  };

  const handlePageChange = (page: number) => {
    loadTours(page, searchQuery, selectedTourType);
  };

  const getBadgeColor = (type: Tour['tourType']) => {
    switch (type) {
      case 'gorilla-trekking':
        return 'purple';
      case 'wildlife-safari':
        return 'green';
      case 'chimpanzee-tracking':
        return 'blue';
      case 'cultural-tour':
        return 'yellow';
      case 'adventure':
        return 'red';
      case 'luxury-safari':
        return 'amber';
      default:
        return 'gray';
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX'
    }).format(price);
  };

  onMount(() => {
    loadTours();
  });

  const path: string = '/crud/tours';
  const description: string = 'Manage tours - Bowi Tours Admin Dashboard';
  const title: string = 'Bowi Tours Admin Dashboard - Tours';
  const subtitle: string = 'Tours Management';
</script>

<MetaTag {path} {description} {title} {subtitle} />

<main class="relative h-full w-full overflow-y-auto bg-white dark:bg-gray-800">
  <h1 class="hidden">CRUD: Tours</h1>
  <div class="p-4">
    <Breadcrumb class="mb-5">
      <BreadcrumbItem home>Home</BreadcrumbItem>
      <BreadcrumbItem>Tours</BreadcrumbItem>
    </Breadcrumb>
    <Heading tag="h1" class="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">All Tours</Heading>

    {#if error}
      <Alert color="red" class="mt-4">
        {error}
      </Alert>
    {/if}

    <Toolbar embedded class="w-full py-4 text-gray-500 dark:text-gray-300">
      <Input placeholder="Search tours..." class="me-6 w-80 border xl:w-96" bind:value={searchQuery} onkeydown={(e) => e.key === 'Enter' && handleSearch()} />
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
            Add new tour
          </Button>
        </div>
      {/snippet}
    </Toolbar>

    <!-- Tour Type Filter -->
    <div class="mb-4 flex flex-wrap gap-2">
      <Button size="sm" color={selectedTourType === '' ? 'dark' : 'gray'} onclick={() => handleTourTypeFilter('')}>All Types</Button>
      {#each tourTypes as tourType}
        <Button size="sm" color={selectedTourType === tourType ? 'dark' : 'gray'} onclick={() => handleTourTypeFilter(tourType)}>
          {tourType.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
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
        {#each ['Tour', 'Type', 'Price', 'Duration', 'Spots', 'Rating', 'Actions'] as title}
          <TableHeadCell class="ps-4 font-normal">{title}</TableHeadCell>
        {/each}
      </TableHead>
      <TableBody>
        {#each tours as tour}
          <TableBodyRow class="text-base">
            <TableBodyCell class="w-4 p-4"><Checkbox /></TableBodyCell>
            <TableBodyCell class="flex items-center space-x-6 p-4 whitespace-nowrap">
              {#if tour.image}
                <img src={getImageUrl(tour.image)} alt={tour.title} class="h-12 w-16 rounded object-cover" />
              {:else}
                <div class="flex h-12 w-16 items-center justify-center rounded bg-gray-200">
                  <span class="text-xs text-gray-500">No Image</span>
                </div>
              {/if}
              <div class="text-sm font-normal text-gray-500 dark:text-gray-300">
                <div class="text-base font-semibold text-gray-900 dark:text-white">
                  {tour.title}
                </div>
                <div class="text-sm font-normal text-gray-500 dark:text-gray-300">
                  {tour.destinations.length} destinations
                </div>
                {#if tour.badge}
                  <Badge color="blue" class="mt-1">
                    {tour.badge.text}
                  </Badge>
                {/if}
              </div>
            </TableBodyCell>
            <TableBodyCell class="p-4">
              <Badge color={getBadgeColor(tour.tourType)}>
                {tour.tourType.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
              </Badge>
            </TableBodyCell>
            <TableBodyCell class="p-4">{formatPrice(tour.price)}</TableBodyCell>
            <TableBodyCell class="p-4">{tour.duration} days</TableBodyCell>
            <TableBodyCell class="p-4">
              {tour.currentSpots}/{tour.maxSpots} spots
              {#if tour.currentSpots === 0}
                <Badge color="red" class="ml-2">Full</Badge>
              {:else if tour.currentSpots < 5}
                <Badge color="yellow" class="ml-2">Limited</Badge>
              {/if}
            </TableBodyCell>
            <TableBodyCell class="p-4">{tour.rating}/5 ({tour.reviewCount} reviews)</TableBodyCell>
            <TableBodyCell class="space-x-2">
              <Button size="sm" class="gap-2 px-3" onclick={() => toggle(tour)}>
                <EditOutline size="sm" /> Edit
              </Button>
              <Button color="red" size="sm" class="gap-2 px-3" onclick={() => toggleDelete(tour)}>
                <TrashBinSolid size="sm" /> Delete
              </Button>
            </TableBodyCell>
          </TableBodyRow>
        {/each}
      </TableBody>
    </Table>

    {#if tours.length === 0 && !loading}
      <div class="p-8 text-center text-gray-500 dark:text-gray-400">No tours found.</div>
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

<TourModal bind:open={modalOpen} bind:selectedTour on:tourSaved={handleTourSaved} />

<DeleteModal bind:open={deleteModalOpen} title="Are you sure you want to delete this tour? This action cannot be undone." on:confirm={handleDelete} on:cancel={() => (deleteModalOpen = false)} />
