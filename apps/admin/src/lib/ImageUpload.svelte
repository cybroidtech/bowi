<script lang="ts">
  import { Button, Label, Spinner, Alert } from 'flowbite-svelte';
  import { TrashBinOutline, CloudArrowUpOutline, ImageOutline } from 'flowbite-svelte-icons';
  import { imageService } from '$lib/services/imageService';
  import { getImageUrl } from '$lib/utils/image';

  interface Props {
    value?: string; // Current image file ID or URL
    label?: string;
    accept?: string;
    maxSize?: number; // in MB
    preview?: boolean;
    previewSize?: 'small' | 'medium' | 'large';
    disabled?: boolean;
    required?: boolean;
    error?: string;
    onUpload?: (fileId: string) => void;
    onDelete?: () => void;
    onError?: (error: string) => void;
  }

  let {
    value = $bindable(''),
    label = 'Upload Image',
    accept = 'image/*',
    maxSize = 5,
    preview = true,
    previewSize = 'medium',
    disabled = false,
    required = false,
    error = '',
    onUpload,
    onDelete,
    onError
  }: Props = $props();

  let fileInput: HTMLInputElement;
  let uploading = $state(false);
  let dragActive = $state(false);
  let localError = $state('');

  const displayError = $derived(error || localError);

  const previewUrl = $derived(value ? getImageUrl(value) : null);

  const previewClasses = $derived(() => {
    switch (previewSize) {
      case 'small':
        return 'h-20 w-20';
      case 'large':
        return 'h-48 w-48';
      default:
        return 'h-32 w-32';
    }
  });

  const handleFileSelect = async (file: File) => {
    if (!file) return;

    // Reset errors
    localError = '';
    if (onError) onError('');

    // Validate file type
    if (!file.type.startsWith('image/')) {
      const errorMsg = 'Please select a valid image file';
      localError = errorMsg;
      if (onError) onError(errorMsg);
      return;
    }

    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      const errorMsg = `File size must be less than ${maxSize}MB`;
      localError = errorMsg;
      if (onError) onError(errorMsg);
      return;
    }

    uploading = true;

    try {
      const result = await imageService.uploadImage(file);

      if (result.success && result.fileId) {
        value = result.fileId;
        if (onUpload) onUpload(result.fileId);
      } else {
        const errorMsg = result.error || 'Upload failed';
        localError = errorMsg;
        if (onError) onError(errorMsg);
      }
    } catch {
      const errorMsg = 'Upload failed. Please try again.';
      localError = errorMsg;
      if (onError) onError(errorMsg);
    } finally {
      uploading = false;
    }
  };

  const handleInputChange = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDelete = async () => {
    if (!value) return;

    try {
      // Only delete if it's an Appwrite file ID (not an external URL)
      if (value && !value.startsWith('http')) {
        await imageService.deleteImage(value);
      }

      value = '';
      if (fileInput) fileInput.value = '';
      if (onDelete) onDelete();
    } catch {
      const errorMsg = 'Failed to delete image';
      localError = errorMsg;
      if (onError) onError(errorMsg);
    }
  };

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    dragActive = true;
  };

  const handleDragLeave = (event: DragEvent) => {
    event.preventDefault();
    dragActive = false;
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    dragActive = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const triggerFileInput = () => {
    if (!disabled && fileInput) {
      fileInput.click();
    }
  };
</script>

<div class="space-y-3">
  <!-- Label -->
  <Label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
    {label}
    {#if required}
      <span class="text-red-500">*</span>
    {/if}
  </Label>

  <!-- Upload Area -->
  <div
    class="relative rounded-lg border-2 border-dashed p-6 transition-colors duration-200 {dragActive
      ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
      : 'border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500'} {disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}"
    role="button"
    tabindex={disabled ? -1 : 0}
    ondragover={handleDragOver}
    ondragleave={handleDragLeave}
    ondrop={handleDrop}
    onclick={triggerFileInput}
    onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && triggerFileInput()}
  >
    <!-- Hidden File Input -->
    <input bind:this={fileInput} type="file" {accept} {disabled} {required} class="sr-only" onchange={handleInputChange} />

    {#if uploading}
      <!-- Uploading State -->
      <div class="text-center">
        <Spinner size="8" class="mx-auto mb-2" />
        <p class="text-sm text-gray-600 dark:text-gray-400">Uploading image...</p>
      </div>
    {:else if previewUrl && preview}
      <!-- Image Preview -->
      <div class="flex flex-col items-center space-y-3">
        <img src={previewUrl} alt="Preview" class="rounded-lg object-cover {previewClasses}" />
        <div class="flex space-x-2">
          <Button
            size="sm"
            color="gray"
            onclick={(e) => {
              e.stopPropagation();
              triggerFileInput();
            }}
          >
            <CloudArrowUpOutline class="mr-2 h-4 w-4" />
            Change Image
          </Button>
          <Button
            size="sm"
            color="red"
            onclick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
          >
            <TrashBinOutline class="mr-2 h-4 w-4" />
            Remove
          </Button>
        </div>
      </div>
    {:else}
      <!-- Upload Prompt -->
      <div class="text-center">
        <ImageOutline class="mx-auto mb-4 h-12 w-12 text-gray-400" />
        <div class="space-y-1">
          <p class="text-sm font-medium text-gray-900 dark:text-white">
            {dragActive ? 'Drop your image here' : 'Click to upload or drag and drop'}
          </p>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            PNG, JPG, GIF, WebP up to {maxSize}MB
          </p>
        </div>
      </div>
    {/if}
  </div>

  <!-- Current Image Info (when not showing preview) -->
  {#if value && !preview}
    <div class="flex items-center justify-between rounded-md bg-gray-50 p-3 dark:bg-gray-800">
      <div class="flex items-center space-x-2">
        <ImageOutline class="h-5 w-5 text-gray-400" />
        <span class="text-sm text-gray-700 dark:text-gray-300">
          {value.startsWith('http') ? 'External image' : 'Uploaded image'}
        </span>
      </div>
      <Button size="xs" color="red" onclick={handleDelete}>
        <TrashBinOutline class="h-3 w-3" />
      </Button>
    </div>
  {/if}

  <!-- Error Message -->
  {#if displayError}
    <Alert color="red" class="text-sm">
      {displayError}
    </Alert>
  {/if}
</div>
