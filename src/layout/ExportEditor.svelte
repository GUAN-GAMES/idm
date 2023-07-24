<script>
  import InputMultiBlock from '../components/inputs/InputMultiBlock.svelte';
  import InputTextarea from '../components/inputs/InputTextarea.svelte';
  import InputText from '../components/inputs/InputText.svelte';
  import InputSelect from '../components/inputs/InputSelect.svelte';
  import Button from '../components/Button.svelte';
  import { getImageDescription, getImageExportPath } from '../util/images.js';
  import IconButton from '../components/IconButton.svelte';
  import InputNumber from '../components/inputs/InputNumber.svelte';
  import { invoke } from '@tauri-apps/api/tauri';
  import { createDir, removeDir } from '@tauri-apps/api/fs';
  import InputCheckbox from '../components/inputs/InputCheckbox.svelte';
  import { getClearFolder } from '../util/dataset';

  export let dataset = undefined;

  let exportStatus = 'Export';
  let exportError = undefined;
  $: clearFolder = dataset && getClearFolder(dataset);
</script>

<div class="overflow-y-auto">
  <InputMultiBlock>
    <p class="text-sm font-medium text-zinc-400">Export Images</p>
    <!-- crop if desired -->
    <div>
      <InputCheckbox label="Center crop" bind:value={dataset.exportCrop} />
      {#if dataset.exportCrop}
        <div class="grid grid-cols-2 gap-2 mt-2">
          <InputNumber label={'Crop Width'} bind:value={dataset.exportCropWidth} />
          <InputNumber label={'Crop Height'} bind:value={dataset.exportCropHeight} />
        </div>
      {/if}
    </div>

    <!-- resize if desired -->
    <div>
      <InputCheckbox label="Resize" bind:value={dataset.exportResize} />
      {#if dataset.exportResize}
        <div class="grid grid-cols-2 gap-2 mt-2">
          <InputNumber label={'Resize Width'} bind:value={dataset.exportWidth} />
          <InputNumber label={'Resize Height'} bind:value={dataset.exportHeight} />
        </div>
      {/if}
    </div>
    <!-- flatten alpha channel if desired -->
    <div>
      <InputCheckbox label="Flatten alpha and replace with RGB color" bind:value={dataset.exportFlattenAlpha} />
      <!-- if flatten alpha, check if replace color -->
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

            // first, ensure that all images have proper paths
            // this throws if any image fails, resulting in no export or deletion attempts
            filtered.forEach((img) => {
              getImageExportPath(dataset, img, filtered);
            });

            if (dataset.exportClear) {
              const clearPath = getClearFolder(dataset);
              try {
                // remove the folder and all its contents
                await removeDir(clearPath, { recursive: true });
              } catch (e) {
                // this fails if the folder does not yet exist. we ignore that error
              }
            }

            // create all the folders
            let createdFolders = new Set();
            exportStatus = `Exporting: Creating new folders`;
            await Promise.all(
              filtered.map(async (img, i) => {
                // create folders - avoid double work if already made
                const exportPath = getImageExportPath(dataset, img, filtered);
                if (!createdFolders.has(exportPath)) {
                  createdFolders.add(exportPath);
                  return createDir(exportPath, { recursive: true });
                }
              })
            );
 
            // array of tasks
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
