<script lang="ts">
  import {
    Button,
    Label,
    Input,
    Textarea,
    Select,
    Alert,
    Spinner
  } from 'flowbite-svelte';
  import { createEventDispatcher } from 'svelte';
  import { destinationsService } from '$lib/services/destinations';
  import type { Destination } from '$lib/tour-types';

  const dispatch = createEventDispatcher();

  let { hidden = $bindable(true), selectedDestination = $bindable(null) } = $props<{
    hidden?: boolean;
    selectedDestination?: Destination | null;
  }>();

  let loading: boolean = $state(false);
  let error: string = $state('');
  let success: string = $state('');

  // Form data
  let name: string = $state('');
  let location: string = $state('');
  let description: string = $state('');
  let image: string = $state('');
  let tag: string = $state('');
  let toursCount: number = $state(0);
  let rating: number = $state(0);
  let reviewCount: number = $state(0);
  let startingPrice: number = $state(0);
  let region: string = $state('');
  let highlights: string = $state('');
  let lat: number = $state(0);
  let lng: number = $state(0);

  // Image upload
  let imageFile: File | null = $state(null);
  let imagePreview: string = $state('');

  const regions = [
    'Eastern Uganda',
    'Western Uganda',
    'Northern Uganda',
    'Central Uganda',
    'Southern Uganda'
  ];

  const handleImageChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files[0]) {
      imageFile = target.files[0];
      imagePreview = URL.createObjectURL(target.files[0]);
    }
  };

  const resetForm = () => {
    name = '';
    location = '';
    description = '';
    image = '';
    tag = '';
    toursCount = 0;
    rating = 0;
    reviewCount = 0;
    startingPrice = 0;
    region = '';
    highlights = '';
    lat = 0;
    lng = 0;
    imageFile = null;
    imagePreview = '';
    error = '';
    success = '';
  };

  const loadDestinationData = () => {
    if (selectedDestination) {
      name = selectedDestination.name;
      location = selectedDestination.location;
      description = selectedDestination.description;
      image = selectedDestination.image;
      tag = selectedDestination.tag || '';
      toursCount = selectedDestination.toursCount;
      rating = selectedDestination.rating;
      reviewCount = selectedDestination.reviewCount;
      startingPrice = selectedDestination.startingPrice;
      region = selectedDestination.region;
      highlights = selectedDestination.highlights.join(', ');
      lat = selectedDestination.coordinates?.lat || 0;
      lng = selectedDestination.coordinates?.lng || 0;
      imagePreview = selectedDestination.image;
    } else {
      resetForm();
    }
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      error = 'Name is required';
      return false;
    }
    if (!location.trim()) {
      error = 'Location is required';
      return false;
    }
    if (!description.trim()) {
      error = 'Description is required';
      return false;
    }
    if (!region) {
      error = 'Region is required';
      return false;
    }
    if (rating < 0 || rating > 5) {
      error = 'Rating must be between 0 and 5';
      return false;
    }
    if (startingPrice < 0) {
      error = 'Starting price must be positive';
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
      let imageUrl = image;

      // Upload image if a new file is selected
      if (imageFile) {
        const uploadResponse = await destinationsService.uploadImage(imageFile);
        if (uploadResponse.success && uploadResponse.data) {
          imageUrl = uploadResponse.data;
        } else {
          error = uploadResponse.error || 'Failed to upload image';
          loading = false;
          return;
        }
      }

      const destinationData = {
        name: name.trim(),
        location: location.trim(),
        description: description.trim(),
        image: imageUrl,
        tag: tag.trim() || undefined,
        toursCount,
        rating,
        reviewCount,
        startingPrice,
        region,
        highlights: highlights.split(',').map(h => h.trim()).filter(h => h.length > 0),
        coordinates: lat && lng ? { lat, lng } : undefined
      };

      let response;
      if (selectedDestination) {
        response = await destinationsService.update(selectedDestination.id, destinationData);
      } else {
        response = await destinationsService.create(destinationData);
      }

      if (response.success) {
        success = selectedDestination ? 'Destination updated successfully!' : 'Destination created successfully!';
        dispatch('destinationSaved');
        setTimeout(() => {
          hidden = true;
        }, 1500);
      } else {
        error = response.error || 'Failed to save destination';
      }
    } catch (err) {
      error = 'An error occurred while saving the destination';
    } finally {
      loading = false;
    }
  };

  const handleCancel = () => {
    resetForm();
    hidden = true;
  };

  // Load data when component mounts or selectedDestination changes
  $effect(() => {
    if (selectedDestination !== undefined) {
      loadDestinationData();
    }
  });
</script>

<div class="p-6 space-y-6">
  <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">
    {selectedDestination ? 'Edit Destination' : 'Add New Destination'}
  </h3>
    {#if error}
      <Alert color="red">
        {error}
      </Alert>
    {/if}

    {#if success}
      <Alert color="green">
        {success}
      </Alert>
    {/if}

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label for="name" class="mb-2">Name *</Label>
        <Input id="name" bind:value={name} placeholder="Enter destination name" required />
      </div>

      <div>
        <Label for="location" class="mb-2">Location *</Label>
        <Input id="location" bind:value={location} placeholder="Enter location" required />
      </div>
    </div>

    <div>
      <Label for="description" class="mb-2">Description *</Label>
      <Textarea 
        id="description" 
        bind:value={description} 
        placeholder="Enter destination description" 
        rows={4}
        required 
      />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label for="region" class="mb-2">Region *</Label>
        <Select id="region" bind:value={region} required>
          <option value="">Select a region</option>
          {#each regions as regionOption}
            <option value={regionOption}>{regionOption}</option>
          {/each}
        </Select>
      </div>

      <div>
        <Label for="tag" class="mb-2">Tag</Label>
        <Input id="tag" bind:value={tag} placeholder="Enter tag (optional)" />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <Label for="rating" class="mb-2">Rating (0-5)</Label>
        <Input 
          id="rating" 
          type="number" 
          bind:value={rating} 
          min="0" 
          max="5" 
          step="0.1"
          placeholder="0.0" 
        />
      </div>

      <div>
        <Label for="reviewCount" class="mb-2">Review Count</Label>
        <Input 
          id="reviewCount" 
          type="number" 
          bind:value={reviewCount} 
          min="0"
          placeholder="0" 
        />
      </div>

      <div>
        <Label for="toursCount" class="mb-2">Tours Count</Label>
        <Input 
          id="toursCount" 
          type="number" 
          bind:value={toursCount} 
          min="0"
          placeholder="0" 
        />
      </div>
    </div>

    <div>
      <Label for="startingPrice" class="mb-2">Starting Price ($)</Label>
      <Input 
        id="startingPrice" 
        type="number" 
        bind:value={startingPrice} 
        min="0"
        step="0.01"
        placeholder="0.00" 
      />
    </div>

    <div>
      <Label for="highlights" class="mb-2">Highlights</Label>
      <Textarea 
        id="highlights" 
        bind:value={highlights} 
        placeholder="Enter highlights separated by commas" 
        rows={3}
      />
      <p class="text-sm text-gray-500 mt-1">Separate multiple highlights with commas</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label for="lat" class="mb-2">Latitude</Label>
        <Input 
          id="lat" 
          type="number" 
          bind:value={lat} 
          step="any"
          placeholder="0.000000" 
        />
      </div>

      <div>
        <Label for="lng" class="mb-2">Longitude</Label>
        <Input 
          id="lng" 
          type="number" 
          bind:value={lng} 
          step="any"
          placeholder="0.000000" 
        />
      </div>
    </div>

    <div>
      <Label for="image" class="mb-2">Image</Label>
      <Input 
        id="image" 
        type="file" 
        accept="image/*"
        onchange={handleImageChange}
      />
      {#if imagePreview}
        <div class="mt-2">
          <img src={imagePreview} alt="Preview" class="w-32 h-32 object-cover rounded" />
        </div>
      {/if}
      {#if !imageFile && image}
        <div class="mt-2">
          <p class="text-sm text-gray-500">Current image: {image}</p>
        </div>
      {/if}
    </div>
  </div>

<div class="p-6 border-t border-gray-200 dark:border-gray-700">
  <div class="flex space-x-2">
    <Button color="gray" onclick={handleCancel} disabled={loading}>
      Cancel
    </Button>
    <Button onclick={handleSubmit} disabled={loading}>
      {#if loading}
        <Spinner size="6" class="me-2" />
      {/if}
      {selectedDestination ? 'Update' : 'Create'} Destination
    </Button>
  </div>
</div>
