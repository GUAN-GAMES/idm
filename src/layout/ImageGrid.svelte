<script>
  import { getImageUrl } from '../util/tauri.js';
  import { gridImgWidth, imgDisplayStyle, gridImgFilter } from '../util/settings.js';
  import { onMount, onDestroy } from 'svelte';
  import { tick } from 'svelte';
  import IconButton from '../components/IconButton.svelte';
  import InputText from '../components/inputs/InputText.svelte';
  import * as tagFun from '../util/tags.js';

  let {
    images,
    dataset = $bindable(),
    activeImages = $bindable()
  } = $props();

  // Object to store image URLs (more reactive than Map)
  let imageUrls = $state({});

  const loadImageUrl = async (path) => {
    if (!imageUrls[path]) {
      try {
        const url = await getImageUrl(path);
        imageUrls[path] = url;
        console.log(`[ImageGrid] Loaded image: ${path}`);
      } catch (e) {
        console.error(`[ImageGrid] Failed to load ${path}:`, e);
      }
    }
  };

  const loadAllVisibleImages = async (imgList) => {
    console.log(`[ImageGrid] Loading ${imgList.length} images...`);
    const promises = imgList.map(img => loadImageUrl(img.path));
    await Promise.all(promises);
    console.log(`[ImageGrid] Finished loading images, cache size: ${Object.keys(imageUrls).length}`);
  };

  const getGridImages = (i, f) => {
    const filter = f.split(/[\s,]+/);
    filter.forEach((fil) => {
      if (fil.match(/^".*"$/)) {
        const tag = tagFun.resolveTagName(dataset, fil.replace(/"/g, ''));
        if (tag) i = i.filter((img) => img.tags.indexOf(tag.id) >= 0);
      } else if (fil.match(/^!"[^"]*"$/)) {
        const tag = tagFun.resolveTagName(dataset, fil.replace(/^!"(.*)"$/, '$1'));
        if (tag) i = i.filter((img) => img.tags.indexOf(tag.id) < 0);
      } else if (fil.match(/{.*}>[0-9]+/)) {
        const [group, count] = fil.replace(/[{}]/g, '').split('>');
        const tags = dataset.tagGroups.find((g) => g.name == group)?.tags;
        if (tags) i = i.filter((img) => img.tags.filter((tag) => tags.indexOf(tag) >= 0).length > count);
        else if (group == 'any') i = i.filter((img) => img.tags.length > count);
      } else if (fil.match(/{.*}<[0-9]+/)) {
        const [group, count] = fil.replace(/[{}]/g, '').split('<');
        const tags = dataset.tagGroups.find((g) => g.name == group)?.tags;
        if (tags) i = i.filter((img) => img.tags.filter((tag) => tags.indexOf(tag) >= 0).length < count);
        else if (group == 'any') i = i.filter((img) => img.tags.length < count);
      } else {
        i = i.filter((img) => img.path.includes(fil));
      }
    });

    i = i.sort((a, b) => {
      if (!a.export) return 1;
      if (!b.export) return -1;
      return 0;
    });

    return i;
  };

  let gridStyle = $derived(`grid-template-columns: repeat(auto-fill, minmax(${$gridImgWidth}px, 1fr)); grid-auto-rows: ${$gridImgWidth}px; user-select: none;`);
  let visibleImages = $derived(getGridImages(images, $gridImgFilter));
  
  // Create a derived key that changes when visible images change
  let visibleImagesKey = $derived(visibleImages.map(img => img.path).join(','));

  // Load images when visible images list changes
  $effect(() => {
    // Access the derived key to create a dependency
    visibleImagesKey;
    
    (async () => {
      await tick();
      loadAllVisibleImages(visibleImages);
    })();
  });

  const keyDown = (e) => {
    if (activeImages.length > 1) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const index = visibleImages.findIndex((img) => img === activeImages[0]);
      if (index > 0) {
        activeImages = [visibleImages[index - 1]];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const index = visibleImages.findIndex((img) => img === activeImages[0]);
      if (index < visibleImages.length - 1) {
        activeImages = [visibleImages[index + 1]];
      }
    } else if (e.key === 'a' && e.ctrlKey) {
      e.preventDefault();
      activeImages = visibleImages;
    }
  };

  onMount(() => {
    console.log('[ImageGrid] Component mounted, loading initial images');
    loadAllVisibleImages(visibleImages);
    window.addEventListener('keydown', keyDown);
  });

  onDestroy(() => {
    window.removeEventListener('keydown', keyDown);
  });
</script>

<div class="flex flex-col gap-2 divide-y divide-zinc-700 min-h-0" style="grid-template-rows: auto 1fr">
  <div class="grid gap-1 text-lg" style="grid-template-columns: auto auto 1fr auto auto">
    <IconButton
      id="table_rows"
      active={$imgDisplayStyle === 'table'}
      onclick={() => {
        $imgDisplayStyle = 'table';
      }} />
    <IconButton
      id="grid_on"
      active={$imgDisplayStyle === 'grid'}
      onclick={() => {
        $imgDisplayStyle = 'grid';
      }} />
    <InputText bind:value={$gridImgFilter} placeholder={`Filter for path, tags ("tag", !"tag"), or tag counts ({group}>2, {any}<1)`} />
    <input type="range" min="80" max="250" bind:value={$gridImgWidth} />
  </div>
  {#if $imgDisplayStyle === 'grid'}
    <div class="grid gap-2 grow pt-1 pr-1 overflow-auto" style={gridStyle}>
      {#each visibleImages as img (img.path)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          style="background-image: url({imageUrls[img.path]});"
          class="imgdiv cursor-pointer rounded-md drop-shadow-md border border-zinc-900 bg-zinc-900 {!img.export
            ? 'opacity-50 brightness-50'
            : ''} {activeImages.indexOf(img) >= 0 ? 'outline outline-zinc-300' : 'hover:border-zinc-500'}"
              onclick={(e) => {
                if (e.shiftKey) {
                  if (activeImages.indexOf(img) < 0) {
                    activeImages = [...activeImages, img];
                  } else {
                    activeImages = activeImages.filter((i) => i !== img);
                  }
                } else {
                  if (activeImages.length === 1 && activeImages[0] === img) {
                    activeImages = [];
                  } else {
                    activeImages = [img];
                  }
                }
              }}>
        </div>
      {/each}
    </div>
  {:else if $imgDisplayStyle === 'table'}
    <div class="overflow-y-auto">
      <table class="table-auto w-full">
        <thead>
          <tr>
            <th>ID</th>
            <th class="truncate">Path</th>
          </tr>
        </thead>
        <tbody>
          {#each images as img, i (img.path)}
            <tr>
              <td>{i}</td>
              <td class="truncate" style="text-align:right;"><span>{img.path}</span></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>

<style>
  table {
    max-width: 100%;
    display: table;
  }
  .truncate {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 0;
    width: 100%;
  }

  .imgdiv {
    background-image: url("your-image-url");
    background-size:contain;
    background-position: center;
    background-repeat: no-repeat;
  }


</style>
