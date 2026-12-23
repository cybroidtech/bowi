<script lang="ts">
  import { contactApi } from '$lib/utils/appwriteApi';

  export let variant: 'footer' | 'banner' = 'footer';

  let email = '';
  let sending = false;
  let done = false;
  let error = '';

  async function submit() {
    sending = true;
    error = '';
    const response = await contactApi.subscribeNewsletter({ email });
    sending = false;
    if (response.success) {
      done = true;
      email = '';
    } else {
      error = 'We could not subscribe you just now. Please try again.';
    }
  }
</script>

<form class="php-email-form" class:newsletter-form={variant === 'banner'} on:submit|preventDefault={submit}>
  {#if variant === 'footer'}
    <div class="newsletter-form">
      <input type="email" name="email" aria-label="Email address" bind:value={email} required />
      <input type="submit" value={sending ? 'Sending...' : 'Subscribe'} disabled={sending} />
    </div>
  {:else}
    <div class="form-wrapper">
      <input type="email" name="email" class="email-input" aria-label="Email address" placeholder="Your email address" bind:value={email} required />
      <button type="submit" class="subscribe-btn" aria-label="Subscribe" disabled={sending}>
        <i class="bi bi-arrow-right"></i>
      </button>
    </div>
  {/if}

  {#if error}<div class="error-message d-block">{error}</div>{/if}
  {#if done}<div class="sent-message d-block">Thank you, you are on our list.</div>{/if}

  {#if variant === 'banner'}
    <div class="trust-indicators">
      <i class="bi bi-lock"></i>
      <span>We protect your privacy. Unsubscribe anytime.</span>
    </div>
  {/if}
</form>
