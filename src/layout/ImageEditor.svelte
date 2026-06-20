<script>
  import InputMultiBlock from '../components/inputs/InputMultiBlock.svelte';
  import InputText from '../components/inputs/InputText.svelte';
  import { getImageUrl } from '../util/tauri.js';
  import { getImageDescription } from '../util/images';
  import InputCheckbox from '../components/inputs/InputCheckbox.svelte';
  import { tick } from 'svelte';

  let {
    activeImage = $bindable(),
    dataset = $bindable()
  } = $props();

  let width = $state(0);
  let height = $state(0);
  let imageUrl = $state('');

  // Create a derived value that triggers when activeImage changes
  let imagePath = $derived(activeImage?.path);

  // Use effect to watch for path changes and load image
  $effect(() => {
    // Access the derived value to create a dependency
    if (imagePath) {
      console.log('[ImageEditor] Loading image:', imagePath);
      
      (async () => {
        await tick();
        const url = await getImageUrl(imagePath);
        console.log('[ImageEditor] Loaded image URL:', imagePath, url ? 'success' : 'failed');
        imageUrl = url;
      })();
    }
  });

</script>

<InputMultiBlock>
  <div class="container">
    <img
      class="relative"
      src={imageUrl}
      alt={activeImage.path}
      loading="lazy"
      onload={(e) => {
        width = e.target.naturalWidth;
        height = e.target.naturalHeight;
      }} />
  </div>
  <div class="text-xs text-zinc-300 break-all">
    {getImageDescription(dataset, activeImage)}
  </div>

  <InputText label="Custom" placeholder={'{custom} interpolated string'} bind:value={activeImage.custom} />

  <InputCheckbox
    label="Export"
    bind:value={activeImage.export}
    onchange={() => {
      dataset.images = dataset.images;
    }} />

  <div class="text-xs text-zinc-600 break-all">
    <div>{width} x {height}</div>
    <div>{activeImage.path}</div>
  </div>
</InputMultiBlock>

<style>
  .container {
    width: 100%;
    padding-bottom: 100%;
    position: relative;
    overflow: hidden;
  }

  .container img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
</style>
