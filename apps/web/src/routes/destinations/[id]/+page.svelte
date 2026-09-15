<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { destinationsApi } from '$lib/utils/appwriteApi';
  import type { Destination } from '$lib/types';
    import { getImageUrl } from '$lib/utils/image';
    import { truncate } from '$lib/utils/string';

  let destination: Destination | null = null;
  let loading = true;
  let error: string | null = null;

  onMount(async () => {
    const destinationId = $page.params.id;
    try {
      const response = await destinationsApi.getDestination(destinationId);
      if (response.success && response.data) {
        destination = response.data;
      } else {
        error = response.message || 'Failed to load destination';
      }
    } catch (err) {
      error = 'Failed to load destination';
      console.error('Error loading destination:', err);
    } finally {
      loading = false;
    }
  });
</script>

<!-- Page Title -->
<div class="page-title dark-background" data-aos="fade" style="background-image: url({getImageUrl(destination?.image || 'assets/img/travel/showcase-8.webp')});">
  <div class="container position-relative">
    <h1>{destination?.name || 'Destination Details'}</h1>
    <p>{@html truncate(destination?.description || "", 140) || 'Discover the authentic beauty of Uganda, the Pearl of Africa.'}</p>
    <nav class="breadcrumbs">
      <ol>
        <li><a href="/">Home</a></li>
        <li><a href="/destinations">Destinations</a></li>
        <li class="current">{destination?.name || 'Destination Details'}</li>
      </ol>
    </nav>
  </div>
</div><!-- End Page Title -->

<!-- Travel Destination Details Section -->
<section id="travel-destination-details" class="travel-destination-details section">

  <div class="container" data-aos="fade-up" data-aos-delay="100">

    {#if loading}
      <div class="text-center py-5">
        <div class="spinner-border" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3">Loading destination details...</p>
      </div>
    {:else if error}
      <div class="alert alert-danger" role="alert">
        {error}
      </div>
    {:else if destination}
      <!-- Hero Section -->
      <div class="destination-hero" data-aos="fade-up" data-aos-delay="100">
        <div class="hero-image">
          <img src={getImageUrl(destination.image)} alt={destination.name} class="img-fluid">
          <div class="hero-overlay">
            <div class="hero-content">
              <h1>{destination.name}</h1>
              <p class="hero-tagline">{destination.highlights}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Overview Section -->
      <div class="destination-overview" data-aos="fade-up" data-aos-delay="200">
        <div class="row">
          <div class="col-lg-8 mx-auto">
            <h2>Discover the Magic</h2>
            <p>{@html destination.description}</p>
            <p>Experience the authentic beauty of Uganda, the Pearl of Africa, with our expertly crafted tours to this incredible destination. From wildlife encounters to cultural experiences, discover the most captivating aspects of this remarkable region with our experienced local guides.</p>
          </div>
        </div>
      </div>

      <!-- Practical Information Section -->
      <div class="practical-info" data-aos="fade-up" data-aos-delay="600">
      <div class="travel-tips" data-aos="fade-up" data-aos-delay="500">
        <h3>Highlights &amp; Attractions</h3>
        <div class="row">
          <div class="col-md-12">
            <ul class="tips-list">
                {#each destination.highlights as highlight, index}
              <li><i class="bi bi-check-circle"></i> {highlight}</li>
              {/each}
            </ul>
          </div>
        </div>
      </div>
      </div>

      <!-- CTA Section -->
      <div class="cta-section" data-aos="fade-up" data-aos-delay="700">
        <div class="cta-content text-center">
          <h2>Ready to Explore {destination.name}?</h2>
          <p>Start planning your Ugandan adventure today and create memories that will last a lifetime.</p>
          <div class="cta-buttons">
            <a href="/tours?destination={destination.id}" class="btn btn-primary">View All Tours</a>
            <a href="/contact" class="btn btn-outline">Contact Travel Expert</a>
          </div>
        </div>
      </div>

    {:else}
      <div class="text-center py-5">
        <p>Destination not found.</p>
      </div>
    {/if}

  </div>

</section>
