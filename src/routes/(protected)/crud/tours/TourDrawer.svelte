<script lang="ts">
  import {
    Drawerhead,
    Button,
    Label,
    Input,
    Textarea,
    Select,
    Alert,
    Spinner,
    Checkbox
  } from 'flowbite-svelte';
  import { createEventDispatcher } from 'svelte';
  import { toursService } from '$lib/services/tours';
  import { destinationsService } from '$lib/services/destinations';
  import type { Tour, TourDay, Destination } from '$lib/tour-types';

  const dispatch = createEventDispatcher();

  let { hidden = $bindable(true), selectedTour = $bindable(null) } = $props<{
    hidden?: boolean;
    selectedTour?: Tour | null;
  }>();

  let loading: boolean = $state(false);
  let error: string = $state('');
  let success: string = $state('');
  let destinations: Destination[] = $state([]);

  // Form data
  let title: string = $state('');
  let description: string = $state('');
  let image: string = $state('');
  let price: number = $state(0);
  let duration: number = $state(1);
  let maxGroupSize: number = $state(10);
  let maxSpots: number = $state(20);
  let currentSpots: number = $state(20);
  let rating: number = $state(0);
  let reviewCount: number = $state(0);
  let tourType: Tour['tourType'] = $state('wildlife-safari');
  let difficulty: Tour['difficulty'] = $state('moderate');
  let selectedDestinations: string[] = $state([]);
  let highlights: string = $state('');
  let included: string = $state('');
  let excluded: string = $state('');
  let badgeType: Tour['badge']['type'] = $state('popular');
  let badgeText: string = $state('');

  // Image upload
  let imageFile: File | null = $state(null);
  let imagePreview: string = $state('');

  // Itinerary
  let itinerary: TourDay[] = $state([]);
  let newDay: TourDay = $state({
    day: 1,
    title: '',
    description: '',
    activities: [],
    meals: []
  });
  let newActivity: string = $state('');
  let newMeal: TourDay['meals'][0] = $state('breakfast');

  // Available dates
  let availableDates: string[] = $state([]);
  let newDate: string = $state('');

  const tourTypes = [
    'gorilla-trekking',
    'wildlife-safari',
    'chimpanzee-tracking',
    'cultural-tour',
    'adventure',
    'luxury-safari'
  ];

  const difficulties = ['easy', 'moderate', 'challenging'];
  const badgeTypes = ['top-rated', 'limited', 'new', 'popular', 'adventure', 'cultural', 'eco-friendly'];
  const mealTypes = ['breakfast', 'lunch', 'dinner'];

  const handleImageChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files[0]) {
      imageFile = target.files[0];
      imagePreview = URL.createObjectURL(target.files[0]);
    }
  };

  const loadDestinations = async () => {
    try {
      const response = await destinationsService.getAll();
      if (response.success && response.data) {
        destinations = response.data.data;
      }
    } catch (err) {
      console.error('Failed to load destinations:', err);
    }
  };

  const resetForm = () => {
    title = '';
    description = '';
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
    imageFile = null;
    imagePreview = '';
    error = '';
    success = '';
  };

  const loadTourData = () => {
    if (selectedTour) {
      title = selectedTour.title;
      description = selectedTour.description;
      image = selectedTour.image;
      price = selectedTour.price;
      duration = selectedTour.duration;
      maxGroupSize = selectedTour.maxGroupSize;
      maxSpots = selectedTour.maxSpots;
      currentSpots = selectedTour.currentSpots;
      rating = selectedTour.rating;
      reviewCount = selectedTour.reviewCount;
      tourType = selectedTour.tourType;
      difficulty = selectedTour.difficulty || 'moderate';
      selectedDestinations = selectedTour.destinations;
      highlights = selectedTour.highlights.join(', ');
      included = selectedTour.included.join(', ');
      excluded = selectedTour.excluded.join(', ');
      badgeType = selectedTour.badge?.type || 'popular';
      badgeText = selectedTour.badge?.text || '';
      itinerary = selectedTour.itinerary;
      availableDates = selectedTour.availableDates;
      imagePreview = selectedTour.image;
    } else {
      resetForm();
    }
  };

  const validateForm = (): boolean => {
    if (!title.trim()) {
      error = 'Title is required';
      return false;
    }
    if (!description.trim()) {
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
    if (maxSpots <= 0) {
      error = 'Maximum spots must be greater than 0';
      return false;
    }
    if (currentSpots > maxSpots) {
      error = 'Current spots cannot exceed maximum spots';
      return false;
    }
    if (rating < 0 || rating > 5) {
      error = 'Rating must be between 0 and 5';
      return false;
    }
    if (selectedDestinations.length === 0) {
      error = 'At least one destination must be selected';
      return false;
    }
    return true;
  };

  const addItineraryDay = () => {
    if (newDay.title.trim() && newDay.description.trim()) {
      itinerary = [...itinerary, { ...newDay }];
      newDay = {
        day: itinerary.length + 1,
        title: '',
        description: '',
        activities: [],
        meals: []
      };
    }
  };

  const removeItineraryDay = (index: number) => {
    itinerary = itinerary.filter((_, i) => i !== index);
    // Update day numbers
    itinerary = itinerary.map((day, i) => ({ ...day, day: i + 1 }));
  };

  const addActivity = () => {
    if (newActivity.trim()) {
      newDay.activities = [...newDay.activities, newActivity.trim()];
      newActivity = '';
    }
  };

  const removeActivity = (index: number) => {
    newDay.activities = newDay.activities.filter((_, i) => i !== index);
  };

  const toggleMeal = (meal: TourDay['meals'][0]) => {
    if (newDay.meals.includes(meal)) {
      newDay.meals = newDay.meals.filter(m => m !== meal);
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
    availableDates = availableDates.filter(d => d !== date);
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
        const uploadResponse = await toursService.uploadImage(imageFile);
        if (uploadResponse.success && uploadResponse.data) {
          imageUrl = uploadResponse.data;
        } else {
          error = uploadResponse.error || 'Failed to upload image';
          loading = false;
          return;
        }
      }

      const tourData = {
        title: title.trim(),
        description: description.trim(),
        image: imageUrl,
        badge: badgeText ? { type: badgeType, text: badgeText } : undefined,
        price,
        duration,
        maxGroupSize,
        highlights: highlights.split(',').map(h => h.trim()).filter(h => h.length > 0),
        rating,
        reviewCount,
        destinations: selectedDestinations,
        tourType,
        difficulty,
        included: included.split(',').map(i => i.trim()).filter(i => i.length > 0),
        excluded: excluded.split(',').map(e => e.trim()).filter(e => e.length > 0),
        itinerary,
        availableDates,
        maxSpots,
        currentSpots
      };

      let response;
      if (selectedTour) {
        response = await toursService.update(selectedTour.id, tourData);
      } else {
        response = await toursService.create(tourData);
      }

      if (response.success) {
        success = selectedTour ? 'Tour updated successfully!' : 'Tour created successfully!';
        dispatch('tourSaved');
        setTimeout(() => {
          hidden = true;
        }, 1500);
      } else {
        error = response.error || 'Failed to save tour';
      }
    } catch (err) {
      error = 'An error occurred while saving the tour';
    } finally {
      loading = false;
    }
  };

  const handleCancel = () => {
    resetForm();
    hidden = true;
  };

  // Load data when component mounts or selectedTour changes
  $effect(() => {
    if (selectedTour !== undefined) {
      loadTourData();
    }
  });

  // Load destinations on mount
  $effect(() => {
    loadDestinations();
  });
</script>

<Drawerhead>
  <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
    {selectedTour ? 'Edit Tour' : 'Add New Tour'}
  </h3>
</Drawerhead>

<div class="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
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

  <!-- Basic Information -->
  <div class="space-y-4">
    <h4 class="text-lg font-medium text-gray-900 dark:text-white">Basic Information</h4>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label for="title" class="mb-2">Title *</Label>
        <Input id="title" bind:value={title} placeholder="Enter tour title" required />
      </div>

      <div>
        <Label for="tourType" class="mb-2">Tour Type *</Label>
        <Select id="tourType" bind:value={tourType} required>
          {#each tourTypes as type}
            <option value={type}>{type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
          {/each}
        </Select>
      </div>
    </div>

    <div>
      <Label for="description" class="mb-2">Description *</Label>
      <Textarea 
        id="description" 
        bind:value={description} 
        placeholder="Enter tour description" 
        rows={4}
        required 
      />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <Label for="price" class="mb-2">Price ($) *</Label>
        <Input 
          id="price" 
          type="number" 
          bind:value={price} 
          min="0"
          step="0.01"
          placeholder="0.00" 
          required
        />
      </div>

      <div>
        <Label for="duration" class="mb-2">Duration (days) *</Label>
        <Input 
          id="duration" 
          type="number" 
          bind:value={duration} 
          min="1"
          placeholder="1" 
          required
        />
      </div>

      <div>
        <Label for="difficulty" class="mb-2">Difficulty</Label>
        <Select id="difficulty" bind:value={difficulty}>
          {#each difficulties as diff}
            <option value={diff}>{diff.charAt(0).toUpperCase() + diff.slice(1)}</option>
          {/each}
        </Select>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <Label for="maxGroupSize" class="mb-2">Max Group Size</Label>
        <Input 
          id="maxGroupSize" 
          type="number" 
          bind:value={maxGroupSize} 
          min="1"
          placeholder="10" 
        />
      </div>

      <div>
        <Label for="maxSpots" class="mb-2">Max Spots *</Label>
        <Input 
          id="maxSpots" 
          type="number" 
          bind:value={maxSpots} 
          min="1"
          placeholder="20" 
          required
        />
      </div>

      <div>
        <Label for="currentSpots" class="mb-2">Current Spots</Label>
        <Input 
          id="currentSpots" 
          type="number" 
          bind:value={currentSpots} 
          min="0"
          max={maxSpots}
          placeholder="20" 
        />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
    </div>
  </div>

  <!-- Destinations -->
  <div class="space-y-4">
    <h4 class="text-lg font-medium text-gray-900 dark:text-white">Destinations *</h4>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
      {#each destinations as destination}
        <label class="flex items-center space-x-2">
          <Checkbox 
            checked={selectedDestinations.includes(destination.id)}
            on:change={(e) => {
              if (e.target.checked) {
                selectedDestinations = [...selectedDestinations, destination.id];
              } else {
                selectedDestinations = selectedDestinations.filter(id => id !== destination.id);
              }
            }}
          />
          <span class="text-sm">{destination.name}</span>
        </label>
      {/each}
    </div>
  </div>

  <!-- Badge -->
  <div class="space-y-4">
    <h4 class="text-lg font-medium text-gray-900 dark:text-white">Badge (Optional)</h4>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label for="badgeType" class="mb-2">Badge Type</Label>
        <Select id="badgeType" bind:value={badgeType}>
          {#each badgeTypes as type}
            <option value={type}>{type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
          {/each}
        </Select>
      </div>

      <div>
        <Label for="badgeText" class="mb-2">Badge Text</Label>
        <Input id="badgeText" bind:value={badgeText} placeholder="Enter badge text" />
      </div>
    </div>
  </div>

  <!-- Highlights, Included, Excluded -->
  <div class="space-y-4">
    <h4 class="text-lg font-medium text-gray-900 dark:text-white">Tour Details</h4>
    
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

    <div>
      <Label for="included" class="mb-2">What's Included</Label>
      <Textarea 
        id="included" 
        bind:value={included} 
        placeholder="Enter included items separated by commas" 
        rows={3}
      />
      <p class="text-sm text-gray-500 mt-1">Separate multiple items with commas</p>
    </div>

    <div>
      <Label for="excluded" class="mb-2">What's Not Included</Label>
      <Textarea 
        id="excluded" 
        bind:value={excluded} 
        placeholder="Enter excluded items separated by commas" 
        rows={3}
      />
      <p class="text-sm text-gray-500 mt-1">Separate multiple items with commas</p>
    </div>
  </div>

  <!-- Itinerary -->
  <div class="space-y-4">
    <h4 class="text-lg font-medium text-gray-900 dark:text-white">Itinerary</h4>
    
    <!-- Current Itinerary -->
    {#if itinerary.length > 0}
      <div class="space-y-3">
        {#each itinerary as day, index}
          <div class="border rounded-lg p-4">
            <div class="flex justify-between items-center mb-2">
              <h5 class="font-medium">Day {day.day}: {day.title}</h5>
              <Button size="sm" color="red" on:click={() => removeItineraryDay(index)}>
                Remove
              </Button>
            </div>
            <p class="text-sm text-gray-600 mb-2">{day.description}</p>
            {#if day.activities.length > 0}
              <div class="mb-2">
                <span class="text-sm font-medium">Activities:</span>
                <ul class="text-sm text-gray-600 ml-4">
                  {#each day.activities as activity}
                    <li>• {activity}</li>
                  {/each}
                </ul>
              </div>
            {/if}
            {#if day.meals.length > 0}
              <div>
                <span class="text-sm font-medium">Meals:</span>
                <span class="text-sm text-gray-600 ml-2">{day.meals.join(', ')}</span>
              </div>
            {/if}
          </div>
        {/each}
      </div>
    {/if}

    <!-- Add New Day -->
    <div class="border rounded-lg p-4 space-y-4">
      <h5 class="font-medium">Add New Day</h5>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label for="dayTitle" class="mb-2">Day Title</Label>
          <Input id="dayTitle" bind:value={newDay.title} placeholder="Enter day title" />
        </div>
        <div>
          <Label for="dayDescription" class="mb-2">Day Description</Label>
          <Input id="dayDescription" bind:value={newDay.description} placeholder="Enter day description" />
        </div>
      </div>

      <!-- Activities -->
      <div>
        <Label for="activity" class="mb-2">Activities</Label>
        <div class="flex space-x-2">
          <Input 
            id="activity" 
            bind:value={newActivity} 
            placeholder="Enter activity"
            on:keydown={(e) => e.key === 'Enter' && addActivity()}
          />
          <Button size="sm" on:click={addActivity}>Add</Button>
        </div>
        {#if newDay.activities.length > 0}
          <div class="mt-2 space-y-1">
            {#each newDay.activities as activity, index}
              <div class="flex justify-between items-center bg-gray-50 p-2 rounded">
                <span class="text-sm">{activity}</span>
                <Button size="sm" color="red" on:click={() => removeActivity(index)}>Remove</Button>
              </div>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Meals -->
      <div>
        <Label class="mb-2">Meals</Label>
        <div class="flex space-x-4">
          {#each mealTypes as meal}
            <label class="flex items-center space-x-2">
              <Checkbox 
                checked={newDay.meals.includes(meal)}
                on:change={() => toggleMeal(meal)}
              />
              <span class="text-sm capitalize">{meal}</span>
            </label>
          {/each}
        </div>
      </div>

      <Button on:click={addItineraryDay} disabled={!newDay.title.trim() || !newDay.description.trim()}>
        Add Day to Itinerary
      </Button>
    </div>
  </div>

  <!-- Available Dates -->
  <div class="space-y-4">
    <h4 class="text-lg font-medium text-gray-900 dark:text-white">Available Dates</h4>
    
    {#if availableDates.length > 0}
      <div class="space-y-2">
        {#each availableDates as date}
          <div class="flex justify-between items-center bg-gray-50 p-2 rounded">
            <span class="text-sm">{date}</span>
            <Button size="sm" color="red" on:click={() => removeAvailableDate(date)}>Remove</Button>
          </div>
        {/each}
      </div>
    {/if}

    <div class="flex space-x-2">
      <Input 
        type="date" 
        bind:value={newDate}
        on:keydown={(e) => e.key === 'Enter' && addAvailableDate()}
      />
      <Button size="sm" on:click={addAvailableDate} disabled={!newDate}>Add Date</Button>
    </div>
  </div>

  <!-- Image -->
  <div class="space-y-4">
    <h4 class="text-lg font-medium text-gray-900 dark:text-white">Tour Image</h4>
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
      {selectedTour ? 'Update' : 'Create'} Tour
    </Button>
  </div>
</div>


