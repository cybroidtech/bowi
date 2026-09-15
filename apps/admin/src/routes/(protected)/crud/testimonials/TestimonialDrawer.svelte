<script lang="ts">
  import {
    Drawerhead,
    Button,
    Label,
    Input,
    Textarea,
    Select,
    Alert,
    Spinner
  } from 'flowbite-svelte';
  import { createEventDispatcher } from 'svelte';
  import { testimonialsService } from '$lib/services/testimonials';
  import type { Testimonial } from '$lib/tour-types';

  const dispatch = createEventDispatcher();

  let { hidden = $bindable(true), selectedTestimonial = $bindable(null) } = $props<{
    hidden?: boolean;
    selectedTestimonial?: Testimonial | null;
  }>();

  let loading: boolean = $state(false);
  let error: string = $state('');
  let success: string = $state('');

  // Form data
  let name: string = $state('');
  let role: string = $state('');
  let image: string = $state('');
  let content: string = $state('');
  let rating: number = $state(5);
  let tourId: string = $state('');
  let destinationId: string = $state('');

  // Image upload
  let imageFile: File | null = $state(null);
  let imagePreview: string = $state('');

  const handleImageChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files[0]) {
      imageFile = target.files[0];
      imagePreview = URL.createObjectURL(target.files[0]);
    }
  };

  const resetForm = () => {
    name = '';
    role = '';
    image = '';
    content = '';
    rating = 5;
    tourId = '';
    destinationId = '';
    imageFile = null;
    imagePreview = '';
    error = '';
    success = '';
  };

  const loadTestimonialData = () => {
    if (selectedTestimonial) {
      name = selectedTestimonial.name;
      role = selectedTestimonial.role;
      image = selectedTestimonial.image;
      content = selectedTestimonial.content;
      rating = selectedTestimonial.rating;
      tourId = selectedTestimonial.tourId || '';
      destinationId = selectedTestimonial.destinationId || '';
      imagePreview = selectedTestimonial.image;
    } else {
      resetForm();
    }
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      error = 'Name is required';
      return false;
    }
    if (!role.trim()) {
      error = 'Role is required';
      return false;
    }
    if (!content.trim()) {
      error = 'Content is required';
      return false;
    }
    if (rating < 1 || rating > 5) {
      error = 'Rating must be between 1 and 5';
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
        const uploadResponse = await testimonialsService.uploadImage(imageFile);
        if (uploadResponse.success && uploadResponse.data) {
          imageUrl = uploadResponse.data;
        } else {
          error = uploadResponse.error || 'Failed to upload image';
          loading = false;
          return;
        }
      }

      const testimonialData = {
        name: name.trim(),
        role: role.trim(),
        image: imageUrl,
        content: content.trim(),
        rating,
        tourId: tourId.trim() || undefined,
        destinationId: destinationId.trim() || undefined
      };

      let response;
      if (selectedTestimonial) {
        response = await testimonialsService.update(selectedTestimonial.id, testimonialData);
      } else {
        response = await testimonialsService.create(testimonialData);
      }

      if (response.success) {
        success = selectedTestimonial ? 'Testimonial updated successfully!' : 'Testimonial created successfully!';
        dispatch('testimonialSaved');
        setTimeout(() => {
          hidden = true;
        }, 1500);
      } else {
        error = response.error || 'Failed to save testimonial';
      }
    } catch (err) {
      error = 'An error occurred while saving the testimonial';
    } finally {
      loading = false;
    }
  };

  const handleCancel = () => {
    resetForm();
    hidden = true;
  };

  // Load data when component mounts or selectedTestimonial changes
  $effect(() => {
    if (selectedTestimonial !== undefined) {
      loadTestimonialData();
    }
  });
</script>

<Drawerhead>
  <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
    {selectedTestimonial ? 'Edit Testimonial' : 'Add New Testimonial'}
  </h3>
</Drawerhead>

<div class="p-6 space-y-6">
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
        <Input id="name" bind:value={name} placeholder="Enter customer name" required />
      </div>

      <div>
        <Label for="role" class="mb-2">Role *</Label>
        <Input id="role" bind:value={role} placeholder="Enter customer role" required />
      </div>
    </div>

    <div>
      <Label for="content" class="mb-2">Testimonial Content *</Label>
      <Textarea 
        id="content" 
        bind:value={content} 
        placeholder="Enter testimonial content" 
        rows={4}
        required 
      />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <Label for="rating" class="mb-2">Rating (1-5)</Label>
        <Select id="rating" bind:value={rating} required>
          {#each [1, 2, 3, 4, 5] as ratingOption}
            <option value={ratingOption}>{ratingOption} Star{ratingOption !== 1 ? 's' : ''}</option>
          {/each}
        </Select>
      </div>

      <div>
        <Label for="tourId" class="mb-2">Tour ID (Optional)</Label>
        <Input id="tourId" bind:value={tourId} placeholder="Enter tour ID" />
      </div>

      <div>
        <Label for="destinationId" class="mb-2">Destination ID (Optional)</Label>
        <Input id="destinationId" bind:value={destinationId} placeholder="Enter destination ID" />
      </div>
    </div>

    <div>
      <Label for="image" class="mb-2">Image</Label>
      <Input 
        id="image" 
        type="file" 
        accept="image/*"
        on:change={handleImageChange}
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
    <Button color="gray" on:click={handleCancel} disabled={loading}>
      Cancel
    </Button>
    <Button on:click={handleSubmit} disabled={loading}>
      {#if loading}
        <Spinner size="sm" class="me-2" />
      {/if}
      {selectedTestimonial ? 'Update' : 'Create'} Testimonial
    </Button>
  </div>
</div>
