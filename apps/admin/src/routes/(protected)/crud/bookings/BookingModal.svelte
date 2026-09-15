<script lang="ts">
  import { Modal, Button, Label, Input, Textarea, Select, Alert, Spinner } from 'flowbite-svelte';
  import { createEventDispatcher } from 'svelte';
  import { bookingsService } from '$lib/services/bookings';
  import { toursService } from '$lib/services/tours';
  import type { Booking, Tour } from '$lib/tour-types';

  const dispatch = createEventDispatcher();

  let { open = $bindable(false), selectedBooking = $bindable(null) } = $props<{
    open?: boolean;
    selectedBooking?: Booking | null;
  }>();

  let loading: boolean = $state(false);
  let error: string = $state('');
  let success: string = $state('');
  let tours: Tour[] = $state([]);

  // Form data
  let destination: string = $state('');
  let departureDate: string = $state('');
  let returnDate: string = $state('');
  let adults: number = $state(1);
  let children: number = $state(0);
  let tourType: string = $state('');
  let specialRequests: string = $state('');
  let customerName: string = $state('');
  let customerEmail: string = $state('');
  let customerPhone: string = $state('');
  let customerCountry: string = $state('');
  let status: Booking['status'] = $state('pending');
  let paymentStatus: Booking['paymentStatus'] = $state('pending');
  let totalPrice: number = $state(0);
  let tourId: string = $state('');

  const bookingStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
  const paymentStatuses = ['pending', 'paid', 'refunded'];
  const tourTypes = ['gorilla-trekking', 'wildlife-safari', 'chimpanzee-tracking', 'cultural-tour', 'adventure', 'luxury-safari'];

  const countries = [
    'Uganda',
    'Kenya',
    'Tanzania',
    'Rwanda',
    'United States',
    'United Kingdom',
    'Canada',
    'Australia',
    'Germany',
    'France',
    'Italy',
    'Spain',
    'Netherlands',
    'Belgium',
    'Switzerland',
    'Austria',
    'Sweden',
    'Norway',
    'Denmark',
    'Finland',
    'Japan',
    'South Korea',
    'China',
    'India',
    'Brazil',
    'Argentina',
    'Mexico',
    'South Africa',
    'Egypt',
    'Morocco',
    'Other'
  ];

  const loadTours = async () => {
    try {
      const response = await toursService.getAll();
      if (response.success && response.data) {
        tours = response.data.data;
      }
    } catch (err) {
      console.error('Failed to load tours:', err);
    }
  };

  const resetForm = () => {
    destination = '';
    departureDate = '';
    returnDate = '';
    adults = 1;
    children = 0;
    tourType = '';
    specialRequests = '';
    customerName = '';
    customerEmail = '';
    customerPhone = '';
    customerCountry = '';
    status = 'pending';
    paymentStatus = 'pending';
    totalPrice = 0;
    tourId = '';
    error = '';
    success = '';
  };

  const loadBookingData = () => {
    if (selectedBooking) {
      destination = selectedBooking.bookingForm.destination;
      departureDate = selectedBooking.bookingForm.departureDate;
      returnDate = selectedBooking.bookingForm.returnDate;
      adults = selectedBooking.bookingForm.adults;
      children = selectedBooking.bookingForm.children;
      tourType = selectedBooking.bookingForm.tourType;
      specialRequests = selectedBooking.bookingForm.specialRequests || '';
      customerName = selectedBooking.bookingForm.contactInfo.name;
      customerEmail = selectedBooking.bookingForm.contactInfo.email;
      customerPhone = selectedBooking.bookingForm.contactInfo.phone;
      customerCountry = selectedBooking.bookingForm.contactInfo.country;
      status = selectedBooking.status;
      paymentStatus = selectedBooking.paymentStatus;
      totalPrice = selectedBooking.totalPrice;
      tourId = selectedBooking.tourId || '';
    } else {
      resetForm();
    }
  };

  const validateForm = (): boolean => {
    if (!destination.trim()) {
      error = 'Destination is required';
      return false;
    }
    if (!departureDate) {
      error = 'Departure date is required';
      return false;
    }
    if (!returnDate) {
      error = 'Return date is required';
      return false;
    }
    if (new Date(returnDate) <= new Date(departureDate)) {
      error = 'Return date must be after departure date';
      return false;
    }
    if (adults <= 0) {
      error = 'At least one adult is required';
      return false;
    }
    if (children < 0) {
      error = 'Children count cannot be negative';
      return false;
    }
    if (!customerName.trim()) {
      error = 'Customer name is required';
      return false;
    }
    if (!customerEmail.trim()) {
      error = 'Customer email is required';
      return false;
    }
    if (!customerPhone.trim()) {
      error = 'Customer phone is required';
      return false;
    }
    if (!customerCountry) {
      error = 'Customer country is required';
      return false;
    }
    if (totalPrice <= 0) {
      error = 'Total price must be greater than 0';
      return false;
    }
    return true;
  };

  const calculateTotalPrice = () => {
    // Simple calculation - can be enhanced based on business logic
    const basePrice = 100000; // Base price per person per day in UGX
    const days = Math.ceil((new Date(returnDate).getTime() - new Date(departureDate).getTime()) / (1000 * 60 * 60 * 24));
    const adultPrice = adults * basePrice * days;
    const childPrice = children * basePrice * days * 0.7; // 30% discount for children
    totalPrice = adultPrice + childPrice;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    loading = true;
    error = '';
    success = '';

    try {
      const bookingData = {
        reference: selectedBooking?.reference || `BK${Date.now()}`,
        bookingForm: {
          destination: destination.trim(),
          departureDate,
          returnDate,
          adults,
          children,
          tourType: tourType.trim(),
          specialRequests: specialRequests.trim() || undefined,
          contactInfo: {
            name: customerName.trim(),
            email: customerEmail.trim(),
            phone: customerPhone.trim(),
            country: customerCountry
          }
        },
        tourId: tourId || undefined,
        status,
        totalPrice,
        paymentStatus,
        destination: destination.trim(),
        departureDate,
        returnDate,
        adults,
        children,
        customerName: customerName.trim(),
        contactInfo: {
          name: customerName.trim(),
          email: customerEmail.trim(),
          phone: customerPhone.trim(),
          country: customerCountry
        }
      };

      let response;
      if (selectedBooking) {
        response = await bookingsService.update(selectedBooking.id, bookingData);
      } else {
        response = await bookingsService.create(bookingData);
      }

      if (response.success) {
        success = selectedBooking ? 'Booking updated successfully!' : 'Booking created successfully!';
        dispatch('bookingSaved');
        setTimeout(() => {
          open = false;
        }, 1500);
      } else {
        error = response.error || 'Failed to save booking';
      }
    } catch {
      error = 'An error occurred while saving the booking';
    } finally {
      loading = false;
    }
  };

  const handleCancel = () => {
    resetForm();
    open = false;
  };

  // Load data when component mounts or selectedBooking changes
  $effect(() => {
    if (selectedBooking !== undefined) {
      loadBookingData();
    }
  });

  // Load tours on mount
  $effect(() => {
    loadTours();
  });

  // Calculate total price when relevant fields change
  $effect(() => {
    if (departureDate && returnDate && adults >= 0 && children >= 0) {
      calculateTotalPrice();
    }
  });
</script>

<Modal bind:open size="xl" class="w-full">
  <div class="space-y-6">
    <!-- Header -->
    <div class="border-b border-gray-200 pb-4 dark:border-gray-700">
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
        {selectedBooking ? 'Edit Booking' : 'Add New Booking'}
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
        <!-- Tour Information Section -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Tour Information</h4>

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <Label for="destination" class="mb-2">Destination *</Label>
              <Input id="destination" bind:value={destination} placeholder="Enter destination" required />
            </div>

            <div>
              <Label for="tourType" class="mb-2">Tour Type</Label>
              <Select id="tourType" bind:value={tourType}>
                <option value="">Select tour type</option>
                {#each tourTypes as type (type)}
                  <option value={type}>{type.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</option>
                {/each}
              </Select>
            </div>

            <div>
              <Label for="departureDate" class="mb-2">Departure Date *</Label>
              <Input id="departureDate" type="date" bind:value={departureDate} min={new Date().toISOString().split('T')[0]} required />
            </div>

            <div>
              <Label for="returnDate" class="mb-2">Return Date *</Label>
              <Input id="returnDate" type="date" bind:value={returnDate} min={departureDate || new Date().toISOString().split('T')[0]} required />
            </div>

            <div>
              <Label for="adults" class="mb-2">Number of Adults *</Label>
              <Input id="adults" type="number" bind:value={adults} min="1" placeholder="1" required />
            </div>

            <div>
              <Label for="children" class="mb-2">Number of Children</Label>
              <Input id="children" type="number" bind:value={children} min="0" placeholder="0" />
            </div>
          </div>

          <div class="mt-6 grid grid-cols-1 gap-6">
            <div>
              <Label for="tourId" class="mb-2">Select Tour (Optional)</Label>
              <Select id="tourId" bind:value={tourId}>
                <option value="">No specific tour selected</option>
                {#each tours as tour (tour.id)}
                  <option value={tour.id}>{tour.title} - UGX {tour.price}</option>
                {/each}
              </Select>
            </div>

            <div>
              <Label for="specialRequests" class="mb-2">Special Requests</Label>
              <Textarea id="specialRequests" bind:value={specialRequests} placeholder="Enter any special requests or requirements" rows={3} />
            </div>
          </div>
        </div>

        <!-- Customer Information Section -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Customer Information</h4>

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <Label for="customerName" class="mb-2">Full Name *</Label>
              <Input id="customerName" bind:value={customerName} placeholder="Enter full name" required />
            </div>

            <div>
              <Label for="customerEmail" class="mb-2">Email *</Label>
              <Input id="customerEmail" type="email" bind:value={customerEmail} placeholder="Enter email address" required />
            </div>

            <div>
              <Label for="customerPhone" class="mb-2">Phone *</Label>
              <Input id="customerPhone" type="tel" bind:value={customerPhone} placeholder="Enter phone number" required />
            </div>

            <div>
              <Label for="customerCountry" class="mb-2">Country *</Label>
              <Select id="customerCountry" bind:value={customerCountry} required>
                <option value="">Select country</option>
                {#each countries as country (country)}
                  <option value={country}>{country}</option>
                {/each}
              </Select>
            </div>
          </div>
        </div>

        <!-- Booking Status Section -->
        <div>
          <h4 class="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900 dark:border-gray-700 dark:text-white">Booking Status</h4>

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div>
              <Label for="status" class="mb-2">Booking Status</Label>
              <Select id="status" bind:value={status}>
                {#each bookingStatuses as statusOption (statusOption)}
                  <option value={statusOption}>{statusOption.charAt(0).toUpperCase() + statusOption.slice(1)}</option>
                {/each}
              </Select>
            </div>

            <div>
              <Label for="paymentStatus" class="mb-2">Payment Status</Label>
              <Select id="paymentStatus" bind:value={paymentStatus}>
                {#each paymentStatuses as paymentOption (paymentOption)}
                  <option value={paymentOption}>{paymentOption.charAt(0).toUpperCase() + paymentOption.slice(1)}</option>
                {/each}
              </Select>
            </div>

            <div>
              <Label for="totalPrice" class="mb-2">Total Price (UGX) *</Label>
              <Input id="totalPrice" type="number" bind:value={totalPrice} min="0" step="1000" placeholder="100000" required />
            </div>
          </div>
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
          {selectedBooking ? 'Update' : 'Create'} Booking
        </Button>
      </div>
    </div>
  </div>
</Modal>
