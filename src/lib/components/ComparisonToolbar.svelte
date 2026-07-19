<script lang="ts">
	import { Button } from '$lib/shadcn/components/ui/button/index.js';
	import { Input } from '$lib/shadcn/components/ui/input/index.js';

	let {
		previewText,
		onPreviewTextChange,
		canAdd,
		onAdd,
		baseFamily,
		correctionEnabled,
		onCorrectionEnabledChange
	}: {
		previewText: string;
		onPreviewTextChange: (text: string) => void;
		canAdd: boolean;
		onAdd: () => void;
		baseFamily: string;
		correctionEnabled: boolean;
		onCorrectionEnabledChange: (enabled: boolean) => void;
	} = $props();
</script>

<div class="flex flex-col gap-3 border-b border-border pb-4">
	<div class="flex flex-wrap items-end gap-3">
		<label class="flex min-w-0 flex-1 flex-col gap-1">
			<span class="text-muted-foreground text-xs">Preview text</span>
			<Input
				value={previewText}
				oninput={(e) => onPreviewTextChange(e.currentTarget.value)}
				placeholder="Preview text"
			/>
		</label>
		<label class="flex items-center gap-2 pb-2 text-sm">
			<input
				type="checkbox"
				class="size-4 accent-foreground"
				checked={correctionEnabled}
				onchange={(e) => onCorrectionEnabledChange(e.currentTarget.checked)}
			/>
			<span>Toggle correction</span>
		</label>
		<Button type="button" disabled={!canAdd} onclick={onAdd}>Add font</Button>
	</div>
	<p class="text-muted-foreground text-xs">Base: {baseFamily}</p>
</div>
