<script>
  let {
    text = '',
    css = '',
    col = 'zinc',
    click = () => {},
    disabled = false
  } = $props();

  const colorClasses = {
    zinc: 'bg-zinc-500 hover:bg-zinc-400 text-zinc-800',
    sky: 'bg-sky-500 hover:bg-sky-400 text-sky-950',
    indigo: 'bg-indigo-500 hover:bg-indigo-400 text-indigo-950',
    disabled: 'bg-zinc-600 text-zinc-800',
    green: 'bg-green-500 hover:bg-green-400 text-green-800',
  };

  let cols = $derived(colorClasses[disabled ? 'disabled' : col]);
</script>

<div>
  <button
    onclick={click}
    {disabled}
    class="font-semibold py-1 text-xs {cols} w-full rounded-md {css} disabled:opacity-75 drop-shadow-md">{text}</button>
</div>
