<script>
import { onMount } from 'svelte';
import { toursApi } from '$lib/utils/appwriteApi';
    import { getImageUrl } from '$lib/utils/image';
    import { truncate } from '$lib/utils/string';

/** @type {import('$lib/types').Tour[]} */
let tours = [];
let loading = true;
/** @type {string | null} */
let error = null;

onMount(async () => {
  try {
    const response = await toursApi.getFeaturedTours();
    if (response.success && response.data) {
      tours = response.data;
    } else {
      error = response.message || 'Failed to load tours';
    }
  } catch (err) {
    error = 'Failed to load tours';
    console.error('Error loading tours:', err);
  } finally {
    loading = false;
  }
});
</script>

<!-- Featured Tours Section -->
<section id="featured-tours" class="featured-tours section">

  <!-- Section Title -->
  <div class="container section-title" data-aos="fade-up">
    <h2>Featured Tours</h2>
    <div><span>Explore Our</span> <span class="description-title">Ugandan Adventures</span></div>
  </div><!-- End Section Title -->

  <div class="container" data-aos="fade-up" data-aos-delay="100">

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
    {:else if tours.length > 0}
      <div class="row gy-4">
        {#each tours as tour, index}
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
                <p>{@html truncate(tour.description, 130)}</p>
                <div class="tour-highlights">
                  {#each tour.highlights.slice(0, 3) as highlight}
                    <span>{highlight}</span>
                  {/each}
                </div>
                <div class="tour-action">
                  <a href={`/tours/${tour.id}`} class="btn-book">Book Now</a>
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

      <div class="text-center mt-5" data-aos="fade-up" data-aos-delay="500">
        <a href="/tours" class="btn-view-all">View All Tours</a>
      </div>
    {:else}
      <div class="text-center py-5">
        <p>No tours available at the moment.</p>
      </div>
    {/if}

  </div>

</section> 