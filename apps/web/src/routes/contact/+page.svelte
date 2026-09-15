<script lang="ts">
  import { contactApi } from '$lib/utils/appwriteApi';
  import type { ContactForm } from '$lib/types';

  let formData: ContactForm = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  };
  
  let loading = false;
  let success = false;
  let error = '';

  async function handleSubmit(event: Event) {
    event.preventDefault();
    loading = true;
    error = '';

    try {
      const response = await contactApi.sendContactForm(formData);
      
      if (response.success) {
        success = true;
        // Reset form
        formData = {
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        };
      } else {
        error = response.message || 'Failed to send message';
      }
    } catch (err) {
      error = 'An error occurred while sending your message';
      console.error('Contact form error:', err);
    } finally {
      loading = false;
    }
  }
</script>

<!-- Page Title -->
<div class="page-title dark-background" data-aos="fade" style="background-image: url(/assets/img/travel/jinja-city2.jpg);">
  <div class="container position-relative">
    <h1>Contact Us</h1>
    <p>Ready to start your Ugandan adventure? Get in touch with our expert team to plan your perfect safari, gorilla trekking experience, or cultural tour in the Pearl of Africa.</p>
    <nav class="breadcrumbs">
      <ol>
        <li><a href="/">Home</a></li>
        <li class="current">Contact</li>
      </ol>
    </nav>
  </div>
</div><!-- End Page Title -->

<!-- Contact Section -->
<section id="contact" class="contact section">

  <div class="container" data-aos="fade-up" data-aos-delay="100">

    <!-- Contact Info Boxes -->
    <div class="row gy-4 mb-5">
      <div class="col-lg-4" data-aos="fade-up" data-aos-delay="100">
        <div class="contact-info-box">
          <div class="icon-box">
            <i class="bi bi-geo-alt"></i>
          </div>
          <div class="info-content">
            <h4>Our Office</h4>
            <p>Adonai Plaza, Zana - Entebbe Road<br>Kampala, Uganda</p>
          </div>
        </div>
      </div>

      <div class="col-lg-4" data-aos="fade-up" data-aos-delay="200">
        <div class="contact-info-box">
          <div class="icon-box">
            <i class="bi bi-envelope"></i>
          </div>
          <div class="info-content">
            <h4>Email Us</h4>
            <p>info@bowitours.com</p>
            <p>bookings@bowitours.com</p>
          </div>
        </div>
      </div>

      <div class="col-lg-4" data-aos="fade-up" data-aos-delay="300">
        <div class="contact-info-box">
          <div class="icon-box">
            <i class="bi bi-headset"></i>
          </div>
          <div class="info-content">
            <h4>Call Us</h4>
            <p>+256 701 415 072</p>
            <p>+256 782 957 341</p>
          </div>
        </div>
      </div>
    </div>

  </div>

  <!-- Google Maps (Full Width) -->
  <div class="map-section" data-aos="fade-up" data-aos-delay="200">
      <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3989.777764694076!2d32.565569399999994!3d0.25833729999999994!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x177d977e03126dab%3A0x428c888d0b15042f!2sBowi%20Tours%20Uganda%20Safaris!5e0!3m2!1sen!2sug!4v1754018553087!5m2!1sen!2sug" width="100%" height="500" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
  </div>

  <!-- Contact Form Section (Overlapping) -->
  <div class="container form-container-overlap">
    <div class="row justify-content-center" data-aos="fade-up" data-aos-delay="300">
      <div class="col-lg-10">
        <div class="contact-form-wrapper">
          <h2 class="text-center mb-4">Plan Your Ugandan Adventure</h2>
          <p class="text-center mb-4">Tell us about your dream safari, gorilla trekking experience, or cultural tour. Our expert team will help you create the perfect itinerary for your Ugandan adventure.</p>

          {#if success}
            <div class="alert alert-success" role="alert">
              Thank you! Your message has been sent. We'll get back to you within 24 hours to help plan your Ugandan adventure.
            </div>
          {/if}

          {#if error}
            <div class="alert alert-danger" role="alert">
              {error}
            </div>
          {/if}

          <form on:submit={handleSubmit} class="php-email-form">
            <div class="row g-3">
              <div class="col-md-6">
                <div class="form-group">
                  <div class="input-with-icon">
                    <i class="bi bi-person"></i>
                    <input 
                      type="text" 
                      class="form-control" 
                      bind:value={formData.name}
                      placeholder="Your Name" 
                      required
                    >
                  </div>
                </div>
              </div>

              <div class="col-md-6">
                <div class="form-group">
                  <div class="input-with-icon">
                    <i class="bi bi-envelope"></i>
                    <input 
                      type="email" 
                      class="form-control" 
                      bind:value={formData.email}
                      placeholder="Email Address" 
                      required
                    >
                  </div>
                </div>
              </div>

              <div class="col-md-6">
                <div class="form-group">
                  <div class="input-with-icon">
                    <i class="bi bi-telephone"></i>
                    <input 
                      type="tel" 
                      class="form-control" 
                      bind:value={formData.phone}
                      placeholder="Phone Number" 
                      required
                    >
                  </div>
                </div>
              </div>

              <div class="col-md-6">
                <div class="form-group">
                  <div class="input-with-icon">
                    <i class="bi bi-text-left"></i>
                    <input 
                      type="text" 
                      class="form-control" 
                      bind:value={formData.subject}
                      placeholder="Tour Interest (e.g., Gorilla Trekking, Safari)" 
                      required
                    >
                  </div>
                </div>
              </div>

              <div class="col-12">
                <div class="form-group">
                  <div class="input-with-icon">
                    <i class="bi bi-chat-dots message-icon"></i>
                    <textarea 
                      class="form-control" 
                      bind:value={formData.message}
                      placeholder="Tell us about your travel plans, preferred dates, group size, and any special requirements..." 
                      style="height: 180px" 
                      required
                    ></textarea>
                  </div>
                </div>
              </div>

              <div class="col-12 text-center">
                <button 
                  type="submit" 
                  class="btn btn-primary btn-submit" 
                  disabled={loading || false}
                >
                  {#if loading}
                    <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Sending...
                  {:else}
                    SEND MESSAGE
                  {/if}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>

  </div>

</section><!-- /Contact Section -->