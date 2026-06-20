<script>
  import Button from '../components/Button.svelte';
  import InputMultiBlock from '../components/inputs/InputMultiBlock.svelte';
  import InputSelect from '../components/inputs/InputSelect.svelte';
  import InputWrap from '../components/inputs/InputWrap.svelte';
  import { recentDatasets } from '../util/settings';
  import { setUnsavedIndicator, setFilename } from '../util/window'
  import * as dataset from '../util/dataset.js';

  let {
    datasetPath = $bindable(),
    activeDataset = $bindable()
  } = $props();

  let loadError = $state(undefined);

  setUnsavedIndicator(false);
  setFilename("")

  const loadDataset = async () => {
    try {
      loadError = undefined;
      ({ dataset: activeDataset, path: datasetPath } = await dataset.load(datasetPath));
    } catch (e) {
      loadError = `Failed to load dataset: ${e.message}`;
      // Remove from recent datasets if file doesn't exist
      recentDatasets.update(d => d.filter((d) => d !== datasetPath));
    }
  };
</script>

<div class="flex h-screen">
  <div class="m-auto w-96">
    <InputMultiBlock>
      <InputSelect label={'Recent Datasets'} array={$recentDatasets} bind:value={datasetPath} empty={'No datasets'} />
      <InputWrap>
        <Button
          text={'Load Dataset'}
          col={'sky'}
          click={loadDataset} />
        <Button
          text={'Create Dataset'}
          col={'indigo'}
          css={'mt-2'}
          click={async () => {
            try {
              loadError = undefined;
              ({ dataset: activeDataset, path: datasetPath } = await dataset.create());
            } catch (e) {
              loadError = `Failed to create dataset: ${e.message}`;
            }
          }} />
        <Button
        text={'Remove Dataset'}
        col={'zinc'}
        css={'mt-2'}
        click={async () => {
          recentDatasets.update(d => d.filter((d) => d !== datasetPath));
          loadError = undefined;
        }} />
        {#if loadError}
          <p class="text-red-500 text-xs mt-2">{loadError}</p>
        {/if}
      </InputWrap>
    </InputMultiBlock>
  </div>
</div>
