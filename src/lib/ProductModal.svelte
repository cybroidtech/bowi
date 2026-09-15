<script lang="ts">
  import { Button, Input, Label, Modal, Select, Textarea } from 'flowbite-svelte';
  import type { ProductModalProps } from './types';

  let { open = $bindable(false), title = 'Add new product' }: ProductModalProps = $props();
</script>

<Modal bind:open size="lg" class="w-full">
  <div class="space-y-6">
    <!-- Header -->
    <div class="border-b border-gray-200 pb-4 dark:border-gray-700">
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>
    </div>

    <!-- Content -->
    <form class="space-y-6">
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div class="lg:col-span-2">
          <Label for="name" class="mb-2">Product Name *</Label>
          <Input id="name" name="title" placeholder="Type product name" required class="w-full" />
        </div>

        <div>
          <Label for="price" class="mb-2">Price *</Label>
          <Input id="price" name="price" placeholder="UGX 2,999,000" required class="w-full" />
        </div>

        <div>
          <Label for="technology" class="mb-2">Technology</Label>
          <Select id="technology" class="w-full">
            <option selected>Select category</option>
            <option value="FL">Flowbite</option>
            <option value="RE">React</option>
            <option value="AN">Angular</option>
            <option value="VU">Vue</option>
          </Select>
        </div>

        <div class="lg:col-span-2">
          <Label for="description" class="mb-2">Description</Label>
          <Textarea id="description" rows={4} placeholder="Enter product description here" class="w-full" />
        </div>

        <div>
          <Label for="discount" class="mb-2">Discount</Label>
          <Select id="discount" class="w-full">
            <option selected>No</option>
            <option value="5">5%</option>
            <option value="10">10%</option>
            <option value="20">20%</option>
            <option value="30">30%</option>
            <option value="40">40%</option>
            <option value="50">50%</option>
          </Select>
        </div>
      </div>
    </form>

    <!-- Footer Actions -->
    <div class="border-t border-gray-200 pt-4 dark:border-gray-700">
      <div class="flex justify-end space-x-3">
        <Button color="gray" onclick={() => (open = false)}>Cancel</Button>
        <Button type="submit" class="min-w-24">Add Product</Button>
      </div>
    </div>
  </div>
</Modal>

<!--
@component
[Go to docs](https://flowbite-svelte-admin-dashboard.vercel.app/)
## Type
[ProductModalProps](https://github.com/themesberg/flowbite-svelte-admin-dashboard/blob/main/src/lib/types.ts)
## Props
@prop open = $bindable(false)
@prop title = 'Add new product'
-->
