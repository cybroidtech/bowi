<script lang="ts">
  import { Modal, Button, Label, Input, Textarea, Select, Alert, Spinner, Checkbox } from 'flowbite-svelte';
  import { createEventDispatcher, untrack } from 'svelte';
  import { toursService } from '$lib/services/tours';
  import { destinationsService } from '$lib/services/destinations';
  import ImageUpload from '$lib/ImageUpload.svelte';
  import type { Tour, TourDay, Destination } from '$lib/tour-types';
  import { lines, tooLong } from '$lib/utils/format';
    import { Tipex } from '@friendofsvelte/tipex';

  const dispatch = createEventDispatcher();

  let { open = $bindable(false), selectedTour = $bindable(null) } = $props<{
    open?: boolean;
    selectedTour?: Tour | null;
  }>();

  let loading: boolean = $state(false);
  let formVersion: number = $state(0);
  let error: string = $state('');
  let success: string = $state('');
  let destinations: Destination[] = $state([]);

  // Form data
  let title: string = $state('');
  let body: string = $state('');
  let image: string = $state('');
  let price: number = $state(0);
  let duration: number = $state(1);
  let maxGroupSize: number = $state(10);
  let maxSpots: number = $state(20);
  let currentSpots: number = $state(20);
  let rating: number = $state(0);
  let reviewCount: number = $state(0);
  let tourType: 'gorilla-trekking' | 'wildlife-safari' | 'chimpanzee-tracking' | 'cultural-tour' | 'adventure' | 'luxury-safari' = $state('wildlife-safari');
  let difficulty: string = $state('moderate');
  let selectedDestinations: string[] = $state([]);
  let highlights: string = $state('');
  let included: string = $state('');
  let excluded: string = $state('');
  let badgeType: string = $state('popular');
  let badgeText: string = $state('');

  // Image handling
  let uploadError: string = $state('');

  // Itinerary handling
  let itinerary: TourDay[] = $state([]);
  let newDay: TourDay = $state({
    day: 1,
    title: '',
    description: '',
    activities: [],
    meals: []
  });
  let newActivity: string = $state('');

  // Available dates
  let availableDates: string[] = $state([]);
  let newDate: string = $state('');

  const tourTypes = ['wildlife-safari', 'gorilla-trekking', 'cultural-tour', 'adventure', 'luxury-safari', 'chimpanzee-tracking'];

  const difficulties = ['easy', 'moderate', 'challenging', 'difficult'];
  const badgeTypes = ['popular', 'featured', 'new', 'bestseller'];
  const mealTypes = ['breakfast', 'lunch', 'dinner'];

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

  const handleDestinationToggle = (destinationId: string, checked: boolean) => {
    if (checked) {
      // Add destination if not already selected
      if (!selectedDestinations.includes(destinationId)) {
        selectedDestinations = [...selectedDestinations, destinationId];
      }
    } else {
      // Remove destination
      selectedDestinations = selectedDestinations.filter(id => id !== destinationId);
    }
    console.log('Destination toggled:', destinationId, 'checked:', checked);
    console.log('Updated selectedDestinations:', selectedDestinations);
  };

  const loadDestinations = async () => {
    try {
      const response = await destinationsService.getAll(1, 100);
      if (response.success && response.data) {
        destinations = response.data.data || response.data;
      }
    } catch (err) {
      console.error('Failed to load destinations:', err);
    }
  };

  const resetForm = () => {
    title = '';
    body = '';
    image = '';
    price = 0;
    duration = 1;
    maxGroupSize = 10;
    maxSpots = 20;
    currentSpots = 20;
    rating = 0;
    reviewCount = 0;
    tourType = 'wildlife-safari';
    difficulty = 'moderate';
    selectedDestinations = [];
    highlights = '';
    included = '';
    excluded = '';
    badgeType = 'popular';
    badgeText = '';
    itinerary = [];
    availableDates = [];
    newDay = {
      day: 1,
      title: '',
      description: '',
      activities: [],
      meals: []
    };
    newActivity = '';
    uploadError = '';
    error = '';
    success = '';
  };

  const loadTourData = () => {
    if (selectedTour) {
      title = selectedTour.title;
      body = selectedTour.description;
      image = selectedTour.image || '';
      price = selectedTour.price;
      duration = selectedTour.duration;
      maxGroupSize = selectedTour.maxGroupSize ?? 10;
      maxSpots = selectedTour.maxSpots ?? 20;
      currentSpots = selectedTour.currentSpots ?? 20;
      rating = selectedTour.rating || 0;
      reviewCount = selectedTour.reviewCount || 0;
      tourType = selectedTour.tourType;
      difficulty = selectedTour.difficulty;
      
      // Destinations - array of strings (no serialization needed)
      selectedDestinations = selectedTour.destinations || [];
      
      // Highlights, included, excluded - arrays of strings (no serialization needed)
      highlights = selectedTour.highlights?.join('\n') || '';
      included = selectedTour.included?.join('\n') || '';
      excluded = selectedTour.excluded?.join('\n') || '';
      
      // Badge - object stored as JSON string (needs deserialization)
      if (typeof selectedTour.badge === 'string') {
        try {
          const parsedBadge = JSON.parse(selectedTour.badge);
          badgeType = parsedBadge?.type || 'popular';
          badgeText = parsedBadge?.text || '';
        } catch {
          badgeType = 'popular';
          badgeText = '';
        }
      } else if (selectedTour.badge) {
        badgeType = selectedTour.badge?.type || 'popular';
        badgeText = selectedTour.badge?.text || '';
      } else {
        badgeType = 'popular';
        badgeText = '';
      }
      
      // Itinerary - array of objects stored as JSON string (needs deserialization)
      if (typeof selectedTour.itinerary === 'string') {
        try {
          const parsedItinerary = JSON.parse(selectedTour.itinerary);
          if (Array.isArray(parsedItinerary)) {
            itinerary = parsedItinerary.map((day) => ({
              ...day,
              activities: day.activities || [],
              meals: day.meals || []
            }));
          } else {
            itinerary = [];
          }
        } catch {
          itinerary = [];
        }
      } else if (selectedTour.itinerary && Array.isArray(selectedTour.itinerary)) {
        itinerary = selectedTour.itinerary.map((day) => ({
          ...day,
          activities: day.activities || [],
          meals: day.meals || []
        }));
      } else {
        itinerary = [];
      }
      
      // Available dates - array of strings (no serialization needed)
      availableDates = selectedTour.availableDates || [];
    } else {
      resetForm();
    }
  };

  const validateForm = (): boolean => {
    console.log('Validating form. Selected destinations:', selectedDestinations.length);
    console.log('Destinations array length:', destinations.length);

    if (!title.trim()) {
      error = 'Title is required';
      return false;
    }
    if (!body.trim()) {
      error = 'Description is required';
      return false;
    }
    if (price <= 0) {
      error = 'Price must be greater than 0';
      return false;
    }
    if (duration <= 0) {
      error = 'Duration must be greater than 0';
      return false;
    }
    if (maxGroupSize <= 0) {
      error = 'Max group size must be greater than 0';
      return false;
    }
    if (selectedDestinations.length === 0) {
      error = 'At least one destination must be selected';
      return false;
    }
    if (currentSpots > maxSpots) {
      error = 'Current spots cannot be more than max spots';
      return false;
    }
    error = tooLong([
      ['Title', title.trim(), 100],
      ['Highlight', lines(highlights), 40],
      ['Included item', lines(included), 100],
      ['Excluded item', lines(excluded), 100],
      ['Description', body.trim(), 4000],
      ['Itinerary', JSON.stringify(itinerary), 4000]
    ]);
    return !error;
  };

  const addItineraryDay = () => {
    if (newDay.title.trim() && newDay.description.trim()) {
      itinerary = [
        ...itinerary,
        {
          ...newDay,
          day: itinerary.length + 1,
          title: newDay.title.trim(),
          description: newDay.description.trim()
        }
      ];
      newDay = { day: 1, title: '', description: '', activities: [], meals: [] };
    }
  };

  const removeItineraryDay = (index: number) => {
    itinerary = itinerary.filter((_, i) => i !== index);
  };

  const addActivity = () => {
    if (newActivity.trim()) {
      if (!newDay.activities) newDay.activities = [];
      newDay.activities = [...newDay.activities, newActivity.trim()];
      newActivity = '';
    }
  };

  const removeActivity = (index: number) => {
    if (newDay.activities) {
      newDay.activities = newDay.activities.filter((_, i) => i !== index);
    }
  };

  const toggleMeal = (meal: 'breakfast' | 'lunch' | 'dinner') => {
    if (!newDay.meals) newDay.meals = [];
    if (newDay.meals.includes(meal)) {
      newDay.meals = newDay.meals.filter((m) => m !== meal);
    } else {
      newDay.meals = [...newDay.meals, meal];
    }
  };

  const addAvailableDate = () => {
    if (newDate && !availableDates.includes(newDate)) {
      availableDates = [...availableDates, newDate];
      newDate = '';
    }
  };

  const removeAvailableDate = (date: string) => {
    availableDates = availableDates.filter((d) => d !== date);
  };

  const handleSubmit = async () => {
    // Add a small delay to ensure checkbox state is updated
    await new Promise((resolve) => setTimeout(resolve, 50));
    if (!validateForm()) return;

    loading = true;
    error = '';
    success = '';

    try {
      const tourData = {
        title: title.trim(),
        description: body.trim(),
        image: image,
        price,
        duration,
        maxGroupSize,
        maxSpots,
        currentSpots,
        rating,
        reviewCount,
        tourType,
        difficulty,
        // Arrays of strings - no serialization needed
        destinations: selectedDestinations,
        highlights: lines(highlights),
        included: lines(included),
        excluded: lines(excluded),
        // Object - serialize to JSON string
        badge: badgeText.trim()
          ? JSON.stringify({
              type: badgeType,
              text: badgeText.trim()
            })
          : null,
        // Array of objects - serialize to JSON string
        itinerary: JSON.stringify(itinerary),
        // Array of strings - no serialization needed
        availableDates
      };

      let response;
      if (selectedTour) {
        response = await toursService.update(selectedTour.$id, tourData);
      } else {
        response = await toursService.create(tourData);
      }

      if (response.success) {
        success = selectedTour ? 'Tour updated successfully!' : 'Tour created successfully!';
        dispatch('tourSaved');
        setTimeout(() => {
          open = false;
        }, 1500);
      } else {
        error = response.error || 'Failed to save tour';
      }
    } catch {
      error = 'An error occurred while saving the tour';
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


  // Load data when component mounts or selectedTour changes
  $effect(() => {
    if (open) {
      untrack(() => {
        resetForm();
        loadTourData();
        formVersion += 1;
      });
    }
  });

  // Load destinations on mount
  $effect(() => {
    loadDestinations();
  });

  // Debug effect to track selectedDestinations changes
  $effect(() => {
    console.log('Selected destinations changed:', selectedDestinations);
  });
</script>

<Modal bind:open size="xl" class="w-full">
  <div class="space-y-6">
    <!-- Header -->
    <div class="border-b border-gray-200 pb-4 dark:border-gray-700">
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
        {selectedTour ? 'Edit Tour' : 'Add New Tour'}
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

      <div class="space-y-8">
        <!-- Basic Information -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Basic Information</h4>

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <Label for="title" class="mb-2">Title *</Label>
              <Input id="title" bind:value={title} placeholder="Enter tour title" required />
            </div>

            <div>
              <Label for="tourType" class="mb-2">Tour Type *</Label>
              <Select id="tourType" bind:value={tourType} required>
                {#each tourTypes as type (type)}
                  <option value={type}>{type.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</option>
                {/each}
              </Select>
            </div>

            <div class="lg:col-span-2">
              <Label for="description" class="mb-2">Description *</Label>
              {#key formVersion}
              <Tipex {body} onupdate={handleTipexUpdate} id="description" floating focal
                  style="margin-top: 1rem; margin-bottom: 0;" 
                  class="h-[70vh] border border-neutral-200/80"/>
              {/key}
            </div>

            <div>
              <Label for="price" class="mb-2">Price (USD) *</Label>
              <Input id="price" type="number" bind:value={price} min="0" step="1" placeholder="500" required />
            </div>

            <div>
              <Label for="duration" class="mb-2">Duration (days) *</Label>
              <Input id="duration" type="number" bind:value={duration} min="1" placeholder="1" required />
            </div>

            <div>
              <Label for="difficulty" class="mb-2">Difficulty</Label>
              <Select id="difficulty" bind:value={difficulty}>
                {#each difficulties as diff (diff)}
                  <option value={diff}>{diff.charAt(0).toUpperCase() + diff.slice(1)}</option>
                {/each}
              </Select>
            </div>

            <div>
              <Label for="maxGroupSize" class="mb-2">Max Group Size</Label>
              <Input id="maxGroupSize" type="number" bind:value={maxGroupSize} min="1" placeholder="10" />
            </div>

            <div>
              <Label for="maxSpots" class="mb-2">Max Spots</Label>
              <Input id="maxSpots" type="number" bind:value={maxSpots} min="1" placeholder="20" />
            </div>

            <div>
              <Label for="currentSpots" class="mb-2">Current Spots</Label>
              <Input id="currentSpots" type="number" bind:value={currentSpots} min="0" placeholder="20" />
            </div>
          </div>
        </div>

        <!-- Destinations -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Destinations *</h4>

          <div class="grid grid-cols-1 gap-2 lg:grid-cols-2">
            {#each destinations as destination (destination.id)}
              <label class="flex items-center space-x-2 cursor-pointer">
                <Checkbox 
                  checked={selectedDestinations.includes(destination.id)}
                  onchange={(e) => handleDestinationToggle(destination.id, e.target.checked)}
                />
                <span class="text-sm">{destination.name}</span>
              </label>
            {/each}
          </div>
          {#if selectedDestinations.length > 0}
            <p class="mt-2 text-sm text-green-600">Selected: {selectedDestinations.length} destination(s)</p>
          {:else}
            <p class="mt-2 text-sm text-red-600">No destinations selected</p>
          {/if}
        </div>

        <!-- Badge Information -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Badge Information</h4>

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <Label for="badgeType" class="mb-2">Badge Type</Label>
              <Select id="badgeType" bind:value={badgeType}>
                {#each badgeTypes as type (type)}
                  <option value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                {/each}
              </Select>
            </div>

            <div>
              <Label for="badgeText" class="mb-2">Badge Text</Label>
              <Input id="badgeText" bind:value={badgeText} placeholder="Enter badge text" />
            </div>
          </div>
        </div>

        <!-- Tour Details -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Tour Details</h4>

          <div class="space-y-6">
            <div>
              <Label for="highlights" class="mb-2">Highlights</Label>
              <Textarea id="highlights" bind:value={highlights} placeholder="Enter tour highlights (one per line)" rows={3} />
              <p class="mt-1 text-sm text-gray-500">Enter each highlight on a new line</p>
            </div>

            <div>
              <Label for="included" class="mb-2">What's Included</Label>
              <Textarea id="included" bind:value={included} placeholder="Enter what's included (one per line)" rows={3} />
              <p class="mt-1 text-sm text-gray-500">Enter each item on a new line</p>
            </div>

            <div>
              <Label for="excluded" class="mb-2">What's Excluded</Label>
              <Textarea id="excluded" bind:value={excluded} placeholder="Enter what's excluded (one per line)" rows={3} />
              <p class="mt-1 text-sm text-gray-500">Enter each item on a new line</p>
            </div>
          </div>
        </div>

        <!-- Itinerary -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Itinerary</h4>

          {#if itinerary.length > 0}
            <div class="mb-4 space-y-3">
              {#each itinerary as day, index (index)}
                <div class="rounded-lg border p-4">
                  <div class="mb-2 flex items-center justify-between">
                    <h5 class="font-medium">Day {day.day}: {day.title}</h5>
                    <Button size="sm" color="red" onclick={() => removeItineraryDay(index)}>Remove</Button>
                  </div>
                  <p class="mb-2 text-sm text-gray-600">{day.description}</p>
                  {#if day.activities && day.activities.length > 0}
                    <div class="mb-2">
                      <span class="text-sm font-medium">Activities:</span>
                      <ul class="ml-4 text-sm text-gray-600">
                        {#each day.activities as activity (activity)}
                          <li>• {activity}</li>
                        {/each}
                      </ul>
                    </div>
                  {/if}
                  {#if day.meals && day.meals.length > 0}
                    <div>
                      <span class="text-sm font-medium">Meals:</span>
                      <span class="ml-2 text-sm text-gray-600 capitalize">{day.meals.join(', ')}</span>
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
          {/if}

          <div class="space-y-4 rounded-lg border p-4">
            <h5 class="font-medium">Add New Day</h5>

            <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <Label for="dayTitle" class="mb-2">Day Title</Label>
                <Input id="dayTitle" bind:value={newDay.title} placeholder="Enter day title" />
              </div>
              <div>
                <Label for="dayDescription" class="mb-2">Day Description</Label>
                <Input id="dayDescription" bind:value={newDay.description} placeholder="Enter day description" />
              </div>
            </div>

            <div>
              <Label for="activity" class="mb-2">Activities</Label>
              <div class="flex space-x-2">
                <Input id="activity" bind:value={newActivity} placeholder="Enter activity" class="flex-1" />
                <Button size="sm" onclick={addActivity}>Add</Button>
              </div>
              {#if newDay.activities && newDay.activities.length > 0}
                <div class="mt-2 space-y-1">
                  {#each newDay.activities as activity, index (activity)}
                    <div class="flex items-center justify-between rounded bg-gray-100 px-2 py-1">
                      <span class="text-sm">{activity}</span>
                      <Button size="xs" color="red" onclick={() => removeActivity(index)}>×</Button>
                    </div>
                  {/each}
                </div>
              {/if}
            </div>

            <div>
              <Label class="mb-2">Meals Included</Label>
              <div class="flex space-x-4">
                {#each mealTypes as meal (meal)}
                  <label class="flex items-center space-x-2">
                    <Checkbox checked={newDay.meals && newDay.meals.includes(meal)} onchange={() => toggleMeal(meal as 'breakfast' | 'lunch' | 'dinner')} />
                    <span class="text-sm capitalize">{meal}</span>
                  </label>
                {/each}
              </div>
            </div>

            <Button onclick={addItineraryDay} disabled={!newDay.title.trim() || !newDay.description.trim()}>Add Day to Itinerary</Button>
          </div>
        </div>

        <!-- Available Dates -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Available Dates</h4>

          {#if availableDates.length > 0}
            <div class="mb-4 space-y-2">
              {#each availableDates as date (date)}
                <div class="flex items-center justify-between rounded bg-gray-50 p-2">
                  <span class="text-sm">{new Date(date).toLocaleDateString()}</span>
                  <Button size="sm" color="red" onclick={() => removeAvailableDate(date)}>Remove</Button>
                </div>
              {/each}
            </div>
          {/if}

          <div class="flex space-x-2">
            <Input type="date" bind:value={newDate} min={new Date().toISOString().split('T')[0]} class="flex-1" />
            <Button size="sm" onclick={addAvailableDate} disabled={!newDate}>Add Date</Button>
          </div>
        </div>

        <!-- Image Upload -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Tour Image</h4>

          <ImageUpload
            bind:value={image}
            label="Tour Image"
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
          {selectedTour ? 'Update' : 'Create'} Tour
        </Button>
      </div>
    </div>
  </div>
</Modal>