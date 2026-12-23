<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { toursApi } from '$lib/utils/appwriteApi';
  import type { Tour } from '$lib/types';
  import { getImageUrl } from '$lib/utils/image';
  import { truncate } from '$lib/utils/string';
  import BookingForm from '$lib/components/BookingForm.svelte';

  let tour: Tour | null = null;
  let loading = true;
  let error: string | null = null;

  onMount(async () => {
    const tourId = $page.params.id;
    try {
      const response = await toursApi.getTour(tourId);
      if (response.success && response.data) {
        tour = response.data;
      } else {
        error = response.message || 'Failed to load tour';
      }
    } catch (err) {
      error = 'Failed to load tour';
      console.error('Error loading tour:', err);
    } finally {
      loading = false;
    }
  });
</script>

<!-- Page Title -->
<div class="page-title dark-background" data-aos="fade" style="background-image: url({getImageUrl(tour?.image || 'assets/img/travel/showcase-8.webp')});">
  <div class="container position-relative">
    <h1>{tour?.title || 'Tour Details'}</h1>
    <p>{@html truncate(tour?.description || '', 140) || 'Discover the authentic beauty of Uganda with our expertly crafted tour packages.'}</p>
    <nav class="breadcrumbs">
      <ol>
        <li><a href="/">Home</a></li>
        <li><a href="/tours">Tours</a></li>
        <li class="current">{tour?.title || 'Tour Details'}</li>
      </ol>
    </nav>
  </div>
</div><!-- End Page Title -->

<!-- Travel Tour Details Section -->
<section id="travel-tour-details" class="travel-tour-details section">

  <div class="container" data-aos="fade-up" data-aos-delay="100">

    {#if loading}
      <div class="text-center py-5">
        <div class="spinner-border" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3">Loading tour details...</p>
      </div>
    {:else if error}
      <div class="alert alert-danger" role="alert">
        {error}
      </div>
    {:else if tour}
      <!-- Hero Section -->
      <div class="tour-hero">
        <div class="hero-image-wrapper">
          <img src={getImageUrl(tour.image)} alt={tour.title} class="img-fluid w-100">
          <div class="hero-overlay">
            <div class="hero-content">
              <h1>{tour.title}</h1>
              <div class="hero-meta">
                <span class="duration"><i class="bi bi-calendar"></i> {tour.duration} Days</span>
                <span class="destination"><i class="bi bi-geo-alt"></i> Uganda</span>
                <span class="rating"><i class="bi bi-star-fill"></i> {tour.rating} ({tour.reviewCount} reviews)</span>
              </div>
              <p class="hero-tagline">{@html truncate(tour.description,140)}</p>
              <a href="#booking" class="btn-book">Check Availability</a>
            </div>
          </div>
        </div>
      </div>

      <!-- Tour Overview -->
      <div class="tour-overview" data-aos="fade-up" data-aos-delay="200">
        <div class="row">
          <div class="col-lg-8">
            <h2>Tour Overview</h2>
            <p>{@html tour.description}</p>
            <p>Experience the authentic beauty of Uganda, the Pearl of Africa, with our expertly crafted tour. From the misty mountains of Bwindi to the vast savannas of Murchison Falls, discover the most captivating destinations in East Africa with our experienced local guides.</p>
          </div>
          <div class="col-lg-4">
            <div class="tour-highlights">
              <h3>Tour Highlights</h3>
              <ul>
                {#each tour.highlights as highlight}
                  <li><i class="bi bi-check-circle"></i> {highlight}</li>
                {/each}
                <li><i class="bi bi-check-circle"></i> Professional Local Guides</li>
                <li><i class="bi bi-check-circle"></i> Small Group Experience</li>
                <li><i class="bi bi-check-circle"></i> Conservation-Focused</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- Itinerary -->
      <div class="tour-itinerary" data-aos="fade-up" data-aos-delay="300">
        <h2>Day-by-Day Itinerary</h2>
        <div class="itinerary-timeline">

          {#each tour.itinerary as day}
            <div class="itinerary-item">
              <div class="day-number">Day {day.day}</div>
              <div class="day-content">
                <h4>{day.title}</h4>
                <p>{day.description}</p>
                <div class="day-details">
                  {#if day.accommodation}
                    <span class="accommodation"><i class="bi bi-building"></i> {day.accommodation}</span>
                  {/if}
                  <span class="meals"><i class="bi bi-cup-hot"></i> {day.meals.join(', ')}</span>
                </div>
              </div>
            </div>
          {/each}

        </div>
      </div>

      <!-- Tour Details -->
      <div class="tour-details" data-aos="fade-up" data-aos-delay="400">
        <div class="row">
          <div class="col-lg-6">
            <h3>What's Included</h3>
            <ul class="included-list">
              {#each tour.included as item}
                <li><i class="bi bi-check"></i> {item}</li>
              {/each}
            </ul>
          </div>
          <div class="col-lg-6">
            <h3>What's Not Included</h3>
            <ul class="excluded-list">
              {#each tour.excluded as item}
                <li><i class="bi bi-x"></i> {item}</li>
              {/each}
            </ul>
          </div>
        </div>
      </div>

      <!-- Booking Section -->
      <div id="booking" class="booking-section" data-aos="fade-up" data-aos-delay="500">
        <div class="row">
          <div class="col-lg-5">
            <h2>Book Your Adventure</h2>
            <p>Ready to experience the magic of Uganda? Book your spot on this incredible tour and create memories that will last a lifetime.</p>
            
            <div class="tour-stats">
              <div class="stat-item">
                <span class="stat-number">{tour.maxGroupSize}</span>
                <span class="stat-label">Max Group Size</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">{tour.currentSpots}</span>
                <span class="stat-label">Spots Available</span>
              </div>
            </div>
          </div>
          <div class="col-lg-7">
            <div class="booking-card">
              <h3>Request this tour</h3>
              <p>Send your dates and we will confirm availability and price.</p>
              <BookingForm {tour} />
            </div>
          </div>
        </div>
      </div>

    {:else}
      <div class="text-center py-5">
        <p>Tour not found.</p>
      </div>
    {/if}

  </div>

</section>