<script lang="ts">
  import { onMount } from 'svelte';
  import { destinationsApi } from '$lib/utils/appwriteApi';
  import type { Destination } from '$lib/types';

  let destinations: Destination[] = [];

  onMount(async () => {
    const response = await destinationsApi.getAllDestinations();
    destinations = response.data || [];
  });
</script>

<!-- Travel Hero Section -->
<section id="travel-hero" class="travel-hero section dark-background">

  <div class="hero-background">
    <video autoplay={true} muted={true} loop={true}>
      <source src="/assets/img/travel/bowi.mp4" type="video/mp4">
    </video>
    <div class="hero-overlay"></div>
  </div>

  <div class="container position-relative">
    <div class="row align-items-center">
      <div class="col-lg-7">
        <div class="hero-text" data-aos="fade-up" data-aos-delay="100">
          <h1 class="hero-title">Discover Uganda with Bowi Africa Tours & Travel</h1>
          <p class="hero-subtitle">Experience the Pearl of Africa with our expert-guided tours. From the majestic gorillas of Bwindi to the stunning landscapes of Murchison Falls, let us show you the authentic beauty of Uganda.</p>
          <div class="hero-buttons">
            <a href="#about" class="btn btn-primary me-3">Start Exploring</a>
            <a href="/tours" class="btn btn-outline">Browse Tours</a>
          </div>
        </div>
      </div>

      <div class="col-lg-5">
        <div class="booking-form-wrapper" data-aos="fade-left" data-aos-delay="200">
          <div class="booking-form">
            <h3 class="form-title">Plan Your Ugandan Adventure</h3>
            <form action="/tours" class="">
              <div class="form-group mb-3">
                <label for="destination">Destination</label>
                <select name="destination" id="destination" class="form-select">
                  <option value="">Any destination</option>
                  {#each destinations as item (item.id)}
                    <option value={item.id}>{item.name}</option>
                  {/each}
                </select>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <div class="form-group mb-3">
                    <label for="checkin">Departure Date</label>
                    <input type="date" name="checkin" id="checkin" class="form-control">
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-group mb-3">
                    <label for="checkout">Return Date</label>
                    <input type="date" name="checkout" id="checkout" class="form-control">
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <div class="form-group mb-3">
                    <label for="adults">Adults</label>
                    <select name="adults" id="adults" class="form-select" required="">
                      <option value="1">1 Adult</option>
                      <option value="2">2 Adults</option>
                      <option value="3">3 Adults</option>
                      <option value="4">4+ Adults</option>
                    </select>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-group mb-3">
                    <label for="children">Children</label>
                    <select name="children" id="children" class="form-select">
                      <option value="0">No Children</option>
                      <option value="1">1 Child</option>
                      <option value="2">2 Children</option>
                      <option value="3">3+ Children</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="form-group mb-3">
                <label for="tour-type">Tour Type</label>
                <select name="tour_type" id="tour-type" class="form-select">
                  <option value="">Any tour type</option>
                  <option value="gorilla-trekking">Gorilla Trekking</option>
                  <option value="chimpanzee-tracking">Chimpanzee Tracking</option>
                  <option value="wildlife-safari">Wildlife Safari</option>
                  <option value="cultural-tour">Cultural Tour</option>
                  <option value="adventure">Adventure</option>
                  <option value="luxury-safari">Luxury Safari</option>
                </select>
              </div>

              <button type="submit" class="btn btn-primary w-100">Find Your Perfect Trip</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>

</section> 