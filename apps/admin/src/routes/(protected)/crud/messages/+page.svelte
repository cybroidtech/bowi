<script lang="ts">
  import { onMount } from 'svelte';
  import { Badge, Button, Modal, TableBodyCell } from 'flowbite-svelte';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import RecordList from '$lib/RecordList.svelte';
  import { useRecords } from '$lib/useRecords.svelte';
  import { toRecord, updateDocument } from '$lib/data';
  import { formatDate, titleCase } from '$lib/utils/format';

  const { state: records, load, remove } = useRecords('contacts', toRecord);
  const colors: Record<string, any> = { new: 'yellow', read: 'gray', replied: 'green' };

  let search = $state('');
  let status = $state('');
  let modalOpen = $state(false);
  let message: any = $state(null);

  const items = $derived(
    records.items.filter((item: any) => `${item.name} ${item.email} ${item.phone} ${item.subject} ${item.message}`.toLowerCase().includes(search.trim().toLowerCase()) && (!status || (item.status || 'new') === status))
  );

  const setStatus = async (item: any, next: string) => {
    try {
      await updateDocument('contacts', item.$id, { status: next, updatedAt: new Date().toISOString() });
      item.status = next;
    } catch (error) {
      records.error = error instanceof Error ? error.message : 'Failed to update the message';
    }
  };

  const view = (item: any) => {
    message = item;
    modalOpen = true;
    if ((item.status || 'new') === 'new') setStatus(item, 'read');
  };

  // Addresses come from the public form, so encode them: a crafted value must not
  // add extra recipients or a body to the draft.
  const replyLink = (item: any) => `mailto:${encodeURIComponent(item.email || '').replace('%40', '@')}?subject=${encodeURIComponent(`Re: ${item.subject || 'your enquiry'}`)}`;

  onMount(load);
</script>

<MetaTag path="/crud/messages" description="Contact messages" title="Bowi Tours Admin Dashboard - Messages" subtitle="Messages" />

<RecordList title="Messages" noun="message" columns={['From', 'Subject', 'Received', 'Status']} {items} loading={records.loading} error={records.error} bind:search ondelete={remove}>
  {#snippet filters()}
    <div class="flex flex-wrap gap-2">
      {#each ['', 'new', 'read', 'replied'] as option (option)}
        <Button size="sm" color={status === option ? 'dark' : 'alternative'} onclick={() => (status = option)}>{option ? titleCase(option) : 'All messages'}</Button>
      {/each}
    </div>
  {/snippet}
  {#snippet cells(item: any)}
    <TableBodyCell class="p-4">
      <div class="font-semibold text-gray-900 dark:text-white">{item.name}</div>
      <div class="text-sm text-gray-500">{item.email}</div>
    </TableBodyCell>
    <TableBodyCell class="max-w-xs truncate p-4">{item.subject || '—'}</TableBodyCell>
    <TableBodyCell class="p-4">{formatDate(item.createdAt)}</TableBodyCell>
    <TableBodyCell class="p-4"><Badge color={colors[item.status || 'new'] ?? 'gray'}>{titleCase(item.status || 'new')}</Badge></TableBodyCell>
  {/snippet}
  {#snippet actions(item: any)}
    <Button size="sm" class="px-3" onclick={() => view(item)}>Open</Button>
  {/snippet}
</RecordList>

<Modal bind:open={modalOpen} size="lg">
  {#if message}
    <div class="space-y-4">
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white">{message.subject || 'No subject'}</h3>
      <p class="text-sm text-gray-500">
        {message.name} · {message.email}{message.phone ? ` · ${message.phone}` : ''} · {formatDate(message.createdAt)}
      </p>
      <p class="whitespace-pre-wrap text-gray-800 dark:text-gray-200">{message.message}</p>
      <div class="flex flex-wrap gap-2">
        <Button href={replyLink(message)}>Reply by email</Button>
        <Button color="green" onclick={() => setStatus(message, 'replied')} disabled={message.status === 'replied'}>Mark as replied</Button>
        <Button color="alternative" onclick={() => (modalOpen = false)}>Close</Button>
      </div>
    </div>
  {/if}
</Modal>
