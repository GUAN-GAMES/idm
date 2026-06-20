<script>
  import InputMultiBlock from '../components/inputs/InputMultiBlock.svelte';
  import InputText from '../components/inputs/InputText.svelte';
  import Button from '../components/Button.svelte';
  import { getImageDescription, getImageExportPath } from '../util/images.js';
  import InputNumber from '../components/inputs/InputNumber.svelte';
  import { invoke } from '@tauri-apps/api/tauri';
  import { createDir, removeDir } from '@tauri-apps/api/fs';
  import InputCheckbox from '../components/inputs/InputCheckbox.svelte';
  import { getClearFolder } from '../util/dataset';

  let { dataset = $bindable(undefined) } = $props();

  let exportStatus = $state('Export');
  let exportError = $state(undefined);
  let clearFolder = $derived(dataset && getClearFolder(dataset));
</script>

<div class="overflow-y-auto">
  <InputMultiBlock>
    <p class="text-sm font-medium text-zinc-400">Export Images</p>
    <div>
      <InputCheckbox label="Center crop" bind:value={dataset.exportCrop} />
      {#if dataset.exportCrop}
        <div class="grid grid-cols-2 gap-2 mt-2">
          <InputNumber label={'Crop Width'} bind:value={dataset.exportCropWidth} />
          <InputNumber label={'Crop Height'} bind:value={dataset.exportCropHeight} />
        </div>
      {/if}
    </div>

    <div>
      <InputCheckbox label="Resize" bind:value={dataset.exportResize} />
      {#if dataset.exportResize}
        <div class="grid grid-cols-2 gap-2 mt-2">
          <InputNumber label={'Resize Width'} bind:value={dataset.exportWidth} />
          <InputNumber label={'Resize Height'} bind:value={dataset.exportHeight} />
        </div>
      {/if}
    </div>
    <div>
      <InputCheckbox label="Flatten alpha and replace with RGB color" bind:value={dataset.exportFlattenAlpha} />
      {#if dataset.exportFlattenAlpha}
        <div class="grid grid-cols-3 gap-2 mt-2">
          <InputNumber min={0} max={255} label={''} bind:value={dataset.exportReplaceAlphaColor[0]} />
          <InputNumber min={0} max={255} label={''} bind:value={dataset.exportReplaceAlphaColor[1]} />
          <InputNumber min={0} max={255} label={''} bind:value={dataset.exportReplaceAlphaColor[2]} />
        </div>
      {/if}
    </div>

    <div>
      <InputText
        placeholder={'Export path, can contain {group} name to extrapolate tags'}
        label={'Export Path'}
        bind:value={dataset.exportPath}
        path={'folder'} />
    </div>
    <div>
      <InputCheckbox label="Clear target folder before export" bind:value={dataset.exportClear} />
      {#if dataset.exportClear}
        <span class="text-xs text-zinc-500">"{clearFolder}" will be cleared recursively</span>
      {/if}
    </div>
    <div class="grid grid-cols-2 gap-2">
      <Button
        text={exportStatus}
        col={'green'}
        click={async () => {
          try {
            const filtered = dataset.images.filter((img) => img.export);
            let done = 0,
              max = filtered.length;
            exportError = undefined;
            exportStatus = `Exporting: Clearing old folders`;

            filtered.forEach((img) => {
              getImageExportPath(dataset, img, filtered);
            });

            if (dataset.exportClear) {
              const clearPath = getClearFolder(dataset);
              try {
                await removeDir(clearPath, { recursive: true });
              } catch (e) {
                // folder may not exist yet
              }
            }

            let createdFolders = new Set();
            exportStatus = `Exporting: Creating new folders`;
            await Promise.all(
              filtered.map(async (img, i) => {
                const exportPath = getImageExportPath(dataset, img, filtered);
                if (!createdFolders.has(exportPath)) {
                  createdFolders.add(exportPath);
                  return createDir(exportPath, { recursive: true });
                }
              })
            );

            exportStatus = `Exporting: 0/${max}`;
            let tasks = filtered.map(async (img, i) => {
              const cropwidth = dataset.exportCrop ? dataset.exportCropWidth : 0;
              const cropheight = dataset.exportCrop ? dataset.exportCropHeight : 0;
              const width = dataset.exportResize ? dataset.exportWidth : 0;
              const height = dataset.exportResize ? dataset.exportHeight : 0;

              return invoke('export_image', {
                imgPath: img.path,
                exportPath: getImageExportPath(dataset, img, filtered) + i + '.png',
                description: getImageDescription(dataset, img),
                width,
                height,
                cropwidth,
                cropheight,
                flattenalpha: dataset.exportFlattenAlpha,
                replacealphacolor: dataset.exportReplaceAlphaColor,
              }).then(() => (exportStatus = `Exporting: ${++done}/${max}`));
            });

            Promise.all(tasks).then(() => {
              exportStatus = `Done: ${max}/${max}`;
            });
          } catch (e) {
            exportError = e;
            exportStatus = 'Error';
          }
        }} />
      <Button
        text={'Reveal in Explorer'}
        col={'zinc'}
        click={() => {
          invoke('open_explorer', { path: getClearFolder(dataset) });
        }} />
      {#if exportError !== undefined}
        <p class="text-red-500 text-xs">{exportError}</p>
      {/if}
    </div>
  </InputMultiBlock>
</div>
