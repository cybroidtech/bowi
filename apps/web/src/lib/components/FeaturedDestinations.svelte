<script>
import { onMount } from 'svelte';
import { destinationsApi } from '$lib/utils/appwriteApi';
    import { getImageUrl } from '$lib/utils/image';
    import { truncate } from '$lib/utils/string';

/** @type {import('$lib/types').Destination[]} */
let destinations = [];
let loading = true;
/** @type {string | null} */
let error = null;

onMount(async () => {
  try {
    const response = await destinationsApi.getFeaturedDestinations();
    if (response.success && response.data) {
      destinations = response.data;
    } else {
      error = response.message || 'Failed to load destinations';
    }
  } catch (err) {
    error = 'Failed to load destinations';
    console.error('Error loading destinations:', err);
  } finally {
    loading = false;
  }
});
</script>

<!-- Featured Destinations Section -->
<section id="featured-destinations" class="featured-destinations section">

  <!-- Section Title -->
  <div class="container section-title" data-aos="fade-up">
    <h2>Featured Destinations</h2>
    <div><span>Discover Uganda's</span> <span class="description-title">Premier Destinations</span></div>
  </div><!-- End Section Title -->

  <div class="container" data-aos="fade-up" data-aos-delay="100">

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
      <div class="row">

        {#if destinations[0]}
          <div class="col-lg-6" data-aos="zoom-in" data-aos-delay="200">
            <div class="featured-destination">
              <div class="destination-overlay">
                <img src={getImageUrl(destinations[0].image)} alt={destinations[0].name} class="img-fluid">
                <div class="destination-info">
                  <span class="destination-tag">{destinations[0].tag || 'Popular Choice'}</span>
                  <h3>{destinations[0].name}</h3>
                  <p class="location"><i class="bi bi-geo-alt-fill"></i> {destinations[0].location}</p>
                  <p class="description">{@html truncate(destinations[0].description, 140)}</p>
                  <div class="destination-meta">
                    <div class="tours-count">
                      <i class="bi bi-collection"></i>
                      <span>{destinations[0].toursCount} Packages</span>
                    </div>
                    <div class="rating">
                      <i class="bi bi-star-fill"></i>
                      <span>{destinations[0].rating} ({destinations[0].reviewCount})</span>
                    </div>
                  </div>
                  <!-- <div class="price-info">
                    <span class="starting-from">Starting from</span>
                    <span class="amount">${destinations[0].startingPrice}</span>
                  </div> -->
                  <a href={`/destinations/${destinations[0].id}`} class="explore-btn">
                    <span>Explore Now</span>
                    <i class="bi bi-arrow-right"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        {/if}

        <div class="col-lg-6">
          <div class="row g-3">

            {#each destinations.slice(1, 4) as destination, index}
              <div class="col-12" data-aos="fade-left" data-aos-delay={300 + (index * 100)}>
                <div class="compact-destination">
                  <div class="destination-image">
                    <img src={getImageUrl(destination.image)} alt={destination.name} class="img-fluid">
                    {#if destination.tag}
                      <div class="badge-offer">{destination.tag}</div>
                    {/if}
                  </div>
                  <div class="destination-details">
                    <h4>{destination.name}</h4>
                    <p class="location"><i class="bi bi-geo-alt"></i> {destination.location}</p>
                    <p class="brief">{truncate(destination.description,60)}</p>
                    <div class="stats-row">
                      <span class="tour-count"><i class="bi bi-calendar-check"></i> {destination.toursCount} Tours</span>
                      <span class="rating"><i class="bi bi-star-fill"></i> {destination.rating}</span>
                      <!-- <span class="price">from ${destination.startingPrice}</span> -->
                    </div>
                    <a href={`/destinations/${destination.id}`} class="quick-link">View Details <i class="bi bi-chevron-right"></i></a>
                  </div>
                </div>
              </div>
            {/each}

          </div>
        </div>

      </div>
    {:else}
      <div class="text-center py-5">
        <p>No destinations available at the moment.</p>
      </div>
    {/if}

  </div>

</section> 