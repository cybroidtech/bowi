<script lang="ts">
  import { onMount } from 'svelte';
  import type { Destination } from '$lib/types';
  import { destinationsApi } from '$lib/utils/appwriteApi';
    import { getImageUrl } from '$lib/utils/image';
    import { truncate } from '$lib/utils/string';

  let destinations: Destination[] = [];
  let loading = true;
  let error: string | null = null;

  onMount(async () => {
    try {
      const response = await destinationsApi.getAllDestinations();
      if (response.success && response.data) {
        destinations = response.data;
      } else {
        error = 'Failed to load destinations';
      }
    } catch (err) {
      error = 'Failed to load destinations';
      console.error('Error loading destinations:', err);
    } finally {
      loading = false;
    }
  });
</script>

<!-- Page Title -->
<div class="page-title dark-background" data-aos="fade" style="background-image: url(/assets/img/travel/jinja-city2.jpg);">
  <div class="container position-relative">
    <h1>Ugandan Destinations</h1>
    <p>Discover the authentic beauty of Uganda, the Pearl of Africa. From the misty mountains of Bwindi to the vast savannas of Murchison Falls, explore the most captivating destinations in East Africa.</p>
    <nav class="breadcrumbs">
      <ol>
        <li><a href="/">Home</a></li>
        <li class="current">Destinations</li>
      </ol>
    </nav>
  </div>
</div><!-- End Page Title -->

<!-- Travel Destinations Section -->
<section id="travel-destinations" class="travel-destinations section">

  <div class="container" data-aos="fade-up" data-aos-delay="100">

    <div class="row">
      <div class="col-lg-8 mx-auto text-center">
        <h2>Uncover Uganda's Most Enchanting Destinations</h2>
        <p class="mb-5">From the majestic gorillas of Bwindi to the spectacular Murchison Falls, embark on incredible journeys to Uganda's most breathtaking destinations. We're here to help you craft memories that will last a lifetime.</p>
      </div>
    </div>

    <div class="isotope-layout" data-default-filter="*" data-layout="masonry" data-sort="original-order">
      <ul class="destination-filters isotope-filters" data-aos="fade-up" data-aos-delay="200">
        <li data-filter="*" class="filter-active">All Destinations</li>
        <li data-filter=".filter-wildlife">Wildlife</li>
        <li data-filter=".filter-mountain">Mountain</li>
        <li data-filter=".filter-forest">Forest</li>
        <li data-filter=".filter-cultural">Cultural</li>
        <li data-filter=".filter-adventure">Adventure</li>
      </ul><!-- End Destination Filters -->

      {#if loading}
        <div class="text-center py-5">
          <div class="spinner-border" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mt-3">Loading destinations...</p>
        </div>
      {:else if error}
        <div class="alert alert-danger" role="alert">
          {error}
        </div>
      {:else if destinations.length > 0}
        <div class="row gy-4 isotope-container" data-aos="fade-up" data-aos-delay="300">

          {#each destinations as destination}
            <div class="col-lg-4 col-md-6 destination-item isotope-item filter-{destination.region.toLowerCase().replace(' ', '-')}">
              <a href="/destinations/{destination.id}" class="destination-tile">
                <div class="tile-image">
                  <img src={getImageUrl(destination.image)} alt={destination.name} class="img-fluid" loading="lazy">
                  <div class="overlay-content">
                    <span class="destination-tag {destination.tag?.toLowerCase().replace(' ', '-')}">{destination.tag}</span>
                    
                    <div class="destination-info">
                      <h4>{destination.name}</h4>
                      <p>{@html truncate(destination.description, 140)}</p>
                      <div class="destination-stats">
                        <span class="tours-available"><i class="bi bi-map"></i> {destination.toursCount} Tours</span>
                        <!-- <span class="starting-price">From ${destination.startingPrice}</span> -->
                      </div>
                    </div>
                  </div>
                </div>
              </a>
            </div>
          {/each}

        </div>
      {:else}
        <div class="text-center py-5">
          <p>No destinations available at the moment.</p>
        </div>
      {/if}

    </div>

  </div>

</section>