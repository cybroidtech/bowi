<script lang="ts">
  import { onMount } from 'svelte';
  import { Badge, Button, TableBodyCell } from 'flowbite-svelte';
  import { EditOutline } from 'flowbite-svelte-icons';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import RecordList from '$lib/RecordList.svelte';
  import { useRecords } from '$lib/useRecords.svelte';
  import { toBooking } from '$lib/data';
  import { formatDate, formatUSD, titleCase } from '$lib/utils/format';
  import BookingModal from './BookingModal.svelte';

  const { state: records, load, remove } = useRecords('bookings', toBooking);

  let search = $state('');
  let status = $state('');
  let payment = $state('');
  let modalOpen = $state(false);
  let selectedBooking: any = $state(null);

  const statusColors: Record<string, any> = { confirmed: 'green', pending: 'yellow', cancelled: 'red', completed: 'blue' };
  const paymentColors: Record<string, any> = { paid: 'green', pending: 'yellow', refunded: 'blue' };

  const items = $derived(
    records.items.filter((booking: any) => {
      const contact = booking.bookingForm.contactInfo;
      const text = `${booking.reference} ${booking.bookingForm.destination} ${contact.name} ${contact.email} ${contact.phone}`.toLowerCase();
      return text.includes(search.trim().toLowerCase()) && (!status || booking.status === status) && (!payment || booking.paymentStatus === payment);
    })
  );

  const open = (booking: any = null) => {
    selectedBooking = booking;
    modalOpen = true;
  };

  const saved = () => {
    modalOpen = false;
    load();
  };

  onMount(load);
</script>

<MetaTag path="/crud/bookings" description="Manage bookings" title="Bowi Tours Admin Dashboard - Bookings" subtitle="Bookings" />

<RecordList title="Bookings" noun="booking" columns={['Booking', 'Destination', 'Dates', 'Guests', 'Status', 'Payment', 'Total']} {items} loading={records.loading} error={records.error} bind:search onadd={() => open()} ondelete={remove}>
  {#snippet filters()}
    <div class="mb-2 flex flex-wrap gap-2">
      {#each ['', 'pending', 'confirmed', 'cancelled', 'completed'] as option (option)}
        <Button size="sm" color={status === option ? 'dark' : 'alternative'} onclick={() => (status = option)}>{option ? titleCase(option) : 'All statuses'}</Button>
      {/each}
    </div>
    <div class="flex flex-wrap gap-2">
      {#each ['', 'pending', 'paid', 'refunded'] as option (option)}
        <Button size="sm" color={payment === option ? 'dark' : 'alternative'} onclick={() => (payment = option)}>{option ? titleCase(option) : 'All payments'}</Button>
      {/each}
    </div>
  {/snippet}
  {#snippet cells(booking: any)}
    <TableBodyCell class="p-4">
      <div class="font-semibold text-gray-900 dark:text-white">{booking.reference}</div>
      <div class="text-sm text-gray-500">{booking.bookingForm.contactInfo.name}</div>
      <div class="text-sm text-gray-500">{booking.bookingForm.contactInfo.email}</div>
      <div class="text-sm text-gray-500">{booking.bookingForm.contactInfo.phone}</div>
    </TableBodyCell>
    <TableBodyCell class="p-4">{titleCase(booking.bookingForm.destination)}</TableBodyCell>
    <TableBodyCell class="p-4">{formatDate(booking.bookingForm.departureDate)} – {formatDate(booking.bookingForm.returnDate)}</TableBodyCell>
    <TableBodyCell class="p-4">{booking.bookingForm.adults} adults, {booking.bookingForm.children} children</TableBodyCell>
    <TableBodyCell class="p-4"><Badge color={statusColors[booking.status] ?? 'gray'}>{titleCase(booking.status)}</Badge></TableBodyCell>
    <TableBodyCell class="p-4"><Badge color={paymentColors[booking.paymentStatus] ?? 'gray'}>{titleCase(booking.paymentStatus)}</Badge></TableBodyCell>
    <TableBodyCell class="p-4">{booking.totalPrice ? formatUSD(booking.totalPrice) : 'Not quoted'}</TableBodyCell>
  {/snippet}
  {#snippet actions(booking: any)}
    <Button size="sm" class="gap-2 px-3" onclick={() => open(booking)}><EditOutline size="sm" /> Edit</Button>
  {/snippet}
</RecordList>

<BookingModal bind:open={modalOpen} bind:selectedBooking on:bookingSaved={saved} />
