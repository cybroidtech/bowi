<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { bookingApi } from '$lib/utils/appwriteApi';
  import type { Tour } from '$lib/types';

  export let tour: Tour;

  const today = new Date().toISOString().split('T')[0];

  let departureDate = '';
  let returnDate = '';
  let adults = 1;
  let children = 0;
  let name = '';
  let email = '';
  let phone = '';
  let country = '';
  let specialRequests = '';
  let website = ''; // honeypot: people never see it, simple bots fill it in

  let sending = false;
  let error = '';
  let reference = '';

  // Carry over what the visitor already entered in the home page search.
  onMount(() => {
    const query = $page.url.searchParams;
    departureDate = query.get('checkin') || '';
    returnDate = query.get('checkout') || '';
    adults = Number(query.get('adults')) || 1;
    children = Number(query.get('children')) || 0;
  });

  async function submit() {
    error = '';
    if (website) return;
    if (departureDate < today) {
      error = 'Please choose a departure date from today onwards.';
      return;
    }
    if (returnDate < departureDate) {
      error = 'The return date cannot be before the departure date.';
      return;
    }

    sending = true;
    const response = await bookingApi.createBooking(
      {
        destination: (tour.destinations || []).join(', ') || tour.title,
        departureDate,
        returnDate,
        adults,
        children,
        tourType: tour.tourType,
        specialRequests: specialRequests.trim() || undefined,
        contactInfo: { name: name.trim(), email: email.trim(), phone: phone.trim(), country: country.trim() }
      },
      tour.id
    );
    sending = false;

    if (response.success && response.data) {
      reference = response.data.reference;
    } else {
      error = 'We could not send your request. Please try again, or contact us directly.';
    }
  }
</script>

{#if reference}
  <div class="alert alert-success" role="status">
    <h4 class="alert-heading">Request received</h4>
    <p class="mb-1">Your reference is <strong>{reference}</strong>. Please keep it.</p>
    <p class="mb-0">Our team will contact you to confirm availability and price. Nothing has been charged.</p>
  </div>
{:else}
  <form on:submit|preventDefault={submit}>
    <div class="row g-3">
      <div class="col-sm-6">
        <label class="form-label" for="bk-departure">Departure date</label>
        <input id="bk-departure" type="date" class="form-control" min={today} bind:value={departureDate} required />
      </div>
      <div class="col-sm-6">
        <label class="form-label" for="bk-return">Return date</label>
        <input id="bk-return" type="date" class="form-control" min={departureDate || today} bind:value={returnDate} required />
      </div>
      <div class="col-6">
        <label class="form-label" for="bk-adults">Adults</label>
        <input id="bk-adults" type="number" class="form-control" min="1" max="50" bind:value={adults} required />
      </div>
      <div class="col-6">
        <label class="form-label" for="bk-children">Children</label>
        <input id="bk-children" type="number" class="form-control" min="0" max="50" bind:value={children} required />
      </div>
      <div class="col-sm-6">
        <label class="form-label" for="bk-name">Full name</label>
        <input id="bk-name" class="form-control" maxlength="80" autocomplete="name" bind:value={name} required />
      </div>
      <div class="col-sm-6">
        <label class="form-label" for="bk-email">Email</label>
        <input id="bk-email" type="email" class="form-control" maxlength="120" autocomplete="email" bind:value={email} required />
      </div>
      <div class="col-sm-6">
        <label class="form-label" for="bk-phone">Phone</label>
        <input id="bk-phone" type="tel" class="form-control" maxlength="30" autocomplete="tel" bind:value={phone} required />
      </div>
      <div class="col-sm-6">
        <label class="form-label" for="bk-country">Country</label>
        <input id="bk-country" class="form-control" maxlength="60" autocomplete="country-name" bind:value={country} required />
      </div>
      <div class="col-12">
        <label class="form-label" for="bk-requests">Special requests (optional)</label>
        <textarea id="bk-requests" class="form-control" rows="3" maxlength="1500" bind:value={specialRequests}></textarea>
      </div>
      <div class="d-none" aria-hidden="true">
        <input name="website" tabindex="-1" autocomplete="off" bind:value={website} />
      </div>
      {#if error}
        <div class="col-12"><div class="alert alert-danger mb-0" role="alert">{error}</div></div>
      {/if}
      <div class="col-12">
        <button type="submit" class="btn btn-primary btn-lg w-100" disabled={sending}>
          {sending ? 'Sending...' : 'Request booking'}
        </button>
      </div>
    </div>
  </form>
{/if}
