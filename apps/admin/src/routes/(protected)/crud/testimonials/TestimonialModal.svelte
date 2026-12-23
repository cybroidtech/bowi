<script lang="ts">
  import { Modal, Button, Label, Input, Textarea, Select, Alert, Spinner } from 'flowbite-svelte';
  import { createEventDispatcher, untrack } from 'svelte';
  import { testimonialsService } from '$lib/services/testimonials';
  import ImageUpload from '$lib/ImageUpload.svelte';
  import type { Testimonial } from '$lib/tour-types';
  import { tooLong } from '$lib/utils/format';

  const dispatch = createEventDispatcher();

  let { open = $bindable(false), selectedTestimonial = $bindable(null) } = $props<{
    open?: boolean;
    selectedTestimonial?: Testimonial | null;
  }>();

  let loading: boolean = $state(false);
  let formVersion: number = $state(0);
  let error: string = $state('');
  let success: string = $state('');

  // Form data
  let name: string = $state('');
  let role: string = $state('Customer');
  let content: string = $state('');
  let rating: number = $state(5);
  let image: string = $state('');
  let tourId: string = $state('');

  // Image handling
  let uploadError: string = $state('');

  const ratings = [1, 2, 3, 4, 5];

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
    role = 'Customer';
    content = '';
    rating = 5;
    image = '';
    tourId = '';
    uploadError = '';
    error = '';
    success = '';
  };

  const loadTestimonialData = () => {
    if (selectedTestimonial) {
      name = selectedTestimonial.name;
      role = selectedTestimonial.role || 'Customer';
      content = selectedTestimonial.content;
      rating = selectedTestimonial.rating;
      image = selectedTestimonial.image || '';
      tourId = selectedTestimonial.tourId || '';
    } else {
      resetForm();
    }
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      error = 'Customer name is required';
      return false;
    }
    if (!content.trim()) {
      error = 'Testimonial content is required';
      return false;
    }
    if (rating < 1 || rating > 5) {
      error = 'Rating must be between 1 and 5';
      return false;
    }
    error = tooLong([
      ['Name', name.trim(), 40],
      ['Role', role.trim(), 40],
      ['Content', content.trim(), 500]
    ]);
    return !error;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    loading = true;
    error = '';
    success = '';

    try {
      const testimonialData = {
        name: name.trim(),
        role: role.trim(),
        content: content.trim(),
        rating,
        image: image,
        tourId: tourId || undefined,
        createdAt: selectedTestimonial?.createdAt || new Date().toISOString()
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
          open = false;
        }, 1500);
      } else {
        error = response.error || 'Failed to save testimonial';
      }
    } catch {
      error = 'An error occurred while saving the testimonial';
    } finally {
      loading = false;
    }
  };

  const handleCancel = () => {
    resetForm();
    open = false;
  };

  // Load data when component mounts or selectedTestimonial changes
  $effect(() => {
    if (open) {
      untrack(() => {
        resetForm();
        loadTestimonialData();
        formVersion += 1;
      });
    }
  });
</script>

<Modal bind:open size="lg" class="w-full">
  <div class="space-y-6">
    <!-- Header -->
    <div class="border-b border-gray-200 pb-4 dark:border-gray-700">
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
        {selectedTestimonial ? 'Edit Testimonial' : 'Add New Testimonial'}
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
        <!-- Customer Information -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Customer Information</h4>

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <Label for="name" class="mb-2">Customer Name *</Label>
              <Input id="name" bind:value={name} placeholder="Enter customer name" required />
            </div>

            <div>
              <Label for="role" class="mb-2">Role</Label>
              <Input id="role" bind:value={role} placeholder="e.g., Customer, Travel Blogger" />
            </div>
          </div>
        </div>

        <!-- Testimonial Details -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Testimonial Details</h4>

          <div class="space-y-6">
            <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div>
                <Label for="rating" class="mb-2">Rating *</Label>
                <Select id="rating" bind:value={rating} required>
                  {#each ratings as ratingOption (ratingOption)}
                    <option value={ratingOption}>
                      {ratingOption} Star{ratingOption !== 1 ? 's' : ''}
                    </option>
                  {/each}
                </Select>
              </div>

              <div>
                <Label for="tourId" class="mb-2">Tour ID</Label>
                <Input id="tourId" bind:value={tourId} placeholder="Optional tour ID" />
              </div>
            </div>

            <div>
              <Label for="content" class="mb-2">Testimonial Content *</Label>
              <Textarea id="content" bind:value={content} placeholder="Enter the customer's testimonial..." rows={6} required />
            </div>
          </div>
        </div>

        <!-- Customer Photo -->
        <!-- Customer Photo Upload -->
        <div>
          <ImageUpload
            bind:value={image}
            label="Customer Photo"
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
          {selectedTestimonial ? 'Update' : 'Create'} Testimonial
        </Button>
      </div>
    </div>
  </div>
</Modal>
