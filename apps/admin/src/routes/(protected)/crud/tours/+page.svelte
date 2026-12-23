<script lang="ts">
  import { onMount } from 'svelte';
  import { Badge, Button, TableBodyCell } from 'flowbite-svelte';
  import { EditOutline } from 'flowbite-svelte-icons';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import RecordList from '$lib/RecordList.svelte';
  import { useRecords } from '$lib/useRecords.svelte';
  import { toTour } from '$lib/data';
  import { getImageUrl } from '$lib';
  import { formatUSD, titleCase } from '$lib/utils/format';
  import TourModal from './TourModal.svelte';

  const { state: records, load, remove } = useRecords('tours', toTour);
  const tourTypes = ['gorilla-trekking', 'wildlife-safari', 'chimpanzee-tracking', 'cultural-tour', 'adventure', 'luxury-safari'];

  let search = $state('');
  let type = $state('');
  let modalOpen = $state(false);
  let selectedTour: any = $state(null);

  const items = $derived(
    records.items.filter((tour: any) => `${tour.title} ${tour.description} ${tour.tourType}`.toLowerCase().includes(search.trim().toLowerCase()) && (!type || tour.tourType === type))
  );

  const open = (tour: any = null) => {
    selectedTour = tour;
    modalOpen = true;
  };

  const saved = () => {
    modalOpen = false;
    load();
  };

  onMount(load);
</script>

<MetaTag path="/crud/tours" description="Manage tours" title="Bowi Tours Admin Dashboard - Tours" subtitle="Tours" />

<RecordList title="Tours" noun="tour" columns={['Tour', 'Type', 'Price', 'Duration', 'Spots', 'Rating']} {items} loading={records.loading} error={records.error} bind:search onadd={() => open()} ondelete={remove}>
  {#snippet filters()}
    <div class="flex flex-wrap gap-2">
      {#each ['', ...tourTypes] as option (option)}
        <Button size="sm" color={type === option ? 'dark' : 'alternative'} onclick={() => (type = option)}>{option ? titleCase(option) : 'All types'}</Button>
      {/each}
    </div>
  {/snippet}
  {#snippet cells(tour: any)}
    <TableBodyCell class="p-4">
      <div class="flex items-center gap-4">
        {#if tour.image}
          <img src={getImageUrl(tour.image)} alt={tour.title} class="h-12 w-16 rounded object-cover" />
        {/if}
        <div>
          <div class="font-semibold text-gray-900 dark:text-white">{tour.title}</div>
          <div class="text-sm text-gray-500">{tour.destinations.map(titleCase).join(', ')}</div>
          {#if tour.badge?.text}<Badge color="blue" class="mt-1">{tour.badge.text}</Badge>{/if}
        </div>
      </div>
    </TableBodyCell>
    <TableBodyCell class="p-4">{titleCase(tour.tourType)}</TableBodyCell>
    <TableBodyCell class="p-4">{formatUSD(tour.price)}</TableBodyCell>
    <TableBodyCell class="p-4">{tour.duration} days</TableBodyCell>
    <TableBodyCell class="p-4">
      {tour.currentSpots ?? 0}/{tour.maxSpots ?? 0}
      {#if tour.currentSpots === 0}<Badge color="red" class="ml-2">Full</Badge>{/if}
    </TableBodyCell>
    <TableBodyCell class="p-4">{tour.rating ?? 0}/5 ({tour.reviewCount ?? 0})</TableBodyCell>
  {/snippet}
  {#snippet actions(tour: any)}
    <Button size="sm" class="gap-2 px-3" onclick={() => open(tour)}><EditOutline size="sm" /> Edit</Button>
  {/snippet}
</RecordList>

<TourModal bind:open={modalOpen} bind:selectedTour on:tourSaved={saved} />
