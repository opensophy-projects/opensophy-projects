<script lang="ts">
	import SolarIcon from "@iconify/svelte/dist/OfflineIcon.svelte";
	import playIcon from "@iconify-icons/solar/play-bold-duotone";
	import pauseIcon from "@iconify-icons/solar/pause-bold-duotone";
	import muteIcon from "@iconify-icons/solar/volume-cross-bold-duotone";
	import volumeIcon from "@iconify-icons/solar/volume-loud-bold-duotone";
	import exitIcon from "@iconify-icons/solar/quit-full-screen-bold-duotone";
	import expandIcon from "@iconify-icons/solar/full-screen-bold-duotone";
	import { scale } from "svelte/transition";
	import { onMount, onDestroy, tick } from "svelte";
	import { gsap } from "gsap";
	import { Flip } from "gsap/Flip";
	import { registerPluginOnce } from "$lib/helpers/gsap";
	import { cn } from "$lib/utils/cn";
	import VideoSlider from "./VideoSlider.svelte";

	type Props = {
		src: string;
		poster?: string;
		autoplay?: boolean;
		muted?: boolean;
		loop?: boolean;
		hideControls?: boolean;
		class?: string;
	};

	let {
		src,
		poster,
		autoplay = false,
		muted = $bindable(true),
		loop = false,
		hideControls = false,
		class: className,
	}: Props = $props();

	let videoRef: HTMLVideoElement | undefined;
	let containerRef: HTMLElement | undefined;
	let controlsRef: HTMLElement | undefined;
	let bgRef: HTMLElement | undefined;
	let isPlaying = $state(false);
	let isHovered = $state(false);
	let currentTime = $state(0);
	let duration = $state(0);
	let isScrubbing = $state(false);
	let isLayoutFullscreen = $state(false);
	let isExpanded = $state(false);
	let placeholder: HTMLElement | null = null;
	let originalParent: ParentNode | null = null;
	let originalNextSibling: Node | null = null;
	let ctx: gsap.Context | null = null;
	let currentTimeStr = $derived(formatTime(currentTime));
	let durationStr = $derived(formatTime(duration));
	let rafId: number;

	const attachVideoRef = (node: HTMLVideoElement) => {
		videoRef = node;
	};

	const attachContainerRef = (node: HTMLElement) => {
		containerRef = node;
		ctx = gsap.context(() => undefined, node);
		return () => {
			ctx?.revert();
			ctx = null;
		};
	};

	const attachControlsRef = (node: HTMLElement) => {
		controlsRef = node;
	};

	const attachBgRef = (node: HTMLElement) => {
		bgRef = node;
	};

	onMount(() => {
		registerPluginOnce(Flip);
	});

	async function toggleFullscreen() {
		if (!containerRef) return;
		const container = containerRef;
		const state = Flip.getState(container, { props: "borderRadius" });
		if (!isExpanded) {
			isExpanded = true;

			if (!isLayoutFullscreen) {
				originalParent = container.parentNode;
				originalNextSibling = container.nextSibling;
				const rect = container.getBoundingClientRect();
				placeholder = document.createElement("div");
				placeholder.style.width = `${rect.width.toString()}px`;
				placeholder.style.height = `${rect.height.toString()}px`;

				if (originalParent) {
					originalParent.insertBefore(placeholder, container);
				}
				document.body.appendChild(container);
				isLayoutFullscreen = true;
			}
			await tick();

			Flip.from(state, {
				duration: 0.5,
				ease: "power4.inOut",
				absolute: true,
				zIndex: 9999,
			});
		} else {
			isExpanded = false;

			if (placeholder) {
				Flip.fit(container, placeholder, {
					duration: 0.5,
					ease: "power4.inOut",
					absolute: true,
					borderRadius: "1rem",
					onComplete: () => {
						isLayoutFullscreen = false;

						if (placeholder?.parentNode) {
							placeholder.parentNode.insertBefore(container, placeholder);
							placeholder.remove();
							placeholder = null;
						} else if (originalParent) {
							if (originalNextSibling) {
								originalParent.insertBefore(container, originalNextSibling);
							} else {
								originalParent.appendChild(container);
							}
						}
						gsap.set(container, { clearProps: "all" });
					},
				});
			} else {
				isLayoutFullscreen = false;
				await tick();
			}
		}
	}

	function formatTime(seconds: number) {
		if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
		const m = Math.floor(seconds / 60);
		const s = Math.floor(seconds % 60);
		return `${m.toString()}:${s.toString().padStart(2, "0")}`;
	}

	function updateTime() {
		if (videoRef && !isScrubbing && !videoRef.paused) {
			currentTime = videoRef.currentTime;
		}
		rafId = requestAnimationFrame(updateTime);
	}

	function togglePlay() {
		if (hideControls) return;
		if (!videoRef) return;

		if (videoRef.paused) {
			void videoRef.play();
		} else {
			videoRef.pause();
		}
	}

	function toggleMute() {
		if (videoRef) {
			muted = !muted;
		}
	}

	function onPlay() {
		isPlaying = true;
		rafId = requestAnimationFrame(updateTime);
	}

	function onPause() {
		isPlaying = false;
		if (typeof cancelAnimationFrame !== "undefined") {
			cancelAnimationFrame(rafId);
		}
	}

	function onLoadedMetadata() {
		if (!videoRef) return;
		duration = videoRef.duration;
		currentTime = videoRef.currentTime;
	}

	function onEnded() {
		isPlaying = false;
		currentTime = duration;
	}

	function handleScrubStart() {
		isScrubbing = true;
		if (isPlaying) {
			videoRef?.pause();
		}
	}

	function handleScrubEnd() {
		isScrubbing = false;
		if (isPlaying) {
			void videoRef?.play();
		}
	}

	function handleSeek(time: number) {
		if (videoRef) {
			videoRef.currentTime = Math.min(Math.max(time, 0), duration);
			currentTime = time;
		}
	}

	onMount(() => {
		if (videoRef && videoRef.readyState >= 1) {
			onLoadedMetadata();
		}
	});

	onDestroy(() => {
		if (typeof cancelAnimationFrame !== "undefined") {
			cancelAnimationFrame(rafId);
		}
		if (
			isLayoutFullscreen &&
			containerRef &&
			document.body.contains(containerRef)
		) {
			document.body.removeChild(containerRef);
		}
		if (placeholder?.parentNode) {
			placeholder.remove();
		}
	});

	$effect(() => {
		if (!controlsRef || !bgRef || hideControls) return;
		const controls = controlsRef;
		const bg = bgRef;

		const localCtx = gsap.context(() => {
			if (isHovered || !isPlaying) {
				gsap.to(bg, {
					opacity: 1,
					duration: 0.3,
					ease: "power4.out",
					overwrite: true,
				});
				gsap.to(controls.children, {
					y: 0,
					opacity: 1,
					duration: 0.3,
					ease: "power4.out",
					overwrite: true,
				});
				gsap.set(controls, { pointerEvents: "auto" });
			} else {
				gsap.to(bg, {
					opacity: 0,
					duration: 0.3,
					ease: "power4.in",
					overwrite: true,
				});
				gsap.to(controls.children, {
					y: 20,
					opacity: 0,
					duration: 0.3,
					ease: "power4.in",
					overwrite: true,
				});
				gsap.set(controls, { pointerEvents: "none" });
			}
		}, containerRef);
		return () => {
			localCtx.revert();
		};
	});
</script>

<div
	{@attach attachContainerRef}
	onmouseenter={() => (isHovered = true)}
	onmouseleave={() => (isHovered = false)}
	role="region"
	aria-label="Video Player"
	class={cn(
		"group bg-fixed-dark relative flex overflow-hidden shadow-sm",
		isLayoutFullscreen
			? "fixed inset-0 z-50 h-screen w-screen rounded-none"
			: "aspect-video w-full max-w-3xl rounded-xl",
		className,
	)}
>
	<!-- svelte-ignore a11y_media_has_caption -->
	<video
		{@attach attachVideoRef}
		{src}
		{poster}
		{autoplay}
		bind:muted
		{loop}
		class="h-full w-full object-cover"
		playsinline
		onplay={onPlay}
		onpause={onPause}
		onloadedmetadata={onLoadedMetadata}
		onended={onEnded}
		onclick={togglePlay}
	></video>

	<div
		{@attach attachBgRef}
		class={cn(
			"pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-32 bg-linear-to-t from-black/70 via-black/45 to-transparent opacity-0",
			hideControls && "hidden",
		)}
	></div>

	<div
		{@attach attachControlsRef}
		class={cn(
			"pointer-events-none absolute right-0 bottom-0 left-0 z-20 flex items-center gap-3 px-4 pt-10 pb-4",
			hideControls && "hidden",
		)}
	>
		<button
			onclick={togglePlay}
			class="flex size-8 translate-y-5 items-center justify-center rounded-full bg-fixed-light/10 text-fixed-light opacity-0 backdrop-blur-md transition-[background-color,scale] duration-150 ease-out hover:bg-fixed-light/20 active:scale-95"
			aria-label={isPlaying ? "Pause" : "Play"}
		>
			{#key isPlaying}
				<span class="inline-flex" in:scale={{ start: 0.8, duration: 140 }}><SolarIcon icon={isPlaying ? pauseIcon : playIcon} width={16} /></span>
			{/key}
		</button>

		<div class="flex-1 translate-y-5 opacity-0">
			<VideoSlider
				{currentTime}
				{duration}
				onScrubStart={handleScrubStart}
				onScrubEnd={handleScrubEnd}
				onSeek={handleSeek}
			/>
		</div>

		<div
			class="flex translate-y-5 items-center gap-1 font-mono text-[10px] font-medium text-fixed-light opacity-0"
		>
			<span class="text-fixed-light/70">{currentTimeStr}</span>
			<span>/</span>
			<span>{durationStr}</span>
		</div>

		<button
			onclick={toggleMute}
			class="flex size-8 translate-y-5 items-center justify-center rounded-full bg-fixed-light/10 text-fixed-light opacity-0 backdrop-blur-md transition-[background-color,scale] duration-150 ease-out hover:bg-fixed-light/20"
			aria-label={muted ? "Unmute" : "Mute"}
		>
			{#key muted}
				<span class="inline-flex" in:scale={{ start: 0.8, duration: 140 }}><SolarIcon icon={muted ? muteIcon : volumeIcon} width={16} /></span>
			{/key}
		</button>

		<button
			onclick={toggleFullscreen}
			class="flex size-8 translate-y-5 items-center justify-center rounded-full bg-fixed-light/10 text-fixed-light opacity-0 backdrop-blur-md transition-[background-color,scale] duration-150 ease-out hover:bg-fixed-light/20"
			aria-label={isExpanded ? "Exit Fullscreen" : "Enter Fullscreen"}
		>
			{#key isExpanded}
				<span class="inline-flex" in:scale={{ start: 0.8, duration: 140 }}><SolarIcon icon={isExpanded ? exitIcon : expandIcon} width={16} /></span>
			{/key}
		</button>
	</div>
</div>