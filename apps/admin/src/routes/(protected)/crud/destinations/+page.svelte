<script lang="ts">
  import { onMount } from 'svelte';
  import { Button, TableBodyCell } from 'flowbite-svelte';
  import { EditOutline } from 'flowbite-svelte-icons';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import RecordList from '$lib/RecordList.svelte';
  import { useRecords } from '$lib/useRecords.svelte';
  import { toDestination } from '$lib/data';
  import { getImageUrl } from '$lib';
  import DestinationModal from './DestinationModal.svelte';

  const { state: records, load, remove } = useRecords('destinations', toDestination);
  const countries = ['Uganda', 'Kenya', 'Tanzania', 'Rwanda', 'Democratic Republic of Congo'];

  let search = $state('');
  let country = $state('');
  let modalOpen = $state(false);
  let selectedDestination: any = $state(null);

  const items = $derived(
    records.items.filter(
      (item: any) => `${item.name} ${item.description} ${item.region} ${item.country}`.toLowerCase().includes(search.trim().toLowerCase()) && (!country || (item.country || 'Uganda') === country)
    )
  );

  const open = (destination: any = null) => {
    selectedDestination = destination;
    modalOpen = true;
  };

  const saved = () => {
    modalOpen = false;
    load();
  };

  onMount(load);
</script>

<MetaTag path="/crud/destinations" description="Manage destinations" title="Bowi Tours Admin Dashboard - Destinations" subtitle="Destinations" />

<RecordList title="Destinations" noun="destination" columns={['Destination', 'Country', 'Region']} {items} loading={records.loading} error={records.error} bind:search onadd={() => open()} ondelete={remove}>
  {#snippet filters()}
    <div class="flex flex-wrap gap-2">
      {#each ['', ...countries] as option (option)}
        <Button size="sm" color={country === option ? 'dark' : 'alternative'} onclick={() => (country = option)}>{option || 'All countries'}</Button>
      {/each}
    </div>
  {/snippet}
  {#snippet cells(destination: any)}
    <TableBodyCell class="p-4">
      <div class="flex items-center gap-4">
        {#if destination.image}
          <img src={getImageUrl(destination.image)} alt={destination.name} class="h-12 w-16 rounded object-cover" />
        {/if}
        <div>
          <div class="font-semibold text-gray-900 dark:text-white">{destination.name}</div>
          <div class="text-sm text-gray-500">{destination.attractions.length} attractions</div>
        </div>
      </div>
    </TableBodyCell>
    <TableBodyCell class="p-4">{destination.country || 'Uganda'}</TableBodyCell>
    <TableBodyCell class="p-4">{destination.region || '—'}</TableBodyCell>
  {/snippet}
  {#snippet actions(destination: any)}
    <Button size="sm" class="gap-2 px-3" onclick={() => open(destination)}><EditOutline size="sm" /> Edit</Button>
  {/snippet}
</RecordList>

<DestinationModal bind:open={modalOpen} bind:selectedDestination on:destinationSaved={saved} />
