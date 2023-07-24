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
  let disabled = false;

  let results = [];
  const sample = () => {
    // copy dataset.images
    let remaining = dataset.images.filter((img) => img.export || disabled);

    results.length = 0;
    for (let i = 0; i < amount; ++i) {
      // if we're out of images, end
      if (remaining.length === 0) break;
      // get a random image
      const img = remaining[Math.floor(Math.random() * remaining.length)];
      // make description
      console.log(img)
      const description = dataset.samplePrefix + getImageDescription(dataset, img) + dataset.sampleSuffix;
      results.push(description);
      // remove it from the list, indexof
      remaining.splice(remaining.indexOf(img), 1);
    }

    results = results;
  };
  sample();

  const generate = () => {
    // iterate the dataset and, for every group, get the tag counts
    let allTagsGrouped = new Map()
    let totalCount = 0;
    for(let i = 0; i < dataset.images.length; ++i) {
      const img = dataset.images[i];
      if (!img.export && !disabled) continue;
      
      for(let j = 0; j < img.tags.length; ++j) {
        const tag = img.tags[j];
        // find out which group this key is part of
        const group = dataset.tagGroups.find((g) => g.tags.includes(tag));
        // ensure allTagsGrouped has this group
        if (!allTagsGrouped.has(group)) allTagsGrouped.set(group, []);
        // add tag to group count
        const groupCount = allTagsGrouped.get(group);
        groupCount.push(tag)
        totalCount++
      }
    }

    // make fake descriptions by sampling from tag count
    results.length = 0;
    for (let i = 0; i < amount; ++i) {
      // select a random tag from every group
      const tags = [];
      for (const [group, groupCount] of allTagsGrouped.entries()) {
        const tag = groupCount[Math.floor(Math.random() * groupCount.length)];
        tags.push(tag);
      }
      // make fake image to pass into function
      const img = { tags, path: "", custom: ""};
      console.log(img)
      const description = dataset.samplePrefix + getImageDescription(dataset, img) + dataset.sampleSuffix;
      results.push(description);
    }
  };
</script>

<div class="overflow-y-auto">
  <InputMultiBlock>
    <p class="text-sm font-medium text-zinc-400">Sample Descriptions</p>

    <InputCheckbox label={'Include images not selected for export'} bind:value={disabled} />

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
