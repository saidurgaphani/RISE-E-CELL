import React from 'react';
import { cn } from '@/lib/utils';
import {
	Check,
	Copy,
	Mail,
	MapPin,
	Phone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageReveal, ScrollReveal } from './motion-system';

const LinkedinIcon = (props) => (
	<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
		<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
		<rect x="2" y="9" width="4" height="12" />
		<circle cx="4" cy="4" r="2" />
	</svg>
);

const InstagramIcon = (props) => (
	<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
		<rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
		<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
		<line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
	</svg>
);

const APP_EMAIL = 'ecellnrcm@gmail.com';
const APP_PHONE = '+91 1234567890';
const APP_PHONE_2 = '+91 1234567891';

export function ContactPage() {
	const socialLinks = [
		{
			icon: LinkedinIcon,
			href: 'https://linkedin.com/company/rise-nrcm',
			label: 'LinkedIn',
		},
		{
			icon: InstagramIcon,
			href: 'https://instagram.com/rise_nrcm',
			label: 'Instagram',
		},
	];

	return (
		<div className="w-full h-full relative">
			<div className="mx-auto h-full max-w-6xl border-x border-white/[0.08] relative">
				<div
					aria-hidden
					className="absolute inset-0 isolate -z-10 opacity-80 pointer-events-none"
				>
					<div className="bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,rgba(200,161,90,0.12)_0,rgba(200,161,90,0.02)_50%,transparent_80%)] absolute top-0 left-0 h-[600px] w-full -rotate-45 rounded-full" />
					<div className="bg-[radial-gradient(50%_50%_at_50%_50%,rgba(200,161,90,0.05)_0,transparent_80%)] absolute top-0 left-0 h-[400px] w-full -rotate-45 rounded-full" />
				</div>
				<PageReveal className="flex grow flex-col justify-center px-6 md:px-10 pt-16 pb-12 space-y-3">

					<h1 className="text-[clamp(2.75rem,5vw,4.5rem)] font-extrabold uppercase tracking-tight md:text-6xl text-[#EEE9DC]">
						Contact Us
					</h1>
					<p className="text-[#AAA394] text-base max-w-lg">
						Have questions, ideas, or partnership inquiries? Reach out to the RISE team at NRCM.
					</p>
				</PageReveal>
				<BorderSeparator />
				<ScrollReveal>
					<div className="grid md:grid-cols-3">
						<Box
							icon={Mail}
							title="Email"
							description="We respond to all emails within 24 hours."
						>
							<a
								href={`mailto:${APP_EMAIL}`}
								className="font-mono text-sm sm:text-base font-medium tracking-wide hover:text-[#C8A15A] transition-colors"
							>
								{APP_EMAIL}
							</a>
							<CopyButton className="size-6 text-[#AAA394] hover:text-[#EEE9DC]" test={APP_EMAIL} />
						</Box>
						<Box
							icon={MapPin}
							title="Office"
							description="Drop by our campus center for a chat."
						>
							<span className="font-mono text-xs sm:text-sm font-medium tracking-wide text-[#EEE9DC] leading-relaxed">
								RISE Innovation Center, NRCM Campus, Mysammaguda, Hyderabad, Telangana
							</span>
						</Box>
						<Box
							icon={Phone}
							title="Phone"
							description="We're available Mon-Fri, 9am-5pm."
							className="border-b-0 md:border-r-0"
						>
							<div className="space-y-2">
								<div className="flex items-center gap-x-2">
									<a
										href={`tel:${APP_PHONE}`}
										className="block font-mono text-sm font-medium tracking-wide hover:text-[#C8A15A] transition-colors"
									>
										{APP_PHONE}
									</a>
									<CopyButton className="size-6 text-[#AAA394] hover:text-[#EEE9DC]" test={APP_PHONE} />
								</div>
								<div className="flex items-center gap-x-2">
									<a
										href={`tel:${APP_PHONE_2}`}
										className="block font-mono text-sm font-medium tracking-wide hover:text-[#C8A15A] transition-colors"
									>
										{APP_PHONE_2}
									</a>
									<CopyButton className="size-6 text-[#AAA394] hover:text-[#EEE9DC]" test={APP_PHONE_2} />
								</div>
							</div>
						</Box>
					</div>
				</ScrollReveal>
				<BorderSeparator />
				<ScrollReveal>
					<div className="relative flex h-full min-h-[320px] items-center justify-center p-8">
						<div
							className={cn(
								'z-0 absolute inset-0 size-full pointer-events-none',
								'bg-[radial-gradient(rgba(200,161,90,0.15)_1px,transparent_1px)]',
								'bg-[size:32px_32px]',
								'[mask-image:radial-gradient(ellipse_at_center,#080808_30%,transparent)]',
							)}
						/>
	
						<div className="relative z-10 space-y-6 text-center">
							<h2 className="text-center text-3xl font-bold uppercase tracking-tight md:text-4xl text-[#EEE9DC]">
								Find us online
							</h2>
							<div className="flex flex-wrap items-center justify-center gap-4">
								{socialLinks.map((link) => (
									<a
										key={link.label}
										href={link.href}
										target="_blank"
										rel="noopener noreferrer"
										className="bg-[#101010] hover:bg-[#181818] border border-white/10 hover:border-[#C8A15A]/50 flex items-center gap-x-3 rounded-full px-6 py-3 transition-all text-[#EEE9DC] hover:text-[#C8A15A] group"
									>
										<link.icon className="size-4 text-[#C8A15A]" />
										<span className="font-mono text-xs font-semibold tracking-wider uppercase">
											{link.label}
										</span>
									</a>
								))}
							</div>
						</div>
					</div>
				</ScrollReveal>
			</div>
		</div>
	);
}

function BorderSeparator() {
	return <div className="inset-x-0 h-px w-full border-b border-white/[0.08]" />;
}

function Box({
	title,
	description,
	className,
	children,
	...props
}) {
	return (
		<div
			className={cn(
				'flex flex-col justify-between border-b border-white/[0.08] md:border-r md:border-b-0 bg-[#0c0c0c]',
				className,
			)}
		>
			<div className="bg-[#101010] flex items-center gap-x-3 border-b border-white/[0.08] p-5">
				<props.icon className="text-[#C8A15A] size-5" strokeWidth={1.5} />
				<h2 className="font-heading text-base font-bold tracking-wider uppercase text-[#EEE9DC]">
					{title}
				</h2>
			</div>
			<div className="flex items-center gap-x-2 p-6 py-10 text-[#EEE9DC]">{children}</div>
			<div className="border-t border-white/[0.08] p-4 bg-[#080808]">
				<p className="text-[#AAA394] text-xs">{description}</p>
			</div>
		</div>
	);
}

function CopyButton({
	className,
	variant = 'ghost',
	size = 'icon',
	test,
	...props
}) {
	const [copied, setCopied] = React.useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(test);
			setCopied(true);
			setTimeout(() => setCopied(false), 1500);
		} catch (err) {
			console.error('Failed to copy text: ', err);
		}
	};

	return (
		<Button
			variant={variant}
			size={size}
			className={cn('disabled:opacity-100', className)}
			onClick={handleCopy}
			aria-label={copied ? 'Copied' : 'Copy to clipboard'}
			disabled={copied || props.disabled}
			{...props}
		>
			<div
				className={cn(
					'transition-all',
					copied ? 'scale-100 opacity-100' : 'scale-0 opacity-0',
				)}
			>
				<Check className="size-3.5 stroke-[#C8A15A]" aria-hidden="true" />
			</div>
			<div
				className={cn(
					'absolute transition-all',
					copied ? 'scale-0 opacity-0' : 'scale-100 opacity-100',
				)}
			>
				<Copy aria-hidden="true" className="size-3.5" />
			</div>
		</Button>
	);
}
