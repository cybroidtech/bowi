<script lang="ts">
  import { onMount } from 'svelte';
  import { browser } from '$app/environment';
  import { page } from '$app/stores';
  import type { Tour } from '$lib/types';
  import { toursApi } from '$lib/utils/appwriteApi';
    import { getImageUrl } from '$lib/utils/image';
    import { truncate } from '$lib/utils/string';

  let tours: Tour[] = [];
  let loading = true;
  let error: string | null = null;

  // Filters come from the home page search (and can be shared as a link).
  $: destination = browser ? $page.url.searchParams.get('destination') || '' : '';
  $: tourType = browser ? $page.url.searchParams.get('tour_type') || '' : '';
  $: query = browser ? $page.url.search : '';
  $: filtered = Boolean(destination || tourType);
  $: shown = tours.filter(
    (tour) =>
      (!destination || (tour.destinations || []).includes(destination)) &&
      (!tourType || tour.tourType === tourType)
  );

  onMount(async () => {
    try {
      const response = await toursApi.getAllTours();
      if (response.data) {
        tours = response.data;
      } else {
        error = 'Failed to load tours';
      }
    } catch (err) {
      error = 'Failed to load tours';
      console.error('Error loading tours:', err);
    } finally {
      loading = false;
    }
  });
</script>

<!-- Page Title -->
<div class="page-title dark-background" data-aos="fade" style="background-image: url(/assets/img/travel/jinja-city2.jpg);">
  <div class="container position-relative">
    <h1>Ugandan Tours</h1>
    <p>Discover the authentic beauty of Uganda with our expertly crafted tour packages. From gorilla trekking adventures to wildlife safaris, experience the Pearl of Africa like never before.</p>
    <nav class="breadcrumbs">
      <ol>
        <li><a href="/">Home</a></li>
        <li class="current">Tours</li>
      </ol>
    </nav>
  </div>
</div><!-- End Page Title -->

<!-- Travel Tours Section -->
<section id="featured-tours" class="featured-tours section">

  <div class="container" data-aos="fade-up" data-aos-delay="100">
      <div class="row">
        <div class="col-lg-8 mx-auto text-center mb-5">
          <h2>Find Your Perfect Ugandan Adventure</h2>
          <p>Discover unforgettable travel experiences with our curated collection of Ugandan tours. Explore by destination, travel style, or date to find the adventure that's perfect for you.</p>
        </div>
      </div>
    {#if loading}
      <div class="text-center py-5">
        <div class="spinner-border" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3">Loading tours...</p>
      </div>
    {:else if error}
      <div class="alert alert-danger" role="alert">
        {error}
      </div>
    {:else if shown.length > 0}
      {#if filtered}
        <p class="text-center mb-4">
          Showing {shown.length} of {tours.length} tours matching your search. <a href="/tours">Show all tours</a>
        </p>
      {/if}
      <div class="row gy-4">
        {#each shown as tour, index (tour.id)}
          <div class="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay={200 + (index * 100)}>
            <div class="tour-card">
              <div class="tour-image">
                <img src={getImageUrl(tour.image)} alt={tour.title} class="img-fluid" loading="lazy">
                {#if tour.badge}
                  <div class="tour-badge {tour.badge.type}">{tour.badge.text}</div>
                {/if}
                <!-- <div class="tour-price">${tour.price}</div> -->
              </div>
              <div class="tour-content">
                <h4>{tour.title}</h4>
                <div class="tour-meta">
                  <span class="duration"><i class="bi bi-clock"></i> {tour.duration} Days</span>
                  <span class="group-size"><i class="bi bi-people"></i> Max {tour.maxGroupSize}</span>
                </div>
                <p>{@html truncate(tour.description, 140)}</p>
                <div class="tour-highlights">
                  {#each tour.highlights.slice(0, 3) as highlight}
                    <span>{highlight}</span>
                  {/each}
                </div>
                <div class="tour-action">
                  <a href={`/tours/${tour.id}${query}`} class="btn-book">Book Now</a>
                  <div class="tour-rating">
                    {#each Array(5) as _, i}
                      {#if i < Math.floor(tour.rating)}
                        <i class="bi bi-star-fill"></i>
                      {:else if i === Math.floor(tour.rating) && tour.rating % 1 > 0}
                        <i class="bi bi-star-half"></i>
                      {:else}
                        <i class="bi bi-star"></i>
                      {/if}
                    {/each}
                    <span>{tour.rating} ({tour.reviewCount})</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {:else}
      <div class="text-center py-5">
        {#if filtered}
          <p>No tours match that search yet. <a href="/tours">Show all tours</a> or <a href="/contact">ask us to plan one</a>.</p>
        {:else}
          <p>No tours available at the moment.</p>
        {/if}
      </div>
    {/if}

  </div>

</section> 