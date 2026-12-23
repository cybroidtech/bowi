<script lang="ts" generics="Item extends { $id: string }">
  import { Alert, Breadcrumb, BreadcrumbItem, Button, Checkbox, Heading, Input, Spinner, Table, TableBody, TableBodyCell, TableBodyRow, TableHead, TableHeadCell } from 'flowbite-svelte';
  import { PlusOutline, TrashBinSolid } from 'flowbite-svelte-icons';
  import type { Snippet } from 'svelte';
  import DeleteModal from './DeleteModal.svelte';

  interface Props {
    title: string;
    noun: string;
    columns: string[];
    /** Records already narrowed by the screen's search and filters. */
    items: Item[];
    loading: boolean;
    error: string;
    search: string;
    cells: Snippet<[Item]>;
    actions?: Snippet<[Item]>;
    filters?: Snippet;
    toolbar?: Snippet;
    onadd?: () => void;
    ondelete: (ids: string[]) => Promise<void>;
  }

  let { title, noun, columns, items, loading, error, search = $bindable(''), cells, actions, filters, toolbar, onadd, ondelete }: Props = $props();

  const pageSize = 10;
  let requestedPage = $state(1);
  let selected: string[] = $state([]);
  let pending: string[] = $state([]);
  let confirmOpen = $state(false);

  const totalPages = $derived(Math.max(1, Math.ceil(items.length / pageSize)));
  const page = $derived(Math.min(requestedPage, totalPages));
  const rows = $derived(items.slice((page - 1) * pageSize, page * pageSize));
  // Only rows still listed count, so a filter change cannot delete hidden records.
  const chosen = $derived(selected.filter((id) => items.some((item) => item.$id === id)));
  const allOnPage = $derived(rows.length > 0 && rows.every((row) => chosen.includes(row.$id)));

  const toggle = (id: string) => (selected = chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id]);

  const toggleAll = () => {
    const ids = rows.map((row) => row.$id);
    selected = allOnPage ? chosen.filter((id) => !ids.includes(id)) : [...new Set([...chosen, ...ids])];
  };

  const askDelete = (ids: string[]) => {
    pending = ids;
    confirmOpen = true;
  };

  const confirmDelete = async () => {
    await ondelete(pending);
    selected = chosen.filter((id) => !pending.includes(id));
  };
</script>

<main class="relative h-full w-full overflow-y-auto bg-white dark:bg-gray-800">
  <div class="p-4">
    <Breadcrumb class="mb-5">
      <BreadcrumbItem home href="/crud/bookings">Home</BreadcrumbItem>
      <BreadcrumbItem>{title}</BreadcrumbItem>
    </Breadcrumb>
    <Heading tag="h1" class="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">{title}</Heading>

    {#if error}
      <Alert color="red" class="mt-4">{error}</Alert>
    {/if}

    <div class="flex flex-wrap items-center gap-2 py-4">
      <Input placeholder={`Search ${title.toLowerCase()}...`} class="w-80 border xl:w-96" bind:value={search} oninput={() => (requestedPage = 1)} />
      {#if chosen.length > 0}
        <Button color="red" onclick={() => askDelete(chosen)}>
          <TrashBinSolid size="sm" class="me-2" /> Delete {chosen.length} selected
        </Button>
      {/if}
      <div class="ms-auto flex gap-2">
        {@render toolbar?.()}
        {#if onadd}
          <Button class="whitespace-nowrap" onclick={onadd}>
            <PlusOutline size="sm" class="me-2" /> Add {noun}
          </Button>
        {/if}
      </div>
    </div>

    {@render filters?.()}
  </div>

  {#if loading}
    <div class="flex items-center justify-center p-8"><Spinner size="12" /></div>
  {:else}
    <Table>
      <TableHead class="border-y border-gray-200 bg-gray-100 dark:border-gray-700">
        <TableHeadCell class="w-4 p-4"><Checkbox checked={allOnPage} onchange={toggleAll} aria-label="Select all on this page" /></TableHeadCell>
        {#each [...columns, 'Actions'] as column (column)}
          <TableHeadCell class="ps-4 font-normal">{column}</TableHeadCell>
        {/each}
      </TableHead>
      <TableBody>
        {#each rows as item (item.$id)}
          <TableBodyRow class="text-base">
            <TableBodyCell class="w-4 p-4"><Checkbox checked={chosen.includes(item.$id)} onchange={() => toggle(item.$id)} aria-label="Select row" /></TableBodyCell>
            {@render cells(item)}
            <TableBodyCell class="space-x-2 whitespace-nowrap">
              {@render actions?.(item)}
              <Button color="red" size="sm" class="gap-2 px-3" onclick={() => askDelete([item.$id])}>
                <TrashBinSolid size="sm" /> Delete
              </Button>
            </TableBodyCell>
          </TableBodyRow>
        {/each}
      </TableBody>
    </Table>

    {#if items.length === 0}
      <div class="p-8 text-center text-gray-500 dark:text-gray-400">No {title.toLowerCase()} found.</div>
    {/if}

    {#if totalPages > 1}
      <div class="flex items-center justify-center space-x-2 p-4">
        <Button size="sm" disabled={page === 1} onclick={() => (requestedPage = page - 1)}>Previous</Button>
        <span class="text-sm text-gray-600 dark:text-gray-400">Page {page} of {totalPages} ({items.length} total)</span>
        <Button size="sm" disabled={page === totalPages} onclick={() => (requestedPage = page + 1)}>Next</Button>
      </div>
    {/if}
  {/if}
</main>

<DeleteModal
  bind:open={confirmOpen}
  title={`Delete ${pending.length === 1 ? 'this item' : `these ${pending.length} items`}? This cannot be undone.`}
  on:confirm={confirmDelete}
/>
