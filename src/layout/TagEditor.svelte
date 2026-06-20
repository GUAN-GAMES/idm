<script>
  import Button from '../components/Button.svelte';
  import IconButton from '../components/IconButton.svelte';
  import InputMultiBlock from '../components/inputs/InputMultiBlock.svelte';
  import InputText from '../components/inputs/InputText.svelte';
  import InputTextArray from '../components/inputs/InputTextArray.svelte';
  import InputTextarea from '../components/inputs/InputTextarea.svelte';
  import * as tagFun from '../util/tags';

  let {
    dataset = $bindable(),
    activeImages = $bindable(undefined)
  } = $props();

  let editGroup = $state(undefined);
  let editTags = $derived(editGroup && tagFun.getGroupTagData(editGroup, dataset));

  const imgWithTagCount = (id) => {
    return activeImages.filter((image) => image.tags.indexOf(id) >= 0).length;
  };

  const resolveTagCss = (tagId, activeImages) => {
    let css = 'focus-visible:outline-none text-xs font-bold shadow-md rounded-md px-2 mr-1 mb-0.5 ';
    let count = imgWithTagCount(tagId);

    if (count === 0) {
      css += 'bg-zinc-700 text-zinc-400 border border-zinc-800';
    } else if (count === activeImages.length) {
      css += 'bg-zinc-500 text-zinc-200 border border-zinc-200';
    } else {
      css += 'bg-zinc-700 text-zinc-400 border border-zinc-300';
    }

    return css;
  };

  const forceUpdate = (key, val) => {
    if (editGroup[key] !== val) {
      editGroup[key] = val;
      dataset = dataset;
    }
  };
</script>

<InputTextarea
  label={'Description Template String'}
  bind:value={dataset.descriptionString}
  placeholder={'Template string for image description, containing {groupNames} or {custom}'} />
{#if editGroup !== undefined}
  <div class="grid grid-cols-2 gap-2">
    <InputText label={'Group Name'} bind:value={editGroup.name} />
    <InputText
      label={'Join String'}
      placeholder={"' ' or ', ' etc."}
      bind:value={editGroup.join}
      oninput={(e) => {
        forceUpdate('join', e.target.value);
      }} />
    <InputText
      label={'Prefix'}
      placeholder={"e.g. 'With a'"}
      bind:value={editGroup.prefix}
      oninput={(e) => {
        forceUpdate('prefix', e.target.value);
      }} />
    <InputText
      label={'Suffix'}
      placeholder={"e.g. ' hilt.'"}
      bind:value={editGroup.suffix}
      oninput={(e) => {
        forceUpdate('suffix', e.target.value);
      }} />
  </div>

  <InputTextArray
    label={'Tag List'}
    array={editTags}
    elementBindKey={'name'}
    createFun={() => {
      tagFun.createTag(editGroup, dataset);
      dataset = dataset;
    }}
    deleteFun={(tag) => {
      tagFun.removeTag(tag, dataset);
      dataset = dataset;
    }} />
  <div class="grid grid-cols-2 gap-2">
    <Button
      text={'Ok'}
      col={'green'}
      click={() => {
        editGroup = undefined;
      }} />
    <Button
      text={'Remove'}
      col={'zinc'}
      click={() => {
        tagFun.removeTagGroup(editGroup, dataset);
        dataset = dataset;
        editGroup = undefined;
      }} />
  </div>
{:else}
  {#each dataset.tagGroups as group}
    <InputMultiBlock dense={true}>
      <span class="text-xs font-bold text-zinc-300 block mb-1"
        >{group.name}
        <span class="float-right">
          <IconButton
            css={'text-sm'}
            id="edit"
            onclick={() => {
              editGroup = group;
            }} />
        </span>
      </span>

      {#each group.tags as tagId}
        <button
          class={resolveTagCss(tagId, activeImages)}
          onclick={() => {
            if (imgWithTagCount(tagId) === 0) {
              activeImages.forEach((img) => tagFun.enableTagIdOnImage(img, tagId));
            } else {
              activeImages.forEach((img) => tagFun.disableTagIdOnImage(img, tagId));
            }
            dataset = dataset;
          }}>
          {tagFun.resolveTagId(dataset, tagId).name}
        </button>
      {/each}
    </InputMultiBlock>
  {/each}

  <div class="text-sm">
    <IconButton
      id="add"
      css="text-md"
      active={true}
      onclick={() => {
        tagFun.createTagGroup(dataset);
        dataset = dataset;
      }} />
  </div>
{/if}
