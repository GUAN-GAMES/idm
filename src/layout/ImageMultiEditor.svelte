<script>
  import InputMultiBlock from '../components/inputs/InputMultiBlock.svelte';
  import { getImageUrl } from '../util/tauri.js';
  import InputCheckbox from '../components/inputs/InputCheckbox.svelte';

  let {
    activeImages = $bindable(),
    dataset = $bindable()
  } = $props();

  let exportAll = $state(activeImages.every((img) => img.export));
  let imageUrls = $state({});

  $effect(async () => {
    // Preload all active image URLs
    const promises = activeImages.map(async (img) => {
      if (!imageUrls[img.path]) {
        const url = await getImageUrl(img.path);
        imageUrls[img.path] = url;
      }
    });
    await Promise.all(promises);
  });

</script>

<InputMultiBlock>
  <span class="text-xs text-zinc-300">Editing {activeImages.length} images. Clicking tags will toggle them for all selected images.</span>
  <div class="grid gap-2" style="grid-template-columns: repeat(4, 1fr);">
    {#each activeImages.slice().reverse() as img}
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
      <img
        class="rounded-md w-full shadow-md cursor-pointer"
        src={imageUrls[img.path]}
        alt={img.path}
        loading="lazy"
        onclick={(e) => {
          if (e.shiftKey) {
            activeImages.splice(activeImages.indexOf(img), 1);
            activeImages = activeImages;
          } else {
            activeImages = [img];
          }
        }} />
    {/each}
  </div>

  <InputCheckbox
    label="Export all"
    bind:value={exportAll}
    onchange={() => {
      activeImages.forEach((img) => {
        img.export = exportAll;
      });
      activeImages = activeImages;
    }} />
</InputMultiBlock>
