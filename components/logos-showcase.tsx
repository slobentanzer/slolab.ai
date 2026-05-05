"use client";

import { useEffect, useState } from "react";
import { hexCoordinates } from "../data/hex-coordinates/index";
import { colorizeCoordinates } from "../lib/utils/hex-utils";
import { HexPixel, GradientDirection } from "../lib/types/hex";

const seededRandom = (seed: number) => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
};

const lerp = (start: number, end: number, t: number) => start * (1 - t) + end * t;

const generateColor = (progress: number, seed: number): string => {
    const colors = {
        startBlue:  { r: 0,   g: 200, b: 255 },
        midBlue:    { r: 50,  g: 50,  b: 255 },
        midPurple:  { r: 225, g: 0,   b: 255 },
        endPink:    { r: 255, g: 20,  b: 130 },
    };

    const p = Math.pow(progress, 0.85);
    let r, g, b;
    if (p < 0.3) {
        const t = p / 0.3;
        r = lerp(colors.startBlue.r, colors.midBlue.r, t);
        g = lerp(colors.startBlue.g, colors.midBlue.g, t);
        b = lerp(colors.startBlue.b, colors.midBlue.b, t);
    } else if (p > 0.7) {
        const t = (p - 0.7) / 0.3;
        r = lerp(colors.midPurple.r, colors.endPink.r, t);
        g = lerp(colors.midPurple.g, colors.endPink.g, t);
        b = lerp(colors.midPurple.b, colors.endPink.b, t);
    } else {
        const t = (p - 0.3) / 0.4;
        r = lerp(colors.midBlue.r, colors.midPurple.r, t);
        g = lerp(colors.midBlue.g, colors.midPurple.g, t);
        b = lerp(colors.midBlue.b, colors.midPurple.b, t);
    }

    const v = 2;
    r += seededRandom(seed * 1000) * v - v / 2;
    g += seededRandom(seed * 2000) * v - v / 2;
    b += seededRandom(seed * 3000) * v - v / 2;

    const baseOpacity = 0.85 + progress * 0.15;
    const randVar = 0.8;
    const opacity = Math.max(0.1, Math.min(1, baseOpacity + seededRandom(seed * 4000) * randVar - randVar / 2));

    return `rgba(${Math.max(0, Math.min(255, Math.round(r)))}, ${Math.max(0, Math.min(255, Math.round(g)))}, ${Math.max(0, Math.min(255, Math.round(b)))}, ${opacity})`;
};

const CONTAINER_W = 370;
const CONTAINER_H = 250;
const PIXEL_SIZE = 5;

function centerPixels(pixels: HexPixel[]): HexPixel[] {
    if (pixels.length === 0) return [];
    const minX = Math.min(...pixels.map(p => p.x));
    const maxX = Math.max(...pixels.map(p => p.x));
    const minY = Math.min(...pixels.map(p => p.y));
    const maxY = Math.max(...pixels.map(p => p.y));
    const offsetX = (CONTAINER_W - (maxX - minX)) / 2 - minX;
    const offsetY = (CONTAINER_H - (maxY - minY)) / 2 - minY;
    return pixels.map(p => ({ ...p, x: p.x + offsetX, y: p.y + offsetY }));
}

const LOGOS: { key: keyof typeof hexCoordinates; name: string; direction: GradientDirection }[] = [
    { key: "turtle",          name: "Our Mission",       direction: "top-left-to-bottom-right"   },
    { key: "aac",             name: "AAC",               direction: "bottom-left-to-top-right"   },
    { key: "knowledgeGraph",  name: "Knowledge Graph",   direction: "top-left-to-bottom-right"   },
    { key: "conversationalAi",name: "Conversational AI", direction: "top-right-to-bottom-left"   },
    { key: "deepLearning",    name: "Deep Learning",     direction: "left-to-right"              },
    { key: "searchDiscovery", name: "Search & Discovery",direction: "bottom-left-to-top-right"   },
    { key: "people",          name: "People",            direction: "bottom-to-top"              },
];

type LogoPixels = Record<string, HexPixel[]>;

export default function LogosShowcase() {
    const [allPixels, setAllPixels] = useState<LogoPixels>({});

    useEffect(() => {
        const result: LogoPixels = {};
        LOGOS.forEach(({ key, direction }, logoIdx) => {
            const raw = colorizeCoordinates(hexCoordinates[key], 1.2, direction);
            const colored = raw.map(p => ({
                ...p,
                color: generateColor(p.matchingValue ?? 0.5, p.id + logoIdx * 10000),
            }));
            result[key] = centerPixels(colored);
        });
        setAllPixels(result);
    }, []);

    return (
        <div className="bg-white min-h-screen p-12">
            <div className="flex flex-wrap gap-8 justify-center">
                {LOGOS.map(({ key, name }) => (
                    <div key={key} className="flex flex-col items-center gap-3">
                        <div
                            className="relative bg-white border border-gray-100 overflow-hidden"
                            style={{ width: CONTAINER_W, height: CONTAINER_H }}
                        >
                            {(allPixels[key] ?? []).map(pixel => (
                                <div
                                    key={pixel.id}
                                    className="absolute hex"
                                    style={{
                                        width: PIXEL_SIZE,
                                        height: PIXEL_SIZE,
                                        backgroundColor: pixel.color,
                                        transform: `translate(${pixel.x}px, ${pixel.y}px)`,
                                    }}
                                />
                            ))}
                        </div>
                        <span className="text-gray-600 text-sm font-medium tracking-wide">{name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
