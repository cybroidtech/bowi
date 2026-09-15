<script lang="ts">
  import { onMount } from 'svelte';
  import type { Testimonial } from '$lib/types';
  import { testimonialsApi } from '$lib/utils/appwriteApi';

  let testimonials: Testimonial[] = [];
  let loading = true;
  let error: string | null = null;

  onMount(async () => {
    try {
      const response = await testimonialsApi.getAllTestimonials({ limit: 10 });
      if (response.data) {
        testimonials = response.data;
      } else {
        error = 'Failed to load testimonials';
      }
    } catch (err) {
      error = 'Failed to load testimonials';
      console.error('Error loading testimonials:', err);
    } finally {
      loading = false;
    }
  });
</script>

<!-- Testimonials Home Section -->
<section id="testimonials-home" class="testimonials-home section">

  <!-- Section Title -->
  <div class="container section-title" data-aos="fade-up">
    <h2>Testimonials</h2>
    <div><span>What Our Travelers</span> <span class="description-title">Are Saying</span></div>
  </div><!-- End Section Title -->

  <div class="container" data-aos="fade-up" data-aos-delay="100">

    {#if loading}
      <div class="text-center py-5">
        <div class="spinner-border" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3">Loading testimonials...</p>
      </div>
    {:else if error}
      <div class="alert alert-danger" role="alert">
        {error}
      </div>
    {:else if testimonials.length > 0}
      <div class="swiper init-swiper">
        <script type="application/json" class="swiper-config">
          {
            "loop": true,
            "speed": 600,
            "autoplay": {
              "delay": 5000
            },
            "slidesPerView": "auto",
            "pagination": {
              "el": ".swiper-pagination",
              "type": "bullets",
              "clickable": true
            },
            "breakpoints": {
              "320": {
                "slidesPerView": 1,
                "spaceBetween": 40
              },
              "1200": {
                "slidesPerView": 3,
                "spaceBetween": 1
              }
            }
          }
        </script>
        <div class="swiper-wrapper">

          {#each testimonials as testimonial}
            <div class="swiper-slide">
              <div class="testimonial-item">
                <p>
                  <i class="bi bi-quote quote-icon-left"></i>
                  <span>{testimonial.content}</span>
                  <i class="bi bi-quote quote-icon-right"></i>
                </p>
                <img src={testimonial.image} class="testimonial-img" alt={testimonial.name}>
                <h3>{testimonial.name}</h3>
                <h4>{testimonial.role}</h4>
              </div>
            </div>
          {/each}

        </div>
        <div class="swiper-pagination"></div>
      </div>
    {:else}
      <div class="text-center py-5">
        <p>No testimonials available at the moment.</p>
      </div>
    {/if}

  </div>

</section> 