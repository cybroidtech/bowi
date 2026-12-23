<script lang="ts">
  import { onMount } from 'svelte';
  import { Button, TableBodyCell } from 'flowbite-svelte';
  import { EditOutline } from 'flowbite-svelte-icons';
  import MetaTag from '../../../utils/MetaTag.svelte';
  import RecordList from '$lib/RecordList.svelte';
  import { useRecords } from '$lib/useRecords.svelte';
  import { toRecord } from '$lib/data';
  import { formatDate } from '$lib/utils/format';
  import TestimonialModal from './TestimonialModal.svelte';

  const { state: records, load, remove } = useRecords('testimonials', toRecord);

  let search = $state('');
  let rating = $state(0);
  let modalOpen = $state(false);
  let selectedTestimonial: any = $state(null);

  const items = $derived(
    records.items.filter((item: any) => `${item.name} ${item.role} ${item.content}`.toLowerCase().includes(search.trim().toLowerCase()) && (!rating || Math.round(item.rating) === rating))
  );

  const open = (testimonial: any = null) => {
    selectedTestimonial = testimonial;
    modalOpen = true;
  };

  const saved = () => {
    modalOpen = false;
    load();
  };

  onMount(load);
</script>

<MetaTag path="/crud/testimonials" description="Manage testimonials" title="Bowi Tours Admin Dashboard - Testimonials" subtitle="Testimonials" />

<RecordList title="Testimonials" noun="testimonial" columns={['Customer', 'Rating', 'Content', 'Created']} {items} loading={records.loading} error={records.error} bind:search onadd={() => open()} ondelete={remove}>
  {#snippet filters()}
    <div class="flex flex-wrap gap-2">
      {#each [0, 1, 2, 3, 4, 5] as option (option)}
        <Button size="sm" color={rating === option ? 'dark' : 'alternative'} onclick={() => (rating = option)}>{option ? `${option} ★` : 'All ratings'}</Button>
      {/each}
    </div>
  {/snippet}
  {#snippet cells(testimonial: any)}
    <TableBodyCell class="p-4">
      <div class="font-semibold text-gray-900 dark:text-white">{testimonial.name}</div>
      <div class="text-sm text-gray-500">{testimonial.role}</div>
    </TableBodyCell>
    <TableBodyCell class="p-4">{testimonial.rating}/5</TableBodyCell>
    <TableBodyCell class="max-w-sm truncate p-4">{testimonial.content}</TableBodyCell>
    <TableBodyCell class="p-4">{formatDate(testimonial.createdAt)}</TableBodyCell>
  {/snippet}
  {#snippet actions(testimonial: any)}
    <Button size="sm" class="gap-2 px-3" onclick={() => open(testimonial)}><EditOutline size="sm" /> Edit</Button>
  {/snippet}
</RecordList>

<TestimonialModal bind:open={modalOpen} bind:selectedTestimonial on:testimonialSaved={saved} />
