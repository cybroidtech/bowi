<script lang="ts">
  import { Modal, Button, Label, Input, Textarea, Alert, Spinner } from 'flowbite-svelte';
  import { createEventDispatcher } from 'svelte';
  import { destinationsService } from '$lib/services/destinations';
  import ImageUpload from '$lib/ImageUpload.svelte';
  import type { Destination } from '$lib/tour-types';
    import { Tipex } from '@friendofsvelte/tipex';

  const dispatch = createEventDispatcher();

  let { open = $bindable(false), selectedDestination = $bindable(null) } = $props<{
    open?: boolean;
    selectedDestination?: Destination | null;
  }>();

  let loading: boolean = $state(false);
  let error: string = $state('');
  let success: string = $state('');

  // Form data
  let name: string = $state('');
  let body: string = $state('');
  let image: string = $state('');
  let country: string = $state('Uganda');
  let region: string = $state('');
  let attractions: string = $state('');
  let bestTimeToVisit: string = $state('');
  let travelTips: string = $state('');

  // Image handling
  let uploadError: string = $state('');

  const countries = ['Uganda', 'Kenya', 'Tanzania', 'Rwanda'];

  const handleImageUpload = (fileId: string) => {
    image = fileId;
    uploadError = '';
  };

  const handleImageDelete = () => {
    image = '';
    uploadError = '';
  };

  const handleImageError = (error: string) => {
    uploadError = error;
  };

  const resetForm = () => {
    name = '';
    body = '';
    image = '';
    country = 'Uganda';
    region = '';
    attractions = '';
    bestTimeToVisit = '';
    travelTips = '';
    uploadError = '';
    error = '';
    success = '';
  };

  const loadDestinationData = () => {
    if (selectedDestination) {
      name = selectedDestination.name;
      body = selectedDestination.description;
      image = selectedDestination.image || '';
      country = selectedDestination.country || 'Uganda';
      region = selectedDestination.region || '';
      attractions = selectedDestination.attractions?.join('\n') || '';
      bestTimeToVisit = selectedDestination.bestTimeToVisit || '';
      travelTips = selectedDestination.travelTips?.join('\n') || '';
    } else {
      resetForm();
    }
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      error = 'Destination name is required';
      return false;
    }
    if (!body.trim()) {
      error = 'Description is required';
      return false;
    }
    if (!country.trim()) {
      error = 'Country is required';
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    loading = true;
    error = '';
    success = '';

    try {
      const destinationData = {
        name: name.trim(),
        description: body.trim(),
        image: image,
        country: country.trim(),
        region: region.trim() || undefined,
        location: '0,0', // Default location - should be updated with actual coordinates
        attractions: attractions
          .split('\n')
          .filter((a) => a.trim())
          .map((a) => a.trim()),
        highlights: attractions
          .split('\n')
          .filter((a) => a.trim())
          .map((a) => a.trim())
          .slice(0, 3), // Use first 3 attractions as highlights
        bestTimeToVisit: bestTimeToVisit.trim() || undefined,
        travelTips: travelTips
          .split('\n')
          .filter((t) => t.trim())
          .map((t) => t.trim()),
        rating: selectedDestination?.rating || 0,
        reviewCount: selectedDestination?.reviewCount || 0,
        toursCount: selectedDestination?.toursCount || 0,
        startingPrice: selectedDestination?.startingPrice || 0,
        createdAt: selectedDestination?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      let response;
      if (selectedDestination) {
        response = await destinationsService.update(selectedDestination.$id, destinationData);
      } else {
        response = await destinationsService.create(destinationData);
      }

      if (response.success) {
        success = selectedDestination ? 'Destination updated successfully!' : 'Destination created successfully!';
        dispatch('destinationSaved');
        setTimeout(() => {
          open = false;
        }, 1500);
      } else {
        error = response.error || 'Failed to save destination';
      }
    } catch {
      error = 'An error occurred while saving the destination';
    } finally {
      loading = false;
    }
  };

  const handleCancel = () => {
    resetForm();
    open = false;
  };
  
  const handleTipexUpdate = (event) => {
    const {editor} = event;
    body = editor.getHTML();
    console.log(body);
  };

  // Load data when component mounts or selectedDestination changes
  $effect(() => {
    if (selectedDestination !== undefined) {
      loadDestinationData();
    }
  });
</script>

<Modal bind:open size="lg" class="w-full">
  <div class="space-y-6">
    <!-- Header -->
    <div class="border-b border-gray-200 pb-4 dark:border-gray-700">
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
        {selectedDestination ? 'Edit Destination' : 'Add New Destination'}
      </h3>
    </div>

    <!-- Content with scroll -->
    <div class="max-h-[70vh] overflow-y-auto px-1">
      {#if error}
        <Alert color="red" class="mb-4">
          {error}
        </Alert>
      {/if}

      {#if success}
        <Alert color="green" class="mb-4">
          {success}
        </Alert>
      {/if}

      <div class="space-y-6">
        <!-- Basic Information -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Basic Information</h4>

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <Label for="name" class="mb-2">Destination Name *</Label>
              <Input id="name" bind:value={name} placeholder="Enter destination name" required />
            </div>

            <div>
              <Label for="country" class="mb-2">Country *</Label>
              <select
                id="country"
                bind:value={country}
                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
              >
                {#each countries as countryOption (countryOption)}
                  <option value={countryOption}>{countryOption}</option>
                {/each}
              </select>
            </div>

            <div>
              <Label for="region" class="mb-2">Region/Province</Label>
              <Input id="region" bind:value={region} placeholder="Enter region or province" />
            </div>

            <div>
              <Label for="bestTimeToVisit" class="mb-2">Best Time to Visit</Label>
              <Input id="bestTimeToVisit" bind:value={bestTimeToVisit} placeholder="e.g., December - February" />
            </div>

            <div class="lg:col-span-2">
              <Label for="description" class="mb-2">Description *</Label>
              <Tipex {body} onupdate={handleTipexUpdate} id="description" floating focal
                  style="margin-top: 1rem; margin-bottom: 0;" 
                  class="h-[70vh] border border-neutral-200/80"/>
            </div>
          </div>
        </div>

        <!-- Attractions and Travel Tips -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Details</h4>

          <div class="space-y-6">
            <div>
              <Label for="attractions" class="mb-2">Main Attractions</Label>
              <Textarea id="attractions" bind:value={attractions} placeholder="Enter main attractions (one per line)" rows={4} />
              <p class="mt-1 text-sm text-gray-500">Enter each attraction on a new line</p>
            </div>

            <div>
              <Label for="travelTips" class="mb-2">Travel Tips</Label>
              <Textarea id="travelTips" bind:value={travelTips} placeholder="Enter travel tips (one per line)" rows={4} />
              <p class="mt-1 text-sm text-gray-500">Enter each tip on a new line</p>
            </div>
          </div>
        </div>

        <!-- Image Upload -->
        <div>
          <ImageUpload
            bind:value={image}
            label="Destination Image"
            accept="image/*"
            maxSize={5}
            preview={true}
            previewSize="medium"
            required={false}
            error={uploadError}
            onUpload={handleImageUpload}
            onDelete={handleImageDelete}
            onError={handleImageError}
          />
        </div>
      </div>
    </div>

    <!-- Footer Actions -->
    <div class="border-t border-gray-200 pt-4 dark:border-gray-700">
      <div class="flex justify-end space-x-3">
        <Button color="gray" onclick={handleCancel} disabled={loading}>Cancel</Button>
        <Button onclick={handleSubmit} disabled={loading} class="min-w-24">
          {#if loading}
            <Spinner size="4" class="me-2" />
          {/if}
          {selectedDestination ? 'Update' : 'Create'} Destination
        </Button>
      </div>
    </div>
  </div>
</Modal>
