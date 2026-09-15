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
    Spinner,
    Badge
  } from 'flowbite-svelte';
  import { CogSolid, DotsVerticalOutline, EditOutline, ExclamationCircleSolid, TrashBinSolid, PlusOutline, StarSolid } from 'flowbite-svelte-icons';

  import { onMount } from 'svelte';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import { DeleteModal } from '$lib';
  import { testimonialsService } from '$lib/services/testimonials';
  import type { Testimonial } from '$lib/tour-types';
  import TestimonialModal from './TestimonialModal.svelte';

  let modalOpen: boolean = $state(false);
  let deleteModalOpen: boolean = $state(false);
  let testimonials: Testimonial[] = $state([]);
  let loading: boolean = $state(true);
  let error: string = $state('');
  let searchQuery: string = $state('');
  let selectedTestimonial: Testimonial | null = $state(null);
  let currentPage: number = $state(1);
  let totalPages: number = $state(1);
  let totalItems: number = $state(0);
  let selectedRating: number = $state(0);

  const ratings = [1, 2, 3, 4, 5];

  const toggle = (testimonial?: Testimonial) => {
    if (testimonial) {
      selectedTestimonial = testimonial;
    } else {
      selectedTestimonial = null;
    }
    modalOpen = true;
  };

  const toggleDelete = (testimonial: Testimonial) => {
    selectedTestimonial = testimonial;
    deleteModalOpen = true;
  };

  const loadTestimonials = async (page: number = 1, search?: string, rating?: number) => {
    loading = true;
    error = '';

    try {
      let response;
      if (search) {
        response = await testimonialsService.search(search, page, 10);
      } else if (rating) {
        response = await testimonialsService.getByRating(rating);
        // Handle single array response for filtering
        if (response.success && response.data) {
          testimonials = response.data;
          currentPage = 1;
          totalPages = 1;
          totalItems = response.data.length;
          loading = false;
          return;
        }
      } else {
        response = await testimonialsService.getAll(page, 10);
      }

      if (response.success && response.data) {
        testimonials = response.data.data;
        currentPage = response.data.pagination.page;
        totalPages = response.data.pagination.totalPages;
        totalItems = response.data.pagination.total;
      } else {
        error = response.error || 'Failed to load testimonials';
      }
    } catch (err) {
      error = 'An error occurred while loading testimonials';
    } finally {
      loading = false;
    }
  };

  const handleSearch = () => {
    loadTestimonials(1);
  };

  const handleRatingFilter = (rating: number) => {
    selectedRating = rating;
    loadTestimonials(1);
  };

  const clearFilters = () => {
    selectedRating = 0;
    searchQuery = '';
    loadTestimonials(1);
  };

  const handleDelete = async () => {
    if (!selectedTestimonial) return;

    try {
      const response = await testimonialsService.delete(selectedTestimonial.id);
      if (response.success) {
        await loadTestimonials(currentPage);
        deleteModalOpen = false;
      } else {
        error = response.error || 'Failed to delete testimonial';
      }
    } catch {
      error = 'An error occurred while deleting the testimonial';
    }
  };

  const handleTestimonialSaved = () => {
    loadTestimonials(currentPage);
    modalOpen = false;
  };

  const handlePageChange = (page: number) => {
    loadTestimonials(page);
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'green';
    if (rating >= 3) return 'yellow';
    return 'red';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push({
        filled: i < rating,
        index: i
      });
    }
    return stars;
  };

  onMount(() => {
    loadTestimonials();
  });

  const path: string = '/crud/testimonials';
  const description: string = 'Manage testimonials - Bowi Tours Admin Dashboard';
  const title: string = 'Bowi Tours Admin Dashboard - Testimonials';
  const subtitle: string = 'Testimonials Management';
</script>

<MetaTag {path} {description} {title} {subtitle} />

<main class="relative h-full w-full overflow-y-auto bg-white dark:bg-gray-800">
  <h1 class="hidden">CRUD: Testimonials</h1>
  <div class="p-4">
    <Breadcrumb class="mb-5">
      <BreadcrumbItem home>Home</BreadcrumbItem>
      <BreadcrumbItem>Testimonials</BreadcrumbItem>
    </Breadcrumb>
    <Heading tag="h1" class="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">All Testimonials</Heading>

    {#if error}
      <Alert color="red" class="mt-4">
        {error}
      </Alert>
    {/if}

    <Toolbar embedded class="w-full py-4 text-gray-500 dark:text-gray-300">
      <Input placeholder="Search testimonials..." class="me-6 w-80 border xl:w-96" bind:value={searchQuery} on:keydown={(e) => e.key === 'Enter' && handleSearch()} />
      <Button color="dark" class="me-2" on:click={handleSearch}>Search</Button>
      <Button color="gray" class="me-2" on:click={clearFilters}>Clear Filters</Button>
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
            Add new testimonial
          </Button>
        </div>
      {/snippet}
    </Toolbar>

    <!-- Rating Filter -->
    <div class="mb-4 flex flex-wrap gap-2">
      <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Rating:</span>
      <Button size="sm" color={selectedRating === 0 ? 'dark' : 'gray'} on:click={() => handleRatingFilter(0)}>All Ratings</Button>
      {#each ratings as rating}
        <Button size="sm" color={selectedRating === rating ? 'dark' : 'gray'} on:click={() => handleRatingFilter(rating)}>
          {rating} Star{rating !== 1 ? 's' : ''}
        </Button>
      {/each}
    </div>
  </div>

  {#if loading}
    <div class="flex items-center justify-center p-8">
      <Spinner size="lg" />
    </div>
  {:else}
    <Table>
      <TableHead class="border-y border-gray-200 bg-gray-100 dark:border-gray-700">
        <TableHeadCell class="w-4 p-4"><Checkbox /></TableHeadCell>
        {#each ['Customer', 'Rating', 'Content', 'Related To', 'Created', 'Actions'] as title}
          <TableHeadCell class="ps-4 font-normal">{title}</TableHeadCell>
        {/each}
      </TableHead>
      <TableBody>
        {#each testimonials as testimonial}
          <TableBodyRow class="text-base">
            <TableBodyCell class="w-4 p-4"><Checkbox /></TableBodyCell>
            <TableBodyCell class="flex items-center space-x-6 p-4 whitespace-nowrap">
              <div class="text-sm font-normal text-gray-500 dark:text-gray-300">
                <div class="text-base font-semibold text-gray-900 dark:text-white">
                  {testimonial.name}
                </div>
                <div class="text-sm font-normal text-gray-500 dark:text-gray-300">
                  {testimonial.role}
                </div>
              </div>
            </TableBodyCell>
            <TableBodyCell class="p-4">
              <div class="flex items-center space-x-1">
                {#each renderStars(testimonial.rating) as star}
                  <StarSolid size="sm" class={star.filled ? 'text-yellow-400' : 'text-gray-300'} />
                {/each}
                <span class="ml-2 text-sm text-gray-600 dark:text-gray-400">
                  ({testimonial.rating}/5)
                </span>
              </div>
            </TableBodyCell>
            <TableBodyCell class="max-w-sm truncate overflow-hidden p-4 text-base font-normal text-gray-500 xl:max-w-xs dark:text-gray-300">
              {testimonial.content}
            </TableBodyCell>
            <TableBodyCell class="p-4">
              {#if testimonial.tourId}
                <Badge color="blue">Tour #{testimonial.tourId.slice(0, 8)}</Badge>
              {:else if testimonial.destinationId}
                <Badge color="green">Destination #{testimonial.destinationId.slice(0, 8)}</Badge>
              {:else}
                <span class="text-sm text-gray-500">General</span>
              {/if}
            </TableBodyCell>
            <TableBodyCell class="p-4">{formatDate(testimonial.createdAt)}</TableBodyCell>
            <TableBodyCell class="space-x-2">
              <Button size="sm" class="gap-2 px-3" onclick={() => toggle(testimonial)}>
                <EditOutline size="sm" /> Edit
              </Button>
              <Button color="red" size="sm" class="gap-2 px-3" on:click={() => toggleDelete(testimonial)}>
                <TrashBinSolid size="sm" /> Delete
              </Button>
            </TableBodyCell>
          </TableBodyRow>
        {/each}
      </TableBody>
    </Table>

    {#if testimonials.length === 0 && !loading}
      <div class="p-8 text-center text-gray-500 dark:text-gray-400">No testimonials found.</div>
    {/if}

    {#if totalPages > 1}
      <div class="flex items-center justify-center space-x-2 p-4">
        <Button size="sm" disabled={currentPage === 1} on:click={() => handlePageChange(currentPage - 1)}>Previous</Button>
        <span class="text-sm text-gray-600 dark:text-gray-400">
          Page {currentPage} of {totalPages} ({totalItems} total)
        </span>
        <Button size="sm" disabled={currentPage === totalPages} on:click={() => handlePageChange(currentPage + 1)}>Next</Button>
      </div>
    {/if}
  {/if}
</main>

<TestimonialModal bind:open={modalOpen} bind:selectedTestimonial on:testimonialSaved={handleTestimonialSaved} />

<DeleteModal
  bind:open={deleteModalOpen}
  title="Are you sure you want to delete this testimonial? This action cannot be undone?"
  on:confirm={handleDelete}
  on:cancel={() => (deleteModalOpen = false)}
/>
