<script>
    import "../app.css";
    import { browser } from "$app/environment";
    import Footer from "$lib/components/Footer.svelte";
    import Header from "$lib/components/Header.svelte";
    
    import AOS from 'aos';
    import { onMount } from "svelte";
    
    onMount(() => {
      
      // Initialize AOS (Animate On Scroll)
		AOS.init({
			duration: 600,
			easing: 'ease-in-out',
			once: true,
			mirror: false
		});
    })
</script>

<svelte:head>
    <title>Home - Bowi Tours & Travel</title>
    <meta
        name="description"
        content="Discover the best tours and travel destinations with Bowi Tours & Travel. Explore our wide range of packages and experiences."
    />
    <meta
        name="keywords"
        content="tours, travel, destinations, packages, experiences, adventure, luxury, family, group, honeymoon"
    />
    
    
    <!-- Vendor CSS Files -->
    <link href="/assets/vendor/bootstrap/css/bootstrap.min.css" rel="stylesheet">
    <link href="/assets/vendor/bootstrap-icons/bootstrap-icons.css" rel="stylesheet">
    <link href="/assets/vendor/aos/aos.css" rel="stylesheet">
    <link href="/assets/vendor/swiper/swiper-bundle.min.css" rel="stylesheet">
    <link href="/assets/vendor/glightbox/css/glightbox.min.css" rel="stylesheet">
  
    <!-- Main CSS File -->
    <link href="/assets/css/main.css" rel="stylesheet">

</svelte:head>

<Header />

<main class="main">
    <slot />
</main>

<Footer />

{#if browser}
    <!-- Vendor JS Files -->
    <script src="/assets/vendor/bootstrap/js/bootstrap.bundle.min.js"></script>
    <script src="/assets/vendor/aos/aos.js"></script>
    <script src="/assets/vendor/purecounter/purecounter_vanilla.js"></script>
    <script src="/assets/vendor/swiper/swiper-bundle.min.js"></script>
    <script src="/assets/vendor/isotope-layout/isotope.pkgd.min.js"></script>
    <script src="/assets/vendor/imagesloaded/imagesloaded.pkgd.min.js"></script>
    
    <!-- <script src="/assets/vendor/glightbox/js/glightbox.min.js"></script> -->

<!-- Main JS File -->
    <script src="/assets/js/main.js"></script>
{/if}
