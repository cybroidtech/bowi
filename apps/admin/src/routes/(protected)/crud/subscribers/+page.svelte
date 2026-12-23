<script lang="ts">
  import { onMount } from 'svelte';
  import { Button, TableBodyCell } from 'flowbite-svelte';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import RecordList from '$lib/RecordList.svelte';
  import { useRecords } from '$lib/useRecords.svelte';
  import { toRecord } from '$lib/data';
  import { formatDate } from '$lib/utils/format';

  const { state: records, load, remove } = useRecords('newsletter', toRecord);

  let search = $state('');
  const items = $derived(records.items.filter((item: any) => item.email.toLowerCase().includes(search.trim().toLowerCase())));

  const exportCsv = () => {
    // A leading =, +, - or @ would run as a formula in a spreadsheet.
    const cell = (value: string) => `"${value.replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const csv = ['email,subscribed', ...items.map((item: any) => `${cell(item.email)},${cell(item.subscribedAt || item.createdAt)}`)].join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = 'bowi-subscribers.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  onMount(load);
</script>

<MetaTag path="/crud/subscribers" description="Newsletter subscribers" title="Bowi Tours Admin Dashboard - Subscribers" subtitle="Subscribers" />

<RecordList title="Subscribers" noun="subscriber" columns={['Email', 'Subscribed']} {items} loading={records.loading} error={records.error} bind:search ondelete={remove}>
  {#snippet toolbar()}
    <Button color="alternative" onclick={exportCsv} disabled={items.length === 0}>Export CSV</Button>
  {/snippet}
  {#snippet cells(item: any)}
    <TableBodyCell class="p-4">{item.email}</TableBodyCell>
    <TableBodyCell class="p-4">{formatDate(item.subscribedAt || item.createdAt)}</TableBodyCell>
  {/snippet}
</RecordList>
