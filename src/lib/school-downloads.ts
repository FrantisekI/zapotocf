const imageReference = () => /(\]\()(?:\.\.\/|https?:\/\/[^\s)]*\/)(image[\w.-]*\.(?:png|jpe?g|gif|webp|svg))(\))/gi;

export function markdownForDownload(markdown: string, coursePath: string) {
	const courseImages = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/school/${coursePath}/`, import.meta.env.SITE).href;
	return markdown.replace(
		imageReference(),
		(_match, opening, image, closing) => `${opening}${courseImages}${image}${closing}`,
	);
}

export function imagesIn(markdown: string) {
	return [...new Set([...markdown.matchAll(imageReference())].map((match) => match[2]))];
}

export function markdownForZip(markdown: string) {
	return markdown.replace(
		imageReference(),
		(_match, opening, image, closing) => `${opening}images/${image}${closing}`,
	);
}

const crcTable = Array.from({ length: 256 }, (_, value) => {
	let crc = value;
	for (let bit = 0; bit < 8; bit++) crc = (crc & 1) ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
	return crc >>> 0;
});

function crc32(bytes: Uint8Array) {
	let crc = 0xffffffff;
	for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
	return (crc ^ 0xffffffff) >>> 0;
}

export function createZip(files: { name: string; data: string | Uint8Array }[]) {
	const encoder = new TextEncoder();
	const localParts: Uint8Array[] = [];
	const centralParts: Uint8Array[] = [];
	let localOffset = 0;

	for (const file of files) {
		const name = encoder.encode(file.name);
		const data = typeof file.data === 'string' ? encoder.encode(file.data) : file.data;
		const crc = crc32(data);
		const local = Buffer.alloc(30);
		local.writeUInt32LE(0x04034b50, 0);
		local.writeUInt16LE(20, 4);
		local.writeUInt16LE(0x0800, 6);
		local.writeUInt16LE(33, 12);
		local.writeUInt32LE(crc, 14);
		local.writeUInt32LE(data.length, 18);
		local.writeUInt32LE(data.length, 22);
		local.writeUInt16LE(name.length, 26);
		localParts.push(local, name, data);

		const central = Buffer.alloc(46);
		central.writeUInt32LE(0x02014b50, 0);
		central.writeUInt16LE(20, 4);
		central.writeUInt16LE(20, 6);
		central.writeUInt16LE(0x0800, 8);
		central.writeUInt16LE(33, 14);
		central.writeUInt32LE(crc, 16);
		central.writeUInt32LE(data.length, 20);
		central.writeUInt32LE(data.length, 24);
		central.writeUInt16LE(name.length, 28);
		central.writeUInt32LE(localOffset, 42);
		centralParts.push(central, name);
		localOffset += local.length + name.length + data.length;
	}

	const centralDirectory = Buffer.concat(centralParts);
	const end = Buffer.alloc(22);
	end.writeUInt32LE(0x06054b50, 0);
	end.writeUInt16LE(files.length, 8);
	end.writeUInt16LE(files.length, 10);
	end.writeUInt32LE(centralDirectory.length, 12);
	end.writeUInt32LE(localOffset, 16);
	// shortcut: ZIP32 supports files below 4 GiB and 65,535 entries; switch to ZIP64 if the course outgrows those limits.
	return Buffer.concat([...localParts, centralDirectory, end]);
}
