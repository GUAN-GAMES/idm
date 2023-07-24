<script>
  import Button from '../components/Button.svelte';
  import InputCheckbox from '../components/inputs/InputCheckbox.svelte';
  import InputMultiBlock from '../components/inputs/InputMultiBlock.svelte';
  import InputNumber from '../components/inputs/InputNumber.svelte';
  import InputText from '../components/inputs/InputText.svelte';
  import InputTextarea from '../components/inputs/InputTextarea.svelte';
  import { getImageDescription } from '../util/images';
  export let dataset = undefined;

  let amount = 10;
  let includeDisabled = false
  let removeCommas = true

  let results = [];
  const sample = () => {
    // copy dataset.images
    let remaining = dataset.images.filter((img) => img.export || includeDisabled);

    results.length = 0;
    for (let i = 0; i < amount; ++i) {
      // if we're out of images, end
      if (remaining.length === 0) break;
      // get a random image
      const img = remaining[Math.floor(Math.random() * remaining.length)];
      // make description
      let description = dataset.samplePrefix + getImageDescription(dataset, img) + dataset.sampleSuffix;
      if(removeCommas)
        description = description.replaceAll(",", "");
      results.push(description);
      // remove it from the list, indexof
      remaining.splice(remaining.indexOf(img), 1);
    }

    results = results;
  };
  sample();

  const generate = () => {
    // make fake descriptions by sampling tags from groups
    results.length = 0;
    for (let i = 0; i < amount; ++i) {
      // select a random tag from every group
      const tags = [];
      for (const group of dataset.tagGroups) {
        const tag = group.tags[Math.floor(Math.random() * group.tags.length)];
        tags.push(tag);
      }
      // make fake image to pass into function
      const img = { tags, path: "", custom: ""};
      let description = dataset.samplePrefix + getImageDescription(dataset, img) + dataset.sampleSuffix;
      if(removeCommas)
        description = description.replaceAll(",", "");
      results.push(description);
    }
  };
</script>

<div class="overflow-y-auto">
  <InputMultiBlock>
    <p class="text-sm font-medium text-zinc-400">Sample Descriptions</p>

    <InputCheckbox label={'Include images not selected for export'} bind:value={includeDisabled} />
    <InputCheckbox label={'Remove commas'} bind:value={removeCommas} />

    <div class="grid grid-cols-3 gap-2">
      <InputNumber label={'Amount'} bind:value={amount} />
      <InputText label={'Prefix'} bind:value={dataset.samplePrefix} />
      <InputText label={'Suffix'} bind:value={dataset.sampleSuffix} />
    </div>

    <div class="grid grid-cols-5 gap-2">
      <Button text={'Sample Dataset'} click={sample} />
      <Button text={'Generate Random'} click={generate} />
    </div>

    <div class="text-xs font-mono bg-zinc-900 p-3 border-radius-2 rounded-md">
      {#each results as result}
        <div>{result}</div>
      {/each}
    </div>
  </InputMultiBlock>
</div>
