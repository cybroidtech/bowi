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
  import { CogSolid, DotsVerticalOutline, EditOutline, ExclamationCircleSolid, TrashBinSolid, PlusOutline } from 'flowbite-svelte-icons';
  import { onMount } from 'svelte';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import { DeleteModal } from '$lib';
  import { bookingsService } from '$lib/services/bookings';
  import type { Booking } from '$lib/tour-types';
  import BookingModal from './BookingModal.svelte';

  let modalOpen: boolean = $state(false);
  let deleteModalOpen: boolean = $state(false);
  let bookings: Booking[] = $state([]);
  let loading: boolean = $state(true);
  let error: string = $state('');
  let searchQuery: string = $state('');
  let selectedBooking: Booking | null = $state(null);
  let currentPage: number = $state(1);
  let totalPages: number = $state(1);
  let totalItems: number = $state(0);
  let selectedStatus: string = $state('');
  let selectedPaymentStatus: string = $state('');

  const statuses = ['pending', 'confirmed', 'cancelled', 'completed'];
  const paymentStatuses = ['pending', 'paid', 'refunded'];

  const toggle = (booking?: Booking) => {
    if (booking) {
      selectedBooking = booking;
    } else {
      selectedBooking = null;
    }
    modalOpen = true;
  };

  const toggleDelete = (booking: Booking) => {
    selectedBooking = booking;
    deleteModalOpen = true;
  };

  const loadBookings = async (page: number = 1, search?: string, status?: string, paymentStatus?: string) => {
    loading = true;
    error = '';

    try {
      let response;

      // Apply filters
      let filteredBookings = bookings;

      if (search && search.trim()) {
        // Search in booking reference, customer name, destination
        const searchTerm = search.toLowerCase();
        filteredBookings = bookings.filter(
          (booking) =>
            booking.reference.toLowerCase().includes(searchTerm) ||
            booking.bookingForm.contactInfo.name.toLowerCase().includes(searchTerm) ||
            booking.bookingForm.destination.toLowerCase().includes(searchTerm)
        );
      }

      if (status && status !== '') {
        filteredBookings = filteredBookings.filter((booking) => booking.status === status);
      }

      if (paymentStatus && paymentStatus !== '') {
        filteredBookings = filteredBookings.filter((booking) => booking.paymentStatus === paymentStatus);
      }

      // If no filters applied, get fresh data from server
      if (!search && !status && !paymentStatus) {
        response = await bookingsService.getAll(page, 10);

        if (response.success && response.data) {
          if ('data' in response.data) {
            bookings = response.data.data;
            currentPage = response.data.pagination.page;
            totalPages = response.data.pagination.totalPages;
            totalItems = response.data.pagination.total;
          } else {
            const dataArray = response.data as Booking[] | [];
            bookings = Array.isArray(dataArray) ? dataArray : [];
            currentPage = 1;
            totalPages = 1;
            totalItems = bookings.length;
          }
        } else {
          error = response.error || 'Failed to load bookings';
        }
      } else {
        // Use filtered data
        bookings = filteredBookings;
        totalItems = filteredBookings.length;
        totalPages = Math.ceil(filteredBookings.length / 10);
        currentPage = Math.min(page, totalPages);
      }
    } catch {
      error = 'An error occurred while loading bookings';
    } finally {
      loading = false;
    }
  };

  const handleSearch = () => {
    loadBookings(1, searchQuery, selectedStatus, selectedPaymentStatus);
  };

  const handleStatusFilter = (status: string) => {
    selectedStatus = status;
    loadBookings(1, searchQuery, status, selectedPaymentStatus);
  };

  const handlePaymentStatusFilter = (paymentStatus: string) => {
    selectedPaymentStatus = paymentStatus;
    loadBookings(1, searchQuery, selectedStatus, paymentStatus);
  };

  const clearFilters = () => {
    selectedStatus = '';
    selectedPaymentStatus = '';
    searchQuery = '';
    // Reload original data
    loadBookings(1);
  };

  const handleDelete = async () => {
    if (!selectedBooking) return;

    try {
      const response = await bookingsService.delete(selectedBooking.id);
      if (response.success) {
        await loadBookings(currentPage, searchQuery, selectedStatus, selectedPaymentStatus);
        deleteModalOpen = false;
      } else {
        error = response.error || 'Failed to delete booking';
      }
    } catch {
      error = 'An error occurred while deleting the booking';
    }
  };

  const handleBookingSaved = () => {
    loadBookings(currentPage, searchQuery, selectedStatus, selectedPaymentStatus);
    modalOpen = false;
  };

  const handlePageChange = (page: number) => {
    loadBookings(page, searchQuery, selectedStatus, selectedPaymentStatus);
  };

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'confirmed':
        return 'green';
      case 'pending':
        return 'yellow';
      case 'cancelled':
        return 'red';
      case 'completed':
        return 'blue';
      default:
        return 'gray';
    }
  };

  const getPaymentStatusColor = (paymentStatus: Booking['paymentStatus']) => {
    switch (paymentStatus) {
      case 'paid':
        return 'green';
      case 'pending':
        return 'yellow';
      case 'refunded':
        return 'blue';
      default:
        return 'gray';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX'
    }).format(price);
  };

  onMount(() => {
    loadBookings();
  });

  const path: string = '/crud/bookings';
  const description: string = 'Manage bookings - Bowi Tours Admin Dashboard';
  const title: string = 'Bowi Tours Admin Dashboard - Bookings';
  const subtitle: string = 'Bookings Management';
</script>

<MetaTag {path} {description} {title} {subtitle} />

<main class="relative h-full w-full overflow-y-auto bg-white dark:bg-gray-800">
  <h1 class="hidden">CRUD: Bookings</h1>
  <div class="p-4">
    <Breadcrumb class="mb-5">
      <BreadcrumbItem home>Home</BreadcrumbItem>
      <BreadcrumbItem href="/crud/bookings">Tours & Travel</BreadcrumbItem>
      <BreadcrumbItem>Bookings</BreadcrumbItem>
    </Breadcrumb>
    <Heading tag="h1" class="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">All Bookings</Heading>

    {#if error}
      <Alert color="red" class="mt-4">
        {error}
      </Alert>
    {/if}

    <Toolbar embedded class="w-full py-4 text-gray-500 dark:text-gray-300">
      <Input placeholder="Search bookings..." class="me-6 w-80 border xl:w-96" bind:value={searchQuery} onkeydown={(e) => e.key === 'Enter' && handleSearch()} />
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
            Add new booking
          </Button>
        </div>
      {/snippet}
    </Toolbar>

    <!-- Status Filter -->
    <div class="mb-4 flex flex-wrap gap-2">
      <Button size="sm" color={selectedStatus === '' ? 'dark' : 'gray'} onclick={() => handleStatusFilter('')}>All Statuses</Button>
      {#each statuses as statusOption (statusOption)}
        <Button size="sm" color={selectedStatus === statusOption ? 'dark' : 'gray'} onclick={() => handleStatusFilter(statusOption)}>
          {statusOption.charAt(0).toUpperCase() + statusOption.slice(1)}
        </Button>
      {/each}
    </div>

    <!-- Payment Status Filter -->
    <div class="mb-4 flex flex-wrap gap-2">
      <Button size="sm" color={selectedPaymentStatus === '' ? 'dark' : 'gray'} onclick={() => handlePaymentStatusFilter('')}>All Payment Statuses</Button>
      {#each paymentStatuses as paymentOption (paymentOption)}
        <Button size="sm" color={selectedPaymentStatus === paymentOption ? 'dark' : 'gray'} onclick={() => handlePaymentStatusFilter(paymentOption)}>
          {paymentOption.charAt(0).toUpperCase() + paymentOption.slice(1)}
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
        {#each ['Booking', 'Destination', 'Dates', 'Guests', 'Status', 'Payment', 'Total', 'Actions'] as title (title)}
          <TableHeadCell class="ps-4 font-normal">{title}</TableHeadCell>
        {/each}
      </TableHead>
      <TableBody>
        {#each bookings as booking (booking.id)}
          <TableBodyRow class="text-base">
            <TableBodyCell class="w-4 p-4"><Checkbox /></TableBodyCell>
            <TableBodyCell class="flex items-center space-x-6 p-4 whitespace-nowrap">
              <div class="text-sm font-normal text-gray-500 dark:text-gray-300">
                <div class="text-base font-semibold text-gray-900 dark:text-white">
                  {booking.reference || booking.id}
                </div>
                <div class="text-sm font-normal text-gray-500 dark:text-gray-300">
                  {booking.bookingForm.contactInfo.name}
                </div>
              </div>
            </TableBodyCell>
            <TableBodyCell class="p-4">{booking.bookingForm.destination}</TableBodyCell>
            <TableBodyCell class="p-4">
              {formatDate(booking.bookingForm.departureDate)} - {formatDate(booking.bookingForm.returnDate)}
            </TableBodyCell>
            <TableBodyCell class="p-4">
              {booking.bookingForm.adults} adults, {booking.bookingForm.children} children
            </TableBodyCell>
            <TableBodyCell class="p-4">
              <Badge color={getStatusColor(booking.status)}>
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </Badge>
            </TableBodyCell>
            <TableBodyCell class="p-4">
              <Badge color={getPaymentStatusColor(booking.paymentStatus)}>
                {booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}
              </Badge>
            </TableBodyCell>
            <TableBodyCell class="p-4">{formatPrice(booking.totalPrice)}</TableBodyCell>
            <TableBodyCell class="space-x-2">
              <Button size="sm" class="gap-2 px-3" onclick={() => toggle(booking)}>
                <EditOutline size="sm" /> Edit
              </Button>
              <Button color="red" size="sm" class="gap-2 px-3" onclick={() => toggleDelete(booking)}>
                <TrashBinSolid size="sm" /> Delete
              </Button>
            </TableBodyCell>
          </TableBodyRow>
        {/each}
      </TableBody>
    </Table>

    {#if bookings.length === 0 && !loading}
      <div class="p-8 text-center text-gray-500 dark:text-gray-400">No bookings found.</div>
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

<BookingModal bind:open={modalOpen} bind:selectedBooking on:bookingSaved={handleBookingSaved} />

<DeleteModal bind:open={deleteModalOpen} title="Are you sure you want to delete this booking? This action cannot be undone." on:confirm={handleDelete} on:cancel={() => (deleteModalOpen = false)} />
